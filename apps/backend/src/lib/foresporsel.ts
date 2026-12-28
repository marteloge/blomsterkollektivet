import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import type BondeService from "../modules/bonde/service"
import { OVERRASK } from "../modules/foresporsel/models/felles"
import { KART_MODULE } from "../modules/kart"
import type KartService from "../modules/kart/service"
import type { Kandidatsok } from "../workflows/foresporsel/skjema"
import { avstandKm } from "./kart"
import { lesNavnevisning } from "./navnevisning"

// FORESPØRSLENE (/foresporsel). Her leses det bare: bøndene som passer, rangert som i skissen
// (design/blaatrykk/foresporsel.html, vurder()), innboksen til bonden, og det hun har sagt at hun tar av oppdrag.
// Det som lagres, gjøres i src/workflows/foresporsel.

// Landet stedet slås opp i, etter språket i butikken. Engelsk er butikken på .no.
const LAND: Record<string, string> = { nb: "NO", sv: "SE", da: "DK", en: "NO" }
export const landFor = (sprak: string) => LAND[sprak] ?? "NO"

// «STAVANGER» fra postnummerregisteret blir «Stavanger», «SANDNES-SØR» blir «Sandnes-Sør».
const stedsnavn = (navn: string) =>
  navn === navn.toUpperCase() ? navn.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (bokstav) => bokstav.toUpperCase()) : navn

// Det kunden skrev, med stedet det ble slått opp til: «4010 Stavanger». Skrev hun et sted, står det som hun skrev det.
export const stedMedNavn = (sted: string, navn: string | null) =>
  /^\d/.test(sted.trim()) && navn ? `${sted.trim()} ${navn}` : sted.trim()

type Punkt = { lat: number; lon: number }

// Stedet kunden skrev: et postnummer («4010», «4010 Stavanger», «111 22») eller et poststed. Finnes det ikke i
// landet hennes, prøves de andre nordiske landene. Ukjent sted gir null, og da regnes ingen avstand.
export async function finnSted(container: MedusaContainer, tekst: string, land: string) {
  const kart: KartService = container.resolve(KART_MODULE)
  const nummer = tekst.trim().match(/^\d[\d ]{2,6}\d/)?.[0]
  if (nummer) {
    const andre = ["NO", "SE", "DK"].filter((l) => l !== land)
    for (const l of [land, ...andre]) {
      const funnet = await kart.finnPostnummer(l, nummer)
      if (funnet) {
        return { navn: stedsnavn(funnet.poststed ?? nummer.trim()), punkt: { lat: funnet.lat, lon: funnet.lon } }
      }
    }
    return null
  }
  const navn = tekst.trim()
  const funnet = (await kart.finnPoststed(navn, land)) ?? (await kart.finnPoststed(navn))
  return funnet ? { navn: stedsnavn(funnet.poststed), punkt: { lat: funnet.lat, lon: funnet.lon } } : null
}

// En lapp på kortet: hvorfor hun passer, eller hva som ikke passer. Butikken setter teksten (foresporsel.lapp.<kode>).
// liste er verdiene lappen gjelder (produkter og farger som nøkler, blomster som navn), sted er stedsnavnet.
export type Lapp = { kode: string; liste?: string[]; sted?: string }

type Slekt = { handle: string; navn: string; bilde: string | null }

