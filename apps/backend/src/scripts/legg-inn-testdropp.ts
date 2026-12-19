import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { behandleBondeWorkflow } from "../workflows/bonde/behandle-bonde"
import { opprettBondeWorkflow } from "../workflows/bonde/opprett-bonde"
import { opprettDroppWorkflow } from "../workflows/dropp/opprett-dropp"

// TESTDATA: Marte som bonde, og et lite Scoop-dropp med tre sorter og én pakke.
// Kjør: pnpm exec medusa exec ./src/scripts/legg-inn-testdropp.ts   (etter legg-inn-scoop.ts)
//
// Dette er til å prøve butikken med, ikke det ekte droppet. Scoop er egentlig Fjolas, og hun registrerer seg selv.
// Funnet på: fristen, rabattrinnene, pakken, omtalen av bonden og antallet på lager (ett brett à 104 plugger per sort).
// Bildet i toppen er laget med KI (design/assets/KILDER.md).
export default async function leggInnTestdropp({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const art = "scabiosa-atropurpurea"

  const { data: bonder } = await query.graph({
    entity: "bonde",
    fields: ["id"],
    filters: { handle: "blomster-i-byen" },
  })
  if (!bonder.length) {
    const { result: bonde } = await opprettBondeWorkflow(container).run({
      input: {
        handle: "blomster-i-byen",
        merke: "Blomster i Byen",
        navn: "Marte",
        sted: "Stavanger",
        omtale: "Marte dyrker blomster i Stavanger.",
        bilde: "/folk/marte.jpg",
        bilde_fokus: "47% 32%",
        bilde_zoom: 1.7,
      },
    })
    await behandleBondeWorkflow(container).run({ input: { bonde_id: bonde.id, status: "godkjent" } })
    logger.info("La inn bonden Blomster i Byen.")
  }

  const { data: droppene } = await query.graph({ entity: "dropp", fields: ["id"], filters: { handle: "scoop" } })
  if (droppene.length) {
    logger.info("Droppet scoop finnes allerede. Ingenting er endret.")
    return
  }
  await opprettDroppWorkflow(container).run({
    input: {
      bonde: "blomster-i-byen",
      handle: "scoop",
      navn: "Scoop",
      ingress: "Skabiosa med tette, runde blomster på lange stilker. Tre sorter i dette testdroppet.",
      toppbilde: { url: "/dropp/scoop/topp.webp", fokus: "0% 45%", speilet: true, ki_generert: true },
      status: "apent",
      frist_at: "2027-01-31T22:59:59Z",
      sendes: "April 2027",
      enhet: 3,
      frakt: 79,
      tagger: ["Ettårige", "Snittblomster"],
      levering: ["Sendes i Norge"],
      rabattrinn: [
        { fra: 6, prosent: 5 },
        { fra: 12, prosent: 10 },
      ],
      varer: [
        { art, sort: "banana-scoop", pris: 75, antall: 104 },
        { art, sort: "focal-scoop-white", pris: 75, antall: 104 },
        { art, sort: "red-velvet-scoop", pris: 75, antall: 104 },
      ],
      pakker: [
        {
          handle: "en-av-hver",
          navn: "En av hver",
          tekst: "Én plugg av hver av de tre sortene.",
          pris: 225,
          innhold: [
            { art, sort: "banana-scoop", antall: 1 },
            { art, sort: "focal-scoop-white", antall: 1 },
            { art, sort: "red-velvet-scoop", antall: 1 },
          ],
        },
      ],
    },
  })
  logger.info("La inn droppet scoop med tre sorter og én pakke.")
}
