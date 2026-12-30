import { Droppbonde, Nyanse, Oversiktssort, SelgesI } from "@lib/bk/typer"
import { FARGER, KULDE, LEVETIDER, NYANSENOKLER, NYANSER, nyanserFor } from "./tekster"

// UTVALGET på oversikten (/blomst) og slektssiden (/blomst/<slekt>): søket, filtrene, visningen og den valgte sorten.
// Alt står i adressen, så et utvalg kan deles og virker uten JavaScript. Rene funksjoner, brukt både på tjeneren (første
// visning) og i nettleseren (filtreringen etterpå), så de to alltid gir samme resultat.

// SVEV (2026-12-29): begge de gamle visningene, «Foto» og «Hoder», viste frilagte bilder (ingen av stilkbildene er foto
// med bakgrunn), så de ble én: blomsterhodet med navnet under. Valget er nå om navnene står der («navn») eller bare
// hodene («hoder»). En gammel lenke med visning=hoder gir fortsatt bare hodene. visning=foto er ukjent og gir navnene.
export type Visning = "navn" | "hoder"
export const VISNINGER: Visning[] = ["navn", "hoder"]

// En sort på oversikten slik tjeneren sender den til nettleseren: selges_i har bare ekte salg, og droppene til
// prøvebøndene (lib/bk/prove.ts) står for seg i prove_i. Delingen gjøres på tjeneren (skillprove.ts), for listen over
// prøvebønder leses bare der. Et prøvedropp gjør altså ikke sorten «Kan bestilles nå».
export type Bibliotekssort = Oversiktssort & { prove_i: SelgesI[] }

// Filtrene i den rekkefølgen de står i menyen. art er fanene på slektssiden og står ikke i menyen. nyanse står under
// fargene, i samme gruppe (FARGE OG NYANSE under). slekt er planten slik kunden sier det: risp, kosmos, løvemunn
// (Marte 2026-12-30: «velge i filteret å se alle "risp"»). Livssyklusen står over planten (Marte 2026-12-31): den er
// tre korte valg, og listen med plantene er lang.
export const GRUPPER = ["farge", "nyanse", "bestill", "levetid", "slekt", "kulde", "blomst", "vaseliv", "bonde", "art"] as const
export type Gruppe = (typeof GRUPPER)[number]
export type Valg = Partial<Record<Gruppe, string[]>>

export type Utvalg = {
  q: string
  valg: Valg
  // Visningen som står i adressen. Uten den gjelder den kunden valgte sist (informasjonskapselen), ellers med navn.
  visning: Visning | null
  sort: string | null
}

export type Parametre = Record<string, string | string[] | undefined>

// Hvordan kunden liker å se biblioteket, husket i nettleseren: visningen hun valgte sist, og om menyen med filtrene står
// åpen. Informasjonskapsler, ikke localStorage, så tjeneren tegner det samme som nettleseren ved første visning.
// Menyen står ikke i adressen: en delt lenke skal ikke åpne menyen hos den som får den.
export const KAPSEL_VISNING = "bib-visning"
export const KAPSEL_MENY = "bib-meny"
export type Husket = { visning: Visning | null; meny: "apen" | "lukket" | null }

export const lesHusket = (visning: string | undefined, meny: string | undefined): Husket => ({
  visning: VISNINGER.includes(visning as Visning) ? (visning as Visning) : null,
  meny: meny === "apen" || meny === "lukket" ? meny : null,
})

// Parametrene som gir et annet utvalg av de samme sortene. Med noen av dem er adressen «noindex, follow».
// serie og side er fra den gamle søkesiden: de leses ikke lenger, men en gammel lenke skal ikke bli et eget treff.
export const UTVALGSPARAMETRE = ["q", ...GRUPPER, "visning", "sort", "serie", "side"]

// Blomsterstørrelsen i tre trinn, etter den største blomsten sorten kan få.
const BLOMST = ["liten", "middels", "stor"]
// Vaseliv: minst så mange dager.
const VASELIV = ["7", "10"]
// En adresse til en bonde eller art: små bokstaver, tall og bindestrek, som i Medusa.
const ADRESSE = /^[a-z0-9-]{1,80}$/

