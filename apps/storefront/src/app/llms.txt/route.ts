import { hentDroppliste, hentSlekter } from "@lib/bk/api"
import { absolutt, droppadresse, NETTSTED, slektsadresse } from "@lib/bk/nettsted"
import { flere } from "@modules/bk/felles/format"
import { EPOST } from "@modules/bk/felles/bunn"

// En kort oversikt over butikken for språkmodeller (llmstxt.org): hva den er, hvordan adressene er bygget,
// og lenker til plantebiblioteket, hver slekt og hvert dropp på forsiden.
export async function GET() {
  const [slekter, dropp] = await Promise.all([hentSlekter(), hentDroppliste()])
  const blomst = absolutt("/blomst")

  const body = `# ${NETTSTED}

> En felles nettbutikk der blomsterbønder selger pluggplanter og blomster til hager i hele Norge.

Et dropp er et parti planter fra én bonde. Man forhåndsbestiller, og alt man bestiller i et dropp, sendes i samme forsendelse. Plantebiblioteket er et oppslagsverk over sortene blomsterbøndene dyrker, ordnet etter slekt, art og sort.

## Adresser

- Forsiden, med åpne og kommende dropp: ${absolutt("/")}
- Et dropp: ${absolutt("/dropp")}/<dropp>
- Plantebiblioteket: ${blomst}
- Søk i plantebiblioteket: ${blomst}?q=<søkeord>
- En slekt, med artene og alle sortene: ${blomst}/<slekt>
- En sort: ${blomst}/<slekt>/<sort>

Arten står ikke i adressen. Hver art er et avsnitt på slektens side.

## Plantebiblioteket

- [Plantebiblioteket](${blomst}): søk, og filtre for farge, serie og levetid
${slekter.map((slekt) => `- [${slekt.navn}](${absolutt(slektsadresse(slekt.handle))}): ${flere(slekt.antall_sorter, "sort", "sorter")}`).join("\n")}

## Dropp

${dropp.length ? dropp.map((ett) => `- [${ett.bonde ? `${ett.navn} fra ${ett.bonde.merke}` : ett.navn}](${absolutt(droppadresse(ett.handle))})${ett.ingress ? `: ${ett.ingress.replace(/\s+/g, " ").trim()}` : ""}`).join("\n") : "Ingen dropp er åpne eller kommer akkurat nå."}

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
