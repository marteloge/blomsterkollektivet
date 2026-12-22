import { randomBytes, timingSafeEqual } from "node:crypto"
import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError, Modules } from "@medusajs/framework/utils"
import { DROPP_MODULE } from "../modules/dropp"
import { type Brettgrunnlag, kontrollerBrett, kontrollerForKjop, lesBrettgrunnlag, lesIgjen, pluggerPerSort } from "./brett"
import { feil } from "./tekster"
import { type Adresse, kontrollerEnBestilling, tilAdresse } from "./tillegg"

// KASSEN: reglene som gjelder når et brett skal bli en ordre. Se docs/kasse.md.
// Kontrollene kjøres to ganger: når kunden lagrer navn og adresse (src/workflows/kasse/forbered-kasse.ts), og helt til
// slutt, inne i Medusas egen fullføring av handlekurven, mens den er låst (src/workflows/hooks/kontroller-brett.ts).
// Den siste gjelder også for handlekurver som fullføres gjennom Medusas vanlige ruter.

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()

// Medusas innebygde betaling. Den godkjenner alt uten at noen betaler, så den er bare til å prøve butikken.
export const MANUELL_BETALING = "pp_system_default"

// Fraktselskapet bak fraktmåtene. Bonden sender selv, så Medusas manuelle leverandør er riktig: den gjør ingenting
// annet enn å registrere forsendelsen.
export const FRAKTLEVERANDOR = "manual_manual"

// Den manuelle betalingen er bare lov når BETALING_MANUELL=1 er satt for backend. Uten den nekter backend å gjøre en
// handlekurv betalt med den til en ordre, uansett hva butikken sender.
export const manuellBetalingTillatt = (env: NodeJS.ProcessEnv = process.env) => env.BETALING_MANUELL === "1"

export function kontrollerBetalingsmater(leverandorer: string[], env: NodeJS.ProcessEnv = process.env) {
  if (leverandorer.includes(MANUELL_BETALING) && !manuellBetalingTillatt(env)) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.manuellBetaling")
  }
}

// Lageret: pluggene i pakkene regnes med, for en pakke trekker fra de samme pluggene som sortene.
// igjen er det som er ledig når andres ordre er trukket fra. Brettets egne plugger er ikke reservert før det er kjøpt.
export function kontrollerLager(g: Brettgrunnlag, igjen: Map<string, number>) {
  for (const [sort_id, antall] of pluggerPerSort(g.linjer)) {
    const finnes = igjen.get(sort_id) ?? 0
    if (antall > finnes) {
      const navn = g.dropp.varer.find((v) => v.id === sort_id)?.navn ?? sort_id
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.bareIgjen", { antall: finnes, vare: navn })
    }
  }
}

// Fraktmåten på brettet må være droppets egen, til droppets pris. Ellers kunne en kunde lagt på en billigere
// fraktmåte fra et annet dropp gjennom Medusas vanlige ruter. Et tillegg til en bestilling har droppets fraktmåte for
// tillegg, til 0 kr. Et vanlig brett kan ikke ha den.
export function kontrollerFrakt(
  g: Pick<Brettgrunnlag, "dropp" | "tillegg_til">,
  metoder: { shipping_option_id: string | null; belop: number }[],
  fraktmater: { id: string; dropp_id: string | null; tillegg: boolean }[]
) {
  const metode = metoder[0]
  const fraktmate = metode && fraktmater.find((f) => f.id === metode.shipping_option_id)
  const tillegg = !!g.tillegg_til
  if (
    metoder.length !== 1 ||
    !fraktmate ||
    fraktmate.dropp_id !== g.dropp.id ||
    fraktmate.tillegg !== tillegg ||
    metode.belop !== (tillegg ? 0 : g.dropp.frakt)
  ) {
    throw feil(MedusaError.Types.NOT_ALLOWED, tillegg ? "feil.kasse.tilleggFrakt" : "feil.kasse.frakt")
  }
}

type Kurv = {
  ferdig: boolean
  tom: boolean
  leverandorer: string[]
  metoder: { shipping_option_id: string | null; belop: number }[]
  epost: string | null
  // Kontoen brettet hører til. Null for et brett uten konto.
  kunde_id: string | null
  adresse: Adresse
}

async function lesKurv(container: MedusaContainer, cart_id: string): Promise<Kurv | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: [
      "id", "completed_at", "items.id", "email", "customer_id", "customer.has_account",
      "payment_collection.payment_sessions.provider_id",
      "shipping_methods.shipping_option_id", "shipping_methods.amount",
      "shipping_address.first_name", "shipping_address.last_name", "shipping_address.address_1",
      "shipping_address.postal_code", "shipping_address.city", "shipping_address.phone",
    ],
    filters: { id: cart_id },
  })
  const kurv = data[0]
  if (!kurv) {
    return null
  }
  return {
    ferdig: !!kurv.completed_at,
    tom: !(kurv.items ?? []).length,
    leverandorer: (kurv.payment_collection?.payment_sessions ?? []).flatMap((s) => (s?.provider_id ? [s.provider_id] : [])),
    metoder: (kurv.shipping_methods ?? []).flatMap((m) =>
      m ? [{ shipping_option_id: m.shipping_option_id ?? null, belop: tall(m.amount) }] : []
    ),
    epost: kurv.email ?? null,
    kunde_id: kurv.customer?.has_account ? (kurv.customer_id ?? null) : null,
    adresse: tilAdresse(kurv.shipping_address),
  }
}

