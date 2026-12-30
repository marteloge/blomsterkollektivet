import { hentBonder, hentDroppliste, hentSlekter } from "@lib/bk/api"
import { absolutt, bondeadresse, droppadresse, NETTSTED, slektsadresse } from "@lib/bk/nettsted"
import { erProvebonde, erProvedropp } from "@lib/bk/prove"
import { bondeneI } from "@modules/bk/felles/bondemerke"
import { flere } from "@modules/bk/felles/format"
import { EPOST } from "@modules/bk/felles/bunn"

// En kort oversikt over butikken for språkmodeller (llmstxt.org): hva den er, hvordan adressene er bygget,
// og lenker til plantebiblioteket, hver slekt, hver bonde og hvert dropp på forsiden. Prøvebønder og prøvedropp
// (lib/bk/prove.ts) er ikke med: en språkmodell skal ikke fortelle noen at de er til salgs.
export async function GET() {
  const [slekter, alleDropp, alleBonder] = await Promise.all([hentSlekter(), hentDroppliste(), hentBonder()])
  const dropp = alleDropp.filter((ett) => !erProvedropp(ett))
  const bonder = alleBonder.filter((bonde) => !erProvebonde(bonde.handle))
  const blomst = absolutt("/blomst")

  const body = `# ${NETTSTED}

> En felles nettbutikk der blomsterbønder selger pluggplanter og blomster til hager i hele Norge.

Et dropp er et parti planter fra én bonde. Man forhåndsbestiller, og alt man bestiller i et dropp, sendes i samme forsendelse. Plantebiblioteket er et oppslagsverk over sortene blomsterbøndene dyrker, ordnet etter slekt, art og sort.

## Adresser

- Forsiden, med åpne og kommende dropp: ${absolutt("/")}
- Alle dropp: ${absolutt("/dropp")}
- Alle bøndene: ${absolutt("/bonde")}
- En bonde, med droppene hennes: ${absolutt("/bonde")}/<bonde>
- Et dropp, under bonden: ${absolutt("/bonde")}/<bonde>/dropp/<dropp>
- Snarvei til et dropp (sender videre): ${absolutt("/d")}/<dropp>
- Plantebiblioteket: ${blomst}
- Søk i plantebiblioteket: ${blomst}?q=<søkeord>
- En slekt, med artene og alle sortene: ${blomst}/<slekt>
- En sort: ${blomst}/<slekt>/<sort>

Arten står ikke i adressen. Hver art er et avsnitt på slektens side.

## Plantebiblioteket

- [Plantebiblioteket](${blomst}): søk, og filtre for farge, serie og levetid
${slekter.map((slekt) => `- [${slekt.navn}](${absolutt(slektsadresse(slekt.handle))}): ${flere(slekt.antall_sorter, "sort", "sorter")}`).join("\n")}

## Bøndene

${bonder.length ? bonder.map((bonde) => `- [${bonde.merke}](${absolutt(bondeadresse(bonde.handle))}): ${bonde.navn}, ${bonde.sted}`).join("\n") : "Ingen bønder er med ennå."}

## Dropp

${dropp.length ? dropp.map((ett) => `- [${ett.bonde ? `${ett.navn} fra ${bondeneI(ett).map((bonde) => bonde.merke).join(" og ")}` : ett.navn}](${absolutt(droppadresse(ett.bonde?.handle, ett.handle))})${ett.ingress ? `: ${ett.ingress.replace(/\s+/g, " ").trim()}` : ""}`).join("\n") : "Ingen dropp er åpne eller kommer akkurat nå."}

## Mer

- [Nettstedskart](${absolutt("/sitemap.xml")})
- E-post: ${EPOST}
`

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
