import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Label, Select, StatusBadge, Tabs, Text, Textarea, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ChangeEvent, useState } from "react"
import { Arter } from "./arter"
import {
  Avkrysning,
  BRUK,
  ellerNull,
  Felt,
  LEVETID,
  LYS,
  Manedsfelt,
  somTall,
  somTekst,
  Tekstboks,
  Tekstfelt,
  type Bruk,
  type Fargegruppe,
  type Levetid,
  type Lys,
} from "./felter"
import { GYLDIG_ADRESSE, kall, somListe } from "./kall"
import { nyansenavn, Nyansevalg, somNyanser, type Nyanse } from "./nyanser"
import { Slekter } from "./slekter"

// PLANTEBIBLIOTEKET: her behandler administrator sortene bøndene har foreslått. Bonden foreslår sorten i butikken,
// administrator retter fakta, legger inn det frilagte blomsterhodet og godkjenner. Først da vises sorten i biblioteket.
// Under «Arter» og «Slekter» retter hun det som er godkjent, med oversettelsene ved siden av den norske teksten.

type Bilderolle = "portrett" | "stilker" | "plante" | "bukett" | "plugg" | "annet"
type Forslagsstatus = "foreslatt" | "godkjent" | "avvist" | "rettes"

type Sortfakta = {
  fullt_navn: string
  serie: string | null
  farge: string
  fargegrupper: Fargegruppe[]
  // Fra API-et alltid med (de lagrede, ellers fargegruppene). I et forrige-forslag fra før nyansene kom, mangler det.
  nyanser: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  egenskaper: string[]
  omtale: string | null
}

type Artfakta = {
  latinsk_navn: string
  navn: string | null
  levetid: Levetid
  bruk: Bruk[]
  lys: Lys[]
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  planteavstand_cm: number | null
  blomstring_fra: number | null
  blomstring_til: number | null
  herdighet: string | null
  omtale: string | null
  dyrkerad: string | null
}

// Forslaget slik det var før bonden rettet det. art er med når arten er ny.
type ForrigeForslag = {
  sort: Partial<Sortfakta>
  art: Partial<Artfakta> | null
  bilder: { url: string; rettighet: string; kilde: string | null; kreditering: string | null; ki_generert: boolean }[]
}

type AdminSortforslag = {
  id: string
  status: Forslagsstatus
  merknad: string | null
  created_at: string
  rettet_at: string | null
  forrige: ForrigeForslag | null
  bonde: { id: string; handle: string; merke: string } | null
  sort: Sortfakta & { handle: string; navn: string }
  art: Artfakta & {
    handle: string
    status: Forslagsstatus
    slekt: { handle: string; navn: string; latinsk_navn: string; ny: boolean }
  }
  bilder: {
    id: string
    url: string
    rolle: Bilderolle
    rettighet: "eget" | "tillatelse" | "uavklart"
    kilde: string | null
    kreditering: string | null
    ki_generert: boolean
  }[]
}

// Fargegruppene sendes ikke: Medusa regner dem ut av nyansene.
type Godkjenning = {
  handling: "godkjenn"
  sort: Omit<Sortfakta, "fargegrupper" | "nyanser"> & { nyanser: Nyanse[]; handle: string; navn: string }
  art?: Artfakta & { handle: string; slekt?: { handle: string; navn: string } }
  bilder: { id: string; rolle: Bilderolle }[]
  portrett?: { url: string }
}

type Avvisning = { handling: "avvis"; merknad?: string }
type Retting = { handling: "be_om_retting"; merknad: string }

const STATUS: Record<Forslagsstatus, { tekst: string; farge: "orange" | "green" | "red" | "grey" }> = {
  foreslatt: { tekst: "Foreslått", farge: "orange" },
  godkjent: { tekst: "Godkjent", farge: "green" },
  avvist: { tekst: "Avvist", farge: "red" },
  rettes: { tekst: "Bonden retter forslaget", farge: "grey" },
}

