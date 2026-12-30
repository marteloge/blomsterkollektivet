import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { access, writeFile } from "node:fs/promises"
import path from "node:path"
import { nyanserFraFarge, type Fargeord } from "../lib/nyanser-fra-farge"
import { PLANTEBIBLIOTEK_MODULE } from "../modules/plantebibliotek"
import { FARGEGRUPPER, fargegrupperAv, NYANSER, type Nyanse } from "../modules/plantebibliotek/models/felles"
import type PlantebibliotekService from "../modules/plantebibliotek/service"

// FYLLER NYANSENE på sortene som fantes før nyansene kom (Marte 2026-12-30), ut fra den norske fargeteksten. Regelen
// står i lib/nyanser-fra-farge.ts: fargegruppene står som de er, og hver gruppe får nyansene teksten nevner, ellers
// gruppens egen. Skriver en tabell til Marte over sortene som fikk en annen nyanse enn gruppenes egne, så hun kan se
// over forslagene (docs/kilder/nyanser-forslag-2026-12-30.md). Rettes en, gjøres det på sorten i Medusa admin.
// Kjøres av «medusa db:migrate» én gang (src/migration-scripts/fyll-nyanser.ts), også på tjeneren når Medusa
// starter. For hånd, fra apps/backend:  pnpm exec medusa exec ./src/scripts/fyll-nyanser.ts
// Trygg å kjøre flere ganger: bare sorter uten nyanser endres, og tabellen skrives bare når noe er endret.
// Tabellen skrives bare der docs/kilder finnes, altså i en arbeidskopi og ikke i bildet på tjeneren. Der står
// tallene i loggen.

// ORDENE. Nøkkelen er slik den står i teksten med små bokstaver, verdien er nyansen. Gruppenes egne ord står med, så
// rekkefølgen blir den teksten har. «lys» eller «mørk» alene avgjør ingenting, bare sammen med et fargeord
// (FORLEDD under). Sammensatte ord trenger ingen egen linje: «aprikosrosa» finnes som aprikos og rosa. Bare ord der
// helheten er en annen nyanse enn delene, står for seg («kremgul» er lys gul, ikke krem og gul).
const ORD: Fargeord = {
  // Gruppenes egne nyanser. Bøyningen («rødt», «grønne») hoppes over, men «grønt» må stå for seg.
  hvit: "hvit", gul: "gul", oransje: "oransje", rosa: "rosa", "rød": "rod", lilla: "lilla", "blå": "bla",
  "grønn": "gronn", "grønt": "gronn", brun: "brun", svart: "svart",

  krem: "kremhvit", kremhvit: "kremhvit", kremet: "kremhvit", elfenben: "kremhvit",
  champagne: "champagne",

  sitrongul: "lysgul", "smørgul": "lysgul", kremgul: "lysgul",
  // Lagt til etter tekstene i biblioteket: primula og kjernemelk er bleke gule.
  primulagul: "lysgul", kjernemelksgul: "lysgul",
  gull: "gyllen", gyllen: "gyllen", gylne: "gyllen", honninggul: "gyllen",

  aprikos: "aprikos", fersken: "fersken", korall: "korall", terrakotta: "terrakotta",

  lyserosa: "lyserosa", skjellrosa: "lyserosa", pudderrosa: "lyserosa", sukkerrosa: "lyserosa",
  // Lagt til: babyrosa, blushrosa og blomstrosa (eple- og kirsebærblomst) er lys rosa.
  babyrosa: "lyserosa", blushrosa: "lyserosa", epleblomst: "lyserosa", "kirsebærblomst": "lyserosa",
  laks: "laks",
  gammelrosa: "gammelrosa", "støvrosa": "gammelrosa",
  cerise: "sterkrosa", magenta: "sterkrosa", fuchsia: "sterkrosa", "bringebærrosa": "sterkrosa",
  // Lagt til: karminrosa er en dyp, sterk rosa.
  karminrosa: "sterkrosa",

  burgunder: "burgunder", "vinrød": "burgunder",

  lavendel: "lavendel", mauve: "mauve", plomme: "morklilla", aubergine: "morklilla",
  // Lagt til: purpur alene er bare lilla, men mørk eller dyp purpur er mørk lilla.
  "mørk purpur": "morklilla", "dyp purpur": "morklilla",

  "himmelblå": "lysebla", "marineblå": "morkbla",
  // Lagt til: pudderblå er lys blå, indigo er mørk blå.
  "pudderblå": "lysebla", indigo: "morkbla",

  lime: "lime",
  // Lagt til: chartreuse og syregrønn er den gulgrønne limefargen.
  chartreuse: "lime", "syregrønn": "lime",

  bronse: "bronse", kobber: "bronse", sjokolade: "sjokolade",
}

// FORLEDD: «lys rosa», «lysegul», «mørkerød», «dyp lilla». Hvert forledd står foran grunnordet, med mellomrom
// eller sammenskrevet, og gir nyansen. «lyserosa» og «lys rosa» blir det samme.
const FORLEDD: { forledd: string[]; grunnord: Record<string, Nyanse> }[] = [
  {
    forledd: ["lys", "lyse", "blek", "pastell"],
    grunnord: { rosa: "lyserosa", gul: "lysgul", "blå": "lysebla", lilla: "lavendel" },
  },
  { forledd: ["mørk", "mørke", "dyp", "dypt"], grunnord: { "rød": "morkrod", lilla: "morklilla", "blå": "morkbla" } },
  // Lagt til: dyp og mørk rosa er den sterke rosaen. Dempet og støvet rosa er gammelrosa.
  { forledd: ["sterk", "sterkt", "mørk", "mørke", "dyp", "dypt", "intens"], grunnord: { rosa: "sterkrosa" } },
  { forledd: ["dempet", "støvet", "støvete"], grunnord: { rosa: "gammelrosa" } },
]

