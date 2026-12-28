import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  addShippingMethodToCartWorkflow,
  releaseLockStep,
  updateCartWorkflow,
} from "@medusajs/medusa/core-flows"
import { lesBrettgrunnlag } from "../../lib/brett"
import { LAND } from "../../lib/butikk"
import { sendTilleggslenke } from "../../lib/epost/ordre"
import { gyldigHentested, lesAktiveHentesteder } from "../../lib/hentested"
import { kontrollerBrettForKasse } from "../../lib/kasse"
import { DROPPVARSEL_VERSJON } from "../../lib/kjopervarsel"
import { feil, sprakFra } from "../../lib/tekster"
import { finnApenBestilling } from "../../lib/tillegg"
import { valider } from "../../lib/valider"
import { type Levering, leveringSkjema } from "./skjema"
import { rettRabattPaBrettWorkflow } from "../brett/sett-antall-pa-brett"
import { sikreFraktmateWorkflow } from "./sikre-fraktmate"

// FØRSTE TRINN I KASSEN: kunden har skrevet navn, adresse og e-post. Brettet kontrolleres mot reglene i droppet,
// adressen og e-posten lagres på handlekurven, og droppets frakt legges på. Etter dette har Medusa regnet ut hele
// summen, og den er det kunden ser i neste trinn og betaler.
//
// En kunde har én bestilling per dropp. Har e-posten eller kontoen alt en åpen bestilling her, stopper kassen, og
// kunden får lenken til å legge til på den i stedet, uten ny frakt (src/lib/tillegg.ts). Et brett som alt er et
// tillegg, har adressen fra bestillingen og går ikke gjennom dette trinnet.
//
// Hent selv (src/lib/hentested.ts): velger kunden et hentested, er adressen på brettet hentestedets, med kundens navn
// og telefon, og fraktmåten er droppets hentemåte til 0 kr med hentested_id på fraktlinjen. Uten hentesteder i droppet
// er alt som før.

type Inn = Levering & { cart_id: string; kunde_id?: string; locale?: string | null }

