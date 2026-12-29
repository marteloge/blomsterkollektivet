import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { z } from "@medusajs/framework/zod"
import { aktivtNiva, ANDELER, lesAbonnement, NIVAER, sluttenPaDag, sluttenPaSesongen, type Niva } from "../../lib/niva"
import { feil, norsk } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { DATO } from "../bondeside/skjema"

// ABONNEMENTET: nivået til en bonde (src/lib/niva.ts). Bonden kan prøve Pro gratis ut sesongen, én gang.
// Administrator setter nivå og datoer. Betaling for abonnement er ikke valgt, så ingen av dem tar betalt.

type Endring = {
  niva: Niva
  provetid_til: Date | null
  gyldig_til: Date | null
  prove_startet?: Date | null
  uten_andel?: boolean
}
type Forrige = { id: string; ny: boolean; felter: Record<string, unknown> }

// Raden lages første gang nivået endres. Andelene følger nivået. Fritaket (uten_andel) står som det sto når det ikke
// er med i endringen, så prøven og et nytt nivå tar det ikke bort.
async function lagre(container: MedusaContainer, bonde_id: string, endring: Endring) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const rad = await lesAbonnement(container, bonde_id)
  const felter = { ...endring, ...ANDELER[endring.niva] }
  if (!rad) {
    const ny = await bonder.createAbonnements({ bonde_id, ...felter })
    return { id: ny.id, forrige: { id: ny.id, ny: true, felter: {} } satisfies Forrige }
  }
  await bonder.updateAbonnements({ id: rad.id, ...felter })
  const forrige = Object.fromEntries(Object.keys(felter).map((felt) => [felt, rad[felt as keyof typeof rad] ?? null]))
  return { id: rad.id, forrige: { id: rad.id, ny: false, felter: forrige } satisfies Forrige }
}

async function angre(forrige: Forrige | undefined, { container }: { container: MedusaContainer }) {
  if (!forrige) {
    return
  }
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  if (forrige.ny) {
    await bonder.deleteAbonnements(forrige.id)
  } else {
    await bonder.updateAbonnements({ id: forrige.id, ...forrige.felter })
  }
}

type ProveInn = { bonde_id: string }

// «Prøv Pro gratis ut sesongen»: Pro til 31. oktober (sluttenPaSesongen). Den som har prøvd før, eller allerede har
// Pro eller Premium, får ikke prøven.
const provProStep = createStep(
  "prov-pro",
  async ({ bonde_id }: ProveInn, { container }) => {
    const rad = await lesAbonnement(container, bonde_id)
    if (rad?.prove_startet) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.niva.proveBrukt")
    }
    if (aktivtNiva(rad) !== "gratis") {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.niva.harNiva")
    }
    const na = new Date()
    const { id, forrige } = await lagre(container, bonde_id, {
      niva: "pro",
      provetid_til: sluttenPaSesongen(na),
      gyldig_til: null,
      prove_startet: na,
    })
    return new StepResponse(id, forrige)
  },
  angre
)

export const provProWorkflow = createWorkflow("prov-pro", function (inn: ProveInn) {
  return new WorkflowResponse(provProStep(inn))
})

// Administrator. Datoene er dager (ÅÅÅÅ-MM-DD) og gjelder ut dagen i Norden. Tomt betyr ingen slutt.
const dag = z.string().regex(DATO, norsk("skjema.side.dato")).nullable()
export const settAbonnementSkjema = z.object({
  niva: z.enum(NIVAER),
  provetid_til: dag.default(null),
  gyldig_til: dag.default(null),
  // Gir bonden prøven tilbake, så hun kan prøve Pro én gang til.
  ny_prove: z.boolean().default(false),
  // «Ingen andel»: vi tar 0 % og 0 kr av denne bonden til krysset tas bort. Uten feltet står det som det sto.
  uten_andel: z.boolean().optional(),
})

type SettInn = { bonde_id: string } & z.output<typeof settAbonnementSkjema>

const settAbonnementStep = createStep(
  "sett-abonnement",
  async ({ bonde_id, niva, provetid_til, gyldig_til, ny_prove, uten_andel }: SettInn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    // Kaster «ikke funnet» når bonden ikke finnes.
    await bonder.retrieveBonde(bonde_id, { select: ["id"] })
    const { id, forrige } = await lagre(container, bonde_id, {
      niva,
      provetid_til: provetid_til ? sluttenPaDag(provetid_til) : null,
      gyldig_til: gyldig_til ? sluttenPaDag(gyldig_til) : null,
      ...(ny_prove ? { prove_startet: null } : {}),
      ...(uten_andel === undefined ? {} : { uten_andel }),
    })
    return new StepResponse(id, forrige)
  },
  angre
)

export const settAbonnementWorkflow = createWorkflow("sett-abonnement", function (inn: SettInn) {
  return new WorkflowResponse(settAbonnementStep(inn))
})