// Bøndene som tar imot forespørsler, med det rangeringen trenger: hva de tar, hvor de er, svartiden, fargene og
// slektene fra sortene på siden. Navnene på slektene er på språket kunden ba om.
async function lesKandidater(container: MedusaContainer, locale?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const kart: KartService = container.resolve(KART_MODULE)
  const { data } = await query.graph({
    entity: "bonde",
    fields: [
      "id", "handle", "merke", "navn", "sted", "bilde", "bilde_fokus", "bilde_zoom", "anledninger", "produkter",
      "henting", "leveringsradius_km", "sender_med_posten", "sproyter",
    ],
    filters: { status: "godkjent", foresporsler: true },
  })
  const ider = data.map((bonde) => bonde.id)
  const [sider, punkter] = await Promise.all([
    ider.length ? bonder.listBondesides({ bonde_id: ider }) : [],
    kart.lesBondepunkter(ider),
  ])
  const sideFor = new Map(sider.map((side) => [side.bonde_id, side]))
  const sortider = [...new Set(sider.flatMap((side) => (side.blomstene as unknown as string[] | null) ?? []))]
  const { data: sorter } = sortider.length
    ? await query.graph(
        {
          entity: "plantesort",
          fields: [
            "id", "fargegrupper", "art.status", "art.slekt.id", "art.slekt.handle", "art.slekt.navn",
            "art.slekt.latinsk_navn",
            "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
          ],
          filters: { id: sortider, status: "godkjent" },
        },
        { locale }
      )
    : { data: [] }
  const sortFor = new Map(sorter.filter((sort) => sort.art?.status === "godkjent").map((sort) => [sort.id, sort]))
  // Slektsnavnet på kundens språk, eller det latinske navnet (lib/navnevisning.ts).
  const vis = await lesNavnevisning(container, locale, [...sortFor.values()].map((sort) => sort.art.slekt.id))
  // Slektene bøndene dyrker, med portrettet av den første sorten som har et. De er valgene under «Hvilke blomster?».
  const slekter = new Map<string, Slekt>()
  for (const sort of sortFor.values()) {
    const slekt = sort.art.slekt
    const portrett = sort.bilder
      .filter((bilde) => bilde?.status === "godkjent" && bilde.rolle === "portrett")
      .sort((a, b) => a!.rekkefolge - b!.rekkefolge)[0]
    const fra = slekter.get(slekt.handle)
    if (!fra || (!fra.bilde && portrett)) {
      slekter.set(slekt.handle, { handle: slekt.handle, navn: vis.navn(slekt).navn, bilde: portrett?.url ?? null })
    }
  }
  const kandidater = data.map((bonde) => {
    const side = sideFor.get(bonde.id)
    const mine = ((side?.blomstene as unknown as string[] | null) ?? []).flatMap((id) => sortFor.get(id) ?? [])
    const kontakt = side?.kontakt as { svartid?: string } | null | undefined
    return {
      ...bonde,
      farger: new Set(mine.flatMap((sort) => (sort.fargegrupper as string[]) ?? [])),
      slekter: new Set(mine.map((sort) => sort.art.slekt.handle)),
      svartid: kontakt?.svartid ?? "to",
      punkt: (punkter.get(bonde.id) ?? null) as Punkt | null,
    }
  })
  return { kandidater, slekter }
}

type Kandidat = Awaited<ReturnType<typeof lesKandidater>>["kandidater"][number]

