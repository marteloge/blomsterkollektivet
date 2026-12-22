import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { innstillingslenke, lesMal, nyHemmelighet } from "../../lib/folging"
import { feil, tekst, type Sprak } from "../../lib/tekster"
import { locale } from "../../lib/varsel"
import { BONDEVALG } from "../../modules/folging/models/felles"
import {
  abonnentForKunde,
  angreEndringer,
  endringslogg,
  fjernKundelenke,
  folgingene,
  kobleKunde,
  lagAbonnent,
  samtykketekst,
  type Endringer,
} from "./felles"
import type { Endring } from "./skjema"
import type FolgingService from "../../modules/folging/service"
import type Abonnent from "../../modules/folging/models/abonnent"
import type { InferTypeOf } from "@medusajs/framework/types"

// INNSTILLINGENE: /konto/varsler for den som er logget inn, og /varsler/<lenke> fra en e-post (docs/folg-og-varsler.md,
// design/blaatrykk/konto-varsler.html). Samme innhold og samme endringer. Lenken kan bare endre varslene, ikke se
// ordre eller konto.

// Det som er avsluttet det siste døgnet, vises fortsatt, så «Slutt å følge» kan angres en stund etterpå.
const ANGRETID = 24 * 60 * 60 * 1000

export type Innstillinger = {
  epost: string
  stoppet: boolean
  pause_til: string | null
  sperret: boolean
  takt: "straks" | "uke"
  sprak: Sprak
  bonder: {
    folging_id: string
    handle: string | null
    merke: string
    navn: string | null
    sted: string | null
    bilde: string | null
    bilde_fokus: string | null
    bilde_zoom: number | null
    valg: { dropp: boolean; frist: boolean; hendelser: boolean }
    aktiv: boolean
  }[]
  planter: {
    folging_id: string
    type: "slekt" | "sort"
    handle: string | null
    slekt_handle: string | null
    navn: string
    bilde: string | null
    aktiv: boolean
  }[]
  nyhetsbrev: { pa: boolean; hvem: "jobb" | "hobby" | null; sjelden: boolean }
}

type Abonnentrad = InferTypeOf<typeof Abonnent>

// Innstillingene til en adresse som ikke følger noe ennå: en innlogget kunde som aldri har fulgt noe.
export const tommeInnstillinger = (epost: string, sprak: Sprak): Innstillinger => ({
  epost,
  stoppet: false,
  pause_til: null,
  sperret: false,
  takt: "straks",
  sprak,
  bonder: [],
  planter: [],
  nyhetsbrev: { pa: false, hvem: null, sjelden: false },
})

export async function lesInnstillinger(container: MedusaContainer, abonnent: Abonnentrad): Promise<Innstillinger> {
  const na = Date.now()
  const folginger = (await folgingene(container).listFolgings({ abonnent_id: abonnent.id }, { take: null })).filter(
    (f) => !f.avsluttet_at || na - new Date(f.avsluttet_at).getTime() < ANGRETID
  )
  const mal = await lesMal(container, folginger, locale(abonnent.sprak))
  const nyhetsbrev = folginger.find((f) => f.mal_type === "nyhetsbrev" && !f.avsluttet_at)
  const bonder: Innstillinger["bonder"] = []
  const planter: Innstillinger["planter"] = []
  for (const f of folginger) {
    const info = mal(f)
    // Et mål som er tatt bort, vises ikke.
    if (!info || f.mal_type === "nyhetsbrev") {
      continue
    }
    const valg = f.valg as string[]
    if (f.mal_type === "bonde") {
      bonder.push({
        folging_id: f.id,
        handle: info.handle,
        merke: info.navn,
        navn: info.personnavn,
        sted: info.sted,
        bilde: info.bilde,
        bilde_fokus: info.bilde_fokus,
        bilde_zoom: info.bilde_zoom,
        valg: { dropp: valg.includes("dropp"), frist: valg.includes("frist"), hendelser: valg.includes("hendelser") },
        aktiv: !f.avsluttet_at,
      })
    } else {
      planter.push({
        folging_id: f.id,
        type: f.mal_type,
        handle: info.handle,
        slekt_handle: info.slekt_handle,
        navn: info.navn,
        bilde: info.bilde,
        aktiv: !f.avsluttet_at,
      })
    }
  }
  const pause = abonnent.pause_til && new Date(abonnent.pause_til).getTime() > na ? abonnent.pause_til : null
  return {
    epost: abonnent.epost,
    stoppet: Boolean(abonnent.stoppet_at),
    pause_til: pause ? new Date(pause).toISOString() : null,
    sperret: Boolean(abonnent.sperret_at),
    takt: abonnent.takt,
    sprak: abonnent.sprak,
    bonder: bonder.sort((a, b) => a.merke.localeCompare(b.merke, "nb")),
    planter: planter.sort((a, b) => a.navn.localeCompare(b.navn, "nb")),
    nyhetsbrev: {
      pa: Boolean(nyhetsbrev),
      hvem: abonnent.hvem,
      sjelden: Boolean(nyhetsbrev && (nyhetsbrev.valg as string[]).includes("sjelden")),
    },
  }
}

