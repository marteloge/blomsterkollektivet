import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { BONDE_MODULE } from "../modules/bonde"
import { ONSKEFUNKSJONER } from "../modules/bonde/models/onske"
import type BondeService from "../modules/bonde/service"
import { DELER, FARGEFORSLAG, LAGRINGSDELER, TILBUDSTYPER, type Innhold } from "../workflows/bondeside/skjema"
import { lesDroppliste, lesMedbondeDropp } from "./dropp"
import { lesNavnevisning } from "./navnevisning"
import { fase } from "./fase"
import { harTilgang, lesAbonnement, nivaInfo, sideForNiva } from "./niva"
import { tellPameldte } from "./pamelding"
import { feil, tekst } from "./tekster"
// Vurderinger (bolk 5): omtalene på siden til bonden
import { lesOmtaler } from "./vurdering"

// BØNDENE slik bondens egne sider og administrator ser dem. Her leses det bare.
// Endringer gjøres i arbeidsflytene i src/workflows/bonde.

const BONDEFELT = [
  "id", "handle", "merke", "navn", "sted", "omtale", "bilde", "bilde_fokus", "bilde_zoom", "instagram", "status",
  "facebook", "nettside", "epost", "telefon", "firmanavn", "orgnr", "mva_registrert", "adresse", "postnummer", "poststed",
  "land", "sprak", "created_at",
  "dropps.handle", "dropps.navn", "dropps.status", "dropps.apner_at", "dropps.frist_at", "dropps.stenger_at",
  "dropps.sendes",
  "customers.id", "customers.email", "customers.first_name", "customers.last_name",
]

async function lesRader(container: MedusaContainer, filters: Record<string, unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "bonde", fields: BONDEFELT, filters })
  return data
}

type Bonderad = Awaited<ReturnType<typeof lesRader>>[number]

const felles = (bonde: Bonderad) => ({
  handle: bonde.handle,
  merke: bonde.merke,
  navn: bonde.navn,
  sted: bonde.sted,
  omtale: bonde.omtale,
  bilde: bonde.bilde,
  bilde_fokus: bonde.bilde_fokus,
  bilde_zoom: bonde.bilde_zoom,
  instagram: bonde.instagram,
  facebook: bonde.facebook,
  nettside: bonde.nettside,
  epost: bonde.epost,
  telefon: bonde.telefon,
  firmanavn: bonde.firmanavn,
  orgnr: bonde.orgnr,
  mva_registrert: bonde.mva_registrert,
  adresse: bonde.adresse,
  postnummer: bonde.postnummer,
  poststed: bonde.poststed,
  land: bonde.land,
  sprak: bonde.sprak,
  status: bonde.status,
  dropp: (bonde.dropps ?? []).flatMap((dropp) =>
    dropp
      ? [
          {
            handle: dropp.handle,
            navn: dropp.navn,
            status: dropp.status,
            apner_at: dropp.apner_at,
            frist_at: dropp.frist_at,
            stenger_at: dropp.stenger_at,
            fase: fase(dropp),
            sendes: dropp.sendes,
          },
        ]
      : []
  ),
})

// Bonden kontoen hører til, eller null. Det er dette som avgjør om en innlogget kunde får bondens sider.
export async function lesBondeForKunde(container: MedusaContainer, kunde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "customer", fields: ["bonde.id"], filters: { id: kunde_id } })
  const id = data[0]?.bonde?.id
  if (!id) {
    return null
  }
  const [bonde] = await lesRader(container, { id })
  return bonde ? felles(bonde) : null
}

type Visning = { locale?: string; kunde_id?: string; utkast?: boolean }

