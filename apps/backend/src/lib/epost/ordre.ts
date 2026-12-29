import type { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { harSluttsalg } from "../fase"
import { lesBestilling, type Ordre } from "../kassevisning"
import { avmeldingForKjoper } from "../kjopervarsel"
import { tekst } from "../tekster"
import { butikkLenke, droppsti, locale, merkene, sendEpost } from "../varsel"
import { lesBlomster } from "./bilder"
import {
  avsnitt,
  beskjed,
  ikkeSvar,
  boks,
  bunn,
  dokument,
  fakta,
  hilsen,
  knapp,
  kroner,
  lenker,
  ordretabell,
  selger,
  testmerke,
  tittel,
  topp,
  type Faktum,
  type Inline,
  type Kloss,
  type Lenke,
  type Ordrelinje,
  type Sumlinje,
} from "./oppsett"
import { fraBonden, KOLLEKTIVET, lesBondetema, type Avsender, type Eposttema } from "./tema"

// E-POSTENE OM EN BESTILLING (docs/epost.md del 3, skissene design/blaatrykk/epost-kvittering-*.html, epost-sendt.html,
// epost-refusjon.html og epost-ny-bestilling.html). Det kunden får, er på språket hun bestilte på (ordre.metadata.sprak),
// i bondens tema, fra «{merke} via Blomsterkollektivet» på adressen som ikke tar imot svar, og bunnen lenker til
// samtalen på bestillingen («Skriv til {merke}»). Det bonden får, er på hennes språk og i
// vårt utseende. Alle bygges av klossene i src/lib/epost/oppsett.ts, som escaper alt kunder og bønder har skrevet.
// En e-post som ikke kommer fram, stopper ingenting: ordren er lagt inn, og kvitteringen står i butikken.
//
// Merverdiavgiften og «MVA» står bare når selgeren var registrert i Merverdiavgiftsregisteret da kunden bestilte
// (selger.mva_registrert). Testmerket står øverst og først i emnet når betalingen er en test.

type Kunden = { tema: Eposttema; avsender: Avsender; merke: string }

// Temaet og avsenderen for det kunden får om bestillingen.
async function kunden(container: MedusaContainer, o: Ordre): Promise<Kunden> {
  const merke = o.selger?.merke ?? ""
  const lest = o.selger?.handle ? await lesBondetema(container, { handle: o.selger.handle }) : null
  return {
    tema: lest?.tema ?? KOLLEKTIVET,
    avsender: fraBonden(o.sprak, { merke }),
    merke,
  }
}

const testEmne = (o: Ordre, emne: string) => (o.test ? `Test: ${emne}` : emne)
const test = (sprak: string, o: Ordre) => (o.test ? testmerke(tekst(sprak, "epost.ordre.test")) : null)

const kvitteringslenke = (container: MedusaContainer, o: Ordre) =>
  butikkLenke(container, `/bestilling/${o.id}?nokkel=${encodeURIComponent(o.nokkel ?? "")}`)

// Lenken som gjør brettet kunden har i droppet, til et tillegg til bestillingen, eller lager et nytt brett til det
// (apps/storefront/src/app/(butikk)/bestilling/[id]/legg-til/route.ts). Uten ny frakt, se src/lib/tillegg.ts.
const leggTilLenke = (container: MedusaContainer, o: Ordre) =>
  butikkLenke(container, `/bestilling/${o.id}/legg-til?nokkel=${encodeURIComponent(o.nokkel ?? "")}`)

// «lørdag 13. februar 2027», i norsk tid. klokke: med «kl. 23.59».
const dato = (sprak: string, tid: Date | string, klokke = false) =>
  new Intl.DateTimeFormat(locale(sprak), {
    weekday: klokke ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(klokke ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Europe/Oslo",
  }).format(new Date(tid))

// Bøndene droppet er fra, hovedbonden (selgeren) først: «Blom i vase og Blomster i Byen». Det som sier hvem kunden
// handler av, nevner bare hovedbonden, som er selgeren.
const fraBondene = (sprak: string, o: Ordre) =>
  merkene(sprak, [...(o.selger ? [o.selger] : []), ...o.dropp.medbonder])

const kundenavn = (o: Ordre) => (o.adresse ? `${o.adresse.fornavn} ${o.adresse.etternavn}`.trim() : "")

const antallTekst = (sprak: string, l: Ordre["linjer"][number]) =>
  l.type === "pakke"
    ? tekst(sprak, "epost.ordre.pakker", { antall: l.antall, plugger: l.plugger })
    : tekst(sprak, "epost.ordre.plugger", { antall: l.antall })

// Pris per plugg eller pakke når alle kostet det samme: «6 plugger × 37,00 kr».
const detalj = (sprak: string, l: Ordre["linjer"][number]) =>
  l.antall > 1 ? `${antallTekst(sprak, l)} × ${kroner(sprak, l.sum / l.antall)}` : antallTekst(sprak, l)

// «598,50 kr med Visa som slutter på 0007», eller «598,50 kr med Apple Pay». Uten kort (den manuelle
// testbetalingen): bare beløpet.
function betalt(sprak: string, o: Pick<Ordre, "betaling">, belop: number) {
  const sum = kroner(sprak, belop)
  const b = o.betaling
  if (b?.mate !== "kort") {
    return sum
  }
  if (b.lommebok) {
    return tekst(sprak, "epost.kvittering.medLommebok", { belop: sum, lommebok: b.lommebok })
  }
  return b.merke && b.siste4
    ? tekst(sprak, "epost.kvittering.medKort", { belop: sum, merke: b.merke, siste4: b.siste4 })
    : tekst(sprak, "epost.kvittering.medKortUtenMerke", { belop: sum })
}

// Blomsterhodet til hver vare i ordrene, til linjene i tabellen. Tomt når bryteren for blomsterbildene er av.
type Hoder = Map<string, string>
const lesHoder = async (container: MedusaContainer, ...ordrer: Ordre[]): Promise<Hoder> =>
  new Map(
    (await lesBlomster(container, { varer: ordrer.flatMap((o) => o.linjer.map((l) => l.vare_id)) })).map((b) => [b.vare_id, b.bilde])
  )
const hodet = (hoder: Hoder, l: Ordre["linjer"][number]) => (l.vare_id ? hoder.get(l.vare_id) ?? null : null)

// ORDRETABELLEN: hver sort med hodet sitt, summen av pluggene, mengderabatten og rabattkoden hver for seg, frakten,
// totalen og merverdiavgiften når selgeren er registrert. Beløpene er Medusas. tillegg: frakten står som «sendes i
// samme pakke».
function tabell(
  sprak: string,
  o: Ordre,
  { tittel: overskrift, tillegg = false, hoder }: { tittel: string; tillegg?: boolean; hoder: Hoder }
) {
  const mengde = o.sum.rabatt - o.rabattkoder.reduce((s, k) => s + k.belop, 0)
  const summer: Sumlinje[] = [
    { navn: tekst(sprak, "epost.ordre.varer", { antall: o.plugger }), belop: kroner(sprak, o.sum.varer) },
    ...(mengde > 0.004
      ? [
          {
            navn: o.mengderabatt
              ? tekst(sprak, "epost.kvittering.mengderabatt", { prosent: o.mengderabatt.prosent })
              : tekst(sprak, "epost.ordre.rabatt"),
            belop: kroner(sprak, -mengde),
          },
        ]
      : []),
    ...o.rabattkoder.map((k) => ({
      navn: tekst(sprak, "epost.kvittering.rabattkode", { kode: k.kode, prosent: k.prosent }),
      belop: kroner(sprak, -k.belop),
    })),
    {
      navn: o.henting
        ? tekst(sprak, "epost.ordre.hentesHos", { navn: o.henting.navn })
        : tekst(sprak, tillegg ? "epost.kvittering.fraktTillegg" : "epost.ordre.frakt"),
      belop: kroner(sprak, o.sum.frakt),
    },
  ]
  return ordretabell({
    tittel: overskrift,
    linjer: o.linjer.map(
      (l): Ordrelinje => ({ navn: l.navn, detalj: detalj(sprak, l), belop: kroner(sprak, l.sum), bilde: hodet(hoder, l) })
    ),
    summer,
    total: { navn: tekst(sprak, "epost.kvittering.totalt"), belop: kroner(sprak, o.sum.total) },
    mva: o.selger?.mva_registrert ? { navn: tekst(sprak, "epost.kvittering.mva"), belop: kroner(sprak, o.sum.mva) } : null,
  })
}

// Det som er i pakken, uten priser («Pakken er sendt», og hele pakken i tillegget til bonden).
const innhold = (o: Ordre, overskrift: string, sprak: string, hoder: Hoder) =>
  ordretabell({
    tittel: overskrift,
    linjer: o.linjer.map((l) => ({ navn: l.navn, belop: antallTekst(sprak, l), bilde: hodet(hoder, l) })),
  })

// «Sendes til» med kundens adresse, eller «Hentes hos» med hentestedet når kunden henter selv (src/lib/hentested.ts).
// Adressen på bestillingen er da stedets. Kunden får merknaden og regelen om når det må hentes. Bonden får navnet og
// telefonen til den som henter.
function adresse(sprak: string, o: Ordre, { kunden = true } = {}): Kloss | null {
  if (!o.adresse) {
    return null
  }
  const h = o.henting
  const sted = h ? [h.adresse, `${h.postnummer} ${h.poststed}`.trim()] : [o.adresse.adresse, `${o.adresse.postnummer} ${o.adresse.poststed}`.trim()]
  const navnOgSted = [kundenavn(o), ...sted, ...(o.adresse.telefon ? [o.adresse.telefon] : [])].join("\n")
  if (!h) {
    return boks({ tittel: tekst(sprak, "epost.ordre.sendesTil"), tekster: [navnOgSted] })
  }
  return boks({
    tittel: tekst(sprak, "epost.ordre.hentesHos", { navn: h.navn }),
    tekster: kunden
      ? [sted.join("\n"), ...(h.merknad ? [h.merknad] : []), tekst(sprak, "epost.ordre.hentes.regel")]
      : [navnOgSted],
  })
}

// AVBESTILLINGEN etter fasen da kunden betalte (lagret på ordren, src/lib/kasse.ts). Før fristen: gratis til fristen.
// I sluttsalget: bindende. Et tillegg i sluttsalget er bindende selv om bestillingen før fristen kan avbestilles.
function avbestilling(sprak: string, o: Ordre, merke: string, tillegg = false): Kloss {
  const forklaring =
    o.fase === "sluttsalg"
      ? tekst(sprak, tillegg ? "epost.kvittering.avbestillTilleggSluttsalg" : "epost.kvittering.avbestillSluttsalg")
      : o.frist_at
        ? tekst(sprak, "epost.kvittering.avbestillFrist", { frist: dato(sprak, o.frist_at, true), merke })
        : tekst(sprak, "epost.kvittering.avbestillUtenFrist", { merke })
  return boks({
    tittel: tekst(sprak, "epost.kvittering.avbestilling"),
    tekster: [forklaring, tekst(sprak, "epost.kvittering.angrerett")],
  })
}

// SELGEREN slik hun sto i profilen da kunden bestilte. «MVA» etter organisasjonsnummeret når hun er registrert.
function selgeren(sprak: string, o: Ordre, merknad?: string): Kloss | null {
  const s = o.selger
  if (!s) {
    return null
  }
  const sted = [s.adresse, [s.postnummer, s.poststed].filter(Boolean).join(" ")].filter(Boolean).join(", ")
  const rader: [string, Inline | null][] = [
    [tekst(sprak, "epost.ordre.selger.navn"), s.merke],
    [tekst(sprak, "epost.ordre.selger.foretak"), s.firmanavn],
    [tekst(sprak, "epost.ordre.selger.orgnr"), s.orgnr ? `${s.orgnr}${s.mva_registrert ? " MVA" : ""}` : null],
    [tekst(sprak, "epost.ordre.selger.adresse"), sted || null],
    [tekst(sprak, "epost.ordre.selger.epost"), s.epost ? { href: `mailto:${s.epost}`, tekst: s.epost } : null],
  ]
  return selger({
    tittel: tekst(sprak, "epost.ordre.selger.tittel"),
    rader: rader.flatMap(([navn, verdi]): Faktum[] => (verdi ? [{ navn, verdi }] : [])),
    merknad: merknad ?? tekst(sprak, "epost.kvittering.selgerTekst", { merke: s.merke }),
  })
}

const skrivTil = (container: MedusaContainer, o: Ordre, merke: string): Lenke => ({
  href: `${kvitteringslenke(container, o)}#skriv`,
  tekst: tekst(o.sprak, "epost.samtale.skrivTil", { merke }),
})

// Svar kommer ikke fram. Hun skriver til bonden i samtalen på bestillingen.
const enveis = (container: MedusaContainer, o: Ordre, merke: string) =>
  ikkeSvar(o.sprak, merke, skrivTil(container, o, merke).href)

// Bunnen i det kunden får om bestillingen: hvorfor, at svar ikke kommer fram, vilkårene og personvernet.
const bunnen = (container: MedusaContainer, o: Ordre, merke: string, fordi: Inline[]) =>
  bunn({
    fordi,
    ikkeSvar: enveis(container, o, merke),
    lenker: [
      { href: butikkLenke(container, "/vilkar"), tekst: tekst(o.sprak, "epost.kvittering.kjopsvilkar") },
      { href: butikkLenke(container, "/personvern"), tekst: tekst(o.sprak, "epost.kvittering.personvern") },
    ],
    signatur: tekst(o.sprak, "epost.bunn.signatur"),
  })

async function tilKunden(
  container: MedusaContainer,
  hendelse: string,
  o: Ordre,
  k: Kunden,
  e: { emne: string; html: string; tekst: string },
  ekstra: { nokkel?: string; headers?: Record<string, string> } = {}
) {
  if (!o.epost) {
    return
  }
  await sendEpost(container, hendelse, { til: [o.epost], ...e, ...k.avsender, ...ekstra })
}

// KVITTERINGEN til kunden (docs/epost.md, «Kvitteringen»).
export async function sendKvittering(container: MedusaContainer, o: Ordre) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const [k, hoder] = await Promise.all([kunden(container, o), lesHoder(container, o)])
  const emne = testEmne(o, tekst(sprak, "epost.kvittering.emne", { nummer: o.nummer, merke: k.merke }))
  const navn = o.adresse?.fornavn?.trim()
  const epost = dokument(
    k.tema,
    {
      sprak,
      emne,
      forhandstekst: tekst(sprak, "epost.kvittering.forhand", {
        belop: kroner(sprak, o.sum.total),
        dropp: o.dropp.navn,
        sendes: o.dropp.sendes,
      }),
    },
    // Ingen bonde øverst: det hun betalte, står først, og bonden står med bildet sitt ved selgeren.
    [
      test(sprak, o),
      tittel({
        overlinje: tekst(sprak, "epost.kvittering.overlinje"),
        tittel: navn ? tekst(sprak, "epost.kvittering.tittel", { navn }) : tekst(sprak, "epost.ordre.kunde.tittel"),
      }),
      avsnitt([tekst(sprak, "epost.kvittering.tekst", { merke: k.merke, dropp: o.dropp.navn })]),
      fakta([
        { navn: tekst(sprak, "epost.kvittering.bestilling"), verdi: tekst(sprak, "epost.kvittering.nummer", { nummer: o.nummer }) },
        { navn: tekst(sprak, "epost.kvittering.dato"), verdi: dato(sprak, o.lagt_inn) },
        { navn: tekst(sprak, "epost.kvittering.betalt"), verdi: betalt(sprak, o, o.sum.total) },
        { navn: tekst(sprak, o.henting ? "epost.kvittering.hentes" : "epost.kvittering.sendes"), verdi: o.dropp.sendes },
      ]),
      // Har droppet flere bønder, sier overskriften hvem det er fra. Selgeren, som står ellers, er hovedbonden alene.
      tabell(sprak, o, {
        tittel: o.dropp.medbonder.length
          ? tekst(sprak, "epost.ordre.bestilt", { dropp: o.dropp.navn, merke: fraBondene(sprak, o) })
          : tekst(sprak, "epost.kvittering.kjopt"),
        hoder,
      }),
      avbestilling(sprak, o, k.merke),
      adresse(sprak, o),
      knapp({ href: kvitteringslenke(container, o), tekst: tekst(sprak, "epost.kvittering.knapp") }),
      lenker([
        ...(o.status === "betalt" && o.dropp_apent
          ? [{ href: leggTilLenke(container, o), tekst: tekst(sprak, "epost.ordre.leggTil") }]
          : []),
        skrivTil(container, o, k.merke),
        { href: `${kvitteringslenke(container, o)}#vilkar`, tekst: tekst(sprak, "epost.kvittering.vilkar") },
      ]),
      selgeren(sprak, o),
      bunnen(container, o, k.merke, [tekst(sprak, "epost.kvittering.fordi")]),
    ]
  )
  await tilKunden(container, "kvittering for bestilling", o, k, { emne, ...epost })
}

// Til kunden: kvitteringen for et tillegg til bestillingen hun alt har i droppet (src/lib/tillegg.ts). Det hun la
// til og betalte nå, med sitt eget kort, og en kort oversikt over hele bestillingen.
export async function sendTilleggKvittering(container: MedusaContainer, tillegg: Ordre, hele: Ordre) {
  if (!tillegg.epost) {
    return
  }
  const sprak = tillegg.sprak
  const [k, hoder] = await Promise.all([kunden(container, hele), lesHoder(container, tillegg)])
  const emne = testEmne(tillegg, tekst(sprak, "epost.kvittering.tilleggEmne", { nummer: hele.nummer, merke: k.merke }))
  const forste = tekst(sprak, "epost.ordre.tillegg.tekst", { merke: k.merke, dropp: hele.dropp.navn })
  const epost = dokument(k.tema, { sprak, emne, forhandstekst: forste }, [
    test(sprak, tillegg),
    tittel({ overlinje: tekst(sprak, "epost.kvittering.overlinje"), tittel: tekst(sprak, "epost.ordre.tillegg.tittel") }),
    avsnitt([forste]),
    fakta([
      {
        navn: tekst(sprak, "epost.kvittering.bestilling"),
        verdi: tekst(sprak, "epost.kvittering.tilleggNummer", { tillegg: tillegg.nummer, nummer: hele.nummer }),
      },
      { navn: tekst(sprak, "epost.kvittering.dato"), verdi: dato(sprak, tillegg.lagt_inn) },
      { navn: tekst(sprak, "epost.kvittering.betaltNa"), verdi: betalt(sprak, tillegg, tillegg.sum.total) },
    ]),
    tabell(sprak, tillegg, { tittel: tekst(sprak, "epost.ordre.tillegg.lagtTil"), tillegg: true, hoder }),
    tittel({ tittel: tekst(sprak, "epost.kvittering.hele"), niva: 2 }),
    fakta([
      { navn: tekst(sprak, "epost.kvittering.plugger"), verdi: String(hele.plugger) },
      { navn: tekst(sprak, "epost.kvittering.heleBetalt"), verdi: kroner(sprak, hele.sum.total) },
      { navn: tekst(sprak, hele.henting ? "epost.kvittering.hentes" : "epost.kvittering.sendes"), verdi: hele.dropp.sendes },
    ]),
    avbestilling(sprak, tillegg, k.merke, hele.fase !== "sluttsalg"),
    adresse(sprak, hele),
    knapp({ href: kvitteringslenke(container, tillegg), tekst: tekst(sprak, "epost.kvittering.knapp") }),
    lenker([
      skrivTil(container, tillegg, k.merke),
      { href: `${kvitteringslenke(container, tillegg)}#vilkar`, tekst: tekst(sprak, "epost.kvittering.vilkar") },
    ]),
    selgeren(sprak, tillegg),
    bunnen(container, tillegg, k.merke, [tekst(sprak, "epost.kvittering.fordi")]),
  ])
  await tilKunden(container, "kvittering for tillegg", tillegg, k, { emne, ...epost })
}

// Til kunden: bonden har betalt tilbake hele eller en del av bestillingen fra Medusa-admin (src/subscribers/refusjon.ts).
// o er ordren pengene kom fra: bestillingen eller et tillegg. Selgerblokken står, for refusjonen er dokumentasjonen på
// at salget er kreditert.
export async function sendRefusjon(
  container: MedusaContainer,
  o: Ordre,
  { belop, hel, nokkel }: { belop: number; hel: boolean; nokkel: string }
) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const k = await kunden(container, o)
  const sum = kroner(sprak, belop)
  const emne = testEmne(o, tekst(sprak, "epost.refusjon.emne", { belop: sum, merke: k.merke }))
  const forste = tekst(sprak, hel ? "epost.refusjon.hel" : "epost.refusjon.del", { merke: k.merke, nummer: o.nummer, belop: sum })
  const kort = o.betaling?.mate === "kort" ? o.betaling : null
  const epost = dokument(k.tema, { sprak, emne, forhandstekst: forste }, [
    test(sprak, o),
    tittel({ tittel: tekst(sprak, "epost.refusjon.tittel") }),
    avsnitt([forste]),
    fakta([
      { navn: tekst(sprak, "epost.refusjon.belop"), verdi: sum },
      ...(kort?.lommebok
        ? [{ navn: tekst(sprak, "epost.refusjon.kortet"), verdi: kort.lommebok }]
        : kort?.siste4
          ? [{ navn: tekst(sprak, "epost.refusjon.kortet"), verdi: tekst(sprak, "epost.refusjon.kortSlutter", { siste4: kort.siste4 }) }]
          : []),
      { navn: tekst(sprak, "epost.kvittering.dato"), verdi: dato(sprak, new Date()) },
      ...(kort ? [{ navn: tekst(sprak, "epost.refusjon.nar"), verdi: tekst(sprak, "epost.refusjon.virkedager") }] : []),
    ]),
    knapp({ href: kvitteringslenke(container, o), tekst: tekst(sprak, "epost.kvittering.knapp") }),
    lenker([skrivTil(container, o, k.merke)]),
    selgeren(sprak, o, tekst(sprak, "epost.refusjon.gjelder", { nummer: o.nummer })),
    bunnen(container, o, k.merke, [tekst(sprak, "epost.kvittering.fordiBestilling", { dropp: o.dropp.navn, merke: k.merke })]),
  ])
  await tilKunden(container, "refusjon", o, k, { emne, ...epost }, { nokkel })
}