// NØKKELEN til en sort i oversikten og i adressen: «?sort=floks.blushing-bride». Sortens egen adresse er bare unik
// innen slekten: «Blushing Bride» finnes både som floks og som erteblomst, og sju slike par sto i biblioteket
// 2026-12-31. Med bare sortens adresse som nøkkel kunne den andre i paret ikke åpnes i panelet. Punktum skiller, for
// det står ikke i en adresse og trenger ikke kodes i en lenke.
export const sortnokkel = (sort: { handle: string; art: { slekt: { handle: string } } }) =>
  `${sort.art.slekt.handle}.${sort.handle}`
const SORTNOKKEL = /^[a-z0-9-]{1,80}(\.[a-z0-9-]{1,80})?$/

// Nøkkelen til sorten adressen peker på, eller null når den ikke finnes blant sortene. En lenke fra før nøkkelen kom,
// har bare sortens adresse («?sort=blushing-bride») og gir den første med adressen, som før.
export const kjentSort = (sorter: Bibliotekssort[], verdi: string | null) => {
  if (!verdi) {
    return null
  }
  const funnet = sorter.find((sort) => sortnokkel(sort) === verdi) ?? sorter.find((sort) => sort.handle === verdi)
  return funnet ? sortnokkel(funnet) : null
}

const bondeneI = (dropp: SelgesI) => (dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder)

// Bøndene som har sorten: de som selger den i et dropp som kan bestilles nå, de som dyrker den uten, og til sist
// prøvebøndene, så søket og filteret på bonde finner dem som før.
export const bondeneTil = (sort: Bibliotekssort): Droppbonde[] => {
  const alle = [...sort.selges_i.flatMap(bondeneI), ...sort.dyrkes_av, ...sort.prove_i.flatMap(bondeneI)]
  return alle.filter((bonde, i) => alle.findIndex((annen) => annen.handle === bonde.handle) === i)
}

const storsteBlomst = (sort: Bibliotekssort) => sort.blomst_cm_max ?? sort.blomst_cm_min

// Nyansene i filteret: de som er finere enn selve fargen. «Rosa» som nyanse er fargevalget Rosa, så den står ikke to
// ganger.
export const FINNYANSER: string[] = NYANSENOKLER.filter((nyanse) => NYANSER[nyanse].gruppe !== nyanse)
const fargenTil = (nyanse: string): string | undefined => NYANSER[nyanse as Nyanse]?.gruppe
// Uten nyanser (et svar fra før feltet kom) er fargegruppene nyansene, som i nyanserFor.
const harNyanse = (sort: Bibliotekssort, nyanse: string) =>
  (sort.nyanser?.length ? sort.nyanser : sort.fargegrupper).includes(nyanse)

type Definisjon = {
  // Ett valg som slås av og på (Kan bestilles nå).
  bryter?: boolean
  // De faste verdiene i rekkefølge. Uten faste verdier (bønder, arter) kommer de fra sortene.
  verdier?: string[]
  test: (sort: Bibliotekssort, verdi: string) => boolean
}

export const DEFINISJONER: Record<Gruppe, Definisjon> = {
  farge: { verdier: FARGER, test: (sort, verdi) => sort.fargegrupper.includes(verdi) },
  nyanse: { verdier: FINNYANSER, test: harNyanse },
  bestill: { bryter: true, verdier: ["1"], test: (sort) => sort.selges_i.length > 0 },
  levetid: { verdier: LEVETIDER, test: (sort, verdi) => sort.art.levetid === verdi },
  kulde: { verdier: KULDE, test: (sort, verdi) => sort.art.kulde === verdi },
  blomst: {
    verdier: BLOMST,
    test: (sort, verdi) => {
      const cm = storsteBlomst(sort)
      if (cm === null) {
        return false
      }
      return verdi === "stor" ? cm >= 8 : verdi === "middels" ? cm >= 5 && cm < 8 : cm < 5
    },
  },
  vaseliv: {
    verdier: VASELIV,
    test: (sort, verdi) => (sort.art.vaseliv_dager_min ?? sort.art.vaseliv_dager_max ?? 0) >= Number(verdi),
  },
  slekt: { test: (sort, verdi) => sort.art.slekt.handle === verdi },
  bonde: { test: (sort, verdi) => bondeneTil(sort).some((bonde) => bonde.handle === verdi) },
  art: { test: (sort, verdi) => sort.art.handle === verdi },
}