// Feltene administrator ser endringene i når bonden har rettet et forslag.
const SORTFELT: [keyof Sortfakta, string][] = [
  ["fullt_navn", "Navn"],
  ["serie", "Serie"],
  ["farge", "Farge"],
  ["nyanser", "Nyanser"],
  ["blomst_cm_min", "Blomst fra (cm)"],
  ["blomst_cm_max", "Blomst til (cm)"],
  ["hoyde_cm_min", "Høyde fra (cm)"],
  ["hoyde_cm_max", "Høyde til (cm)"],
  ["egenskaper", "Egenskaper"],
  ["omtale", "Om sorten"],
]
const ARTFELT: [keyof Artfakta, string][] = [
  ["navn", "Norsk navn på arten"],
  ["levetid", "Levetid"],
  ["bruk", "Bruk"],
  ["lys", "Lys"],
  ["hoyde_cm_min", "Artens høyde fra (cm)"],
  ["hoyde_cm_max", "Artens høyde til (cm)"],
  ["planteavstand_cm", "Planteavstand (cm)"],
  ["blomstring_fra", "Blomstrer fra (måned)"],
  ["blomstring_til", "Blomstrer til (måned)"],
  ["herdighet", "Herdighet"],
  ["omtale", "Om arten"],
  ["dyrkerad", "Dyrkeråd"],
]

const visVerdi = (verdi: unknown) =>
  Array.isArray(verdi) ? verdi.join(", ") || "Tomt" : verdi === null || verdi === undefined || verdi === "" ? "Tomt" : String(verdi)

// Feltet slik det vises. Nyansene med navn. Et forslag fra før nyansene kom, har bare fargegrupper, og de er
// nyansene det hadde (hver fargegruppe er selv en nyanse).
const sortverdi = (sort: Partial<Sortfakta>, felt: keyof Sortfakta) =>
  felt === "nyanser"
    ? nyansenavn(sort.nyanser?.length ? sort.nyanser : sort.fargegrupper ?? []) || "Tomt"
    : visVerdi(sort[felt])

// Hva bonden endret da hun rettet forslaget: feltene som er annerledes, med det som sto der før.
function Endringer({ forslag }: { forslag: AdminSortforslag }) {
  const forrige = forslag.forrige
  if (!forrige) {
    return null
  }
  // Det som sto før, kan være lagret før nyansene kom. Da har det bare fargegrupper, og sorten kan ha fått nyanser
  // av skriptet siden (fyll-nyanser). Det er ikke en endring bonden har gjort, så da sammenlignes fargegruppene.
  const sortendringer = SORTFELT.filter(([felt]) =>
    felt === "nyanser" && !forrige.sort.nyanser?.length
      ? visVerdi(forrige.sort.fargegrupper) !== visVerdi(forslag.sort.fargegrupper)
      : sortverdi(forrige.sort, felt) !== sortverdi(forslag.sort, felt)
  )
  const artendringer = forrige.art
    ? ARTFELT.filter(([felt]) => visVerdi(forrige.art?.[felt]) !== visVerdi(forslag.art[felt]))
    : []
  const for_ = [
    ...sortendringer.map(([felt, navn]) => ({ navn, verdi: sortverdi(forrige.sort, felt) })),
    ...artendringer.map(([felt, navn]) => ({ navn, verdi: visVerdi(forrige.art?.[felt]) })),
  ]
  const bilderFor = forrige.bilder.map((bilde) => bilde.url)
  const bilderNa = forslag.bilder.map((bilde) => bilde.url)
  const nyeBilder = bilderNa.filter((url) => !bilderFor.includes(url)).length
  const borteBilder = bilderFor.filter((url) => !bilderNa.includes(url)).length

  return (
    <div className="flex flex-col gap-y-2 rounded-md border border-dashed p-3">
      <Text size="small" weight="plus">
        Endret av bonden
      </Text>
      {for_.length + nyeBilder + borteBilder === 0 && (
        <Text size="small" className="text-ui-fg-subtle">
          Hun sendte forslaget på nytt uten å endre noe.
        </Text>
      )}
      {for_.map(({ navn, verdi }) => (
        <Felt key={navn} navn={navn}>
          Før: {verdi}
        </Felt>
      ))}
      {nyeBilder + borteBilder > 0 && (
        <Felt navn="Bilder">
          {nyeBilder} nye, {borteBilder} tatt bort
        </Felt>
      )}
    </div>
  )
}