// Bondens side i butikken: profilen til en godkjent bonde, droppene hennes slik forsiden viser dem, og siden hun har
// satt opp. Null ellers. Med utkast og innlogget eier vises utkastet der det finnes (forhåndsvisningen).
// Gateadressen og postnummeret er ikke med. Om de skal vises for kundene, avgjør Marte. Til da står bare poststedet.
// Uten Pro vises egne farger som det nærmeste forslaget, og Pro-delene er skjult (sideForNiva i src/lib/niva.ts).
export async function lesOffentligBonde(container: MedusaContainer, handle: string, visning: Visning = {}) {
  const [bonde] = await lesRader(container, { handle, status: "godkjent" })
  if (!bonde) {
    return null
  }
  const [lest, abonnement] = await Promise.all([lesSide(container, bonde.id, bonde), lesAbonnement(container, bonde.id)])
  const visUtkast = !!(visning.utkast && lest.utkast && (await erEier(container, visning.kunde_id, bonde.id)))
  const side = sideForNiva(visUtkast && lest.utkast ? lest.utkast : lest.side, abonnement)
  const [hendelser, gardsbilder, blomstene, omtaler] = await Promise.all([
    lesHendelser(container, bonde.id),
    lesGardsbilder(container, bonde.id),
    lesBlomsterkort(container, bonde.id, side.blomstene, visning.locale),
    // Vurderinger (bolk 5): omtalene, snittet og fordelingen («Hva kundene sier», src/lib/vurdering.ts)
    lesOmtaler(container, bonde.id, visning.locale),
  ])
  // Bondens egne dropp, og droppene der bonden er medbonde (src/modules/dropp/models/medbonde.ts).
  const handles = [
    ...(bonde.dropps ?? []).flatMap((dropp) => (dropp ? [dropp.handle] : [])),
    ...(await lesMedbondeDropp(container, bonde.id)),
  ]
  return {
    handle: bonde.handle,
    merke: bonde.merke,
    navn: bonde.navn,
    sted: bonde.sted,
    omtale: bonde.omtale,
    bilde: bonde.bilde,
    bilde_fokus: bonde.bilde_fokus,
    bilde_zoom: bonde.bilde_zoom,
    instagram: bonde.instagram,
    facebook: bonde.facebook,
    nettside: bonde.nettside,
    // E-posten står alltid: den er en del av selgeropplysningene (e-handelsloven). Telefonen bare når hun har valgt
    // «Vis telefon» under Kontakt. Valget er av til hun slår det på.
    epost: bonde.epost,
    telefon: side.kontakt.vis_telefon ? bonde.telefon : null,
    firmanavn: bonde.firmanavn,
    orgnr: bonde.orgnr,
    poststed: bonde.poststed,
    dropp: handles.length ? await lesDroppliste(container, { handle: handles }, visning.locale) : [],
    side,
    utkast: visUtkast,
    // Widgetene på hennes egen nettside (/innebygd) viser «Gjennom Blomsterkollektivet» uten denne tilgangen.
    uten_merke: harTilgang(abonnement, "widget_uten_merke"),
    hendelser,
    gardsbilder,
    blomstene,
    // Vurderinger (bolk 5)
    omtaler,
  }
}

// Bondens ruter for dropp gjelder bare kontoer som hører til en godkjent bonde.
export async function krevGodkjentBonde(container: MedusaContainer, kunde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "customer",
    fields: ["bonde.id", "bonde.handle", "bonde.status"],
    filters: { id: kunde_id },
  })
  const bonde = data[0]?.bonde
  if (bonde?.status !== "godkjent") {
    throw feil(MedusaError.Types.NOT_ALLOWED, "feil.ikkeGodkjentBonde")
  }
  return { id: bonde.id, handle: bonde.handle }
}

