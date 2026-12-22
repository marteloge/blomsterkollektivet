import { tekst, type Nokkel } from "../tekster"
import { enLinje, epostHtml, locale } from "../varsel"

// E-POSTENE OM EN FORESPØRSEL (/foresporsel): til hver bonde på hennes språk (bonde.sprak), kvitteringen til kunden
// og beskjeden når en bonde avslår, på språket kunden sendte fra. Samme enkle utforming som de andre varslene
// (epostHtml i src/lib/varsel.ts). Alt kunden skrev, escapes der. Sendes fra src/workflows/foresporsel.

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

// Ønsket som linjer, «Anledning: Bryllup». Det hun ikke fylte ut, er ikke med.
function onsket(sprak: string, f: Foresporselinnhold) {
  const linje = (felt: string, verdi: string | null | undefined) =>
    verdi ? [`${tekst(sprak, `foresporsel.felt.${felt}` as Nokkel)}: ${verdi}`] : []
  const levering = navnPa(sprak, "foresporsel.levering", f.levering)
  return [
    ...linje("anledning", tekst(sprak, `foresporsel.anledning.${f.anledning}` as Nokkel)),
    ...linje("nar", f.fleksibel ? tekst(sprak, "foresporsel.fleksibel") : f.dato ? dato(sprak, f.dato) : null),
    ...linje("hvor", [f.sted, ...(levering.length ? [liste(sprak, levering)] : [])].join(", ")),
    ...linje("hva", navnPa(sprak, "foresporsel.produkt", f.produkter).join(", ")),
    ...linje("farger", navnPa(sprak, "foresporsel.farge", f.farger).join(", ")),
    ...linje(
      "blomster",
      f.blomster.map((navn) => (navn === "overrask" ? tekst(sprak, "foresporsel.overrask") : navn)).join(", ")
    ),
    ...linje("budsjett", f.budsjett ? tekst(sprak, `foresporsel.budsjett.${f.budsjett}` as Nokkel) : null),
    ...linje("usproytet", f.usproytet ? tekst(sprak, "foresporsel.ja") : null),
  ]
}

// Til bonden. andre: hvor mange andre bønder som fikk den samme. Lenken går til samtalen i innboksen, der hun svarer.
export function tilBonde(sprak: string, f: Foresporselinnhold, andre: number, innboks: string) {
  return {
    emne: tekst(sprak, "epost.foresporsel.emne", {
      navn: enLinje(f.navn),
      anledning: tekst(sprak, `foresporsel.anledning.${f.anledning}` as Nokkel),
    }),
    html: epostHtml(
      sprak,
      [
        andre
          ? tekst(sprak, "epost.foresporsel.flere", { navn: f.navn, antall: andre })
          : tekst(sprak, "epost.foresporsel.alene", { navn: f.navn }),
        ...onsket(sprak, f),
        ...(f.tekst ? f.tekst.split(/\n\s*\n/).map((avsnitt) => avsnitt.trim()).filter(Boolean) : []),
        `${tekst(sprak, "foresporsel.felt.epost")}: ${f.epost}`,
        ...(f.telefon ? [`${tekst(sprak, "foresporsel.felt.telefon")}: ${f.telefon}`] : []),
        tekst(sprak, "epost.foresporsel.svar", { navn: f.navn }),
      ],
      { href: innboks, tekst: tekst(sprak, "epost.foresporsel.lenke") }
    ),
  }
}

// Kvitteringen til kunden: hvem som har fått det, hva hun sendte, hva som skjer nå, og «Skriv til <bonde>» med
// lenken til samtalen med hver av dem.
export function kvittering(
  sprak: string,
  f: Foresporselinnhold,
  bonder: { merke: string; lenke: string | null }[],
  nyForesporsel: string
) {
  return {
    emne: tekst(sprak, "epost.foresporsel.kvittering.emne", { antall: bonder.length }),
    html: epostHtml(
      sprak,
      [
        tekst(sprak, "epost.foresporsel.kvittering.tekst", {
          navn: f.navn,
          bonder: liste(
            sprak,
            bonder.map((b) => b.merke)
          ),
        }),
        ...onsket(sprak, f),
        tekst(sprak, "epost.foresporsel.kvittering.svar", { epost: f.epost }),
        ...bonder.flatMap((b) =>
          b.lenke ? [tekst(sprak, "epost.samtale.skrivTilAdresse", { merke: b.merke, adresse: b.lenke })] : []
        ),
      ],
      { href: nyForesporsel, tekst: tekst(sprak, "epost.foresporsel.kvittering.lenke") }
    ),
  }
}

// Bonden har avslått. Kunden får vite det, så hun ikke venter.
export function avslag(sprak: string, merke: string, nyForesporsel: string) {
  return {
    emne: tekst(sprak, "epost.foresporsel.avslatt.emne", { merke }),
    html: epostHtml(sprak, [tekst(sprak, "epost.foresporsel.avslatt.tekst", { merke })], {
      href: nyForesporsel,
      tekst: tekst(sprak, "epost.foresporsel.avslatt.lenke"),
    }),
  }
}