type Inn = { endring: Endring; kilde: "innstillinger" | "konto"; sprak: Sprak } & (
  | { abonnent_id: string }
  | { kunde_id: string; auth_identity_id?: string }
)

type Angre = { endringer: Endringer; abonnent: string | null; kundelenke: { abonnent_id: string; kunde_id: string } | null }

async function finnFolging(tjeneste: FolgingService, abonnent_id: string, folging_id: string) {
  const [folging] = await tjeneste.listFolgings({ id: folging_id, abonnent_id }, { take: 1 })
  if (!folging) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.fantIkkeFolging")
  }
  return folging
}

const endreVarslerStep = createStep(
  "endre-varsler",
  async (inn: Inn, { container }) => {
    const tjeneste = folgingene(container)
    const logg = endringslogg(tjeneste)
    const angre: Angre = { endringer: logg.angre, abonnent: null, kundelenke: null }
    let abonnent: Abonnentrad
    if ("abonnent_id" in inn) {
      abonnent = await tjeneste.retrieveAbonnent(inn.abonnent_id)
    } else {
      // Bare en konto som har bevist adressen, kan endre varslene (også «apne», som opphever en sperre). En innlogget
      // kunde med bevist adresse som ikke har fulgt noe, får en abonnent første gang hun endrer noe.
      const funnet = await abonnentForKunde(container, inn.kunde_id, inn.auth_identity_id)
      if (!funnet.bevist) {
        throw feil(MedusaError.Types.NOT_ALLOWED, "feil.folg.bekreftForst")
      }
      if (funnet.abonnent) {
        abonnent = funnet.abonnent
        angre.kundelenke = funnet.koblet ? { abonnent_id: abonnent.id, kunde_id: inn.kunde_id } : null
      } else {
        const laget = await lagAbonnent(tjeneste, funnet.kunde.email, inn.sprak)
        abonnent = laget.abonnent
        angre.abonnent = laget.ny ? abonnent.id : null
        if (await kobleKunde(container, abonnent.id, inn.kunde_id)) {
          angre.kundelenke = { abonnent_id: abonnent.id, kunde_id: inn.kunde_id }
        }
      }
    }
    const sprak = abonnent.sprak
    const { endring, kilde } = inn
    const samtykke = (rad: { folging_id?: string | null; ja: boolean; tekst: string }) =>
      logg.samtykke({ abonnent_id: abonnent.id, kilde, ...rad })
    const navnPa = async (f: { mal_type: string; mal_id: string | null }) =>
      (await lesMal(container, [f], locale(sprak)))(f)?.navn ?? ""

    switch (endring.handling) {
      case "stopp": {
        if (Boolean(abonnent.stoppet_at) !== endring.pa) {
          await logg.abonnent(abonnent, { stoppet_at: endring.pa ? new Date() : null })
          await samtykke({ ja: !endring.pa, tekst: tekst(sprak, endring.pa ? "samtykke.stopp" : "samtykke.stoppAv") })
        }
        break
      }
      case "pause":
        await logg.abonnent(abonnent, {
          pause_til: endring.dager ? new Date(Date.now() + endring.dager * 24 * 60 * 60 * 1000) : null,
        })
        break
      case "takt":
        await logg.abonnent(abonnent, { takt: endring.takt })
        break
      case "sprak":
        await logg.abonnent(abonnent, { sprak: endring.sprak })
        break
      case "apne":
        if (abonnent.sperret_at) {
          await logg.abonnent(abonnent, { sperret_at: null, sperregrunn: null })
          await samtykke({ ja: true, tekst: tekst(sprak, "samtykke.apnet") })
        }
        break
      case "valg": {
        const folging = await finnFolging(tjeneste, abonnent.id, endring.folging_id)
        if (folging.mal_type !== "bonde") {
          throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.ikkeBonde")
        }
        const valg = BONDEVALG.filter((v) => endring.valg.includes(v))
        await logg.folging(folging, { valg })
        await samtykke({
          folging_id: folging.id,
          ja: true,
          tekst: samtykketekst(sprak, "bonde", await navnPa(folging), valg),
        })
        break
      }
      case "slutt": {
        const folging = await finnFolging(tjeneste, abonnent.id, endring.folging_id)
        if (!folging.avsluttet_at) {
          await logg.folging(folging, { avsluttet_at: new Date() })
          await samtykke({
            folging_id: folging.id,
            ja: false,
            tekst: tekst(sprak, "samtykke.slutt", { navn: await navnPa(folging) }),
          })
        }
        break
      }
      case "folg": {
        const folging = await finnFolging(tjeneste, abonnent.id, endring.folging_id)
        if (folging.avsluttet_at) {
          await logg.folging(folging, { avsluttet_at: null })
          await samtykke({
            folging_id: folging.id,
            ja: true,
            tekst: samtykketekst(sprak, folging.mal_type, await navnPa(folging), folging.valg as string[]),
          })
        }
        break
      }
      case "nyhetsbrev": {
        if (endring.hvem && endring.hvem !== abonnent.hvem) {
          await logg.abonnent(abonnent, { hvem: endring.hvem })
        }
        const [folging] = await tjeneste.listFolgings({ abonnent_id: abonnent.id, mal_type: "nyhetsbrev" }, { take: 1 })
        const valg = endring.sjelden ?? (folging?.valg as string[] | undefined)?.includes("sjelden") ? ["sjelden"] : []
        if (endring.pa) {
          const endret = !folging || folging.avsluttet_at || (folging.valg as string[]).join() !== valg.join()
          if (!endret) {
            break
          }
          const rad = folging
            ? await logg.folging(folging, { avsluttet_at: null, valg })
            : await logg.nyFolging({ abonnent_id: abonnent.id, mal_type: "nyhetsbrev", mal_id: null, valg, kilde })
          await samtykke({ folging_id: rad.id, ja: true, tekst: samtykketekst(sprak, "nyhetsbrev", "", valg) })
        } else if (folging && !folging.avsluttet_at) {
          await logg.folging(folging, { avsluttet_at: new Date() })
          await samtykke({
            folging_id: folging.id,
            ja: false,
            tekst: tekst(sprak, "samtykke.slutt", { navn: tekst(sprak, "epost.folg.avNyhetsbrev") }),
          })
        }
        break
      }
    }
    return new StepResponse(abonnent.id, angre)
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const tjeneste = folgingene(container)
    await angreEndringer(tjeneste, angre.endringer)
    if (angre.kundelenke) {
      await fjernKundelenke(container, angre.kundelenke.abonnent_id, angre.kundelenke.kunde_id)
    }
    if (angre.abonnent) {
      await tjeneste.deleteAbonnents(angre.abonnent)
    }
  }
)