const forste = (verdi: string | string[] | undefined) => (Array.isArray(verdi) ? verdi[0] : verdi)?.trim() ?? ""

// Adressen kommer fra hvem som helst: ukjente verdier lukes bort. Bønder og arter kan ikke sjekkes mot en fast liste,
// så de må bare se ut som en adresse. En som ikke finnes, gir ingen treff, og kan tas bort igjen.
export const lesUtvalg = (parametre: Parametre): Utvalg => {
  const valg: Valg = {}
  for (const gruppe of GRUPPER) {
    const definisjon = DEFINISJONER[gruppe]
    const verdier = forste(parametre[gruppe])
      .split(",")
      .map((verdi) => verdi.trim())
      .filter((verdi) => (definisjon.verdier ? definisjon.verdier.includes(verdi) : ADRESSE.test(verdi)))
    if (verdier.length) {
      valg[gruppe] = definisjon.bryter ? ["1"] : Array.from(new Set(verdier))
    }
  }
  const visning = forste(parametre.visning)
  const sort = forste(parametre.sort)
  return {
    q: forste(parametre.q).slice(0, 60),
    valg,
    visning: VISNINGER.includes(visning as Visning) ? (visning as Visning) : null,
    sort: SORTNOKKEL.test(sort) ? sort : null,
  }
}

// Adressen til et utvalg: «/blomst?farge=rosa,hvit&visning=hoder». Kommaene står som de er, så adressen er lesbar.
export const adresse = (sti: string, utvalg: Utvalg) => {
  const parametre = new URLSearchParams()
  if (utvalg.q) {
    parametre.set("q", utvalg.q)
  }
  for (const gruppe of GRUPPER) {
    const verdier = utvalg.valg[gruppe]
    if (verdier?.length) {
      parametre.set(gruppe, verdier.join(","))
    }
  }
  if (utvalg.visning) {
    parametre.set("visning", utvalg.visning)
  }
  if (utvalg.sort) {
    parametre.set("sort", utvalg.sort)
  }
  const tekst = parametre.toString().replace(/%2C/g, ",")
  return tekst ? `${sti}?${tekst}` : sti
}

// FARGE OG NYANSE er ett valg: en sort passer når den har en av de valgte fargene eller en av de valgte nyansene
// (FARGEVALG i lagFiltrering). En nyanse er en del av fargen sin, så de to står aldri valgt samtidig: velger kunden
// «Lyserosa» mens «Rosa» står på, snevres det inn til lyserosa, og velger hun «Rosa» etterpå, gjelder hele fargen
// igjen. Slik blir det færre treff av å gå fra en farge til en nyanse av den, ikke like mange.
// Et nytt filter gir nye treff, så den valgte sorten lukkes.
export const medVerdi = (utvalg: Utvalg, gruppe: Gruppe, verdi: string): Utvalg => {
  const har = utvalg.valg[gruppe] ?? []
  const pa = !har.includes(verdi)
  const nye = !pa
    ? har.filter((annen) => annen !== verdi)
    : DEFINISJONER[gruppe].bryter || gruppe === "art"
      ? [verdi]
      : [...har, verdi]
  const valg: Valg = { ...utvalg.valg, [gruppe]: nye }
  if (pa && gruppe === "farge") {
    valg.nyanse = valg.nyanse?.filter((nyanse) => fargenTil(nyanse) !== verdi)
  }
  if (pa && gruppe === "nyanse") {
    valg.farge = valg.farge?.filter((farge) => farge !== fargenTil(verdi))
  }
  for (const annen of GRUPPER) {
    if (!valg[annen]?.length) {
      delete valg[annen]
    }
  }
  return { ...utvalg, valg, sort: null }
}

