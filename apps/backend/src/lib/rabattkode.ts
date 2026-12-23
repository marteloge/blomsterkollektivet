import type { BigNumberInput, MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MathBN, MedusaError, QueryContext } from "@medusajs/framework/utils"
import type { RABATTKODE_HVEM } from "../modules/dropp/models/felles"
import { VALUTA } from "./butikk"
import { fase, type Frister, harSluttsalg } from "./fase"
import { type Del, feil } from "./tekster"
import { datoMedOrd } from "./varsel"

// RABATTKODEN bonden sender ut i sluttsalget (src/modules/dropp/models/rabattkode.ts). Her står reglene og regnestykket.
// Koden lagres og stoppes i src/workflows/dropp/rabattkode.ts, og legges på brettet i src/workflows/brett/rabattkode.ts.
//
// Reglene, kontrollert hver gang brettet regnes ut og i den siste kontrollen før kjøp (kontrollerBrett i brett.ts):
//   Koden må høre til droppet. En kode fra et annet dropp er ukjent, med samme svar som en kode som ikke finnes.
//   Den må ikke være stoppet.
//   Droppet må være i sluttsalget, etter bestillingsfristen. Da kan ingen avbestille og kjøpe på nytt billigere.
//   hvem = kjopere: bare et tillegg til en betalt bestilling i droppet som ble lagt inn før koden ble laget.
//
// TO KAMPANJER PÅ SAMME LINJE: Medusa regner den andre kampanjen av det som er igjen etter den første
// (lineItemsAmount minus appliedPromotionsMap i @medusajs/promotion, compute-actions/line-items.js), så prosentene
// ganges: en linje til 300 kr med rabattrinn 10 % og kode 20 % blir 216 kr, ikke 210 kr. Medusa tar den største
// prosenten først (order: application_method.value DESC i promotion-module.js), så delingen mellom de to linjene i
// summen kommer an på hvilken som er størst, men summen er den samme. Prøvd på brettet 2026-12-23: 12 plugger til
// 40 kr (480 kr), rabattrinn 5 % og kode 20 %: koden 96 kr (20 % av 480), trinnet 19,20 kr (5 % av 384), igjen
// 364,80 kr = 480 × 0,95 × 0,80. Bonden får se det samme regnestykket (sluttpris under).

export const KODEFORM = /^[A-Z0-9]{4,20}$/

// Kunden kan skrive koden med små bokstaver og mellomrom rundt.
export const renKode = (kode: string) => kode.trim().toUpperCase()

export type Rabattkoderad = {
  kode: string
  prosent: number
  hvem: (typeof RABATTKODE_HVEM)[number]
  stoppet_at: Date | string | null
  // Når koden ble laget. hvem = kjopere: bare bestillinger lagt inn før dette.
  created_at: Date | string
}

export type Kodegrunnlag = {
  // Koden kunden har lagt på brettet (handlekurvens metadata.rabattkode). Null når hun ikke har lagt på noen.
  rabattkode: string | null
  dropp: Frister & { navn: string; rabattkoder: Rabattkoderad[] }
  // Bestillingen brettet er et gyldig tillegg til (lesBrettgrunnlag), med tidspunktet den ble lagt inn.
  tillegg: { lagt_inn: Date | string } | null
}

// Dagen koden begynner å virke: dagen etter bestillingsfristen, som er ut fristdagen norsk tid.
export const virkerFra = (frist_at: Date | string) => new Date(new Date(frist_at).getTime() + 1000)

// Hvorfor koden på brettet ikke gjelder, skrevet for kunden. Null når den gjelder, eller når det ikke er noen kode.
// sprak: språket datoen skrives på.
export function rabattkodeFeil(g: Kodegrunnlag, sprak: string, na = Date.now()): Del | null {
  if (!g.rabattkode) {
    return null
  }
  const kode = g.dropp.rabattkoder.find((k) => k.kode === g.rabattkode)
  if (!kode) {
    return { nokkel: "feil.rabattkode.ukjent", verdier: { kode: g.rabattkode } }
  }
  if (kode.stoppet_at) {
    return { nokkel: "feil.rabattkode.stoppet" }
  }
  const naa = fase(g.dropp, na)
  if (!naa) {
    return { nokkel: "feil.ikkeApent" }
  }
  if (naa === "ordinaer") {
    return g.dropp.frist_at
      ? { nokkel: "feil.rabattkode.forFristen", verdier: { dato: datoMedOrd(sprak, virkerFra(g.dropp.frist_at)) } }
      : { nokkel: "feil.rabattkode.ingenSluttsalg" }
  }
  if (
    kode.hvem === "kjopere" &&
    !(g.tillegg && new Date(g.tillegg.lagt_inn).getTime() < new Date(kode.created_at).getTime())
  ) {
    return { nokkel: "feil.rabattkode.bareKjopere", verdier: { dropp: g.dropp.navn } }
  }
  return null
}

// Koden på brettet når den gjelder, ellers null.
export const gyldigKode = (g: Kodegrunnlag, na = Date.now()) =>
  rabattkodeFeil(g, "nb", na) ? null : g.dropp.rabattkoder.find((k) => k.kode === g.rabattkode) ?? null

