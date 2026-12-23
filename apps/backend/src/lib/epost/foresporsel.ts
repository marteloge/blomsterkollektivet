import { tekst, type Nokkel } from "../tekster"
import { enLinje, locale } from "../varsel"
import { beskjed, type Faktum } from "./oppsett"
import { KOLLEKTIVET, type Eposttema } from "./tema"

// E-POSTENE OM EN FORESPØRSEL (/foresporsel): til hver bonde på hennes språk (bonde.sprak), kvitteringen til kunden
// og beskjeden når en bonde avslår, på språket kunden sendte fra. I oppsettet alle e-postene har
// (src/lib/epost/oppsett.ts), som escaper alt kunden skrev. Alle tre går fra adressen som ikke tar imot svar: svaret
// skrives i samtalen. Sendes fra src/workflows/foresporsel.

export type Foresporselinnhold = {
  anledning: string
  dato: string | null
  fleksibel: boolean
  sted: string
  levering: string[]
  produkter: string[]
  farger: string[]
  // Navnene på slektene, ferdig slått opp på mottakerens språk.
  blomster: string[]
  budsjett: string | null
  tekst: string | null
  usproytet: boolean
  navn: string
  epost: string
  telefon: string | null
}

const navnPa = (sprak: string, prefiks: string, verdier: string[]) =>
  verdier.map((verdi) => tekst(sprak, `${prefiks}.${verdi}` as Nokkel))

const liste = (sprak: string, deler: string[]) =>
  new Intl.ListFormat(locale(sprak), { type: "conjunction" }).format(deler)

// «14. juni 2027». Datoen er uten klokkeslett, så den leses som UTC.
const dato = (sprak: string, verdi: string) =>
  new Intl.DateTimeFormat(locale(sprak), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${verdi}T12:00:00Z`)
  )

// Ønsket som en faktaliste, «Anledning: Bryllup». Det hun ikke fylte ut, er ikke med.
function onsket(sprak: string, f: Foresporselinnhold): Faktum[] {
  const rad = (felt: string, verdi: string | null | undefined) =>
    verdi ? [{ navn: tekst(sprak, `foresporsel.felt.${felt}` as Nokkel), verdi }] : []
  const levering = navnPa(sprak, "foresporsel.levering", f.levering)
  return [
    ...rad("anledning", tekst(sprak, `foresporsel.anledning.${f.anledning}` as Nokkel)),
    ...rad("nar", f.fleksibel ? tekst(sprak, "foresporsel.fleksibel") : f.dato ? dato(sprak, f.dato) : null),
    ...rad("hvor", [f.sted, ...(levering.length ? [liste(sprak, levering)] : [])].join(", ")),
    ...rad("hva", navnPa(sprak, "foresporsel.produkt", f.produkter).join(", ")),
    ...rad("farger", navnPa(sprak, "foresporsel.farge", f.farger).join(", ")),
    ...rad(
      "blomster",
      f.blomster.map((navn) => (navn === "overrask" ? tekst(sprak, "foresporsel.overrask") : navn)).join(", ")
    ),
    ...rad("budsjett", f.budsjett ? tekst(sprak, `foresporsel.budsjett.${f.budsjett}` as Nokkel) : null),
    ...rad("usproytet", f.usproytet ? tekst(sprak, "foresporsel.ja") : null),
  ]
}

// Til bonden, i vårt utseende. andre: hvor mange andre bønder som fikk den samme. Lenken går til samtalen i
// innboksen, der hun svarer. Kundens e-post og telefon står, for bonden skal kunne ta kontakt.
export function tilBonde(sprak: string, f: Foresporselinnhold, andre: number, innboks: string) {
  const emne = tekst(sprak, "epost.foresporsel.emne", {
    navn: enLinje(f.navn),
    anledning: tekst(sprak, `foresporsel.anledning.${f.anledning}` as Nokkel),
  })
  return {
    emne,
    ...beskjed(KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [
        andre
          ? tekst(sprak, "epost.foresporsel.flere", { navn: f.navn, antall: andre })
          : tekst(sprak, "epost.foresporsel.alene", { navn: f.navn }),
      ],
      fakta: [
        ...onsket(sprak, f),
        { navn: tekst(sprak, "foresporsel.felt.epost"), verdi: { href: `mailto:${f.epost}`, tekst: f.epost } },
        ...(f.telefon ? [{ navn: tekst(sprak, "foresporsel.felt.telefon"), verdi: f.telefon }] : []),
      ],
      boks: f.tekst
        ? {
            tittel: tekst(sprak, "epost.foresporsel.meldingen"),
            tekster: f.tekst.split(/\n\s*\n/).map((avsnitt) => avsnitt.trim()).filter(Boolean),
          }
        : null,
      knapp: { href: innboks, tekst: tekst(sprak, "epost.foresporsel.lenke") },
      etter: [tekst(sprak, "epost.foresporsel.svar", { navn: f.navn })],
      fordi: [tekst(sprak, "epost.bunn.bonde")],
    }),
  }
}

// Kvitteringen til kunden: hvem som har fått det, hva hun sendte, hva som skjer nå, og «Skriv til <bonde>» som
// lenke til samtalen med hver av dem. Den går til flere bønder, så den er i vårt utseende.
export function kvittering(
  sprak: string,
  f: Foresporselinnhold,
  bonder: { merke: string; lenke: string | null }[],
  nyForesporsel: string
) {
  const emne = tekst(sprak, "epost.foresporsel.kvittering.emne", { antall: bonder.length })
  return {
    emne,
    ...beskjed(KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [
        tekst(sprak, "epost.foresporsel.kvittering.tekst", { navn: f.navn, bonder: liste(sprak, bonder.map((b) => b.merke)) }),
        tekst(sprak, "epost.foresporsel.kvittering.svar", { epost: f.epost }),
      ],
      fakta: onsket(sprak, f),
      lenker: bonder.flatMap((b) =>
        b.lenke ? [{ href: b.lenke, tekst: tekst(sprak, "epost.samtale.skrivTil", { merke: b.merke }) }] : []
      ),
      knapp: { href: nyForesporsel, tekst: tekst(sprak, "epost.foresporsel.kvittering.lenke") },
      fordi: [tekst(sprak, "epost.foresporsel.fordi")],
    }),
  }
}

// Bonden har avslått. Kunden får vite det, så hun ikke venter. Den er om én bonde, så den er i hennes tema.
export function avslag(sprak: string, tema: Eposttema, merke: string, nyForesporsel: string) {
  const emne = tekst(sprak, "epost.foresporsel.avslatt.emne", { merke })
  return {
    emne,
    ...beskjed(tema, {
      sprak,
      emne,
      tekster: [tekst(sprak, "epost.foresporsel.avslatt.tekst", { merke })],
      knapp: { href: nyForesporsel, tekst: tekst(sprak, "epost.foresporsel.avslatt.lenke") },
      fordi: [tekst(sprak, "epost.foresporsel.fordi")],
    }),
  }
}