const ROLLER: Record<Bilderolle, string> = {
  portrett: "Frilagt blomsterhode",
  stilker: "Stilker",
  plante: "Hele planten",
  bukett: "Bukett",
  plugg: "Plugg",
  annet: "Annet",
}

const RETTIGHET: Record<AdminSortforslag["bilder"][number]["rettighet"], string> = {
  eget: "Bonden har tatt bildet selv",
  tillatelse: "Bonden har tillatelse til å bruke det",
  uavklart: "Uavklart",
}

const BILDETYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS_BYTE = 8 * 1024 * 1024

const dato = (verdi: string) => new Date(verdi).toLocaleDateString("nb-NO")

const lesSomBase64 = (fil: File) =>
  new Promise<string>((ok, feil) => {
    const leser = new FileReader()
    leser.onload = () => {
      const resultat = String(leser.result)
      ok(resultat.slice(resultat.indexOf(",") + 1))
    }
    leser.onerror = () => feil(new Error("Klarte ikke å lese filen."))
    leser.readAsDataURL(fil)
  })

type Sortskjema = {
  fullt_navn: string
  navn: string
  handle: string
  serie: string
  farge: string
  nyanser: Nyanse[]
  blomst_cm_min: string
  blomst_cm_max: string
  hoyde_cm_min: string
  hoyde_cm_max: string
  egenskaper: string
  omtale: string
}

type Artskjema = {
  handle: string
  latinsk_navn: string
  navn: string
  levetid: Levetid
  bruk: Bruk[]
  lys: Lys[]
  hoyde_cm_min: string
  hoyde_cm_max: string
  planteavstand_cm: string
  blomstring_fra: string
  blomstring_til: string
  herdighet: string
  omtale: string
  dyrkerad: string
}

const tilSortskjema = (sort: AdminSortforslag["sort"]): Sortskjema => ({
  fullt_navn: sort.fullt_navn,
  navn: sort.navn,
  handle: sort.handle,
  serie: sort.serie ?? "",
  farge: sort.farge,
  nyanser: somNyanser(sort.nyanser),
  blomst_cm_min: somTekst(sort.blomst_cm_min),
  blomst_cm_max: somTekst(sort.blomst_cm_max),
  hoyde_cm_min: somTekst(sort.hoyde_cm_min),
  hoyde_cm_max: somTekst(sort.hoyde_cm_max),
  egenskaper: sort.egenskaper.join(", "),
  omtale: sort.omtale ?? "",
})

const tilArtskjema = (art: AdminSortforslag["art"]): Artskjema => ({
  handle: art.handle,
  latinsk_navn: art.latinsk_navn,
  navn: art.navn ?? "",
  levetid: art.levetid,
  bruk: art.bruk,
  lys: art.lys,
  hoyde_cm_min: somTekst(art.hoyde_cm_min),
  hoyde_cm_max: somTekst(art.hoyde_cm_max),
  planteavstand_cm: somTekst(art.planteavstand_cm),
  blomstring_fra: somTekst(art.blomstring_fra),
  blomstring_til: somTekst(art.blomstring_til),
  herdighet: art.herdighet ?? "",
  omtale: art.omtale ?? "",
  dyrkerad: art.dyrkerad ?? "",
})

function Bildefakta({ bilde }: { bilde: AdminSortforslag["bilder"][number] }) {
  return (
    <Text size="small" className="text-ui-fg-subtle">
      {RETTIGHET[bilde.rettighet]}
      {bilde.kilde ? ` · Kilde: ${bilde.kilde}` : ""} · Krediteres: {bilde.kreditering ?? "Ingen"} ·{" "}
      {bilde.ki_generert ? "Laget med KI" : "Ikke laget med KI"}
    </Text>
  )
}