// Alle bøndene, for administrator: søknadene først, og hvem som har tilgang til hver av dem.
export async function lesBonderForAdmin(container: MedusaContainer) {
  const rekke = { soknad: 0, godkjent: 1, avvist: 2 }
  return (await lesRader(container, {}))
    .sort((a, b) => rekke[a.status] - rekke[b.status] || a.merke.localeCompare(b.merke, "nb"))
    .map((bonde) => ({
      id: bonde.id,
      ...felles(bonde),
      sokt_at: bonde.created_at,
      medlemmer: (bonde.customers ?? []).flatMap((kunde) =>
        kunde
          ? [{ id: kunde.id, epost: kunde.email, navn: [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") }]
          : []
      ),
    }))
}

// BONDENS SIDE (/bonde/<bonde>). Formen er Bondesideinnhold i apps/storefront/src/lib/bk/bondeside-typer.ts.
// Til bonden har lagret noe, finnes det ingen rad. Da vises standardsiden, laget av profilen hennes. Tekstene i den
// er på bondens språk, for det er hun som skriver siden.

type Profil = {
  merke: string
  sted: string
  omtale: string | null
  bilde: string | null
  bilde_fokus: string | null
  sprak: string | null
}

// «Blomster i Byen» blir «BiB»: forbokstaven i hvert ord, høyst fire.
const initialerI = (merke: string) =>
  merke
    .split(/\s+/)
    .filter(Boolean)
    .map((ord) => ord[0])
    .join("")
    .slice(0, 4)

// «40% 30%» blir [40, 30]. Uten utsnitt står bildet midt i rammen.
const fokusFra = (tekst: string | null): [number, number] => {
  const deler = tekst?.match(/^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/)
  return deler ? [Number(deler[1]), Number(deler[2])] : [50, 50]
}

const STANDARDEMNER = ["bryllup", "kurs", "dropp", "annet"] as const

export function standardside(bonde: Profil): Innhold {
  const sprak = bonde.sprak
  return {
    deler: { rekkefolge: [...DELER], skjult: [] },
    utseende: { tema: "burgunder", skrift: "klassisk", farger: { ...FARGEFORSLAG.burgunder } },
    topp: {
      oppsett: "bue",
      tittel: "",
      sted: bonde.sted,
      ingress: bonde.omtale ?? "",
      bilde: bonde.bilde ? { fil: bonde.bilde, fokus: fokusFra(bonde.bilde_fokus) } : null,
      lapp: null,
      bredt: null,
      logo: null,
      initialer: initialerI(bonde.merke),
      bilder3: [],
      snarveier: { dropp: true, skjer: true, besok: true, blomstene: true },
      stempel: true,
    },
    // Pluggplantene selger alle bøndene gjennom droppene. Resten slår hun på selv. Uten eget navn viser butikken
    // standardnavnet på kundens språk.
    tilbud: TILBUDSTYPER.map((id) => ({
      id,
      navn: "",
      pa: id === "plugger",
      tekst: "",
      bilde: null,
    })),
    blomstene: [],
    sesongen: [],
    om: { sitat: "", tekst: "", bilde1: null, bilde2: null, fakta: [] },
    besok: { adresse: "omrade", avtale: "", steder: [] },
    kontakt: {
      ingress: "",
      emner: STANDARDEMNER.map((emne) => ({ navn: tekst(sprak, `side.emne.${emne}`), pa: true, egen: false })),
      vis_epost: false,
      vis_telefon: false,
      svartid: "to",
    },
    sporsmal: { egne: [] },
  }
}

const SIDEFELT = ["deler", ...LAGRINGSDELER] as const

// Den lagrede siden, og utkastet hvis det finnes. Delene utkastet ikke har, er som lagret.
export async function lesSide(container: MedusaContainer, bonde_id: string, profil: Profil) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const [rad] = await bonder.listBondesides({ bonde_id }, { take: 1 })
  const side = rad
    ? (Object.fromEntries(SIDEFELT.map((felt) => [felt, rad[felt]])) as unknown as Innhold)
    : standardside(profil)
  const utkast = rad?.utkast ? ({ ...side, ...rad.utkast } as Innhold) : null
  return { side, utkast }
}

// Datoen i dag i Norden, som «2026-12-21».
const dagI = (tid: Date) => tid.toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" })

// Hendelsene fra i dag og ett år frem. En hendelse som gjentas, er med til den siste gangen.
// alle: bonden ser også det som er passert, så hun kan rydde.
export async function lesHendelser(container: MedusaContainer, bonde_id: string, alle = false) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const iDag = new Date()
  const idag = dagI(iDag)
  const omEttAar = dagI(new Date(iDag.getFullYear() + 1, iDag.getMonth(), iDag.getDate()))
  const { data } = await query.graph({
    entity: "hendelse",
    fields: [
      "id", "type", "tittel", "handle", "tekst", "dato", "fra", "til", "gjentas", "gjentas_til", "sted", "sted_tekst", "pris",
      "plasser", "pamelding", "lenke", "bilde", "bilde_fokus",
    ],
    filters: alle ? { bonde_id } : { bonde_id, dato: { $lte: omEttAar } },
  })
  const hendelser = data
    .filter((h) => alle || (h.gjentas === "nei" ? h.dato : (h.gjentas_til ?? h.dato)) >= idag)
    .sort((a, b) => a.dato.localeCompare(b.dato) || (a.fra ?? "").localeCompare(b.fra ?? ""))
  // Påmelding (bolk 4): plassene som er tatt per gang, { "2027-03-13": 3 }. Bare tallet, aldri hvem.
  const pameldte = await tellPameldte(container, hendelser.filter((h) => h.pamelding === "her").map((h) => h.id))
  return hendelser.map((h) => ({ ...h, pameldte: pameldte[h.id] ?? {} }))
}

export async function lesGardsbilder(container: MedusaContainer, bonde_id: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "gardsbilde",
    fields: ["id", "fil", "album", "tekst", "fokus", "rekkefolge", "created_at"],
    filters: { bonde_id },
  })
  return data
    .sort((a, b) => a.rekkefolge - b.rekkefolge || String(a.created_at).localeCompare(String(b.created_at)))
    .map(({ created_at: _laget, ...bilde }) => bilde)
}

