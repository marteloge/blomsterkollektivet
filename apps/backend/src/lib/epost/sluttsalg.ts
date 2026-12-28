import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability, MathBN, QueryContext } from "@medusajs/framework/utils"
import { VALUTA } from "../butikk"
import { fase } from "../fase"
import { sluttpris } from "../rabattkode"
import { tekst } from "../tekster"
import { droppsti, locale, type Epostdel } from "../varsel"
import { lesBlomster, type Blomst } from "./bilder"
import {
  blomster,
  bunn,
  dokument,
  fakta,
  kodeboks,
  knapp,
  kroner,
  ordretabell,
  tittel,
  topp,
  avsnitt,
  ikkeSvar,
  type Inline,
  type Lenke,
} from "./oppsett"
import type { Eposttema } from "./tema"

// E-POSTEN MED RABATTKODEN I SLUTTSALGET (docs/epost.md «Sluttsalget: rabattkoden på e-post», skissen
// design/blaatrykk/epost-sluttsalg.html). To varianter av samme e-post:
//   til kjøperne:  sendt av src/workflows/dropp/send-rabattkode.ts. Knappen legger til på bestillingen, med koden.
//   til følgerne:  sendt av src/workflows/folging/send.ts, med følgernes avmelding. Knappen går til droppet med ?kode=.
// Hvem som får den, står i src/lib/kjopervarsel.ts. Hilsenen fra bonden (Pro) kommer med siden «E-poster».

export type Sluttsalgsort = { navn: string; igjen: number; pris: number; med_kode: number }

export type Sluttsalg = {
  kode: { id: string; kode: string; prosent: number; hvem: string }
  dropp: { id: string; navn: string; handle: string; stenger_at: Date; frakt: number }
  bonde: { id: string; handle: string; merke: string }
  // Sortene i rabatten som har noe igjen nå, i rekkefølgen i droppet.
  sorter: Sluttsalgsort[]
  // De samme sortene med hode, til blomsterflaten. Tom når bryteren for blomsterbildene er av.
  blomster: Blomst[]
}

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

// Det e-posten trenger om koden. Null når den ikke skal sendes lenger: koden er stoppet eller borte, eller droppet er
// ikke i sluttsalget nå. Lest én gang per utsending, så antallet er det som var igjen da e-posten ble laget.
export async function lesSluttsalg(container: MedusaContainer, rabattkode_id: string, na = Date.now()): Promise<Sluttsalg | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: koder } = await query.graph({
    entity: "rabattkode",
    fields: ["id", "kode", "prosent", "hvem", "stoppet_at", "dropp.id"],
    filters: { id: rabattkode_id },
  })
  const kode = koder[0]
  if (!kode?.dropp || kode.stoppet_at) {
    return null
  }
  const { data: droppene } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "navn", "status", "frist_at", "stenger_at", "frakt", "bonde.id", "bonde.handle", "bonde.merke",
      "varer.id", "varer.type", "varer.rekkefolge", "varer.med_i_rabatt", "varer.product.id", "varer.product.title",
      "varer.product.variants.id", "varer.product.sales_channels.id",
    ],
    filters: { id: kode.dropp.id },
  })
  const dropp = droppene[0]
  if (!dropp?.bonde || !dropp.stenger_at || fase(dropp, na) !== "sluttsalg") {
    return null
  }
  const varer = dropp.varer
    .flatMap((v) => {
      const variant = v?.product?.variants?.[0]
      return v?.product && variant && v.type === "sort" && v.med_i_rabatt
        ? [{ id: v.id, rekkefolge: v.rekkefolge, produkt: v.product.id, navn: v.product.title, variant: variant.id, kanal: v.product.sales_channels?.[0]?.id ?? null }]
        : []
    })
    .sort((a, b) => a.rekkefolge - b.rekkefolge)
  const { data: produkter } = varer.length
    ? await query.graph({
        entity: "product",
        fields: ["id", "variants.calculated_price.calculated_amount"],
        filters: { id: varer.map((v) => v.produkt) },
        context: { variants: { calculated_price: QueryContext({ currency_code: VALUTA }) } },
      })
    : { data: [] }
  // Prisen regnes ut av Medusa og står ikke i typen til varianten.
  type Variant = { calculated_price?: { calculated_amount: BigNumberInput | null } | null }
  const pris = new Map(produkter.map((p) => [p.id, tall((p.variants[0] as Variant | undefined)?.calculated_price?.calculated_amount)]))
  const igjen = new Map<string, number>()
  for (const kanal of new Set(varer.flatMap((v) => (v.kanal ? [v.kanal] : [])))) {
    const tilgjengelig = await getVariantAvailability(query, {
      variant_ids: varer.filter((v) => v.kanal === kanal).map((v) => v.variant),
      sales_channel_id: kanal,
    })
    for (const [id, a] of Object.entries(tilgjengelig)) {
      igjen.set(id, a?.availability ?? 0)
    }
  }
  const medIgjen = varer.filter((v) => (igjen.get(v.variant) ?? 0) > 0 && (pris.get(v.produkt) ?? 0) > 0)
  return {
    blomster: await lesBlomster(container, { varer: medIgjen.map((v) => v.id) }),
    kode: { id: kode.id, kode: kode.kode, prosent: kode.prosent, hvem: kode.hvem },
    dropp: {
      id: dropp.id,
      navn: dropp.navn,
      handle: dropp.handle,
      stenger_at: new Date(dropp.stenger_at),
      frakt: tall(dropp.frakt),
    },
    bonde: { id: dropp.bonde.id, handle: dropp.bonde.handle, merke: dropp.bonde.merke },
    sorter: medIgjen.map((v) => {
      const listepris = pris.get(v.produkt) ?? 0
      return { navn: v.navn, igjen: igjen.get(v.variant) ?? 0, pris: listepris, med_kode: sluttpris(listepris, 0, kode.prosent) }
    }),
  }
}