// Til bonden: hun har betalt tilbake. Pengene trekkes fra saldoen hennes hos Stripe.
export async function sendRefusjonTilBonden(container: MedusaContainer, o: Ordre, { belop, nokkel }: { belop: number; nokkel: string }) {
  const til = bondensAdresser(o)
  if (!til.length) {
    return
  }
  const sprak = o.bonde.sprak
  const sum = kroner(sprak, belop)
  const navn = kundenavn(o)
  const tittelen = tekst(sprak, "epost.refusjon.bonde.emne", { dropp: o.dropp.navn, belop: sum, navn })
  const emne = testEmne(o, tittelen)
  await sendEpost(container, "refusjon til bonden", {
    til,
    emne,
    nokkel: `${nokkel}-bonde`,
    ...beskjed(KOLLEKTIVET, {
      sprak,
      emne,
      tittel: tittelen,
      test: o.test ? tekst(sprak, "epost.ordre.bonde.test") : null,
      tekster: [
        tekst(sprak, "epost.refusjon.bonde.tekst", { belop: sum, nummer: o.nummer, navn }),
        // En betaling uten andel (bonden er fritatt) har ingen andel som går tilbake.
        ...(o.betaling?.mate === "kort"
          ? [tekst(sprak, o.betaling.avgift_ore > 0 ? "epost.refusjon.bonde.andel" : "epost.refusjon.bonde.gebyr")]
          : []),
      ],
      knapp: bondeknapp(container, sprak, o),
      fordi: [tekst(sprak, "epost.bunn.bonde")],
    }),
  })
}