function Behandling({ forslag }: { forslag: AdminSortforslag }) {
  const klient = useQueryClient()
  const sporOm = usePrompt()
  const nyArt = forslag.art.status === "foreslatt"
  // Slekten kan bare navngis når den kommer inn sammen med sin første art. Ellers har den allerede en adresse.
  const nySlekt = nyArt && forslag.art.slekt.ny
  const [slektNavn, setSlektNavn] = useState(forslag.art.slekt.navn)
  const [slektHandle, setSlektHandle] = useState(forslag.art.slekt.handle)
  const [sort, setSort] = useState(() => tilSortskjema(forslag.sort))
  const [art, setArt] = useState(() => tilArtskjema(forslag.art))
  const [roller, setRoller] = useState<Record<string, Bilderolle>>(() =>
    Object.fromEntries(forslag.bilder.map((bilde) => [bilde.id, bilde.rolle])),
  )
  const [portrett, setPortrett] = useState<string | null>(null)
  // Avvisning eller be om endringer: begge trenger en beskjed til bonden før de sendes.
  const [beskjedFor, setBeskjedFor] = useState<"avvis" | "be_om_retting" | null>(null)
  const [merknad, setMerknad] = useState("")

  const endreSort = <K extends keyof Sortskjema>(felt: K) => (verdi: Sortskjema[K]) =>
    setSort((forrige) => ({ ...forrige, [felt]: verdi }))
  const endreArt = <K extends keyof Artskjema>(felt: K) => (verdi: Artskjema[K]) =>
    setArt((forrige) => ({ ...forrige, [felt]: verdi }))

  const endring = useMutation({
    mutationFn: (innhold: Godkjenning | Avvisning | Retting) =>
      kall(`/admin/plantebibliotek/forslag/${forslag.id}`, "POST", innhold),
    onSuccess: () => {
      setBeskjedFor(null)
      setMerknad("")
      return klient.invalidateQueries({ queryKey: ["plantebibliotek-forslag"] })
    },
    onError: (feil: Error) => toast.error(feil.message),
  })

  const opplasting = useMutation({
    mutationFn: async (fil: File) =>
      kall<{ url: string }>("/admin/plantebibliotek/bilder", "POST", {
        filnavn: fil.name,
        type: fil.type,
        innhold: await lesSomBase64(fil),
      }),
    onSuccess: ({ url }) => setPortrett(url),
    onError: (feil: Error) => toast.error(feil.message),
  })

  const velgFil = (e: ChangeEvent<HTMLInputElement>) => {
    const fil = e.target.files?.[0]
    e.target.value = ""
    if (!fil) {
      return
    }
    if (!BILDETYPER.includes(fil.type)) {
      toast.error("Bildet må være jpeg, png eller webp.")
      return
    }
    if (fil.size > MAKS_BYTE) {
      toast.error("Bildet kan være høyst 8 MB.")
      return
    }
    opplasting.mutate(fil)
  }

  const harPortrett = portrett !== null || Object.values(roller).includes("portrett")

  const slektsadresse = nySlekt ? slektHandle.trim() : forslag.art.slekt.handle
  const sortsadresse = `/blomst/${slektsadresse}/${sort.handle.trim()}`

  const godkjenn = async () => {
    if (!sort.nyanser.length) {
      toast.error("Velg minst én nyanse. Fargefilteret i butikken bygger på dem.")
      return
    }
    if (nySlekt) {
      if (!slektNavn.trim()) {
        toast.error("Slekten må ha et navn.")
        return
      }
      if (!GYLDIG_ADRESSE.test(slektsadresse)) {
        toast.error("Adressen til slekten kan bare ha små bokstaver, tall og bindestrek.")
        return
      }
    }
    // Sortens og artens nøkler brukes i lenker, søknader og utkast, og kan ikke endres etter godkjenningen.
    const ja = await sporOm({
      title: "Godkjenne sorten?",
      description: nyArt
        ? `Sorten og arten blir synlige i plantebiblioteket på ${sortsadresse}. Sortens adresse og artens nøkkel ${art.handle.trim()} kan ikke endres etterpå.`
        : `Sorten blir synlig i plantebiblioteket på ${sortsadresse}. Sortens adresse kan ikke endres etterpå.`,
      confirmText: "Godkjenn sorten",
      cancelText: "Avbryt",
    })
    if (!ja) {
      return
    }
    endring.mutate({
      handling: "godkjenn",
      sort: {
        handle: sort.handle.trim(),
        navn: sort.navn.trim(),
        fullt_navn: sort.fullt_navn.trim(),
        serie: ellerNull(sort.serie),
        farge: sort.farge.trim(),
        nyanser: sort.nyanser,
        blomst_cm_min: somTall(sort.blomst_cm_min),
        blomst_cm_max: somTall(sort.blomst_cm_max),
        hoyde_cm_min: somTall(sort.hoyde_cm_min),
        hoyde_cm_max: somTall(sort.hoyde_cm_max),
        egenskaper: somListe(sort.egenskaper),
        omtale: ellerNull(sort.omtale),
      },
      art: nyArt
        ? {
            handle: art.handle.trim(),
            latinsk_navn: art.latinsk_navn.trim(),
            navn: ellerNull(art.navn),
            levetid: art.levetid,
            bruk: art.bruk,
            lys: art.lys,
            hoyde_cm_min: somTall(art.hoyde_cm_min),
            hoyde_cm_max: somTall(art.hoyde_cm_max),
            planteavstand_cm: somTall(art.planteavstand_cm),
            blomstring_fra: somTall(art.blomstring_fra),
            blomstring_til: somTall(art.blomstring_til),
            herdighet: ellerNull(art.herdighet),
            omtale: ellerNull(art.omtale),
            dyrkerad: ellerNull(art.dyrkerad),
            slekt: nySlekt ? { handle: slektsadresse, navn: slektNavn.trim() } : undefined,
          }
        : undefined,
      bilder: forslag.bilder.map((bilde) => ({ id: bilde.id, rolle: roller[bilde.id] ?? bilde.rolle })),
      portrett: portrett ? { url: portrett } : undefined,
    })
  }

  const id = (felt: string) => `${forslag.id}-${felt}`
  const opptatt = endring.isPending || opplasting.isPending

  return (
    <div className="flex flex-col gap-y-6 border-t pt-4">
      <div className="flex flex-col gap-y-3">
        <Heading level="h3">Sorten</Heading>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Tekstfelt id={id("fullt-navn")} navn="Fullt navn" verdi={sort.fullt_navn} endre={endreSort("fullt_navn")} />
          <Tekstfelt id={id("navn")} navn="Navn uten serie" verdi={sort.navn} endre={endreSort("navn")} />
          <Tekstfelt
            id={id("handle")}
            navn="Adresse"
            verdi={sort.handle}
            endre={endreSort("handle")}
            hjelp={`Sorten får adressen ${sortsadresse}.`}
          />
          <Tekstfelt id={id("serie")} navn="Serie" verdi={sort.serie} endre={endreSort("serie")} />
          <Tekstfelt id={id("farge")} navn="Farge med ord" verdi={sort.farge} endre={endreSort("farge")} />
          <Tekstfelt
            id={id("egenskaper")}
            navn="Egenskaper, skilt med komma"
            verdi={sort.egenskaper}
            endre={endreSort("egenskaper")}
          />
          <Tekstfelt
            id={id("blomst-min")}
            type="number"
            navn="Blomst fra (cm)"
            verdi={sort.blomst_cm_min}
            endre={endreSort("blomst_cm_min")}
          />
          <Tekstfelt
            id={id("blomst-max")}
            type="number"
            navn="Blomst til (cm)"
            verdi={sort.blomst_cm_max}
            endre={endreSort("blomst_cm_max")}
          />
          <Tekstfelt
            id={id("hoyde-min")}
            type="number"
            navn="Høyde fra (cm)"
            verdi={sort.hoyde_cm_min}
            endre={endreSort("hoyde_cm_min")}
          />
          <Tekstfelt
            id={id("hoyde-max")}
            type="number"
            navn="Høyde til (cm)"
            verdi={sort.hoyde_cm_max}
            endre={endreSort("hoyde_cm_max")}
          />
        </div>
        <Nyansevalg id={id("nyanser")} valgt={sort.nyanser} endre={endreSort("nyanser")} />
        <Tekstboks id={id("omtale")} navn="Omtale" verdi={sort.omtale} endre={endreSort("omtale")} />
      </div>

      <div className="flex flex-col gap-y-3">
        <Heading level="h3">Arten</Heading>
        <Text size="small">
          {forslag.art.latinsk_navn}
          {forslag.art.navn ? ` (${forslag.art.navn})` : ""}
        </Text>
        {nySlekt ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Tekstfelt id={id("slekt-navn")} navn="Navnet på slekten" verdi={slektNavn} endre={setSlektNavn} />
            <Tekstfelt
              id={id("slekt-handle")}
              navn="Adressen til slekten"
              verdi={slektHandle}
              endre={setSlektHandle}
              hjelp="Dette er ordet i adressen /blomst/<adresse>. Bruk ordet folk søker på, for eksempel georgine for Dahlia."
            />
          </div>
        ) : (
          <Text size="small">
            Slekt: {forslag.art.slekt.navn} · /blomst/{forslag.art.slekt.handle}
          </Text>
        )}
        {nyArt ? (
          <>
            <Text size="small" className="text-ui-fg-subtle">
              Arten er ny. Den godkjennes sammen med sorten.
            </Text>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Tekstfelt
                id={id("art-latinsk")}
                navn="Latinsk navn"
                verdi={art.latinsk_navn}
                endre={endreArt("latinsk_navn")}
              />
              <Tekstfelt id={id("art-norsk")} navn="Norsk navn" verdi={art.navn} endre={endreArt("navn")} />
              <Tekstfelt
                id={id("art-handle")}
                navn="Nøkkel for arten"
                verdi={art.handle}
                endre={endreArt("handle")}
                hjelp="Søknader og utkast bruker denne nøkkelen. Den er ikke en del av adressen i butikken."
              />
              <div className="flex flex-col gap-y-1">
                <Label htmlFor={id("art-levetid")} size="small">
                  Levetid
                </Label>
                <Select value={art.levetid} onValueChange={(verdi) => endreArt("levetid")(verdi as Levetid)}>
                  <Select.Trigger id={id("art-levetid")}>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Content>
                    {(Object.keys(LEVETID) as Levetid[]).map((levetid) => (
                      <Select.Item key={levetid} value={levetid}>
                        {LEVETID[levetid]}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
              </div>
              <Tekstfelt
                id={id("art-hoyde-min")}
                type="number"
                navn="Høyde fra (cm)"
                verdi={art.hoyde_cm_min}
                endre={endreArt("hoyde_cm_min")}
              />
              <Tekstfelt
                id={id("art-hoyde-max")}
                type="number"
                navn="Høyde til (cm)"
                verdi={art.hoyde_cm_max}
                endre={endreArt("hoyde_cm_max")}
              />
              <Tekstfelt
                id={id("art-avstand")}
                type="number"
                navn="Planteavstand (cm)"
                verdi={art.planteavstand_cm}
                endre={endreArt("planteavstand_cm")}
              />
              <Tekstfelt id={id("art-herdighet")} navn="Herdighet" verdi={art.herdighet} endre={endreArt("herdighet")} />
              <Manedsfelt
                id={id("art-fra")}
                navn="Blomstrer fra"
                verdi={art.blomstring_fra}
                endre={endreArt("blomstring_fra")}
              />
              <Manedsfelt
                id={id("art-til")}
                navn="Blomstrer til"
                verdi={art.blomstring_til}
                endre={endreArt("blomstring_til")}
              />
            </div>
            <Avkrysning id={id("art-bruk")} navn="Bruk" valg={BRUK} valgt={art.bruk} endre={endreArt("bruk")} />
            <Avkrysning id={id("art-lys")} navn="Lys" valg={LYS} valgt={art.lys} endre={endreArt("lys")} />
            <Tekstboks id={id("art-omtale")} navn="Omtale" verdi={art.omtale} endre={endreArt("omtale")} />
            <Tekstboks id={id("art-dyrkerad")} navn="Dyrkeråd" verdi={art.dyrkerad} endre={endreArt("dyrkerad")} />
          </>
        ) : (
          <Text size="small" className="text-ui-fg-subtle">
            Arten finnes i plantebiblioteket fra før.
          </Text>
        )}
      </div>

      <div className="flex flex-col gap-y-3">
        <Heading level="h3">Bildene</Heading>
        {forslag.bilder.map((bilde) => (
          <div key={bilde.id} className="flex items-start gap-x-4">
            <img src={bilde.url} alt="" className="h-20 w-20 rounded object-cover" />
            <div className="flex flex-col gap-y-2">
              <Bildefakta bilde={bilde} />
              <div className="w-56">
                <Select
                  value={roller[bilde.id] ?? bilde.rolle}
                  onValueChange={(verdi) => setRoller((forrige) => ({ ...forrige, [bilde.id]: verdi as Bilderolle }))}
                >
                  <Select.Trigger aria-label="Rolle">
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Content>
                    {(Object.keys(ROLLER) as Bilderolle[]).map((rolle) => (
                      <Select.Item key={rolle} value={rolle}>
                        {ROLLER[rolle]}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-y-2">
        <Heading level="h3">Det frilagte blomsterhodet</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Dette er bildet som vises på brettet når kunden handler. Sorten kan ikke godkjennes uten.
        </Text>
        {portrett && <img src={portrett} alt="" className="h-32 w-32 rounded object-contain" />}
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={id("portrett")} size="small">
            Last opp et frilagt blomsterhode (jpeg, png eller webp, høyst 8 MB)
          </Label>
          <input
            id={id("portrett")}
            type="file"
            accept={BILDETYPER.join(",")}
            disabled={opptatt}
            onChange={velgFil}
            className="txt-compact-small"
          />
          {opplasting.isPending && <Text size="small">Laster opp …</Text>}
        </div>
      </div>

      {beskjedFor ? (
        <div className="flex flex-col gap-y-2">
          <Textarea
            value={merknad}
            onChange={(e) => setMerknad(e.target.value)}
            placeholder={
              beskjedFor === "avvis" ? "Hvorfor sorten ikke blir godkjent" : "Hva bonden skal rette i forslaget"
            }
            aria-label="Beskjed til bonden"
          />
          <div className="flex gap-x-2">
            <Button
              size="small"
              disabled={endring.isPending || (beskjedFor === "be_om_retting" && !merknad.trim())}
              onClick={() =>
                endring.mutate(
                  beskjedFor === "avvis"
                    ? { handling: "avvis", merknad: merknad.trim() || undefined }
                    : { handling: "be_om_retting", merknad: merknad.trim() }
                )
              }
            >
              Send
            </Button>
            <Button
              size="small"
              variant="secondary"
              disabled={endring.isPending}
              onClick={() => {
                setBeskjedFor(null)
                setMerknad("")
              }}
            >
              Avbryt
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-y-2">
          <div className="flex gap-x-2">
            <Button size="small" disabled={opptatt || !harPortrett} onClick={godkjenn}>
              Godkjenn sorten
            </Button>
            <Button size="small" variant="secondary" disabled={opptatt} onClick={() => setBeskjedFor("be_om_retting")}>
              Be om endringer
            </Button>
            <Button size="small" variant="secondary" disabled={opptatt} onClick={() => setBeskjedFor("avvis")}>
              Avvis
            </Button>
          </div>
          {!harPortrett && (
            <Text size="small" className="text-ui-fg-subtle">
              Last opp et frilagt blomsterhode, eller gi ett av bildene rollen Frilagt blomsterhode, før du godkjenner.
            </Text>
          )}
        </div>
      )}
    </div>
  )
}

function Forslagskort({ forslag, apenFraStart }: { forslag: AdminSortforslag; apenFraStart: boolean }) {
  const status = STATUS[forslag.status]
  const venter = forslag.status === "foreslatt"
  // Skjemaet for ett forslag er langt. Venter det flere, står bare det første åpent, så listen er til å se over.
  const [apen, setApen] = useState(apenFraStart)
  const bilde = forslag.bilder[0]

  return (
    <Container className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-x-4">
        <div className="flex items-center gap-x-3">
          {venter && bilde && <img src={bilde.url} alt="" className="h-12 w-12 rounded object-cover" />}
          <div>
            <Heading level="h2">{forslag.sort.fullt_navn}</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              {forslag.art.latinsk_navn} · foreslått av {forslag.bonde?.merke ?? "ukjent bonde"}{" "}
              {dato(forslag.created_at)}
            </Text>
          </div>
        </div>
        <div className="flex items-center gap-x-2">
          <StatusBadge color={status.farge}>{status.tekst}</StatusBadge>
          {venter && (
            <Button size="small" variant="secondary" aria-expanded={apen} onClick={() => setApen(!apen)}>
              {apen ? "Lukk" : "Behandle"}
            </Button>
          )}
        </div>
      </div>

      {venter && forslag.rettet_at && (
        <>
          <Felt navn={`Rettet ${dato(forslag.rettet_at)}, etter beskjeden din`}>{forslag.merknad ?? ""}</Felt>
          <Endringer forslag={forslag} />
        </>
      )}
      {venter ? (
        // Skjemaet skjules bare, så det hun har rettet, står der når hun åpner det igjen.
        <div hidden={!apen}>
          <Behandling forslag={forslag} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <Felt navn="Adresse">
              /blomst/{forslag.art.slekt.handle}/{forslag.sort.handle}
            </Felt>
            <Felt navn="Farge">{forslag.sort.farge}</Felt>
            <Felt navn="Nyanser">{nyansenavn(forslag.sort.nyanser)}</Felt>
          </div>
          {forslag.merknad && <Felt navn="Beskjed til bonden">{forslag.merknad}</Felt>}
          {forslag.bilder.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {forslag.bilder.map((bilde) => (
                <img key={bilde.id} src={bilde.url} alt="" className="h-16 w-16 rounded object-cover" />
              ))}
            </div>
          )}
        </>
      )}
    </Container>
  )
}

const Plantebibliotek = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["plantebibliotek-forslag"],
    queryFn: () => kall<{ forslag: AdminSortforslag[] }>("/admin/plantebibliotek/forslag"),
  })
  const ventende = data?.forslag.filter((forslag) => forslag.status === "foreslatt") ?? []
  const antallVenter = ventende.length

  return (
    <div className="flex flex-col gap-y-3">
      <Container>
        <Heading>Plantebibliotek</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Sortene bøndene har foreslått, og artene, seriene, sortene og slektene i plantebiblioteket med oversettelser.
        </Text>
      </Container>
      <Tabs defaultValue="forslag">
        <Tabs.List>
          <Tabs.Trigger value="forslag">Forslag{antallVenter ? ` (${antallVenter})` : ""}</Tabs.Trigger>
          <Tabs.Trigger value="arter">Arter</Tabs.Trigger>
          <Tabs.Trigger value="slekter">Slekter</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="forslag" className="mt-3 flex flex-col gap-y-3">
          <Text size="small" className="text-ui-fg-subtle">
            De som venter på deg, står først.
          </Text>
          {isLoading && <Text>Henter …</Text>}
          {error && <Text className="text-ui-fg-error">{error.message}</Text>}
          {data?.forslag.length === 0 && <Text>Ingen har foreslått sorter ennå.</Text>}
          {data?.forslag.map((forslag) => (
            <Forslagskort key={forslag.id} forslag={forslag} apenFraStart={forslag.id === ventende[0]?.id} />
          ))}
        </Tabs.Content>
        <Tabs.Content value="arter" className="mt-3">
          <Arter />
        </Tabs.Content>
        <Tabs.Content value="slekter" className="mt-3">
          <Slekter />
        </Tabs.Content>
      </Tabs>
    </div>
  )
}

export const config = defineRouteConfig({ label: "Plantebibliotek" })

export default Plantebibliotek