export const utenGruppe = (utvalg: Utvalg, gruppe: Gruppe): Utvalg => {
  const valg = { ...utvalg.valg }
  delete valg[gruppe]
  return { ...utvalg, valg, sort: null }
}

// «Fjern alle» tar søket og filtrene, men ikke fanen for arten på slektssiden og ikke visningen.
export const nullstilt = (utvalg: Utvalg): Utvalg => ({
  ...utvalg,
  q: "",
  valg: utvalg.valg.art ? { art: utvalg.valg.art } : {},
  sort: null,
})

// Filtrene som telles og vises som valgt: alle unntatt fanen for arten.
export const MENYGRUPPER = GRUPPER.filter((gruppe) => gruppe !== "art")

export const antallValgt = (utvalg: Utvalg) =>
  MENYGRUPPER.reduce((sum, gruppe) => sum + (utvalg.valg[gruppe]?.length ?? 0), 0)

export const harValg = (utvalg: Utvalg) => Boolean(utvalg.q) || antallValgt(utvalg) > 0

// Ordene søket kjenner i tillegg til navnene i dataene: fargene, nyansene, livssyklusen og kulden på språket som vises.
export type Ordbok = {
  farge: Record<string, string>
  nyanse: Record<string, string>
  levetid: Record<string, string>
  kulde: Record<string, string>
}

// Små bokstaver uten aksenter, så «rose» finner «Rosé». Søket og ordene gjøres enkle på samme måte (å blir a).
export const enkel = (tekst: string) =>
  tekst
    .toLocaleLowerCase("nb")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")

const ORDSKILLE = /[^\p{L}\p{N}]+/u

// Sortert som på papiret: etter hovedfargen, med bilde først, de ensfargede før de tofargede, så navnet.
const SAMMENLIGN = new Intl.Collator("nb")

export type Telling = { finnes: Partial<Record<Gruppe, string[]>>; antall: Partial<Record<Gruppe, Record<string, number>>> }

export type Filtrering = {
  treff: (utvalg: Utvalg, unntak?: Gruppe | null) => Bibliotekssort[]
  telling: (utvalg: Utvalg) => Telling
  synligeGrupper: (utvalg: Utvalg, tall: Telling) => Gruppe[]
  navnPaBonde: (handle: string) => string
  navnPaSlekt: (handle: string) => string
}

// Fargene og nyansene prøves samlet (FARGE OG NYANSE over): ett treff i en av dem er nok.
const FARGEVALG: readonly Gruppe[] = ["farge", "nyanse"]
const fargenPasser = (sort: Bibliotekssort, valg: Valg) => {
  const farger = valg.farge ?? []
  const nyanser = valg.nyanse ?? []
  return (
    (!farger.length && !nyanser.length) ||
    farger.some((farge) => DEFINISJONER.farge.test(sort, farge)) ||
    nyanser.some((nyanse) => harNyanse(sort, nyanse))
  )
}