export const FARGEORD: Fargeord = {
  ...ORD,
  ...Object.fromEntries(
    FORLEDD.flatMap(({ forledd, grunnord }) =>
      forledd.flatMap((f) =>
        Object.entries(grunnord).flatMap(([ord, nyanse]) => [
          [`${f} ${ord}`, nyanse],
          [`${f}${ord}`, nyanse],
        ])
      )
    )
  ),
}

const TABELL = path.resolve(process.cwd(), "../../docs/kilder/nyanser-forslag-2026-12-30.md")

type Fargegruppe = (typeof FARGEGRUPPER)[number]
// Tabellen tåler ikke loddrette streker i cellene.
const celle = (tekst: string) => tekst.replace(/\|/g, "/")

export default async function fyllNyanser({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bibliotek: PlantebibliotekService = container.resolve(PLANTEBIBLIOTEK_MODULE)

  // Uten språk gir Query den norske fargeteksten.
  const { data } = await query.graph({
    entity: "plantesort",
    fields: ["id", "fullt_navn", "farge", "fargegrupper", "nyanser", "status", "art.slekt.navn"],
  })
  const tomme = data.filter((sort) => !sort.nyanser?.length)
  const forslag = tomme.flatMap((sort) => {
    const fargegrupper = sort.fargegrupper as Fargegruppe[]
    const nyanser = nyanserFraFarge(sort.farge, fargegrupper, FARGEORD)
    // Regelen holder fargegruppene som de er. Gjør den ikke det for en sort (en fargegruppe som ikke finnes, for
    // eksempel), står sorten urørt og nevnes i loggen. Skriptet kjøres når Medusa starter, så det skal ikke stoppe
    // oppstarten: sorten vises med fargegruppene sine til noen retter den.
    if (fargegrupperAv(nyanser).join() !== [...new Set(fargegrupper)].join()) {
      logger.warn(
        `${sort.fullt_navn}: nyansene ${nyanser.join(", ")} gir andre fargegrupper enn ${fargegrupper.join(", ")}. Hoppet over.`
      )
      return []
    }
    return [{ sort, nyanser }]
  })
  const medNyanse = forslag.filter(({ nyanser }) => nyanser.length > 0)
  if (medNyanse.length) {
    await bibliotek.updatePlantesorts(medNyanse.map(({ sort, nyanser }) => ({ id: sort.id, nyanser })))
  }

  const andre = medNyanse
    .filter(({ nyanser }) => nyanser.some((nyanse) => NYANSER[nyanse] !== nyanse))
    .sort(
      (a, b) =>
        a.sort.art.slekt.navn.localeCompare(b.sort.art.slekt.navn, "nb") ||
        a.sort.fullt_navn.localeCompare(b.sort.fullt_navn, "nb")
    )
  const antall = new Map<Nyanse, number>()
  for (const { nyanser } of medNyanse) {
    for (const nyanse of nyanser) {
      antall.set(nyanse, (antall.get(nyanse) ?? 0) + 1)
    }
  }
  logger.info(`${data.length} sorter, ${tomme.length} uten nyanser. ${medNyanse.length} fikk nyanser.`)
  logger.info(`${medNyanse.length - andre.length} fikk bare fargegruppenes egne nyanser, ${andre.length} fikk andre.`)
  if (tomme.length > medNyanse.length) {
    logger.info(`${tomme.length - medNyanse.length} har ingen fargegrupper og står uten nyanser.`)
  }
  for (const [nyanse, tall] of [...antall].sort((a, b) => b[1] - a[1])) {
    logger.info(`  ${nyanse}: ${tall}`)
  }
  if (!medNyanse.length) {
    logger.info("Ingenting å endre. Tabellen er ikke skrevet på nytt.")
    return
  }

  const linjer = [
    "# Nyanser foreslått ut fra fargeteksten, 2026-12-30",
    "",
    "Skrevet av `apps/backend/src/scripts/fyll-nyanser.ts` da sortene fikk nyanser. Fargegruppene er de samme som",
    "før, og hver gruppe fikk nyansene teksten nevner, ellers gruppens egen nyanse (regelen står i",
    "`apps/backend/src/lib/nyanser-fra-farge.ts`). Her står bare sortene som fikk en annen nyanse enn gruppenes egne,",
    `${andre.length} av ${medNyanse.length}. Den første nyansen er hovedfargen. Er en feil, rettes den på sorten i`,
    "Medusa admin (Plantebibliotek, Arter).",
    "",
    "| Slekt | Sort | Fargetekst | Fargegrupper før | Nyanser |",
    "| --- | --- | --- | --- | --- |",
    ...andre.map(
      ({ sort, nyanser }) =>
        `| ${celle(sort.art.slekt.navn)} | ${celle(sort.fullt_navn)} | ${celle(sort.farge ?? "")} | ` +
        `${sort.fargegrupper.join(", ")} | ${nyanser.join(", ")} |`
    ),
    "",
  ]
  const iArbeidskopi = await access(path.dirname(TABELL)).then(
    () => true,
    () => false
  )
  if (iArbeidskopi) {
    await writeFile(TABELL, linjer.join("\n"))
    logger.info(`Tabellen til Marte: ${TABELL}`)
  }
}
