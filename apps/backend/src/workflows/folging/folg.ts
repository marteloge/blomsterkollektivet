import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { feil, type Sprak } from "../../lib/tekster"
import { MedusaError } from "@medusajs/framework/utils"
import { BONDEVALG } from "../../modules/folging/models/felles"
import {
  abonnentForKunde,
  finnAbonnent,
  finnMal,
  fjernKundelenke,
  folgingene,
  kobleKunde,
  lagAbonnent,
  lagVelkomst,
  samtykketekst,
  type Grunn,
} from "./felles"
import type { FolgInn } from "./skjema"
import { sendVelkomstStep } from "./send"

// FØLG: en bonde, en slekt, en sort eller nyhetsbrevet (docs/folg-og-varsler.md).
// - Ingen bekreftelse: hun følger fra første trykk. En ny følging fra en adresse uten innlogging får en velkomst med
//   «Var det ikke deg? Meld av med ett trykk», så den som ikke ba om det, kommer seg ut.
// - Hvert ja for seg. Nyhetsbrevet er en egen følging med sitt eget samtykke.
// - Å følge igjen åpner den samme raden. Svaret er det samme enten hun fulgte fra før eller ikke, så ruten ikke kan
//   brukes til å finne ut hvem som følger hva.
// - Sperrede og stoppede adresser får ingen velkomst. Følgingen lagres likevel, og hun ser den i innstillingene.

type Inn = FolgInn & { kunde_id?: string; auth_identity_id?: string; sprak: Sprak }

// Samlet lengde på ønskene til én adresse. Det som ikke får plass, kuttes, så ingen kan fylle opp raden.
const MAKS_ONSKE = 4000

type Angre = {
  abonnent: string | null
  forrige: { id: string; sprak: "nb" | "sv" | "da" | "en"; hvem: "jobb" | "hobby" | null; onske: string | null } | null
  kundelenke: { abonnent_id: string; kunde_id: string } | null
  folginger: string[]
  gjenapnet: { id: string; valg: string[]; kilde: string | null; avsluttet_at: Date | null }[]
  samtykker: string[]
  utsending: string | null
}