// Gir abonnentens id. Ruten leser innstillingene på nytt etterpå og sender dem tilbake.
export const endreVarslerWorkflow = createWorkflow("endre-varsler", function (inn: Inn) {
  return new WorkflowResponse(endreVarslerStep(inn))
})

// NY LENKE: ny hemmelighet, så alle gamle lenker til innstillingene slutter å virke. Avmeldingslenkene virker fortsatt.
const nyLenkeStep = createStep(
  "ny-lenke",
  async (abonnent_id: string, { container }) => {
    const tjeneste = folgingene(container)
    const forrige = await tjeneste.retrieveAbonnent(abonnent_id, { select: ["id", "hemmelighet"] })
    const abonnent = await tjeneste.updateAbonnents({ id: abonnent_id, hemmelighet: nyHemmelighet() })
    return new StepResponse(innstillingslenke(container, abonnent), forrige)
  },
  async (forrige, { container }) => {
    if (forrige) {
      await folgingene(container).updateAbonnents({ id: forrige.id, hemmelighet: forrige.hemmelighet })
    }
  }
)

export const nyInnstillingslenkeWorkflow = createWorkflow("ny-innstillingslenke", function (abonnent_id: string) {
  return new WorkflowResponse(nyLenkeStep(abonnent_id))
})

// ADMINISTRATOR tar en adresse av nyhetsbrevet (Påmeldinger i Medusa-admin). Følgingen avsluttes og et nei lagres.
// Raden slettes ikke, så adressen huskes.
const avsluttNyhetsbrevStep = createStep(
  "avslutt-nyhetsbrev",
  async (folging_id: string, { container }) => {
    const tjeneste = folgingene(container)
    const [folging] = await tjeneste.listFolgings({ id: folging_id, mal_type: "nyhetsbrev" }, { take: 1 })
    if (!folging) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "Fant ikke påmeldingen")
    }
    const logg = endringslogg(tjeneste)
    if (!folging.avsluttet_at) {
      await logg.folging(folging, { avsluttet_at: new Date() })
      await logg.samtykke({
        abonnent_id: folging.abonnent_id,
        folging_id,
        ja: false,
        tekst: tekst("nb", "samtykke.admin"),
        kilde: "admin",
      })
    }
    return new StepResponse({ id: folging_id, deleted: true as const }, logg.angre)
  },
  async (angre, { container }) => {
    await angreEndringer(folgingene(container), angre)
  }
)

export const avsluttNyhetsbrevWorkflow = createWorkflow("avslutt-nyhetsbrev", function (folging_id: string) {
  return new WorkflowResponse(avsluttNyhetsbrevStep(folging_id))
})