// Til kunden: hun prøvde å bestille i et dropp der e-posten alt har en åpen bestilling (src/workflows/kasse/
// forbered-kasse.ts). E-posten går til adressen bestillingen ble gjort med, og har lenken til å legge til på den.
// Høyst én hvert tiende minutt per bestilling, så ingen kan fylle innboksen hennes ved å prøve mange ganger.
const MELLOM_LENKER = 10 * 60 * 1000

// Sant når e-posten med dette merket gikk til bestillingen for kortere enn «mellom» siden. Ellers merkes den nå.
// Merket står på ordren (metadata), så det holder over omstart.
async function sendtNylig(container: MedusaContainer, order_id: string, felt: string, mellom: number) {
  const ordre = container.resolve(Modules.ORDER)
  const { metadata } = await ordre.retrieveOrder(order_id, { select: ["id", "metadata"] })
  const sist = typeof metadata?.[felt] === "string" ? Date.parse(metadata[felt] as string) : 0
  if (Date.now() - sist < mellom) {
    return true
  }
  await ordre.updateOrders([{ id: order_id, metadata: { ...(metadata ?? {}), [felt]: new Date().toISOString() } }])
  return false
}

export async function sendTilleggslenke(container: MedusaContainer, order_id: string) {
  const o = await lesBestilling(container, order_id)
  if (!o?.epost || !o.kan_legge_til || (await sendtNylig(container, o.id, "tilleggslenke_sendt_at", MELLOM_LENKER))) {
    return
  }
  const sprak = o.sprak
  const k = await kunden(container, o)
  const emne = tekst(sprak, "epost.ordre.lenke.emne", { dropp: o.dropp.navn })
  const epost = beskjed(k.tema, {
    sprak,
    emne,
    tittel: tekst(sprak, "epost.ordre.lenke.tittel", { dropp: o.dropp.navn }),
    tekster: [tekst(sprak, "epost.ordre.lenke.tekst", { dropp: o.dropp.navn, nummer: o.nummer })],
    knapp: { href: leggTilLenke(container, o), tekst: tekst(sprak, "epost.ordre.leggTil") },
    etter: [tekst(sprak, "epost.ordre.lenke.ikkeDeg")],
    fordi: [tekst(sprak, "epost.kvittering.fordiBestilling", { dropp: o.dropp.navn, merke: k.merke })],
    ikkeSvar: enveis(container, o, k.merke),
  })
  await tilKunden(container, "lenke til å legge til på bestillingen", o, k, { emne, ...epost })
}