// Filtreringen for sortene på én side. Søkeordene for hver sort lages én gang.
export const lagFiltrering = (alle: Bibliotekssort[], ord: Ordbok): Filtrering => {
  // Nøkkelen er slekten og sorten sammen: to sorter med samme adresse i hver sin slekt skal ha hver sine ord.
  const sokeord = new Map(
    alle.map((sort) => [
      sortnokkel(sort),
      enkel(
        [
          sort.fullt_navn,
          sort.serie?.navn,
          sort.farge,
          ...sort.fargegrupper.map((gruppe) => ord.farge[gruppe]),
          ...nyanserFor(sort).map((nyanse) => ord.nyanse[nyanse]),
          sort.art.slekt.navn,
          sort.art.slekt.latinsk_navn,
          sort.art.navn,
          sort.art.latinsk_navn,
          ord.levetid[sort.art.levetid],
          sort.art.kulde && ord.kulde[sort.art.kulde],
          ...bondeneTil(sort).map((bonde) => bonde.merke),
        ]
          .filter(Boolean)
          .join(" ")
      )
        .split(ORDSKILLE)
        .filter(Boolean),
    ])
  )

  // Hvert ord i søket må være begynnelsen på et ord om sorten: «sco ros» finner rosa Scoop-sorter.
  const sokPasser = (sort: Bibliotekssort, q: string) => {
    if (!q) {
      return true
    }
    const ordene = sokeord.get(sortnokkel(sort)) ?? []
    return enkel(q)
      .split(ORDSKILLE)
      .filter(Boolean)
      .every((del) => ordene.some((ordet) => ordet.startsWith(del)))
  }

  // Sortene som passer, uten å regne med gruppen unntak (for tellingen i den gruppen). Fargene og nyansene er ett
  // valg, så tellingen i den ene regner heller ikke med den andre.
  const treff = (utvalg: Utvalg, unntak: Gruppe | null = null) => {
    const medFarge = !unntak || !FARGEVALG.includes(unntak)
    return alle.filter(
      (sort) =>
        sokPasser(sort, utvalg.q) &&
        (!medFarge || fargenPasser(sort, utvalg.valg)) &&
        GRUPPER.every((gruppe) => {
          const valgte = utvalg.valg[gruppe]
          return (
            FARGEVALG.includes(gruppe) ||
            gruppe === unntak ||
            !valgte?.length ||
            valgte.some((verdi) => DEFINISJONER[gruppe].test(sort, verdi))
          )
        })
    )
  }

  // Verdiene i gruppene uten faste verdier, i navnets rekkefølge.
  const bonder = new Map(alle.flatMap((sort) => bondeneTil(sort).map((bonde) => [bonde.handle, bonde.merke] as const)))
  const arter = new Map(alle.map((sort) => [sort.art.handle, sort.art.navn] as const))
  const slekter = new Map(alle.map((sort) => [sort.art.slekt.handle, sort.art.slekt.navn] as const))
  const iNavnerekke = (kart: Map<string, string>) =>
    [...kart.entries()].sort((a, b) => SAMMENLIGN.compare(a[1], b[1])).map(([handle]) => handle)
  const mulige: Record<Gruppe, string[]> = {
    ...(Object.fromEntries(GRUPPER.map((gruppe) => [gruppe, DEFINISJONER[gruppe].verdier ?? []])) as Record<Gruppe, string[]>),
    bonde: iNavnerekke(bonder),
    art: iNavnerekke(arter),
    slekt: iNavnerekke(slekter),
  }
  const navnPaBonde = (handle: string) => bonder.get(handle) ?? handle
  const navnPaSlekt = (handle: string) => slekter.get(handle) ?? handle

  // Antallet med hver verdi gitt alt annet som er valgt, og verdiene som finnes blant sortene i det hele tatt
  // (et valg står alltid, så det kan tas bort).
  const telling = (utvalg: Utvalg): Telling => {
    const ut: Telling = { finnes: {}, antall: {} }
    for (const gruppe of MENYGRUPPER) {
      const { test } = DEFINISJONER[gruppe]
      const grunn = treff(utvalg, gruppe)
      const valgte = utvalg.valg[gruppe] ?? []
      ut.finnes[gruppe] = [
        ...mulige[gruppe].filter((verdi) => valgte.includes(verdi) || alle.some((sort) => test(sort, verdi))),
        ...valgte.filter((verdi) => !mulige[gruppe].includes(verdi)),
      ]
      ut.antall[gruppe] = Object.fromEntries(
        ut.finnes[gruppe].map((verdi) => [verdi, grunn.filter((sort) => test(sort, verdi)).length])
      )
    }
    return ut
  }

  // En gruppe som ikke kan snevre inn noe, vises ikke: bare én verdi blant sortene, eller en bryter som gjelder alle
  // eller ingen. Tåler kulde og Vaseliv kommer altså først når en sort har verdien. Har gruppen et valg, står den.
  // Nyansene er ikke en gruppe for seg: de står under fargene, og fargene står også når bare en nyanse er valgt.
  const synligeGrupper = (utvalg: Utvalg, tall: Telling) =>
    MENYGRUPPER.filter((gruppe) => {
      if (gruppe === "nyanse") {
        return false
      }
      if (utvalg.valg[gruppe]?.length || (gruppe === "farge" && utvalg.valg.nyanse?.length)) {
        return true
      }
      // Plantene uten treff vises ikke i listen, så uten en eneste plante med treff ville bare overskriften stått.
      if (gruppe === "slekt" && !Object.values(tall.antall.slekt ?? {}).some(Boolean)) {
        return false
      }
      const finnes = tall.finnes[gruppe] ?? []
      if (DEFINISJONER[gruppe].bryter) {
        const med = alle.filter((sort) => DEFINISJONER[gruppe].test(sort, "1")).length
        return med > 0 && med < alle.length
      }
      return finnes.length > 1
    })

  return { treff, telling, synligeGrupper, navnPaBonde, navnPaSlekt }
}