const folgStep = createStep(
  "folg",
  async (inn: Inn, { container }) => {
    const tjeneste = folgingene(container)
    const tomt = { velkomst: [] as string[], folger: true }
    // Fella er fylt ut: en robot. Ingenting lagres, og svaret er det samme.
    if (inn.felle?.trim()) {
      return new StepResponse(tomt, null as Angre | null)
    }
    // Innlogget teller bare når kontoen har bevist adressen (abonnentForKunde). Ellers er det som å følge uten
    // innlogging, med kontoens adresse: velkomst med «Var det ikke deg?», og ingen kobling.
    let innlogget = false
    const angre: Angre = {
      abonnent: null,
      forrige: null,
      kundelenke: null,
      folginger: [],
      gjenapnet: [],
      samtykker: [],
      utsending: null,
    }
    const mal = await finnMal(container, inn.mal)

    let abonnent = null
    let epost = inn.epost
    if (inn.kunde_id) {
      const funnet = await abonnentForKunde(container, inn.kunde_id, inn.auth_identity_id)
      if (funnet.bevist) {
        innlogget = true
        if (funnet.koblet && funnet.abonnent) {
          angre.kundelenke = { abonnent_id: funnet.abonnent.id, kunde_id: funnet.kunde.id }
        }
        abonnent = funnet.abonnent
        if (!abonnent) {
          const laget = await lagAbonnent(tjeneste, funnet.kunde.email, inn.sprak)
          abonnent = laget.abonnent
          angre.abonnent = laget.ny ? abonnent.id : null
          if (await kobleKunde(container, abonnent.id, funnet.kunde.id)) {
            angre.kundelenke = { abonnent_id: abonnent.id, kunde_id: funnet.kunde.id }
          }
        }
      } else {
        epost = funnet.kunde.email
      }
    }
    if (!abonnent) {
      if (!epost) {
        throw feil(MedusaError.Types.INVALID_DATA, "feil.folg.epost")
      }
      abonnent = await finnAbonnent(tjeneste, epost)
      if (!abonnent) {
        const laget = await lagAbonnent(tjeneste, epost, inn.sprak)
        abonnent = laget.abonnent
        angre.abonnent = laget.ny ? abonnent.id : null
      }
    }

    // Språket og det hun skrev om seg selv. Uten bevist innlogging kan det være noen andre som skriver adressen, så
    // da endres ikke språket, og hvem og ønske settes bare når de er tomme. stoppet_at og sperret_at løftes aldri her.
    const endring: { sprak?: Sprak; hvem?: "jobb" | "hobby"; onske?: string } = {}
    if (innlogget && abonnent.sprak !== inn.sprak) {
      endring.sprak = inn.sprak
    }
    if (inn.hvem && (innlogget || !abonnent.hvem)) {
      endring.hvem = inn.hvem
    }
    if (inn.onske && (innlogget || !abonnent.onske)) {
      endring.onske = (abonnent.onske ? `${abonnent.onske}\n${inn.onske}` : inn.onske).slice(0, MAKS_ONSKE)
    }
    if (Object.keys(endring).length) {
      if (!angre.abonnent) {
        angre.forrige = { id: abonnent.id, sprak: abonnent.sprak, hvem: abonnent.hvem, onske: abonnent.onske }
      }
      abonnent = await tjeneste.updateAbonnents({ id: abonnent.id, ...endring })
    }

    const mal_liste = [
      mal,
      ...(inn.nyhetsbrev && mal.mal_type !== "nyhetsbrev"
        ? [{ mal_type: "nyhetsbrev" as const, mal_id: null, navn: "Blomsterkollektivet" }]
        : []),
    ]
    // Det som er nytt, eller følges igjen. Uten bevist innlogging gir begge en velkomst, så den som ikke ba om det,
    // kan melde av med ett trykk.
    const nye: Grunn[] = []
    let forsteSamtykke: string | null = null
    for (const m of mal_liste) {
      const valg = m.mal_type === "bonde" ? [...new Set(inn.valg ?? BONDEVALG)] : []
      const [finnes] = await tjeneste.listFolgings(
        { abonnent_id: abonnent.id, mal_type: m.mal_type, mal_id: m.mal_id },
        { take: 1 }
      )
      let folging_id: string
      if (!finnes) {
        const ny = await tjeneste.createFolgings({
          abonnent_id: abonnent.id,
          mal_type: m.mal_type,
          mal_id: m.mal_id,
          valg,
          kilde: inn.kilde ?? null,
        })
        angre.folginger.push(ny.id)
        nye.push({ id: ny.id, mal_type: m.mal_type, mal_id: m.mal_id })
        folging_id = ny.id
      } else if (finnes.avsluttet_at || (innlogget && inn.valg && m.mal_type === "bonde")) {
        if (finnes.avsluttet_at) {
          nye.push({ id: finnes.id, mal_type: m.mal_type, mal_id: m.mal_id })
        }
        // Følger hun igjen, eller endrer valgene sine mens hun er logget inn.
        angre.gjenapnet.push({
          id: finnes.id,
          valg: finnes.valg as string[],
          kilde: finnes.kilde,
          avsluttet_at: finnes.avsluttet_at,
        })
        await tjeneste.updateFolgings({ id: finnes.id, avsluttet_at: null, valg, kilde: inn.kilde ?? finnes.kilde })
        folging_id = finnes.id
      } else {
        continue
      }
      const samtykke = await tjeneste.createSamtykkes({
        abonnent_id: abonnent.id,
        folging_id,
        ja: true,
        tekst: samtykketekst(abonnent.sprak, m.mal_type, m.navn, valg),
        kilde: inn.kilde || (innlogget ? "konto" : "ukjent"),
      })
      angre.samtykker.push(samtykke.id)
      forsteSamtykke ??= samtykke.id
    }

    // Velkomsten går bare når hun ikke er logget inn med bevist adresse, og bare for det som er nytt eller gjenåpnet.
    const velkomst: string[] = []
    if (!innlogget && nye.length && forsteSamtykke && !abonnent.sperret_at && !abonnent.stoppet_at) {
      const { utsending_id, mottaker_id } = await lagVelkomst(tjeneste, abonnent.id, nye, forsteSamtykke)
      angre.utsending = utsending_id
      velkomst.push(mottaker_id)
    }
    return new StepResponse({ velkomst, folger: true }, angre as Angre | null)
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const tjeneste = folgingene(container)
    if (angre.utsending) {
      await tjeneste.deleteUtsendings(angre.utsending)
    }
    if (angre.samtykker.length) {
      await tjeneste.deleteSamtykkes(angre.samtykker)
    }
    for (const forrige of angre.gjenapnet) {
      await tjeneste.updateFolgings(forrige)
    }
    if (angre.folginger.length) {
      await tjeneste.deleteFolgings(angre.folginger)
    }
    if (angre.kundelenke) {
      await fjernKundelenke(container, angre.kundelenke.abonnent_id, angre.kundelenke.kunde_id)
    }
    if (angre.forrige) {
      await tjeneste.updateAbonnents(angre.forrige)
    }
    if (angre.abonnent) {
      await tjeneste.deleteAbonnents(angre.abonnent)
    }
  }
)

export const folgWorkflow = createWorkflow("folg", function (inn: Inn) {
  const svar = folgStep(inn)
  sendVelkomstStep(svar.velkomst)
  return new WorkflowResponse(svar)
})