// E-POSTENE OM AT KUNDEN KAN LEGGE TIL (src/lib/kjopervarsel.ts). Nederst står hvorfor hun får dem, og lenken som slår
// dem av (avmeldingForKjoper). Åpnet i nettleseren går lenken til kvitteringen, der hun slår av med en knapp, for
// e-postprogrammer åpner lenker på forhånd. E-postprogrammets egen knapp (List-Unsubscribe, RFC 8058) slår av med ett
// trykk. Ordre uten nøkkel får bare lenken til kvitteringen.
function varselAv(container: MedusaContainer, sprak: string, o: Ordre, merke: string) {
  const avmelding = avmeldingForKjoper(container, { id: o.id, nokkel: o.nokkel })
  return {
    bunn: bunn({
      fordi: [tekst(sprak, "epost.ordre.varsel.hvorfor", { dropp: o.dropp.navn })],
      ikkeSvar: enveis(container, o, merke),
      lenker: [
        { href: avmelding?.lenke ?? `${kvitteringslenke(container, o)}#varsel`, tekst: tekst(sprak, "epost.ordre.varsel.av") },
      ],
      signatur: tekst(sprak, "epost.bunn.signatur"),
    }),
    headers: avmelding?.headers,
  }
}

// Til kunden: bonden har lagt til sorter i droppet, eller fylt på noen som var utsolgt. Høyst én i døgnet per
// bestilling, så en bonde som lagrer flere ganger, ikke fyller innboksen.
const MELLOM_FYLT_PA = 24 * 60 * 60 * 1000