// VURDERINGEN av én bonde mot svarene, som i skissen: lappene som passer, det som ikke passer, om hun passer i det
// hele tatt, og poeng for rekkefølgen. Ute er bare det som ikke kan gå: feil anledning, ingen av produktene, for
// langt unna, ikke sending, eller «Uten sprøyting» når hun sprøyter. Farger og blomster endrer bare rekkefølgen.
function vurder(b: Kandidat, sok: Kandidatsok, sted: { navn: string; punkt: Punkt } | null, slekter: Map<string, Slekt>) {
  const treff: Lapp[] = []
  const mangler: Lapp[] = []
  let passer = true
  let poeng = 0
  const d = sted && b.punkt ? avstandKm(sted.punkt, b.punkt) : null
  const anledninger = b.anledninger as string[]
  const produkter = b.produkter as string[]

  // Anledning. «Til meg selv» og «Annet» utelukker ingen.
  if (sok.anledning && sok.anledning !== "selv" && sok.anledning !== "annet") {
    if (anledninger.includes(sok.anledning)) {
      treff.push({ kode: `tar.${sok.anledning}` })
      poeng += 2
    } else {
      mangler.push({ kode: `tarIkke.${sok.anledning}` })
      passer = false
    }
  }
  // Hva. Hun passer hvis hun lager minst én av tingene.
  if (sok.produkter.length) {
    const har = sok.produkter.filter((p) => produkter.includes(p))
    const mangel = sok.produkter.filter((p) => !produkter.includes(p))
    if (har.length) {
      treff.push({ kode: "tilbyr", liste: har })
      poeng += har.length
    } else {
      passer = false
    }
    if (mangel.length) {
      mangler.push({ kode: "tilbyrIkke", liste: mangel })
    }
  }
  // Hvor. Hente og levere krever at det er nært nok. Posten når hele landet.
  const nart = d === null || sok.avstand === 0 || d <= sok.avstand
  const mater = new Set(sok.levering.length ? sok.levering : ["hente", "levert", "post"])
  const valgt = new Set(sok.levering)
  const kunPlugg = sok.produkter.length > 0 && sok.produkter.every((p) => p === "plugg")
  let naar = false
  if (mater.has("levert") && b.leveringsradius_km > 0 && d !== null && d <= b.leveringsradius_km && nart) {
    treff.push({ kode: "leverer", sted: sted!.navn })
    naar = true
    poeng += 1
  } else if (valgt.has("levert") && d !== null) {
    mangler.push({ kode: "levererIkke", sted: sted!.navn })
  }
  if (mater.has("hente") && b.henting && nart) {
    if (!treff.some((lapp) => lapp.kode === "leverer")) {
      treff.push({ kode: "hentes" })
    }
    naar = true
  } else if (valgt.has("hente") && !nart) {
    mangler.push({ kode: "forLangt" })
  }
  const sender = b.sender_med_posten === "ja" || (b.sender_med_posten === "plugger" && (kunPlugg || !sok.produkter.length))
  if (mater.has("post") && sender) {
    treff.push({ kode: b.sender_med_posten === "plugger" ? "postPlugger" : "post" })
    naar = true
  } else if (valgt.has("post")) {
    mangler.push({ kode: b.sender_med_posten === "plugger" ? "barePluggerPost" : "ikkePost" })
  }
  if (!naar) {
    passer = false
  }
  // Farger og blomster trekker opp, men utelukker ingen. Uten sorter på siden vet vi ikke fargene hennes, og da
  // sier kortet ingenting om dem.
  const farger = sok.farger.filter((f) => f !== "sesong")
  if (farger.length && b.farger.size) {
    const har = farger.filter((f) => b.farger.has(f))
    if (har.length) {
      treff.push({ kode: "farger", liste: har })
      poeng += har.length
    } else {
      mangler.push({ kode: "ikkeFarger", liste: farger })
    }
  }
  const blomster = sok.blomster.filter((f) => f !== OVERRASK)
  if (blomster.length) {
    const navn = (handles: string[]) => handles.map((h) => slekter.get(h)?.navn ?? h)
    const har = blomster.filter((f) => b.slekter.has(f))
    if (har.length) {
      treff.push({ kode: "dyrker", liste: navn(har) })
      poeng += har.length
    } else {
      mangler.push({ kode: "dyrkerIkke", liste: navn(blomster) })
    }
  }
  if (b.sproyter === "nei") {
    treff.push({ kode: "usproytet" })
    if (sok.usproytet) {
      poeng += 1
    }
  } else if (sok.usproytet) {
    mangler.push({ kode: "ikkeUsproytet" })
    passer = false
  }
  return { treff, mangler, passer, poeng, d }
}

// BØNDENE SOM KAN FÅ FORESPØRSELEN, med vurderingen. De som passer, står først, sortert etter poeng og så etter
// avstand, som i skissen. blomster er slektene bøndene dyrker (valgene i trinn 1). Regnet for alle godkjente
// bønder hver gang. Det holder så lenge de er noen hundre. Blir de mange flere, bør det første utvalget gjøres
// i databasen (anledning, produkter, avstand).
export async function vurderBonder(container: MedusaContainer, sok: Kandidatsok, land: string, locale?: string) {
  const [{ kandidater, slekter }, sted] = await Promise.all([
    lesKandidater(container, locale),
    sok.sted?.trim() ? finnSted(container, sok.sted, land) : Promise.resolve(null),
  ])
  const vurdert = kandidater
    .map((bonde) => ({ bonde, ...vurder(bonde, sok, sted, slekter) }))
    .sort(
      (a, b) =>
        Number(b.passer) - Number(a.passer) ||
        b.poeng - a.poeng ||
        (a.d ?? 1e9) - (b.d ?? 1e9) ||
        a.bonde.merke.localeCompare(b.bonde.merke, "nb")
    )
  return {
    sted: sted ? { navn: sted.navn } : null,
    bonder: vurdert.map(({ bonde, treff, mangler, passer, d }) => ({
      handle: bonde.handle,
      merke: bonde.merke,
      navn: bonde.navn,
      sted: bonde.sted,
      bilde: bonde.bilde,
      bilde_fokus: bonde.bilde_fokus,
      bilde_zoom: bonde.bilde_zoom,
      svartid: bonde.svartid,
      km: d === null ? null : Math.round(d * 10) / 10,
      passer,
      treff,
      mangler,
    })),
    blomster: [...slekter.values()].sort((a, b) => a.navn.localeCompare(b.navn, "nb")),
  }
}