// Kortene for sortene på siden, i bondens rekkefølge. Bare sorter som er godkjent, sammen med arten, er med.
// Navnene kommer på språket kunden ba om. i_dropp: sorten er i et av bondens dropp som er åpent nå.
export async function lesBlomsterkort(container: MedusaContainer, bonde_id: string, ider: string[], locale?: string) {
  if (!ider.length) {
    return []
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: sorter }, { data: bonder }] = await Promise.all([
    query.graph(
      {
        entity: "plantesort",
        fields: [
          "id", "handle", "fullt_navn", "status",
          "art.id", "art.navn", "art.latinsk_navn", "art.status",
          "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
          "bilder.url", "bilder.rolle", "bilder.status", "bilder.rekkefolge",
        ],
        filters: { id: ider, status: "godkjent" },
      },
      { locale }
    ),
    query.graph({
      entity: "bonde",
      fields: ["dropps.status", "dropps.varer.plantesort.id"],
      filters: { id: bonde_id },
    }),
  ])
  const iApentDropp = new Set(
    (bonder[0]?.dropps ?? []).flatMap((dropp) =>
      dropp?.status === "apent" ? dropp.varer.flatMap((vare) => (vare?.plantesort ? [vare.plantesort.id] : [])) : []
    )
  )
  const etterId = new Map(sorter.filter((sort) => sort.art?.status === "godkjent").map((sort) => [sort.id, sort]))
  // Arts- og slektsnavnet på kundens språk, eller det latinske navnet (lib/navnevisning.ts).
  const vis = await lesNavnevisning(container, locale, [...etterId.values()].flatMap((sort) => [sort.art.id, sort.art.slekt.id]))
  return ider.flatMap((id) => {
    const sort = etterId.get(id)
    if (!sort) {
      return []
    }
    const portrett = sort.bilder
      .filter((bilde) => bilde?.status === "godkjent" && bilde.rolle === "portrett")
      .sort((a, b) => a!.rekkefolge - b!.rekkefolge)[0]
    return [
      {
        id: sort.id,
        handle: sort.handle,
        navn: sort.fullt_navn,
        slekt: { handle: sort.art.slekt.handle, ...vis.navn(sort.art.slekt) },
        art: vis.navn(sort.art),
        portrett: portrett?.url ?? null,
        i_dropp: iApentDropp.has(sort.id),
      },
    ]
  })
}