export async function sendMerLagtTil(container: MedusaContainer, o: Ordre, sorter: string[]) {
  if (!o.epost || !sorter.length || (await sendtNylig(container, o.id, "fylt_pa_varslet_at", MELLOM_FYLT_PA))) {
    return
  }
  const sprak = o.sprak
  const k = await kunden(container, o)
  const emne = tekst(sprak, "epost.ordre.fyltPa.emne", { dropp: o.dropp.navn })
  // Antallet bønder styrer verbet på engelsk («has» og «have»).
  const forste = tekst(sprak, "epost.ordre.fyltPa.tekst", {
    merke: fraBondene(sprak, o),
    bonder: o.dropp.medbonder.length + 1,
    dropp: o.dropp.navn,
  })
  const av = varselAv(container, sprak, o, k.merke)
  const epost = dokument(k.tema, { sprak, emne, forhandstekst: `${forste} ${sorter.join(", ")}` }, [
    topp(),
    tittel({ tittel: emne }),
    avsnitt([forste]),
    ordretabell({ linjer: sorter.map((navn) => ({ navn, belop: "" })) }),
    avsnitt([tekst(sprak, "epost.ordre.fyltPa.utenFrakt", { nummer: o.nummer })]),
    knapp({ href: leggTilLenke(container, o), tekst: tekst(sprak, "epost.ordre.leggTil") }),
    av.bunn,
  ])
  await tilKunden(container, "mer er lagt til i droppet", o, k, { emne, ...epost }, { headers: av.headers })
}