const kontrollerKasseinnStep = createStep("kontroller-kasseinn", async (inn: Inn, { container }) => {
  const levering = valider(leveringSkjema, inn)
  const g = await lesBrettgrunnlag(container, inn.cart_id)
  if (!g || g.ferdig) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  // Et tillegg har adressen fra bestillingen. Peker brettet på en bestilling som ikke lenger kan legges til på
  // (g.tillegg er da null, se src/lib/brett.ts), er det et vanlig brett igjen, og pekeren tas bort under.
  if (g.tillegg) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tilleggAdresse")
  }
  const { data: kurver } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: ["id", "email", "metadata", "customer_id", "customer.has_account"],
    filters: { id: inn.cart_id },
  })
  const kurv = kurver[0]
  // Et brett som hører til en konto, kan bare kassen til den kontoen endre.
  if (kurv.customer?.has_account && kurv.customer_id !== inn.kunde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeBrettet")
  }
  await kontrollerBrettForKasse(container, g)

  // Innlogget står e-posten på kontoen, og den følger handlekurven. Uten konto må den skrives inn.
  const innlogget = !!kurv.customer?.has_account
  if (!innlogget && !levering.epost) {
    throw feil(MedusaError.Types.INVALID_DATA, "skjema.kasse.epost")
  }
  const apen = await finnApenBestilling(container, g.dropp.id, {
    epost: innlogget ? kurv.email : levering.epost,
    kunde_id: inn.kunde_id,
  })
  if (apen) {
    // Eieren av bestillingen er logget inn: butikken gjør brettet til et tillegg og kommer tilbake. Alle andre får
    // lenken på e-post, til adressen bestillingen ble gjort med. Svaret her sier ikke mer enn at den finnes.
    if (!inn.kunde_id || apen.kunde_id !== inn.kunde_id) {
      await sendTilleggslenke(container, apen.id)
    }
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.harBestilling")
  }
  const henting = levering.levering === "henting"
  const hentested = henting
    ? gyldigHentested(await lesAktiveHentesteder(container, g.dropp.id), g.dropp.id, levering.hentested_id)
    : null
  if (henting && !hentested) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.ukjentHentested")
  }
  // Skjemaet krever adressen når pakken sendes (leveringSkjema).
  const sted = hentested
    ? { address_1: hentested.adresse, postal_code: hentested.postnummer, city: hentested.poststed }
    : { address_1: levering.adresse!, postal_code: levering.postnummer!, city: levering.poststed! }
  const adresse = {
    first_name: levering.fornavn,
    last_name: levering.etternavn,
    ...sted,
    country_code: LAND,
    phone: levering.telefon ?? undefined,
  }
  return new StepResponse({
    dropp_id: g.dropp.id,
    hentested_id: hentested?.id ?? null,
    endring: {
      id: kurv.id,
      ...(innlogget ? {} : { email: levering.epost }),
      shipping_address: adresse,
      // Ved henting er gaten hentestedets, og den er ikke kundens. Da har betalingsadressen bare navn, telefon og land.
      billing_address: hentested
        ? { first_name: adresse.first_name, last_name: adresse.last_name, phone: adresse.phone, country_code: LAND }
        : adresse,
      // Språket kvitteringen skal skrives på (src/lib/tekster).
      metadata: {
        ...(kurv.metadata ?? {}),
        tillegg_til: null,
        sprak: sprakFra(inn.locale),
        melding: levering.melding,
        // true: kunden har sagt ja til e-post om droppet. Følger med til ordren (src/lib/kassevisning.ts).
        droppvarsel: levering.varsel === true,
        // Versjonen av teksten ved avkrysningen (src/lib/kjopervarsel.ts). Bare et ja med teksten om rabatt på det som
        // er igjen, gir e-posten med rabattkoden i sluttsalget.
        droppvarsel_versjon: levering.varsel === true ? DROPPVARSEL_VERSJON : null,
      },
    },
  })
})

// Låsen på handlekurven, med samme nøkkel som Medusa og fullforBrettWorkflow. Medusas egne låser i updateCartWorkflow
// og addShippingMethodToCartWorkflow hoppes over når de kjører inne i denne, så adressen kan ellers endres mens brettet
// blir en ordre.
export const forberedKasseWorkflow = createWorkflow("forbered-kasse", (inn: Inn) => {
  acquireLockStep({ key: inn.cart_id, timeout: 30, ttl: 120, executeOnSubWorkflow: true })
  const { dropp_id, hentested_id, endring } = kontrollerKasseinnStep(inn)
  const { shipping_option_id } = sikreFraktmateWorkflow.runAsStep({
    input: transform({ dropp_id, hentested_id }, ({ dropp_id, hentested_id }) => ({ dropp_id, henting: !!hentested_id })),
  })
  updateCartWorkflow.runAsStep({ input: endring })
  // tillegg_til er tatt bort over. Var brettet et tillegg, teller ikke bestillingens plugger lenger i rabattrinnet,
  // og en rabattkode bare for kjøpere gjelder ikke. Kampanjene regnes på nytt.
  rettRabattPaBrettWorkflow.runAsStep({ input: transform({ inn }, ({ inn }) => ({ cart_id: inn.cart_id })) })
  addShippingMethodToCartWorkflow.runAsStep({
    input: transform({ inn, shipping_option_id, hentested_id }, ({ inn, shipping_option_id, hentested_id }) => ({
      cart_id: inn.cart_id,
      options: [{ id: shipping_option_id, ...(hentested_id ? { data: { hentested_id } } : {}) }],
    })),
  })
  releaseLockStep({ key: inn.cart_id, executeOnSubWorkflow: true })
  return new WorkflowResponse({ cart_id: inn.cart_id })
})
