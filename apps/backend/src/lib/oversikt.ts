import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability } from "@medusajs/framework/utils"
import { folgingene } from "../workflows/folging/felles"
import { lesHendelser } from "./bonde"
import { VALUTA } from "./butikk"
import { lesSoknaderForBonde } from "./droppsoknad"
import { fase, type Fase } from "./fase"
import { lesInnboks as lesForesporsler } from "./foresporsel"
import { lesAlleDroppordre, plukkliste } from "./ordre"
import { ganger, iOslo } from "./pamelding"
import { stripeErPa } from "./stripe"
import { lesInnboksTilOversikt } from "./samtale"
import { lesInnboks as lesVurderinger } from "./vurdering"

// BONDENS OVERSIKT (/admin i butikken, GET /store/bonde/oversikt): det som er viktig nå, og tallene. Bare lesing,
// satt sammen av det de andre sidene i admin leser. Ingen personopplysninger om kundene: ingen navn, e-post,
// adresse eller telefon. «Henvendelser» er de siste samtalene i innboksen (utdraget er det kunden selv skrev).

type Tall = { sum: number; ordre: number; plugger: number }

export type Bondeoversikt = {
  na: string
  valuta: string
  salg: { i_ar: Tall; siste_30: Tall; forrige_30: Tall; per_maned: { maned: string; sum: number; ordre: number }[] }
  gjor_na: {
    a_pakke: number
    a_sende: number
    per_dropp: { handle: string; navn: string; a_pakke: number; a_sende: number }[]
    nye_foresporsler: number
    uleste_samtaler: number
    uleste_vurderinger: number
    soknader_a_rette: number
    // Utbetaling (Stripe): butikken tar kort, og kontoen hennes kan ikke ta imot betaling ennå.
    koble_stripe: boolean
  }
  ute: {
    handle: string
    navn: string
    status: string
    frist_at: string | null
    stenger_at: string | null
    fase: Fase | null
    sendes: string
    plugger_totalt: number
    plugger_solgt: number
    plugger_igjen: number
    ordre: number
    sum: number
    sorter: { navn: string; totalt: number; igjen: number }[]
  }[]
  kommende: {
    hendelse_id: string
    tittel: string
    type: string
    dato: string
    gjentas: string
    fra: string | null
    til: string | null
    pameldte: number | null
    plasser: number | null
  }[]
  innboks: { id: string; type: string; emne: string; utdrag: string; sist_melding_at: string; ulest: number }[]
  vurderinger: {
    snitt: number | null
    antall: number
    siste: { id: string; stjerner: number; tekst: string; dato: string; lest: boolean; gjelder: string }[]
  }
  folgere: number
}

const UTE = ["apent", "kommer", "pakkes"]
const DAG = 24 * 60 * 60 * 1000
const KOMMENDE = 5
const SISTE = 3
const TEKSTLENGDE = 160

const kr = (sum: number) => Math.round(sum * 100) / 100
const tom = (): Tall => ({ sum: 0, ordre: 0, plugger: 0 })
const legg = (t: Tall, o: { sum: number; plugger: number }) => {
  t.sum = kr(t.sum + o.sum)
  t.ordre++
  t.plugger += o.plugger
}
const iso = (tid: Date | string) => new Date(tid).toISOString()
const kort = (tekst: string) => (tekst.length > TEKSTLENGDE ? `${tekst.slice(0, TEKSTLENGDE - 1).trimEnd()}…` : tekst)