// Det kunden ender på for en plugg med begge rabattene, regnet som Medusa gjør: koden tas av prisen etter
// mengderabatten. Øre rundes som i Medusa, til hele øre.
export const sluttpris = (pris: number, trinn: number, kode: number) =>
  Math.round(pris * (1 - trinn / 100) * (1 - kode / 100) * 100) / 100

const tall = (verdi: unknown) => MathBN.convert((verdi ?? 0) as BigNumberInput).toNumber()
const kroner = (belop: number) => Math.round(belop * 100) / 100

type Justering = { code?: string | null; amount?: unknown } | null

// Rabatten per kampanjekode på linjene i en handlekurv eller ordre. Beløpene er Medusas egne justeringer på linjene
// (items.adjustments), med mva, så summen er det samme som forskjellen mellom listepris og det kunden betaler.
export function rabattPerKode(linjer: ({ adjustments?: Justering[] | null } | null)[]): Record<string, number> {
  const sum: Record<string, number> = {}
  for (const justering of linjer.flatMap((linje) => linje?.adjustments ?? [])) {
    if (justering?.code) {
      sum[justering.code] = kroner((sum[justering.code] ?? 0) + tall(justering.amount))
    }
  }
  return sum
}

// FOR BONDEN: droppet med fristene, rabattrinnene, sortene i rabatten og koden som ikke er stoppet. Andres dropp
// finnes ikke, sett fra bonden (som i src/lib/droppendring.ts).
export async function lesRabattkodegrunnlag(container: MedusaContainer, handle: string, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "dropp",
    fields: [
      "id", "handle", "status", "frist_at", "stenger_at", "bonde.id", "bonde.handle",
      "rabattrinn.fra", "rabattrinn.prosent",
      "rabattkoder.id", "rabattkoder.kode", "rabattkoder.prosent", "rabattkoder.hvem", "rabattkoder.stoppet_at",
      "rabattkoder.created_at",
      "varer.type", "varer.med_i_rabatt", "varer.rekkefolge", "varer.product.id", "varer.product.title",
    ],
    filters: { handle },
  })
  const dropp = data[0]
  if (!dropp || dropp.bonde?.id !== bonde_id) {
    throw feil(MedusaError.Types.NOT_FOUND, "feil.fantIkkeDroppet")
  }
  const iRabatt = dropp.varer
    .flatMap((vare) => (vare?.product && vare.type === "sort" && vare.med_i_rabatt ? [{ ...vare, product: vare.product }] : []))
    .sort((a, b) => a.rekkefolge - b.rekkefolge)
  return {
    id: dropp.id,
    handle: dropp.handle,
    bonde: dropp.bonde.handle,
    status: dropp.status,
    frist_at: dropp.frist_at,
    stenger_at: dropp.stenger_at,
    rabattrinn: dropp.rabattrinn
      .flatMap((trinn) => (trinn ? [{ fra: trinn.fra, prosent: trinn.prosent }] : []))
      .sort((a, b) => a.fra - b.fra),
    rabattkode: dropp.rabattkoder.find((kode) => kode && !kode.stoppet_at) ?? null,
    // Produktene til sortene som er med i mengderabatten: målet for kampanjen, og prisene i regnestykket.
    i_rabatt: iRabatt.map((vare) => vare.product.id),
    // Den sist stoppede koden, når ingen er i bruk. Kortet viser den med «Lag ny kode».
    sist_stoppet:
      dropp.rabattkoder
        .flatMap((kode) => (kode?.stoppet_at ? [{ ...kode, stoppet_at: kode.stoppet_at }] : []))
        .sort((a, b) => new Date(b.stoppet_at).getTime() - new Date(a.stoppet_at).getTime())[0] ?? null,
  }
}

// REGNESTYKKET bonden ser: listeprisen, med koden, og med koden og hvert rabattrinn, regnet som Medusa gjør
// (sluttpris). under: hvor mange prosent under listeprisen kunden er med koden og det høyeste trinnet.
export function regnestykke(pris: number, kode: number, rabattrinn: { fra: number; prosent: number }[]) {
  const trinn = rabattrinn.map((t) => ({ fra: t.fra, prosent: t.prosent, pris: sluttpris(pris, t.prosent, kode) }))
  const lavest = trinn.length ? trinn[trinn.length - 1].pris : sluttpris(pris, 0, kode)
  return {
    pris,
    med_kode: sluttpris(pris, 0, kode),
    trinn,
    under: pris > 0 ? Math.round((1 - lavest / pris) * 100) : 0,
  }
}

