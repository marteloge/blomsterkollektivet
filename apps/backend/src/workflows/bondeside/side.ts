import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { lesBlomsterkort, standardside } from "../../lib/bonde"
import { erFargeforslag, harTilgang, lesAbonnement } from "../../lib/niva"
import { feil } from "../../lib/tekster"
import { BONDE_MODULE } from "../../modules/bonde"
import type BondeService from "../../modules/bonde/service"
import { PRO_DELER, type Innhold, type Lagringsdel } from "./skjema"

// LAGRING AV BONDENS SIDE. Hver del lagres for seg når bonden trykker «Lagre». Rekkefølgen og hva som er skjult,
// lagres med en gang. Utkastet er det hun holder på med, og vises bare i forhåndsvisningen.
// Skjemaene i skjema.ts har kontrollert formen før arbeidsflyten starter (src/api/middlewares.ts).

// JSON-kolonnene er typet som objekter, men lister lagres like fullt. Derfor «as never» når de skrives.
type Rad = Innhold & { id: string; utkast: Partial<Innhold> | null }
type Forrige = {
  id: string
  ny: boolean
  felter: Record<string, unknown>
  bonde?: { id: string; tilbudstyper: string[] }
}

// Raden til bonden. Finnes den ikke, lages den av standardsiden, så det hun ikke har endret, blir som hun så det.
async function finnEllerLagSide(container: MedusaContainer, bonde_id: string) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [rad] = await bonder.listBondesides({ bonde_id }, { take: 1 })
  if (rad) {
    return { rad: rad as unknown as Rad, ny: false }
  }
  const bonde = await bonder.retrieveBonde(bonde_id)
  const ny = await bonder.createBondesides({ bonde_id, ...standardside(bonde), utkast: null } as never)
  return { rad: ny as unknown as Rad, ny: true }
}

async function angre(forrige: Forrige | undefined, { container }: { container: MedusaContainer }) {
  if (!forrige) {
    return
  }
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  if (forrige.ny) {
    await bonder.deleteBondesides(forrige.id)
  } else {
    await bonder.erstattBondeside({ id: forrige.id, ...forrige.felter })
  }
  if (forrige.bonde) {
    await bonder.updateBondes(forrige.bonde)
  }
}

type DelInn = { bonde_id: string; del: Lagringsdel | "deler"; verdi: unknown }

// NIVÅET. Egne farger og Pro-delene krever Pro (src/lib/niva.ts). En Pro-del som allerede står synlig (standardsiden
// har alle delene synlige, eller hun hadde Pro før), kan stå slik når hun flytter delene. Den offentlige siden skjuler
// den uansett. Det som avvises, er å slå den på.
async function kontrollerNiva(container: MedusaContainer, { bonde_id, del, verdi }: DelInn) {
  if (del !== "utseende" && del !== "deler") {
    return
  }
  const abonnement = await lesAbonnement(container, bonde_id)
  if (del === "utseende") {
    if (!harTilgang(abonnement, "egne_farger") && !erFargeforslag(verdi as Innhold["utseende"])) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.niva.egneFarger")
    }
    return
  }
  if (harTilgang(abonnement, "pro_deler")) {
    return
  }
  const viste = PRO_DELER.filter((pro) => !(verdi as Innhold["deler"]).skjult.includes(pro))
  if (!viste.length) {
    return
  }
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [rad] = await bonder.listBondesides({ bonde_id }, { take: 1, select: ["deler"] })
  const skjultFor = (rad?.deler as Innhold["deler"] | undefined)?.skjult ?? []
  if (viste.some((pro) => skjultFor.includes(pro))) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.niva.proDel")
  }
}

const lagreSidedelStep = createStep(
  "lagre-sidedel",
  async ({ bonde_id, del, verdi }: DelInn, { container }) => {
    await kontrollerNiva(container, { bonde_id, del, verdi })
    if (del === "blomstene") {
      // Sorter som ikke finnes eller ikke er godkjent, ville bare blitt borte fra siden uten at hun forsto hvorfor.
      const ider = verdi as string[]
      const funnet = await lesBlomsterkort(container, bonde_id, ider)
      if (funnet.length !== ider.length) {
        throw feil(MedusaError.Types.INVALID_DATA, "feil.side.ukjenteSorter")
      }
    }
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const { rad, ny } = await finnEllerLagSide(container, bonde_id)
    // Delen som er lagret, er ikke lenger et utkast. Resten av utkastet står.
    const { [del]: _lagret, ...utkast } = rad.utkast ?? {}
    await bonder.erstattBondeside({
      id: rad.id,
      [del]: verdi,
      utkast: Object.keys(utkast).length ? utkast : null,
    } as never)
    // Tilbudene som er på, står også på bonden, så bøndene kan filtreres på dem.
    let bonde: Forrige["bonde"]
    if (del === "tilbud") {
      const { tilbudstyper } = await bonder.retrieveBonde(bonde_id, { select: ["tilbudstyper"] })
      bonde = { id: bonde_id, tilbudstyper: tilbudstyper as string[] }
      const pa = (verdi as Innhold["tilbud"]).filter((tilbud) => tilbud.pa).map((tilbud) => tilbud.id)
      await bonder.updateBondes({ id: bonde_id, tilbudstyper: pa })
    }
    return new StepResponse<undefined, Forrige>(undefined, {
      id: rad.id,
      ny,
      felter: { [del]: rad[del], utkast: rad.utkast },
      bonde,
    })
  },
  angre
)

export const lagreSidedelWorkflow = createWorkflow("lagre-sidedel", function (inn: DelInn) {
  const lagret = lagreSidedelStep(inn)
  // Kartet: nålen regnes ut på nytt når Besøk er lagret (src/subscribers/kart-bondepunkt.ts).
  emitEventStep({
    eventName: "bondeside.del_lagret",
    data: transform({ inn }, ({ inn }) => ({ id: inn.bonde_id, del: inn.del })),
  })
  return new WorkflowResponse(lagret)
})

type UtkastInn = { bonde_id: string; utkast: Partial<Innhold> | null }

// Utkastet lagres slik det er, og vises over den lagrede siden i forhåndsvisningen. Null tømmer det.
const lagreSideutkastStep = createStep(
  "lagre-sideutkast",
  async ({ bonde_id, utkast }: UtkastInn, { container }) => {
    const bonder: BondeService = container.resolve(BONDE_MODULE)
    const tomt = !utkast || !Object.keys(utkast).length
    // Uten rad finnes det heller ikke noe utkast å tømme.
    if (tomt && !(await bonder.listBondesides({ bonde_id }, { take: 1 })).length) {
      return new StepResponse<undefined, Forrige>(undefined)
    }
    const { rad, ny } = await finnEllerLagSide(container, bonde_id)
    await bonder.erstattBondeside({ id: rad.id, utkast: tomt ? null : utkast } as never)
    return new StepResponse<undefined, Forrige>(undefined, { id: rad.id, ny, felter: { utkast: rad.utkast } })
  },
  angre
)

export const lagreSideutkastWorkflow = createWorkflow("lagre-sideutkast", function (inn: UtkastInn) {
  return new WorkflowResponse(lagreSideutkastStep(inn))
})