// Hvor mange plugger som er igjen av hver sortvare, etter vare-id. Som lesIgjen i lib/brett.ts, men for flere dropp:
// én spørring for variantene, og én telling per salgskanal.
async function lesIgjenForDropp(container: MedusaContainer, dropp_ider: string[]) {
  const igjen = new Map<string, number>()
  if (!dropp_ider.length) {
    return igjen
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: ["varer.id", "varer.type", "varer.product.variants.id", "varer.product.sales_channels.id"],
    filters: { id: dropp_ider },
  })
  const perKanal = new Map<string, { vare_id: string; variant_id: string }[]>()
  for (const vare of data.flatMap((d) => d.varer)) {
    const variant_id = vare?.product?.variants?.[0]?.id
    const kanal = vare?.product?.sales_channels?.[0]?.id
    if (vare?.type !== "sort" || !variant_id || !kanal) {
      continue
    }
    perKanal.set(kanal, [...(perKanal.get(kanal) ?? []), { vare_id: vare.id, variant_id }])
  }
  await Promise.all(
    [...perKanal].map(async ([sales_channel_id, varer]) => {
      const tilgjengelig = await getVariantAvailability(query, {
        variant_ids: varer.map((v) => v.variant_id),
        sales_channel_id,
      })
      varer.forEach((v) => igjen.set(v.vare_id, tilgjengelig[v.variant_id]?.availability ?? 0))
    })
  )
  return igjen
}