// Om den innloggede kunden hører til bonden. Bare da kan hun se utkastet sitt på den offentlige siden.
export async function erEier(container: MedusaContainer, kunde_id: string | undefined, bonde_id: string) {
  if (!kunde_id) {
    return false
  }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "customer", fields: ["bonde.id"], filters: { id: kunde_id } })
  return data[0]?.bonde?.id === bonde_id
}

// Alt redigeringen trenger: den lagrede siden, utkastet, hendelsene, bildene, sortkortene, profilen og nivået.
// Siden er slik hun lagret den, også det nivået ikke gir nå. Hva som er låst, står i niva.tilganger.
export async function lesMinSide(container: MedusaContainer, kunde_id: string, locale?: string) {
  const { id } = await krevGodkjentBonde(container, kunde_id)
  const [bonde] = await lesRader(container, { id })
  const { side, utkast } = await lesSide(container, id, bonde)
  const ider = [...new Set([...side.blomstene, ...(utkast?.blomstene ?? [])])]
  const [hendelser, gardsbilder, blomstene, abonnement, onsker] = await Promise.all([
    lesHendelser(container, id, true),
    lesGardsbilder(container, id),
    lesBlomsterkort(container, id, ider, locale),
    lesAbonnement(container, id),
    lesOnsker(container, id),
  ])
  const niva = nivaInfo(abonnement)
  return {
    side,
    utkast,
    hendelser,
    gardsbilder,
    blomstene,
    // Funksjonene som kommer, og som hun har sagt at hun vil ha.
    onsker,
    niva: { niva: niva.niva, provetid_til: niva.provetid_til, kan_prove: niva.kan_prove, tilganger: niva.tilganger },
    bonde: {
      handle: bonde.handle,
      merke: bonde.merke,
      navn: bonde.navn,
      sted: bonde.sted,
      omtale: bonde.omtale,
      epost: bonde.epost,
      telefon: bonde.telefon,
      instagram: bonde.instagram,
      facebook: bonde.facebook,
      nettside: bonde.nettside,
      bilde: bonde.bilde,
      bilde_fokus: bonde.bilde_fokus,
      land: bonde.land,
      sprak: bonde.sprak,
      status: bonde.status,
    },
  }
}

// Funksjonene bonden har sagt at hun vil ha, i den faste rekkefølgen.
export async function lesOnsker(container: MedusaContainer, bonde_id: string) {
  const bonder: BondeService = container.resolve(BONDE_MODULE)
  const onsker = new Set((await bonder.listOnskes({ bonde_id }, { select: ["funksjon"] })).map((o) => o.funksjon))
  return ONSKEFUNKSJONER.filter((funksjon) => onsker.has(funksjon))
}

// Alle funksjonene, også dem ingen har ønsket seg, med bøndene som vil ha dem. Flest ønsker først.
export async function lesOnskerForAdmin(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: onsker }, { data: bonder }] = await Promise.all([
    query.graph({ entity: "onske", fields: ["bonde_id", "funksjon", "created_at"] }),
    query.graph({ entity: "bonde", fields: ["id", "handle", "merke"] }),
  ])
  const bondeMed = new Map(bonder.map((bonde) => [bonde.id, bonde]))
  return ONSKEFUNKSJONER.map((funksjon) => {
    const hvem = onsker
      .filter((onske) => onske.funksjon === funksjon && bondeMed.has(onske.bonde_id))
      .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
      .map((onske) => {
        const bonde = bondeMed.get(onske.bonde_id)!
        return { id: bonde.id, handle: bonde.handle, merke: bonde.merke, onsket_at: onske.created_at }
      })
    return { funksjon, antall: hvem.length, bonder: hvem }
  }).sort((a, b) => b.antall - a.antall)
}