// Prosenttegnet og «nr.» skal ikke stå alene på en ny linje.
const hel = (s: string) => s.replace(/ %/g, "\u00a0%").replace(/nr\. /g, "nr.\u00a0")

// «Søndag 14. februar 2027 kl. 23.59», i norsk tid. Norsk og dansk skriver klokkeslettet med punktum.
function gjelderTil(sprak: string, tid: Date) {
  const s = new Intl.DateTimeFormat(locale(sprak), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Oslo",
  }).format(tid)
  const ut = (sprak === "nb" || sprak === "da" ? s.replace(/(\d{2}):(\d{2})/, "$1.$2") : s).replace(/kl\. /, "kl.\u00a0")
  return ut.charAt(0).toUpperCase() + ut.slice(1)
}

const kortDato = (sprak: string, tid: Date) =>
  new Intl.DateTimeFormat(locale(sprak), { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Oslo" }).format(tid)

// Delene som er like for kjøpere og følgere.
function felles(s: Sluttsalg, sprak: string) {
  const v = { dropp: s.dropp.navn, merke: s.bonde.merke, prosent: s.kode.prosent, kode: s.kode.kode }
  const rader: { navn: string; verdi: string }[] = [
    { navn: tekst(sprak, "epost.sluttsalg.gjelderTil"), verdi: gjelderTil(sprak, s.dropp.stenger_at) },
    { navn: tekst(sprak, "epost.sluttsalg.bindende"), verdi: tekst(sprak, "epost.sluttsalg.bindendeTekst") },
  ]
  return {
    v,
    overlinje: tekst(sprak, "epost.sluttsalg.overlinje", v),
    tittel: hel(tekst(sprak, "epost.sluttsalg.tittel", v)),
    kode: {
      overlinje: tekst(sprak, "epost.sluttsalg.kode"),
      kode: s.kode.kode,
      tekst: hel(tekst(sprak, "epost.sluttsalg.kodeTekst", v)),
    },
    igjen: s.sorter.length
      ? {
          tittel: tekst(sprak, "epost.sluttsalg.igjenTittel"),
          linjer: s.sorter.map((sort) => ({
            navn: sort.navn,
            detalj: tekst(sprak, "epost.sluttsalg.igjen", { antall: sort.igjen, pris: kroner(sprak, sort.pris) }),
            belop: kroner(sprak, sort.med_kode),
          })),
          merknad: tekst(sprak, "epost.sluttsalg.igjenMerknad"),
        }
      : null,
    fakta: rader,
  }
}

export type Ferdigepost = { emne: string; html: string; tekst: string }

// TIL EN KJØPER. lenke legger til på bestillingen med koden, av slår av e-post om droppet med ett trykk, og skriv er
// samtalen på bestillingen (svar på e-posten kommer ikke fram).
export function sluttsalgTilKjoper(
  s: Sluttsalg,
  {
    sprak,
    tema,
    nummer,
    lenke,
    av,
    skriv,
    butikk,
  }: { sprak: string; tema: Eposttema; nummer: string; lenke: string; av: string | null; skriv: string; butikk: string }
): Ferdigepost {
  const f = felles(s, sprak)
  const emne = hel(tekst(sprak, "epost.sluttsalg.emneKjoper", f.v))
  const bunnlenker: Lenke[] = [
    ...(av ? [{ href: av, tekst: tekst(sprak, "epost.sluttsalg.av", f.v) }] : []),
    { href: `${butikk}/personvern`, tekst: tekst(sprak, "epost.sluttsalg.personvern") },
  ]
  const { html, tekst: tekstutgave } = dokument(
    tema,
    {
      sprak,
      emne,
      forhandstekst: tekst(sprak, "epost.sluttsalg.forhandKjoper", { kode: s.kode.kode, dato: kortDato(sprak, s.dropp.stenger_at) }),
    },
    [
      blomster(s.blomster),
      topp(),
      tittel({ overlinje: f.overlinje, tittel: f.tittel }),
      avsnitt([hel(tekst(sprak, "epost.sluttsalg.tekstKjoper", { ...f.v, nummer }))]),
      kodeboks(f.kode),
      f.igjen && ordretabell(f.igjen),
      fakta(f.fakta),
      knapp({ href: lenke, tekst: tekst(sprak, "epost.sluttsalg.knappKjoper") }),
      bunn({
        fordi: [tekst(sprak, "epost.sluttsalg.fordiKjoper", f.v)],
        ikkeSvar: ikkeSvar(sprak, s.bonde.merke, skriv),
        lenker: bunnlenker,
        signatur: tekst(sprak, "epost.bunn.signatur"),
      }),
    ]
  )
  return { emne, html, tekst: tekstutgave }
}

// Lenken følgerne får: droppet, med koden lagt på brettet.
export const sluttsalgLenke = (s: Sluttsalg, butikk: string) =>
  `${butikk}${droppsti(s.bonde.handle, s.dropp.handle)}?kode=${encodeURIComponent(s.kode.kode)}`

// TIL EN FØLGER, som egen e-post. av, velg, fordi og ikkeSvar er følgernes, som i de andre e-postene om det hun følger.
export function sluttsalgTilFolger(
  s: Sluttsalg,
  {
    sprak,
    tema,
    av,
    velg,
    fordi,
    ikkeSvar: enveis,
    butikk,
  }: { sprak: string; tema: Eposttema; av: Lenke; velg: Lenke; fordi: string; ikkeSvar: Inline | null; butikk: string }
): Ferdigepost {
  const f = felles(s, sprak)
  const emne = hel(tekst(sprak, "epost.sluttsalg.emneFolger", f.v))
  const { html, tekst: tekstutgave } = dokument(
    tema,
    {
      sprak,
      emne,
      forhandstekst: tekst(sprak, "epost.sluttsalg.forhandFolger", { kode: s.kode.kode, dato: kortDato(sprak, s.dropp.stenger_at) }),
      lenker: [velg, { href: av.href, tekst: tekst(sprak, "epost.folg.meldAv") }],
    },
    [
      blomster(s.blomster),
      topp(),
      tittel({ overlinje: f.overlinje, tittel: f.tittel }),
      avsnitt([hel(tekst(sprak, "epost.sluttsalg.tekstFolger", f.v))]),
      kodeboks(f.kode),
      f.igjen && ordretabell(f.igjen),
      fakta([
        ...f.fakta,
        { navn: tekst(sprak, "epost.folg.fakta.frakt"), verdi: tekst(sprak, "epost.folg.kroner", { belop: s.dropp.frakt }) },
      ]),
      knapp({ href: sluttsalgLenke(s, butikk), tekst: tekst(sprak, "epost.sluttsalg.knappFolger") }),
      bunn({ fordi: [fordi], ikkeSvar: enveis, lenker: [av, velg], signatur: tekst(sprak, "epost.bunn.signatur") }),
    ]
  )
  return { emne, html, tekst: tekstutgave }
}

// SOM DEL AV EN SAMLET E-POST til en følger (ukesamlingen, eller flere ting om samme bonde samme dag). Uten
// kodeboksen og sortene: koden og prosenten står i teksten og faktaene, og knappen går til droppet med koden.
export function sluttsalgDel(s: Sluttsalg, sprak: string, butikk: string): { emne: string; del: Omit<Epostdel, "av"> } {
  const f = felles(s, sprak)
  return {
    emne: hel(tekst(sprak, "epost.sluttsalg.emneFolger", f.v)),
    del: {
      overlinje: f.overlinje,
      tittel: f.tittel,
      avsnitt: [hel(tekst(sprak, "epost.sluttsalg.tekstFolger", f.v))],
      fakta: [{ navn: f.kode.overlinje, verdi: s.kode.kode }, ...f.fakta],
      lenke: { href: sluttsalgLenke(s, butikk), tekst: tekst(sprak, "epost.sluttsalg.knappFolger") },
      merknad: f.kode.tekst,
    },
  }
}