// KORTET «Sluttsalg og rabattkode» på /admin/dropp/<dropp>: fristene og fasen, koden med hvor mange bestillinger som
// har brukt den, og en sort med listeprisen, så bonden kan se hva kunden ender på (sluttpris).
// prosent: rabatten regnestykket regnes med. Uten den: koden som er i bruk, ellers 20 %.
export async function lesRabattkortet(container: MedusaContainer, handle: string, bonde_id: string, prosent?: number) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const g = await lesRabattkodegrunnlag(container, handle, bonde_id)
  const { data: produkter } = g.i_rabatt.length
    ? await query.graph({
        entity: "product",
        fields: ["id", "variants.calculated_price.calculated_amount"],
        filters: { id: g.i_rabatt },
        context: { variants: { calculated_price: QueryContext({ currency_code: VALUTA }) } },
      })
    : { data: [] }
  // Prisen regnes ut av Medusa og står ikke i typen til varianten.
  type Variant = { calculated_price?: { calculated_amount: BigNumberInput | null } | null }
  const priser = produkter
    .map((p) => tall((p.variants[0] as Variant | undefined)?.calculated_price?.calculated_amount))
    .filter((pris) => pris > 0)
  // Har sortene ulik pris, regnes både den billigste og den dyreste.
  const ytterst = priser.length ? [...new Set([Math.min(...priser), Math.max(...priser)])] : []
  const regnetMed = g.rabattkode?.prosent ?? (prosent && prosent >= 5 && prosent <= 70 ? Math.round(prosent) : 20)

  // Bestillingene i droppet som har rabatt fra koden (den i bruk, ellers den sist stoppede). Kansellerte teller ikke.
  const vist = g.rabattkode ?? g.sist_stoppet
  let bestillinger = 0
  if (vist) {
    const { data: droppene } = await query.graph({ entity: "dropp", fields: ["orders.id"], filters: { id: g.id } })
    const ider = ((droppene[0] as { orders?: ({ id: string } | null)[] } | undefined)?.orders ?? []).flatMap((o) =>
      o ? [o.id] : []
    )
    const { data: ordrer } = ider.length
      ? await query.graph({
          entity: "order",
          fields: ["id", "status", "items.adjustments.code", "items.adjustments.amount"],
          filters: { id: ider },
        })
      : { data: [] }
    bestillinger = ordrer.filter((o) => o.status !== "canceled" && (rabattPerKode(o.items ?? [])[vist.kode] ?? 0) > 0).length
  }

  return {
    handle: g.handle,
    bonde: g.bonde,
    status: g.status,
    frist_at: g.frist_at,
    stenger_at: g.stenger_at,
    fase: fase(g),
    // Droppet har et sluttsalg: Lukker for pakking er satt, og etter fristen. Uten det virker en kode aldri.
    har_sluttsalg: harSluttsalg(g),
    virker_fra: g.frist_at ? virkerFra(g.frist_at) : null,
    rabattrinn: g.rabattrinn,
    har_sorter: g.i_rabatt.length > 0,
    // Hva kunden ender på per plugg, for den billigste og den dyreste sorten i rabatten.
    regnestykke: { prosent: regnetMed, priser: ytterst.map((pris) => regnestykke(pris, regnetMed, g.rabattrinn)) },
    sist_stoppet:
      !g.rabattkode && g.sist_stoppet
        ? {
            kode: g.sist_stoppet.kode,
            prosent: g.sist_stoppet.prosent,
            hvem: g.sist_stoppet.hvem,
            stoppet_at: g.sist_stoppet.stoppet_at,
            bestillinger,
          }
        : null,
    kode: g.rabattkode
      ? {
          kode: g.rabattkode.kode,
          prosent: g.rabattkode.prosent,
          hvem: g.rabattkode.hvem,
          laget_at: g.rabattkode.created_at,
          bestillinger,
        }
      : null,
  }
}

export type Ordrerabatt = { kode: string; prosent: number; belop: number }

// RABATTENE I EN ORDRE, per kampanje: mengderabatten (rabattrinnet) og rabattkoden, hver for seg, med beløpet i
// kroner. Til kvitteringen og e-posten. null der ordren ikke har den rabatten.
export async function rabatterIOrdre(
  container: MedusaContainer,
  order_id: string
): Promise<{ mengderabatt: Ordrerabatt | null; rabattkode: Ordrerabatt | null }> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: [
      "id", "items.adjustments.code", "items.adjustments.amount",
      "dropp.rabattrinn.kampanjekode", "dropp.rabattrinn.prosent", "dropp.rabattkoder.kode", "dropp.rabattkoder.prosent",
    ],
    filters: { id: order_id },
  })
  const ordre = data[0] as
    | {
        items?: ({ adjustments?: Justering[] | null } | null)[] | null
        dropp?: {
          rabattrinn?: ({ kampanjekode: string; prosent: number } | null)[]
          rabattkoder?: ({ kode: string; prosent: number } | null)[]
        } | null
      }
    | undefined
  const per = rabattPerKode(ordre?.items ?? [])
  const finn = (kampanjer: { kode: string; prosent: number }[]) => {
    const kampanje = kampanjer.find((k) => per[k.kode])
    return kampanje ? { kode: kampanje.kode, prosent: kampanje.prosent, belop: per[kampanje.kode] } : null
  }
  const trinn = (ordre?.dropp?.rabattrinn ?? []).flatMap((t) => (t ? [{ kode: t.kampanjekode, prosent: t.prosent }] : []))
  const koder = (ordre?.dropp?.rabattkoder ?? []).flatMap((k) => (k ? [k] : []))
  return { mengderabatt: finn(trinn), rabattkode: finn(koder) }
}