// Fargene i den rekkefølgen listen viser dem. De kunden har valgt (en farge, eller fargen til en valgt nyanse), står
// først: velger hun «Rosa», kommer sortene med rosa som hovedfarge øverst, og de som bare har litt rosa, etter under
// sine hovedfarger (Marte 2026-12-30). Uten fargevalg er rekkefølgen den faste.
export const fargerekke = (utvalg: Utvalg): string[] => {
  const valgte = [...(utvalg.valg.farge ?? []), ...(utvalg.valg.nyanse ?? []).map(fargenTil)]
  return [...FARGER.filter((farge) => valgte.includes(farge)), ...FARGER.filter((farge) => !valgte.includes(farge))]
}

const fargeplass = (sort: Bibliotekssort, rekke: string[]) => {
  const plass = rekke.indexOf(sort.fargegrupper[0])
  return plass < 0 ? rekke.length : plass
}

export const ordne = (liste: Bibliotekssort[], rekke: string[] = FARGER) =>
  [...liste].sort(
    (a, b) =>
      fargeplass(a, rekke) - fargeplass(b, rekke) ||
      Number(!(a.portrett || a.stilker)) - Number(!(b.portrett || b.stilker)) ||
      Number(a.fargegrupper.length > 1) - Number(b.fargegrupper.length > 1) ||
      SAMMENLIGN.compare(a.fullt_navn, b.fullt_navn)
  )

// Over så mange treff samles sortene etter hovedfargen, og bare de første i hver farge står fremme.
export const SAMLES_OVER = 60
export const FREMME: Record<Visning, number> = { navn: 12, hoder: 18 }

// TELLEREGLENE: listen samler hver sort én gang, under hovedfargen (den første fargegruppen). Fargefilteret treffer
// alle sortene som har fargen i det hele tatt (DEFINISJONER.farge). En hvit og rosa sort står altså under «Hvit» i
// listen, men teller både i filteret «Hvit» og i filteret «Rosa». Derfor sier overskriftene i listen «hovedfarge», og
// fargegruppen i filtrene har en linje om at tallet teller alle med fargen.
export const hovedfarge = (sort: Bibliotekssort) => (FARGER.includes(sort.fargegrupper[0]) ? sort.fargegrupper[0] : "uten")

// Et stilkbilde er et foto med bakgrunn når det er merket slik. Er det ukjent, regnes PNG og WebP som frilagt
// (de kan ha gjennomsiktig bakgrunn) og alt annet som foto.
export const erFoto = (bilde: { url: string; frilagt: boolean | null }) =>
  bilde.frilagt === null ? !/\.(png|webp)(\?|#|$)/i.test(bilde.url) : !bilde.frilagt