// BONDENS FORESPØRSLER: de hun har fått, nyeste først, med alt kunden skrev. Med mottaker_id bare den ene (konteksten
// ved siden av samtalen i innboksen, src/lib/samtale.ts). Navnene på blomstene står som slekt-adresser i
// forespørselen og slås opp på språket hun leser på.
export async function lesInnboks(container: MedusaContainer, bonde_id: string, locale?: string, mottaker_id?: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "foresporsel_mottaker",
    fields: [
      "id", "status", "lest_at", "besvart_at", "created_at",
      "foresporsel.id", "foresporsel.anledning", "foresporsel.dato", "foresporsel.fleksibel", "foresporsel.sted",
      "foresporsel.sted_navn", "foresporsel.levering", "foresporsel.produkter", "foresporsel.farger",
      "foresporsel.blomster", "foresporsel.budsjett", "foresporsel.tekst", "foresporsel.usproytet",
      "foresporsel.navn", "foresporsel.epost", "foresporsel.telefon", "foresporsel.created_at",
    ],
    filters: mottaker_id ? { bonde_id, id: mottaker_id } : { bonde_id },
  })
  // Hvor mange bønder hver forespørsel gikk til, talt for seg: filteret på bonden over gjelder også de nøstede radene.
  const alle = data.length
    ? (await query.graph({
        entity: "foresporsel_mottaker",
        fields: ["foresporsel_id"],
        filters: { foresporsel_id: data.map((rad) => rad.foresporsel.id) },
      })).data
    : []
  const antall = new Map<string, number>()
  for (const rad of alle) {
    antall.set(rad.foresporsel_id, (antall.get(rad.foresporsel_id) ?? 0) + 1)
  }
  const handles = [...new Set(data.flatMap((rad) => (rad.foresporsel.blomster as string[]).filter((h) => h !== OVERRASK)))]
  const { data: slekter } = handles.length
    ? await query.graph({ entity: "planteslekt", fields: ["handle", "navn"], filters: { handle: handles } }, { locale })
    : { data: [] }
  const slektnavn = new Map(slekter.map((slekt) => [slekt.handle, slekt.navn]))
  return data
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
    .map(({ foresporsel: f, ...mottaker }) => ({
      id: mottaker.id,
      status: mottaker.status,
      lest_at: mottaker.lest_at,
      besvart_at: mottaker.besvart_at,
      sendt_at: mottaker.created_at,
      anledning: f.anledning,
      dato: f.dato,
      fleksibel: f.fleksibel,
      sted: stedMedNavn(f.sted, f.sted_navn),
      levering: f.levering as string[],
      produkter: f.produkter as string[],
      farger: f.farger as string[],
      blomster: (f.blomster as string[]).map((h) => (h === OVERRASK ? h : slektnavn.get(h) ?? h)),
      budsjett: f.budsjett,
      tekst: f.tekst,
      usproytet: f.usproytet,
      navn: f.navn,
      epost: f.epost,
      telefon: f.telefon,
      // Hvor mange andre bønder som fikk den samme. Hvem de er, ser hun ikke.
      andre: Math.max(0, (antall.get(f.id) ?? 1) - 1),
    }))
}

// DET BONDEN TAR AV OPPDRAG (/admin/profil), og fargene fra sortene på siden hennes, så hun ser hva kundene ser.
export async function lesOppdrag(container: MedusaContainer, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [{ data }, [side]] = await Promise.all([
    query.graph({
      entity: "bonde",
      fields: [
        "foresporsler", "anledninger", "produkter", "henting", "leveringsradius_km", "sender_med_posten", "sproyter",
      ],
      filters: { id: bonde_id },
    }),
    bonder.listBondesides({ bonde_id }, { take: 1 }),
  ])
  const ider = (side?.blomstene as unknown as string[] | null) ?? []
  const { data: sorter } = ider.length
    ? await query.graph({ entity: "plantesort", fields: ["fargegrupper"], filters: { id: ider, status: "godkjent" } })
    : { data: [] }
  const kontakt = side?.kontakt as { svartid?: string } | null | undefined
  return {
    ...data[0],
    farger: [...new Set(sorter.flatMap((sort) => (sort.fargegrupper as string[]) ?? []))],
    svartid: kontakt?.svartid ?? "to",
  }
}