async function lesFraktmater(container: MedusaContainer, ider: string[]) {
  if (!ider.length) {
    return []
  }
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "shipping_option",
    fields: ["id", "data"],
    filters: { id: ider },
  })
  return data.map((f) => ({
    id: f.id,
    dropp_id: (f.data?.dropp_id as string | undefined) ?? null,
    tillegg: f.data?.tillegg === true,
  }))
}

// Reglene for et brett som skal kjøpes: droppet åpent og fristen ikke ute, hele enheter, riktig rabatt,
// nok plugger igjen, og droppets egen frakt.
export async function kontrollerBrettForKasse(container: MedusaContainer, g: Brettgrunnlag) {
  if (!g.linjer.length) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.tomt")
  }
  kontrollerBrett(g)
  await kontrollerSelger(container, g.dropp.id)
  kontrollerLager(g, await lesIgjen(container, g))
}

// Bare næringsdrivende bønder selger gjennom kassen (vilkårene, /vilkar og /vilkar-for-bonder). Da gjelder
// forbrukerkjøpsloven og angrerettloven, og kassen kan si «Selgeren er næringsdrivende» (angrerettloven § 9 a).
// Organisasjonsnummeret i profilen er bondens erklæring. Uten det tar kassen ikke imot bestillingen.
async function kontrollerSelger(container: MedusaContainer, dropp_id: string) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "dropp",
    fields: ["id", "bonde.orgnr"],
    filters: { id: dropp_id },
  })
  const orgnr = (data[0] as { bonde?: { orgnr?: string | null } } | undefined)?.bonde?.orgnr
  if (!orgnr?.trim()) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.selgerUtenForetak")
  }
}

// Den siste kontrollen, inne i Medusas fullføring (validate-kroken i completeCartWorkflow).
// En handlekurv som alt er en ordre, slippes gjennom: da gir Medusa tilbake den samme ordren, og et dobbelt trykk
// lager aldri to. Lageret ville dessuten sett brettets egne reservasjoner og sagt nei.
export async function kontrollerKasse(container: MedusaContainer, cart_id: string) {
  const kurv = await lesKurv(container, cart_id)
  if (!kurv || kurv.ferdig) {
    return
  }
  kontrollerBetalingsmater(kurv.leverandorer)
  const g = await lesBrettgrunnlag(container, cart_id)
  if (!g) {
    return kontrollerForKjop(container, cart_id)
  }
  await kontrollerBrettForKasse(container, g)
  // Én bestilling per kunde per dropp: et vanlig brett når hun ikke har en åpen bestilling, ellers et tillegg til den.
  await kontrollerEnBestilling(container, g, kurv)
  const ider = kurv.metoder.flatMap((m) => (m.shipping_option_id ? [m.shipping_option_id] : []))
  kontrollerFrakt(g, kurv.metoder, await lesFraktmater(container, ider))
}

// Medusas egen rute for å fullføre en handlekurv (POST /store/carts/:id/complete) avviser brett. Et brett blir en ordre
// bare gjennom kassen (POST /store/brett/:id/fullfor), som holder lagerlåsen for droppet. Reglene og vernet mot
// manuell betaling kontrolleres uansett i validate-kroken, også for handlekurver som fullføres andre veier.
export async function stoppFullforingUtenomKassen(
  req: { params: Record<string, string>; scope: MedusaContainer },
  _res: unknown,
  neste: () => void
) {
  const { data } = await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "cart",
    fields: ["id", "dropp.id"],
    filters: { id: req.params.id },
  })
  if (data[0]?.dropp) {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.kasse.brukKassen")
  }
  neste()
}

// Medusas GET /store/orders/:id gir ordren til alle som har id-en, med navn, adresse og telefon. Her bare til den
// innloggede kunden som eier den. Ellers er svaret det samme som når ordren ikke finnes. Kvitteringen uten innlogging
// går gjennom /store/bestilling/:id med nøkkelen. Listen (/store/orders) krever innlogging og gir bare egne ordre
// fra før. Overføring av ordre mellom kunder brukes ikke, og er stengt.
export async function bareEgenOrdre(
  req: { params: Record<string, string>; scope: MedusaContainer; auth_context?: { actor_id?: string } },
  _res: unknown,
  neste: () => void
) {
  const kunde_id = req.auth_context?.actor_id
  const { data } = kunde_id
    ? await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "order",
        fields: ["id", "customer_id"],
        filters: { id: req.params.id },
      })
    : { data: [] }
  if (!kunde_id || data[0]?.customer_id !== kunde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
  }
  neste()
}