// Til kunden: fristen er om tre dager. Fram til da kan hun legge til på bestillingen uten ny frakt, og avbestille
// gratis. Med sluttsalg stenger ikke droppet på fristen: bestillingsfristen går ut, og det som er igjen, selges til
// droppet lukker for pakking (src/lib/fase.ts).
export async function sendStengerSnart(container: MedusaContainer, o: Ordre) {
  if (!o.epost || !o.dropp.frist_at) {
    return
  }
  const sprak = o.sprak
  const k = await kunden(container, o)
  const datoen = (tid: Date | string) =>
    new Intl.DateTimeFormat(locale(sprak), { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Oslo" }).format(
      new Date(tid)
    )
  const frist = datoen(o.dropp.frist_at)
  const stenger = harSluttsalg(o.dropp) && o.dropp.stenger_at ? datoen(o.dropp.stenger_at) : null
  const emne = tekst(sprak, stenger ? "epost.ordre.stenger.emneSluttsalg" : "epost.ordre.stenger.emne", {
    dropp: o.dropp.navn,
    dato: frist,
  })
  const av = varselAv(container, sprak, o, k.merke)
  const epost = dokument(
    k.tema,
    { sprak, emne, forhandstekst: tekst(sprak, "epost.ordre.stenger.ellers") },
    [
      topp(),
      tittel({ tittel: emne }),
      avsnitt([
        stenger
          ? tekst(sprak, "epost.ordre.stenger.tekstSluttsalg", { merke: k.merke, nummer: o.nummer, dato: frist, stenger })
          : tekst(sprak, "epost.ordre.stenger.tekst", { merke: k.merke, nummer: o.nummer, dato: frist }),
        tekst(sprak, "epost.ordre.stenger.avbestill"),
        tekst(sprak, "epost.ordre.stenger.ellers"),
      ]),
      knapp({ href: leggTilLenke(container, o), tekst: tekst(sprak, "epost.ordre.leggTil") }),
      av.bunn,
    ]
  )
  await tilKunden(container, "droppet stenger snart, til kjøperne", o, k, { emne, ...epost }, { headers: av.headers })
}

// Til kunden: pakken er sendt, med sporingsnummeret når bonden har lagt det inn (src/workflows/ordre/ordre.ts).
export async function sendPakkenErSendt(container: MedusaContainer, o: Ordre, sporingsnummer: string | null) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const [k, hoder] = await Promise.all([kunden(container, o), lesHoder(container, o)])
  const emne = tekst(sprak, "epost.ordre.sendt.emne", { merke: k.merke })
  const forste = tekst(sprak, "epost.ordre.sendt.tekst", { merke: k.merke, dropp: o.dropp.navn })
  const epost = dokument(k.tema, { sprak, emne, forhandstekst: forste }, [
    topp(),
    tittel({ tittel: tekst(sprak, "epost.sendt.tittel") }),
    avsnitt([forste]),
    fakta([
      { navn: tekst(sprak, "epost.kvittering.bestilling"), verdi: tekst(sprak, "epost.kvittering.nummer", { nummer: o.nummer }) },
      ...(sporingsnummer ? [{ navn: tekst(sprak, "epost.sendt.sporing"), verdi: sporingsnummer }] : []),
    ]),
    knapp({ href: kvitteringslenke(container, o), tekst: tekst(sprak, "epost.kvittering.knapp") }),
    innhold(o, tekst(sprak, "epost.sendt.iPakken"), sprak, hoder),
    adresse(sprak, o),
    boks({ tittel: tekst(sprak, "epost.sendt.narKommer"), tekster: [tekst(sprak, "epost.ordre.sendt.pakkUt")] }),
    avsnitt([tekst(sprak, "epost.sendt.galt", { merke: k.merke })], { liten: true }),
    lenker([skrivTil(container, o, k.merke)]),
    bunnen(container, o, k.merke, [tekst(sprak, "epost.kvittering.fordiBestilling", { dropp: o.dropp.navn, merke: k.merke })]),
  ])
  await tilKunden(container, "pakken er sendt", o, k, { emne, ...epost })
}