export async function lesOversikt(container: MedusaContainer, bonde_id: string, locale?: string): Promise<Bondeoversikt> {
  const naTid = new Date()
  const idag = iOslo(naTid).dato
  const omEttAar = `${Number(idag.slice(0, 4)) + 1}${idag.slice(4)}`

  const [droppene, foresporsler, vurderinger, soknader, hendelser, folgere, innboks, betaling] = await Promise.all([
    lesAlleDroppordre(container, bonde_id),
    lesForesporsler(container, bonde_id, locale),
    lesVurderinger(container, bonde_id, locale),
    lesSoknaderForBonde(container, bonde_id),
    lesHendelser(container, bonde_id),
    folgingene(container).tellFolgere("bonde", bonde_id),
    lesInnboksTilOversikt(container, bonde_id),
    // Utbetaling (Stripe)
    container
      .resolve(ContainerRegistrationKeys.QUERY)
      .graph({ entity: "bonde", fields: ["betaling_klar"], filters: { id: bonde_id } }),
  ])
  const ute = droppene
    .filter((d) => UTE.includes(d.dropp.status))
    .sort((a, b) => UTE.indexOf(a.dropp.status) - UTE.indexOf(b.dropp.status) || a.dropp.navn.localeCompare(b.dropp.navn, "nb"))
  const igjen = await lesIgjenForDropp(container, ute.map((d) => d.dropp.id))

  // Salget: måneden og året regnes i norsk tid.
  const maneder = Array.from({ length: 12 }, (_, i) => {
    const [aar, mnd] = idag.split("-").map(Number)
    const d = new Date(Date.UTC(aar, mnd - 12 + i, 1))
    return d.toISOString().slice(0, 7)
  })
  const perManed = new Map(maneder.map((m) => [m, tom()]))
  const salg = { i_ar: tom(), siste_30: tom(), forrige_30: tom() }
  const alle = droppene.flatMap((d) => d.ordre).filter((o) => o.status !== "refundert")
  for (const o of alle) {
    const alder = naTid.getTime() - new Date(o.dato).getTime()
    const m = iOslo(new Date(o.dato)).dato.slice(0, 7)
    if (m.slice(0, 4) === idag.slice(0, 4)) {
      legg(salg.i_ar, o)
    }
    if (alder < 30 * DAG) {
      legg(salg.siste_30, o)
    } else if (alder < 60 * DAG) {
      legg(salg.forrige_30, o)
    }
    const rad = perManed.get(m)
    if (rad) {
      legg(rad, o)
    }
  }

  const perDropp = droppene
    .map((d) => ({
      handle: d.dropp.handle,
      navn: d.dropp.navn,
      a_pakke: d.ordre.filter((o) => o.status === "betalt").length,
      a_sende: d.ordre.filter((o) => o.status === "pakket").length,
    }))
    .filter((d) => d.a_pakke || d.a_sende)
    .sort((a, b) => b.a_pakke + b.a_sende - (a.a_pakke + a.a_sende))

  // Vurderingene: én per vurdering, den offentlige omtalen. Ulest er den når tilbakemeldingen til bonden er ny.
  const omtaler = vurderinger.vurderinger.filter((v) => v.slag === "omtale")
  const ulest = new Set(vurderinger.vurderinger.filter((v) => v.ny).map((v) => v.vurdering_id))

  const kommende = hendelser
    // Én rad per hendelse, med den neste gangen fra i dag. En ukentlig hendelse skal ikke fylle hele listen.
    .flatMap((h) => {
      const dato = ganger(h, idag, omEttAar)[0]
      return dato
        ? [
            {
              hendelse_id: h.id,
              tittel: h.tittel,
              type: h.type,
              dato,
              gjentas: h.gjentas,
              fra: h.fra ?? null,
              til: h.til ?? null,
              pameldte: h.pamelding === "her" ? (h.pameldte[dato] ?? 0) : null,
              plasser: h.plasser ?? null,
            },
          ]
        : []
    })
    .sort((a, b) => a.dato.localeCompare(b.dato) || (a.fra ?? "").localeCompare(b.fra ?? ""))
    .slice(0, KOMMENDE)

  return {
    na: naTid.toISOString(),
    valuta: VALUTA,
    salg: {
      ...salg,
      per_maned: maneder.map((m) => ({ maned: m, sum: perManed.get(m)!.sum, ordre: perManed.get(m)!.ordre })),
    },
    gjor_na: {
      a_pakke: perDropp.reduce((sum, d) => sum + d.a_pakke, 0),
      a_sende: perDropp.reduce((sum, d) => sum + d.a_sende, 0),
      per_dropp: perDropp,
      nye_foresporsler: foresporsler.filter((f) => f.status === "sendt").length,
      uleste_samtaler: innboks.uleste_samtaler,
      uleste_vurderinger: vurderinger.nye,
      soknader_a_rette: soknader.filter((s) => s.status === "rettes").length,
      koble_stripe: stripeErPa() && !betaling.data[0]?.betaling_klar,
    },
    ute: ute.map((d) => {
      const solgte = d.ordre.filter((o) => o.status !== "refundert")
      // Solgt per sort, med pakkenes innhold regnet med. «totalt» er det som ble lagt ut: solgt og det som er igjen.
      // Lageret i Medusa minker når en bestilling sendes, så det alene er ikke det hun la ut.
      const solgt = new Map(plukkliste({ dropp: d.dropp, ordre: d.ordre }, d.varer).map((r) => [r.navn, r.totalt]))
      const sorter = d.varer
        .filter((v) => v.type === "sort")
        .map((v) => {
          const rest = igjen.get(v.id) ?? 0
          return { navn: v.navn, totalt: (solgt.get(v.navn) ?? 0) + rest, igjen: rest }
        })
        .sort((a, b) => a.igjen - b.igjen || a.navn.localeCompare(b.navn, "nb"))
      return {
        handle: d.dropp.handle,
        navn: d.dropp.navn,
        status: d.dropp.status,
        frist_at: d.dropp.frist_at ? iso(d.dropp.frist_at) : null,
        stenger_at: d.dropp.stenger_at ? iso(d.dropp.stenger_at) : null,
        fase: fase(d.dropp),
        sendes: d.dropp.sendes,
        plugger_totalt: sorter.reduce((sum, s) => sum + s.totalt, 0),
        plugger_solgt: solgte.reduce((sum, o) => sum + o.plugger, 0),
        plugger_igjen: sorter.reduce((sum, s) => sum + s.igjen, 0),
        ordre: solgte.length,
        sum: kr(solgte.reduce((sum, o) => sum + o.sum, 0)),
        sorter,
      }
    }),
    kommende,
    innboks: innboks.innboks,
    vurderinger: {
      snitt: vurderinger.snitt,
      antall: vurderinger.antall,
      siste: omtaler.slice(0, SISTE).map((v) => ({
        id: v.vurdering_id,
        stjerner: v.stjerner,
        tekst: kort(v.tekst ?? ""),
        dato: iso(v.dato),
        lest: !ulest.has(v.vurdering_id),
        gjelder: v.gjelder_navn,
      })),
    },
    folgere,
  }
}