export function stengtOrdreoverforing() {
  throw feil(MedusaError.Types.NOT_FOUND, "feil.kasse.fantIkkeBestillingen")
}

// SELGEREN slik hun står i profilen idet kunden bestiller. Lagres på ordren, så kvitteringen viser det kunden
// handlet under, også om bonden endrer profilen senere.
export type Selger = {
  handle: string
  merke: string
  navn: string
  sted: string
  firmanavn: string | null
  orgnr: string | null
  adresse: string | null
  postnummer: string | null
  poststed: string | null
  epost: string | null
  telefon: string | null
}

export const SELGERFELT = [
  "handle", "merke", "navn", "sted", "firmanavn", "orgnr", "adresse", "postnummer", "poststed", "epost", "telefon",
] as const

export const tilSelger = (bonde: Record<(typeof SELGERFELT)[number], string | null>): Selger => ({
  handle: bonde.handle ?? "",
  merke: bonde.merke ?? "",
  navn: bonde.navn ?? "",
  sted: bonde.sted ?? "",
  firmanavn: bonde.firmanavn,
  orgnr: bonde.orgnr,
  adresse: bonde.adresse,
  postnummer: bonde.postnummer,
  poststed: bonde.poststed,
  epost: bonde.epost,
  telefon: bonde.telefon,
})

// KVITTERINGEN kan ses av kontoen som bestilte, eller med nøkkelen i lenken. Nøkkelen lages når ordren lages, og står
// i lenken i e-posten og i adressen kunden sendes til etter betalingen.
export const lagKvitteringsnokkel = () => randomBytes(24).toString("base64url")

export const sammeNokkel = (lagret: unknown, oppgitt: unknown) => {
  if (typeof lagret !== "string" || typeof oppgitt !== "string" || !lagret || lagret.length !== oppgitt.length) {
    return false
  }
  return timingSafeEqual(Buffer.from(lagret), Buffer.from(oppgitt))
}

// ORDREN FRA ET BRETT: lenkes til droppet (src/links/dropp-ordre.ts), og får selgeren og nøkkelen til kvitteringen i
// metadata. Medusas fullføring har ingen krok etter at ordren er laget som en app kan bruke, så dette kjøres av kassen
// rett etter fullføringen (src/workflows/kasse/fullfor-brett.ts), og av e-posten når ordren er lagt inn, for ordre som
// er fullført en annen vei (src/subscribers/ordre-lagt-inn.ts). Det som alt er gjort, gjøres ikke om igjen, så nøkkelen
// og selgeren står fast. Gir false når ordren ikke kommer fra et brett.
export async function knyttOrdreTilDropp(container: MedusaContainer, order_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: ordrer } = await query.graph({
    entity: "order",
    fields: ["id", "metadata", "dropp.id"],
    filters: { id: order_id },
  })
  const ordre = ordrer[0]
  if (!ordre) {
    return false
  }
  const metadata = (ordre.metadata ?? {}) as Record<string, unknown>
  if (ordre.dropp && metadata.kvittering_nokkel) {
    return true
  }
  const { data: koblinger } = await query.graph({
    entity: "order_cart",
    fields: ["cart_id"],
    filters: { order_id },
  })
  const cart_id = koblinger[0]?.cart_id
  if (!cart_id) {
    return false
  }
  const { data: kurver } = await query.graph({
    entity: "cart",
    fields: ["id", "dropp.id", "dropp.handle", "dropp.bonde.id", ...SELGERFELT.map((felt) => `dropp.bonde.${felt}`)],
    filters: { id: cart_id },
  })
  const dropp = kurver[0]?.dropp
  if (!dropp) {
    return false
  }
  if (!ordre.dropp) {
    await container.resolve(ContainerRegistrationKeys.LINK).create({
      [DROPP_MODULE]: { dropp_id: dropp.id },
      [Modules.ORDER]: { order_id },
    })
  }
  await container.resolve(Modules.ORDER).updateOrders([
    {
      id: order_id,
      metadata: {
        ...metadata,
        dropp_id: dropp.id,
        dropp_handle: dropp.handle,
        bonde_id: dropp.bonde?.id ?? null,
        selger: metadata.selger ?? (dropp.bonde ? tilSelger(dropp.bonde) : null),
        kvittering_nokkel: metadata.kvittering_nokkel ?? lagKvitteringsnokkel(),
      },
    },
  ])
  return true
}

// Versjonen av vilkårene kunden sier ja til i kassen: datoen kjøpsvilkårene på /vilkar gjelder fra. Lagres på ordren
// sammen med tidspunktet. Byttes når kjøpsvilkårene (apps/storefront/src/i18n/meldinger/*/juss.json, «vilkar») eller
// punktene i kassen (kasse.json, «vilkar») endres, og datoen på sidene byttes samtidig (juss.json, «felles.gjelderFra»).
export const VILKARSVERSJON = "2026-12-22"