// Til kunden: bestillingen er klar til henting (src/workflows/ordre/ordre.ts). Stedet, adressen, merknaden,
// nummeret og regelen: hentes så fort som mulig og senest fem dager etter denne e-posten, og den som venter lenger,
// bærer risikoen selv.
export async function sendKanHentes(container: MedusaContainer, o: Ordre) {
  const h = o.henting
  if (!o.epost || !h) {
    return
  }
  const sprak = o.sprak
  const [k, hoder] = await Promise.all([kunden(container, o), lesHoder(container, o)])
  const emne = tekst(sprak, "epost.ordre.hentes.emne")
  const forste = tekst(sprak, "epost.ordre.hentes.tekst", { merke: k.merke, dropp: o.dropp.navn, navn: h.navn })
  const epost = dokument(k.tema, { sprak, emne, forhandstekst: forste }, [
    topp(),
    tittel({ tittel: emne }),
    avsnitt([forste]),
    fakta([
      { navn: tekst(sprak, "epost.kvittering.bestilling"), verdi: tekst(sprak, "epost.kvittering.nummer", { nummer: o.nummer }) },
      { navn: tekst(sprak, "epost.ordre.hentes.sted"), verdi: h.navn },
      { navn: tekst(sprak, "epost.ordre.hentes.adresse"), verdi: `${h.adresse}, ${h.postnummer} ${h.poststed}` },
    ]),
    boks({
      tittel: tekst(sprak, "epost.ordre.hentes.nar"),
      tekster: [tekst(sprak, "epost.ordre.hentes.regel"), ...(h.merknad ? [h.merknad] : [])],
    }),
    knapp({ href: kvitteringslenke(container, o), tekst: tekst(sprak, "epost.kvittering.knapp") }),
    innhold(o, tekst(sprak, "epost.sendt.iPakken"), sprak, hoder),
    avsnitt([tekst(sprak, "epost.ordre.hentes.ta")], { liten: true }),
    lenker([skrivTil(container, o, k.merke)]),
    bunnen(container, o, k.merke, [tekst(sprak, "epost.kvittering.fordiBestilling", { dropp: o.dropp.navn, merke: k.merke })]),
  ])
  await tilKunden(container, "pluggene kan hentes", o, k, { emne, ...epost })
}

// Til kunden: bonden har endret når droppet sendes (src/subscribers/sendetid-endret.ts).
export async function sendNySendetid(container: MedusaContainer, o: Ordre, sendes: string) {
  if (!o.epost) {
    return
  }
  const sprak = o.sprak
  const k = await kunden(container, o)
  const emne = tekst(sprak, "epost.ordre.sendetid.emne", { dropp: o.dropp.navn })
  const epost = beskjed(k.tema, {
    sprak,
    emne,
    tekster: [
      tekst(sprak, "epost.ordre.sendetid.tekst", { merke: k.merke, dropp: o.dropp.navn }),
      tekst(sprak, "epost.ordre.sendetid.uendret", { nummer: o.nummer }),
    ],
    fakta: [{ navn: tekst(sprak, o.henting ? "epost.kvittering.hentes" : "epost.kvittering.sendes"), verdi: sendes }],
    knapp: { href: kvitteringslenke(container, o), tekst: tekst(sprak, "epost.kvittering.knapp") },
    lenker: [skrivTil(container, o, k.merke)],
    fordi: [tekst(sprak, "epost.kvittering.fordiBestilling", { dropp: o.dropp.navn, merke: k.merke })],
    ikkeSvar: enveis(container, o, k.merke),
  })
  await tilKunden(container, "ny sendetid", o, k, { emne, ...epost })
}

// Til kunden: kortet ble godkjent hos banken, men bestillingen kunne ikke fullføres (utsolgt eller stengt) da
// Stripe meldte fra (src/workflows/kasse/stripe-hendelse.ts). Ingenting er trukket.
export async function sendBestillingFeilet(
  container: MedusaContainer,
  b: { epost: string; sprak: string; bonde: string; dropp: { navn: string; handle: string }; nokkel: string }
) {
  const lest = await lesBondetema(container, { handle: b.bonde })
  const merke = lest?.merke ?? ""
  const sprak = b.sprak
  const emne = tekst(sprak, "epost.ordre.feilet.emne", { dropp: b.dropp.navn })
  await sendEpost(container, "bestillingen gikk ikke gjennom", {
    til: [b.epost],
    emne,
    nokkel: b.nokkel,
    ...beskjed(lest?.tema ?? KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [tekst(sprak, "epost.ordre.feilet.tekst", { merke }), tekst(sprak, "epost.ordre.feilet.trukket")],
      knapp: { href: butikkLenke(container, droppsti(b.bonde, b.dropp.handle)), tekst: tekst(sprak, "epost.ordre.feilet.knapp") },
      etter: [tekst(sprak, "epost.ordre.feilet.gjor")],
      fordi: [tekst(sprak, "epost.ordre.feilet.fordi", { dropp: b.dropp.navn, merke })],
      ikkeSvar: ikkeSvar(sprak, merke, lest?.kontakt ?? null),
    }),
    ...fraBonden(sprak, { merke }),
  })
}

// TIL BONDEN, i vårt utseende og på hennes språk.

const bondensAdresser = (o: Ordre) => (o.bonde.eposter.length ? o.bonde.eposter : o.bonde.epost ? [o.bonde.epost] : [])

const bondeknapp = (container: MedusaContainer, sprak: string, o: Ordre): Lenke => ({
  href: butikkLenke(container, o.dropp.handle ? `/admin/dropp/${encodeURIComponent(o.dropp.handle)}/ordre` : "/admin/dropp"),
  tekst: tekst(sprak, "epost.ordre.bonde.knapp", { dropp: o.dropp.navn }),
})

