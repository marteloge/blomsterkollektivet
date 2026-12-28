import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { deleteProductsWorkflow } from "@medusajs/medusa/core-flows"
import { stripeErTest } from "../lib/stripe"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { DROPP_MODULE } from "../modules/dropp"
import type DroppService from "../modules/dropp/service"
import { oppdaterKontostatusWorkflow } from "../workflows/betaling/konto"
import { behandleBondeWorkflow } from "../workflows/bonde/behandle-bonde"
import { opprettBondeWorkflow } from "../workflows/bonde/opprett-bonde"
import { opprettDroppWorkflow } from "../workflows/dropp/opprett-dropp"

// PRØVEDROPP: en testbonde og et lite dropp, til å prøve kassen på tjeneren mens Stripe står i testmodus. Det
// trengs fordi Apple Pay og Google Pay bare kan prøves på en ekte telefon, på et domene med https
// (docs/betaling-i-kassen.md, «Apple Pay og Google Pay»). Bonden og droppet er synlige for alle så lenge de står
// der, så de tas bort igjen når prøven er gjort.
//
//   Legg inn: PROVE_KONTO=acct_… medusa exec ./src/scripts/legg-inn-provedropp.js
//   Ta bort:  PROVE_FJERN=1 medusa exec ./src/scripts/legg-inn-provedropp.js
//
// PROVE_KONTO er en tilkoblet konto i Stripes sandbox som alt kan ta imot kort. Skriptet nekter å kjøre med ekte
// nøkler. Funnet på: alt om bonden og droppet. Organisasjonsnummeret er bare nuller, så ingen tror det er et ekte
// foretak.
const BONDE = "testgarden"
const DROPP = "provedropp"
const ART = "scabiosa-atropurpurea"

export default async function leggInnProvedropp({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const droppene: DroppService = container.resolve(DROPP_MODULE)
  if (!stripeErTest()) {
    throw new Error("Prøvedroppet legges bare inn når Stripe står i testmodus.")
  }

  const { data: funnet } = await query.graph({
    entity: "dropp",
    fields: ["id", "varer.product.id"],
    filters: { handle: DROPP },
  })
  const [bonde] = await bonder.listBondes({ handle: BONDE }, { take: 1 })

  if (process.env.PROVE_FJERN) {
    for (const dropp of funnet) {
      const produkter = (dropp.varer ?? []).flatMap((v) => (v?.product?.id ? [v.product.id] : []))
      if (produkter.length) {
        await deleteProductsWorkflow(container).run({ input: { ids: produkter } })
      }
      await droppene.softDeleteDropps(dropp.id)
    }
    if (bonde) {
      await bonder.softDeleteBondes(bonde.id)
    }
    logger.info(`Prøvedroppet er tatt bort: ${funnet.length} dropp, ${bonde ? 1 : 0} bonde.`)
    return
  }

  const konto = process.env.PROVE_KONTO
  if (!konto?.startsWith("acct_")) {
    throw new Error("PROVE_KONTO mangler: en tilkoblet konto i Stripes sandbox.")
  }
  let bonde_id = bonde?.id
  if (!bonde_id) {
    const { result } = await opprettBondeWorkflow(container).run({
      input: {
        handle: BONDE,
        merke: "Testgården",
        navn: "Test",
        sted: "Stavanger",
        omtale: "Dette er en prøve. Ingenting selges eller sendes herfra.",
      },
    })
    bonde_id = result.id
    await behandleBondeWorkflow(container).run({ input: { bonde_id, status: "godkjent" } })
  }
  await bonder.updateBondes({
    id: bonde_id,
    firmanavn: "Testgården (prøve)",
    orgnr: "000000000",
    adresse: "Prøveveien 1",
    postnummer: "4014",
    poststed: "Stavanger",
    epost: "hei@blomsterkollektivet.no",
    stripe_konto: konto,
  })
  // Leser kontoen hos Stripe, setter betaling_klar og registrerer butikkens domene på kontoen.
  const { result: status } = await oppdaterKontostatusWorkflow(container).run({ input: { stripe_konto: konto } })
  logger.info(`Testgården: betaling_klar ${status?.betaling_klar}, utbetaling_klar ${status?.utbetaling_klar}`)

  if (funnet.length) {
    logger.info("Prøvedroppet finnes allerede. Droppet er ikke endret.")
    return
  }
  const frist = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000)
  await opprettDroppWorkflow(container).run({
    input: {
      bonde: BONDE,
      handle: DROPP,
      navn: "Prøvedropp",
      ingress: "Dette er en prøve av kassen. Ingen penger trekkes, og ingenting sendes.",
      toppbilde: { url: "/dropp/scoop/topp.webp", fokus: "0% 45%", speilet: true, ki_generert: true },
      status: "apent",
      frist_at: frist.toISOString(),
      sendes: "Sendes ikke, dette er en prøve",
      enhet: 3,
      frakt: 79,
      tagger: [],
      levering: ["Sendes ikke"],
      rabattrinn: [],
      varer: [{ art: ART, sort: "banana-scoop", pris: 75, antall: 30 }],
      pakker: [],
    },
  })
  logger.info("La inn prøvedroppet med én sort.")
}
