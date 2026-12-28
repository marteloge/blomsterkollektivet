import { tekst } from "../tekster"
import { datoMedOrd, merkene } from "../varsel"
import type { Blomst } from "./bilder"
import { avsnitt, blomster, bunn, dokument, fakta, ikkeSvar, knapp, tittel, topp } from "./oppsett"
import type { Eposttema } from "./tema"

// E-POSTEN OM ET PLANLAGT BRETT: «Scoop har åpnet, brettet ditt venter». Hun får den én gang, når droppet åpner, på
// språket hun lagret brettet på. Knappen henter brettet fram på droppsiden, og lenken nederst sletter det. I
// oppsettet alle e-postene har (src/lib/epost/oppsett.ts), i bondens tema.

export type Brettepost = {
  sprak: string
  tema: Eposttema
  dropp: { navn: string; frist_at: Date | null }
  bonde: { merke: string; navn: string; sted: string | null }
  // Bøndene som selger sammen med hovedbonden. Med dem står alle merkene, og ikke navnet og stedet til den ene.
  medbonder: { merke: string }[]
  linjer: { navn: string; type: "sort" | "pakke"; antall: number }[]
  // Sortene på brettet med hode, til blomsterflaten. Tom når bryteren for blomsterbildene er av.
  blomster: Blomst[]
  // Kontaktskjemaet til hovedbonden (Bondetema.kontakt), eller null når siden hennes ikke viser det.
  kontakt: string | null
  // Lenken som henter brettet fram, og lenken som sletter det.
  hent: string
  slett: string
}

export function brettepost(e: Brettepost) {
  const { sprak } = e
  const emne = tekst(sprak, "epost.planlagtBrett.emne", { dropp: e.dropp.navn })
  // Droppet er fra alle bøndene i det, hovedbonden først. Med medbønder står merkene over tittelen, og ikke navnet og
  // stedet til den ene. Toppen er hovedbondens, for e-posten er i hennes tema, og der står navnet og stedet hennes
  // alt. Uten temaet hennes står de over tittelen.
  const merke = merkene(sprak, [e.bonde, ...e.medbonder])
  const forste = tekst(sprak, "epost.planlagtBrett.tekst", { dropp: e.dropp.navn, merke })
  const epost = dokument(e.tema, { sprak, emne, forhandstekst: forste }, [
    blomster(e.blomster),
    topp(),
    tittel({
      overlinje: e.medbonder.length
        ? merke
        : e.tema.merke
          ? null
          : [e.bonde.navn, e.bonde.sted].filter(Boolean).join(", "),
      tittel: emne,
    }),
    avsnitt([
      forste,
      ...(e.dropp.frist_at ? [tekst(sprak, "epost.planlagtBrett.frist", { dato: datoMedOrd(sprak, e.dropp.frist_at) })] : []),
    ]),
    fakta(
      e.linjer.map((l) => ({
        navn: l.navn,
        verdi: tekst(sprak, l.type === "sort" ? "epost.planlagtBrett.plugger" : "epost.planlagtBrett.pakker", {
          antall: l.antall,
        }),
      }))
    ),
    knapp({ href: e.hent, tekst: tekst(sprak, "epost.planlagtBrett.lenke") }),
    avsnitt([tekst(sprak, "epost.planlagtBrett.lageret")], { dempet: true }),
    bunn({
      fordi: [tekst(sprak, "epost.planlagtBrett.fordi", { dropp: e.dropp.navn })],
      ikkeSvar: ikkeSvar(sprak, e.bonde.merke, e.kontakt),
      lenker: [{ href: e.slett, tekst: tekst(sprak, "epost.planlagtBrett.slett") }],
      signatur: tekst(sprak, "epost.bunn.signatur"),
    }),
  ])
  return { emne, ...epost }
}