// Kan avbestilles fram til fristen, eller er bindende fordi den er gjort i sluttsalget.
const bindende = (sprak: string, o: Ordre) =>
  o.fase === "sluttsalg"
    ? tekst(sprak, "epost.ordre.bonde.bindende")
    : o.frist_at
      ? tekst(sprak, "epost.ordre.bonde.kanAvbestilles", { frist: dato(sprak, o.frist_at, true) })
      : null

// PENGENE: det kunden betalte, andelen vår (application_fee_amount på betalingen) og det bonden får før Stripes
// gebyr. Stripe trekker gebyret selv, og det står som satsen, ikke som et anslag.
function pengene(sprak: string, o: Ordre): Kloss[] {
  if (o.betaling?.mate !== "kort") {
    return []
  }
  const andel = o.betaling.avgift_ore / 100
  return [
    ordretabell({
      tittel: tekst(sprak, "epost.ordre.bonde.pengene"),
      linjer: [],
      summer: [
        { navn: tekst(sprak, "epost.ordre.bonde.kundenBetalte"), belop: kroner(sprak, o.sum.total) },
        { navn: tekst(sprak, "epost.ordre.bonde.andel"), belop: kroner(sprak, andel ? -andel : 0) },
      ],
      total: { navn: tekst(sprak, "epost.ordre.bonde.duFar"), belop: kroner(sprak, o.sum.total - andel) },
      merknad: tekst(sprak, "epost.ordre.bonde.gebyr"),
    }),
    avsnitt([tekst(sprak, "epost.ordre.bonde.utbetales")], { liten: true }),
  ]
}

function tilBonden(
  container: MedusaContainer,
  o: Ordre,
  { emne, forste, tabeller, tillegg }: { emne: string; forste: string[]; tabeller: Kloss[]; tillegg?: Ordre }
) {
  const sprak = o.bonde.sprak
  const betalt = tillegg ?? o
  return dokument(KOLLEKTIVET, { sprak, emne, forhandstekst: forste.join(" ") }, [
    betalt.test ? testmerke(tekst(sprak, "epost.ordre.bonde.test")) : null,
    tittel({
      overlinje: o.dropp.navn,
      tittel: tekst(sprak, "epost.ordre.bonde.tittel", { navn: kundenavn(o) }),
    }),
    avsnitt(forste),
    o.melding ? hilsen({ tekster: [o.melding], signatur: kundenavn(o), sitat: true }) : null,
    ...tabeller,
    ...pengene(sprak, betalt),
    adresse(sprak, o, { kunden: false }),
    knapp(bondeknapp(container, sprak, o)),
    bunn({ fordi: [tekst(sprak, "epost.bunn.bonde")], signatur: tekst(sprak, "epost.bunn.signatur") }),
  ])
}

// Til bonden: en ny bestilling i droppet hennes. Navn, adresse og telefon trenger hun for å sende. Kundens e-post
// får hun ikke (docs/api-og-mcp.md, «Personvern»).
export async function sendNyOrdreTilBonden(container: MedusaContainer, o: Ordre) {
  const til = bondensAdresser(o)
  if (!til.length) {
    return
  }
  const sprak = o.bonde.sprak
  const emne = testEmne(o, tekst(sprak, "epost.ordre.bonde.emneNy", { dropp: o.dropp.navn, nummer: o.nummer, plugger: o.plugger }))
  const navn = kundenavn(o)
  const forste = [
    o.betaling?.mate === "kort"
      ? tekst(sprak, "epost.ordre.bonde.kort", { navn, plugger: o.plugger, dropp: o.dropp.navn })
      : tekst(sprak, "epost.ordre.bonde.tekst", { navn, plugger: o.plugger, dropp: o.dropp.navn }),
    ...[bindende(sprak, o)].filter((t): t is string => !!t),
  ]
  const hoder = await lesHoder(container, o)
  await sendEpost(container, "ny bestilling til bonden", {
    til,
    emne,
    ...tilBonden(container, o, {
      emne,
      forste,
      tabeller: [tabell(sprak, o, { tittel: tekst(sprak, "epost.ordre.bonde.bestillingen"), hoder })],
    }),
  })
}

// Til bonden: kunden har lagt til på en bestilling. Det som er nytt, pengene for tillegget, og hele pakken.
export async function sendTilleggTilBonden(container: MedusaContainer, tillegg: Ordre, hele: Ordre) {
  const til = bondensAdresser(hele)
  if (!til.length) {
    return
  }
  const sprak = hele.bonde.sprak
  const emne = testEmne(tillegg, tekst(sprak, "epost.ordre.bonde.tilleggEmne", { dropp: hele.dropp.navn, nummer: hele.nummer }))
  const forste = [
    tekst(sprak, "epost.ordre.bonde.tilleggTekst", {
      navn: kundenavn(hele),
      dropp: hele.dropp.navn,
      plugger: tillegg.plugger,
      nummer: hele.nummer,
    }),
    ...[bindende(sprak, tillegg)].filter((t): t is string => !!t),
  ]
  const hoder = await lesHoder(container, tillegg, hele)
  await sendEpost(container, "tillegg til bestilling, til bonden", {
    til,
    emne,
    ...tilBonden(container, { ...hele, melding: tillegg.melding }, {
      emne,
      forste,
      tillegg,
      tabeller: [
        tabell(sprak, tillegg, { tittel: tekst(sprak, "epost.ordre.tillegg.lagtTil"), tillegg: true, hoder }),
        innhold(hele, tekst(sprak, "epost.ordre.bonde.helePakken"), sprak, hoder),
      ],
    }),
  })
}
