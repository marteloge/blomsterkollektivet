import { Button, Container, Heading, Label, Select, StatusBadge, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ReactNode, useState } from "react"
import {
  Avkrysning,
  BRUK,
  ellerNull,
  KULDE,
  LEVETID,
  LYS,
  Manedsfelt,
  somTall,
  somTekst,
  Tekstboks,
  Tekstfelt,
  type Bruk,
  type Kulde,
  type Levetid,
  type Lys,
} from "./felter"
import { kall, somListe } from "./kall"
import { Nyansevalg, somNyanser } from "./nyanser"
import { Oversettelser, type Oversatt } from "./oversettelser"

// ARTENE i plantebiblioteket, med seriene og sortene under. Administrator retter den norske teksten og fakta her,
// og oversettelsene ved siden av. Nøkler og adresser står fast: de står i lenker, QR-koder, søknader og utkast.
// Det som venter på godkjenning, behandles under «Forslag».

type AdminSerie = {
  id: string
  handle: string
  navn: string
  omtale: string | null
  foredler: string | null
  updated_at: string
  antall_sorter: number
  oversettelser: Oversatt
}

type AdminSort = {
  id: string
  handle: string
  navn: string
  fullt_navn: string
  andre_navn: string[]
  serie_id: string | null
  farge: string | null
  // De lagrede nyansene, eller fargegruppene når sorten ikke har fått nyanser ennå (lib/nyanser.ts).
  nyanser: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  egenskaper: string[]
  omtale: string | null
  updated_at: string
  portrett: string | null
  lenke: string
  oversettelser: Oversatt
}

type AdminArt = {
  id: string
  handle: string
  latinsk_navn: string
  navn: string | null
  andre_navn: string[]
  familie: string | null
  levetid: Levetid
  bruk: Bruk[]
  lys: Lys[]
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  planteavstand_cm: number | null
  blomstring_fra: number | null
  blomstring_til: number | null
  herdighet: string | null
  kulde: Kulde | null
  vaseliv_dager_min: number | null
  vaseliv_dager_max: number | null
  omtale: string | null
  dyrkerad: string | null
  updated_at: string
  slekt: { handle: string; navn: string }
  lenke: string
  oversettelser: Oversatt
  serier: AdminSerie[]
  sorter: AdminSort[]
}

// Høyeste antall tegn, de samme som i backend (workflows/plantebibliotek/oversettelse.ts).
const MAKS = { artsnavn: 80, artsomtale: 3000, dyrkerad: 5000, serieomtale: 1000, sortsfarge: 60, sortsomtale: 1000 }

const SPORRING = "plantebibliotek-arter"

// Lagrer og henter listene på nytt. Slektene viser artenes navn, så de hentes også.
function useLagring<T>(sti: string, ferdig: string) {
  const klient = useQueryClient()
  return useMutation({
    mutationFn: (innhold: T) => kall(sti, "POST", innhold),
    onSuccess: () => {
      toast.success(ferdig)
      return Promise.all([
        klient.invalidateQueries({ queryKey: [SPORRING] }),
        klient.invalidateQueries({ queryKey: ["plantebibliotek-slekter"] }),
      ])
    },
    onError: (feil: Error) => toast.error(feil.message),
  })
}

// Et tall som er skrevet, men ikke er et helt tall over null, sier fra i stedet for å bli borte.
function tallEllerFeil(navn: string, tekst: string): number | null | undefined {
  const tall = somTall(tekst)
  if (tekst.trim() && (tall === null || !Number.isInteger(tall) || tall <= 0)) {
    toast.error(`${navn} må være et helt tall over 0.`)
    return undefined
  }
  return tall
}

function Apning({ tittel, under, apen, settApen, children }: {
  tittel: ReactNode
  under?: ReactNode
  apen: boolean
  settApen: (apen: boolean) => void
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-y-3 border-t pt-3">
      <div className="flex items-center justify-between gap-x-4">
        <div className="flex items-center gap-x-3">{tittel}</div>
        <div className="flex items-center gap-x-2">
          {under}
          <Button size="small" variant="secondary" aria-expanded={apen} onClick={() => settApen(!apen)}>
            {apen ? "Lukk" : "Rett"}
          </Button>
        </div>
      </div>
      {/* Skjemaet skjules bare, så det hun har skrevet, står der når hun åpner det igjen. */}
      <div hidden={!apen} className="flex flex-col gap-y-4">
        {children}
      </div>
    </div>
  )
}

function Artsskjema({ art }: { art: AdminArt }) {
  const [skjema, setSkjema] = useState(() => ({
    latinsk_navn: art.latinsk_navn,
    navn: art.navn ?? "",
    andre_navn: art.andre_navn.join(", "),
    familie: art.familie ?? "",
    levetid: art.levetid,
    bruk: art.bruk,
    lys: art.lys,
    hoyde_cm_min: somTekst(art.hoyde_cm_min),
    hoyde_cm_max: somTekst(art.hoyde_cm_max),
    planteavstand_cm: somTekst(art.planteavstand_cm),
    blomstring_fra: somTekst(art.blomstring_fra),
    blomstring_til: somTekst(art.blomstring_til),
    herdighet: art.herdighet ?? "",
    kulde: art.kulde ?? "",
    vaseliv_dager_min: somTekst(art.vaseliv_dager_min),
    vaseliv_dager_max: somTekst(art.vaseliv_dager_max),
    omtale: art.omtale ?? "",
    dyrkerad: art.dyrkerad ?? "",
  }))
  type Skjema = typeof skjema
  const endre = <K extends keyof Skjema>(felt: K) => (verdi: Skjema[K]) =>
    setSkjema((forrige) => ({ ...forrige, [felt]: verdi }))
  const lagring = useLagring(`/admin/plantebibliotek/arter/${art.id}`, "Arten er lagret.")

  const lagre = () => {
    const latinsk = skjema.latinsk_navn.trim()
    if (latinsk.split(/\s+/)[0]?.toLowerCase() !== art.latinsk_navn.split(/\s+/)[0]?.toLowerCase()) {
      toast.error(`Det latinske navnet må begynne med slekten ${art.latinsk_navn.split(/\s+/)[0]}.`)
      return
    }
    const hoydeFra = tallEllerFeil("Høyde fra", skjema.hoyde_cm_min)
    const hoydeTil = tallEllerFeil("Høyde til", skjema.hoyde_cm_max)
    const avstand = tallEllerFeil("Planteavstand", skjema.planteavstand_cm)
    const vaselivFra = tallEllerFeil("Vaseliv fra", skjema.vaseliv_dager_min)
    const vaselivTil = tallEllerFeil("Vaseliv til", skjema.vaseliv_dager_max)
    if (
      hoydeFra === undefined ||
      hoydeTil === undefined ||
      avstand === undefined ||
      vaselivFra === undefined ||
      vaselivTil === undefined
    ) {
      return
    }
    if (hoydeFra !== null && hoydeTil !== null && hoydeFra > hoydeTil) {
      toast.error("Høyde fra kan ikke være større enn høyde til.")
      return
    }
    if (vaselivFra !== null && vaselivTil !== null && vaselivFra > vaselivTil) {
      toast.error("Vaseliv fra kan ikke være lengre enn vaseliv til.")
      return
    }
    lagring.mutate({
      latinsk_navn: latinsk,
      navn: ellerNull(skjema.navn),
      andre_navn: somListe(skjema.andre_navn),
      familie: ellerNull(skjema.familie),
      levetid: skjema.levetid,
      bruk: skjema.bruk,
      lys: skjema.lys,
      hoyde_cm_min: hoydeFra,
      hoyde_cm_max: hoydeTil,
      planteavstand_cm: avstand,
      blomstring_fra: somTall(skjema.blomstring_fra),
      blomstring_til: somTall(skjema.blomstring_til),
      herdighet: ellerNull(skjema.herdighet),
      kulde: skjema.kulde || null,
      vaseliv_dager_min: vaselivFra,
      vaseliv_dager_max: vaselivTil,
      omtale: ellerNull(skjema.omtale),
      dyrkerad: ellerNull(skjema.dyrkerad),
    })
  }

  const id = (felt: string) => `art-${art.id}-${felt}`

  return (
    <div className="flex flex-col gap-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Tekstfelt id={id("navn")} navn="Norsk navn" verdi={skjema.navn} endre={endre("navn")} />
        <Tekstfelt
          id={id("latinsk")}
          navn="Latinsk navn"
          verdi={skjema.latinsk_navn}
          endre={endre("latinsk_navn")}
          hjelp={`Nøkkelen ${art.handle} står fast. Søknader og utkast peker på arten med den.`}
        />
        <Tekstfelt
          id={id("andre-navn")}
          navn="Andre navn, skilt med komma"
          verdi={skjema.andre_navn}
          endre={endre("andre_navn")}
          hjelp="Eldre latinske navn, engelske navn og kallenavn folk søker på. Står likt på alle språk."
        />
        <Tekstfelt id={id("familie")} navn="Familie" verdi={skjema.familie} endre={endre("familie")} />
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={id("levetid")} size="small">
            Levetid
          </Label>
          <Select value={skjema.levetid} onValueChange={(verdi) => endre("levetid")(verdi as Levetid)}>
            <Select.Trigger id={id("levetid")}>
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
          id={id("herdighet")}
          navn="Herdighet"
          verdi={skjema.herdighet}
          endre={endre("herdighet")}
          hjelp="Sonen for flerårige, for eksempel H5."
        />
        <Tekstfelt
          id={id("hoyde-min")}
          type="number"
          navn="Høyde fra (cm)"
          verdi={skjema.hoyde_cm_min}
          endre={endre("hoyde_cm_min")}
        />
        <Tekstfelt
          id={id("hoyde-max")}
          type="number"
          navn="Høyde til (cm)"
          verdi={skjema.hoyde_cm_max}
          endre={endre("hoyde_cm_max")}
        />
        <Tekstfelt
          id={id("avstand")}
          type="number"
          navn="Planteavstand (cm)"
          verdi={skjema.planteavstand_cm}
          endre={endre("planteavstand_cm")}
        />
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={id("kulde")} size="small">
            Tåler kulde
          </Label>
          {/* Nedtrekket godtar ikke tom tekst som verdi, så «ingen» står for «ikke satt». */}
          <Select
            value={skjema.kulde || "ingen"}
            onValueChange={(verdi) => endre("kulde")(verdi === "ingen" ? "" : (verdi as Kulde))}
          >
            <Select.Trigger id={id("kulde")}>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="ingen">Ikke satt</Select.Item>
              {(Object.keys(KULDE) as Kulde[]).map((kulde) => (
                <Select.Item key={kulde} value={kulde}>
                  {KULDE[kulde]}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <Tekstfelt
          id={id("vaseliv-min")}
          type="number"
          navn="Vaseliv fra (dager)"
          verdi={skjema.vaseliv_dager_min}
          endre={endre("vaseliv_dager_min")}
          hjelp="Hvor lenge blomsten står i vase. La stå tomt når det ikke er kjent."
        />
        <Tekstfelt
          id={id("vaseliv-max")}
          type="number"
          navn="Vaseliv til (dager)"
          verdi={skjema.vaseliv_dager_max}
          endre={endre("vaseliv_dager_max")}
        />
        <Manedsfelt id={id("fra")} navn="Blomstrer fra" verdi={skjema.blomstring_fra} endre={endre("blomstring_fra")} />
        <Manedsfelt id={id("til")} navn="Blomstrer til" verdi={skjema.blomstring_til} endre={endre("blomstring_til")} />
      </div>
      <Avkrysning id={id("bruk")} navn="Bruk" valg={BRUK} valgt={skjema.bruk} endre={endre("bruk")} />
      <Avkrysning id={id("lys")} navn="Lys" valg={LYS} valgt={skjema.lys} endre={endre("lys")} />
      <Tekstboks id={id("omtale")} navn="Omtale" verdi={skjema.omtale} endre={endre("omtale")} maks={MAKS.artsomtale} />
      <Tekstboks
        id={id("dyrkerad")}
        navn="Dyrkeråd"
        verdi={skjema.dyrkerad}
        endre={endre("dyrkerad")}
        maks={MAKS.dyrkerad}
      />
      <div>
        <Button size="small" disabled={lagring.isPending} onClick={lagre}>
          Lagre arten
        </Button>
      </div>
    </div>
  )
}

function Serieskjema({ serie }: { serie: AdminSerie }) {
  const [navn, setNavn] = useState(serie.navn)
  const [foredler, setForedler] = useState(serie.foredler ?? "")
  const [omtale, setOmtale] = useState(serie.omtale ?? "")
  const lagring = useLagring(`/admin/plantebibliotek/serier/${serie.id}`, "Serien er lagret.")

  const lagre = () => {
    if (!navn.trim()) {
      toast.error("Serien må ha et navn.")
      return
    }
    lagring.mutate({ navn: navn.trim(), foredler: ellerNull(foredler), omtale: ellerNull(omtale) })
  }

  const id = (felt: string) => `serie-${serie.id}-${felt}`

  return (
    <div className="flex flex-col gap-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Tekstfelt
          id={id("navn")}
          navn="Navn"
          verdi={navn}
          endre={setNavn}
          hjelp="Et handelsnavn, likt på alle språk. Sortenes fulle navn rettes på sortene."
        />
        <Tekstfelt id={id("foredler")} navn="Foredler" verdi={foredler} endre={setForedler} />
      </div>
      <Tekstboks id={id("omtale")} navn="Omtale" verdi={omtale} endre={setOmtale} maks={MAKS.serieomtale} />
      <div>
        <Button size="small" disabled={lagring.isPending} onClick={lagre}>
          Lagre serien
        </Button>
      </div>
    </div>
  )
}

function Sortsskjema({ sort, serier }: { sort: AdminSort; serier: AdminSerie[] }) {
  const [skjema, setSkjema] = useState(() => ({
    fullt_navn: sort.fullt_navn,
    navn: sort.navn,
    serie_id: sort.serie_id ?? "",
    farge: sort.farge ?? "",
    nyanser: somNyanser(sort.nyanser),
    blomst_cm_min: somTekst(sort.blomst_cm_min),
    blomst_cm_max: somTekst(sort.blomst_cm_max),
    hoyde_cm_min: somTekst(sort.hoyde_cm_min),
    hoyde_cm_max: somTekst(sort.hoyde_cm_max),
    egenskaper: sort.egenskaper.join(", "),
    andre_navn: sort.andre_navn.join(", "),
    omtale: sort.omtale ?? "",
  }))
  type Skjema = typeof skjema
  const endre = <K extends keyof Skjema>(felt: K) => (verdi: Skjema[K]) =>
    setSkjema((forrige) => ({ ...forrige, [felt]: verdi }))
  const lagring = useLagring(`/admin/plantebibliotek/sorter/${sort.id}`, "Sorten er lagret.")

  const lagre = () => {
    if (!skjema.fullt_navn.trim() || !skjema.navn.trim()) {
      toast.error("Sorten må ha et fullt navn og et navn uten serie.")
      return
    }
    if (!skjema.nyanser.length) {
      toast.error("Velg minst én nyanse. Fargefilteret i butikken bygger på dem.")
      return
    }
    const blomstFra = tallEllerFeil("Blomst fra", skjema.blomst_cm_min)
    const blomstTil = tallEllerFeil("Blomst til", skjema.blomst_cm_max)
    const hoydeFra = tallEllerFeil("Høyde fra", skjema.hoyde_cm_min)
    const hoydeTil = tallEllerFeil("Høyde til", skjema.hoyde_cm_max)
    if ([blomstFra, blomstTil, hoydeFra, hoydeTil].includes(undefined)) {
      return
    }
    lagring.mutate({
      fullt_navn: skjema.fullt_navn.trim(),
      navn: skjema.navn.trim(),
      serie_id: skjema.serie_id || null,
      farge: ellerNull(skjema.farge),
      // Fargegruppene sendes ikke: Medusa regner dem ut av nyansene.
      nyanser: skjema.nyanser,
      blomst_cm_min: blomstFra,
      blomst_cm_max: blomstTil,
      hoyde_cm_min: hoydeFra,
      hoyde_cm_max: hoydeTil,
      egenskaper: somListe(skjema.egenskaper),
      andre_navn: somListe(skjema.andre_navn),
      omtale: ellerNull(skjema.omtale),
    })
  }

  const id = (felt: string) => `sort-${sort.id}-${felt}`

  return (
    <div className="flex flex-col gap-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Tekstfelt id={id("fullt-navn")} navn="Fullt navn" verdi={skjema.fullt_navn} endre={endre("fullt_navn")} />
        <Tekstfelt id={id("navn")} navn="Navn uten serie" verdi={skjema.navn} endre={endre("navn")} />
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={id("serie")} size="small">
            Serie
          </Label>
          {/* Nedtrekket godtar ikke tom tekst som verdi, så «ingen» står for ingen serie. */}
          <Select
            value={skjema.serie_id || "ingen"}
            onValueChange={(verdi) => endre("serie_id")(verdi === "ingen" ? "" : verdi)}
          >
            <Select.Trigger id={id("serie")}>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="ingen">Ingen serie</Select.Item>
              {serier.map((serie) => (
                <Select.Item key={serie.id} value={serie.id}>
                  {serie.navn}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <Tekstfelt id={id("farge")} navn="Farge med ord" verdi={skjema.farge} endre={endre("farge")} />
        <Tekstfelt
          id={id("egenskaper")}
          navn="Egenskaper, skilt med komma"
          verdi={skjema.egenskaper}
          endre={endre("egenskaper")}
        />
        <Tekstfelt
          id={id("andre-navn")}
          navn="Andre navn, skilt med komma"
          verdi={skjema.andre_navn}
          endre={endre("andre_navn")}
        />
        <Tekstfelt
          id={id("blomst-min")}
          type="number"
          navn="Blomst fra (cm)"
          verdi={skjema.blomst_cm_min}
          endre={endre("blomst_cm_min")}
        />
        <Tekstfelt
          id={id("blomst-max")}
          type="number"
          navn="Blomst til (cm)"
          verdi={skjema.blomst_cm_max}
          endre={endre("blomst_cm_max")}
        />
        <Tekstfelt
          id={id("hoyde-min")}
          type="number"
          navn="Høyde fra (cm)"
          verdi={skjema.hoyde_cm_min}
          endre={endre("hoyde_cm_min")}
          hjelp="Bare når sorten avviker fra arten."
        />
        <Tekstfelt
          id={id("hoyde-max")}
          type="number"
          navn="Høyde til (cm)"
          verdi={skjema.hoyde_cm_max}
          endre={endre("hoyde_cm_max")}
        />
      </div>
      <Nyansevalg id={id("nyanser")} valgt={skjema.nyanser} endre={endre("nyanser")} />
      <Tekstboks id={id("omtale")} navn="Omtale" verdi={skjema.omtale} endre={endre("omtale")} maks={MAKS.sortsomtale} />
      <div>
        <Button size="small" disabled={lagring.isPending} onClick={lagre}>
          Lagre sorten
        </Button>
      </div>
    </div>
  )
}

function Serierad({ serie }: { serie: AdminSerie }) {
  const [apen, setApen] = useState(false)
  return (
    <Apning
      apen={apen}
      settApen={setApen}
      tittel={
        <div>
          <Text size="small" weight="plus">
            {serie.navn}
          </Text>
          <Text size="xsmall" className="text-ui-fg-subtle">
            {serie.antall_sorter} {serie.antall_sorter === 1 ? "sort" : "sorter"}
            {serie.omtale ? ` · ${serie.omtale}` : ""}
          </Text>
        </div>
      }
    >
      {/* Nøkkelen tar med når serien sist ble endret, så skjemaet fylles på nytt etter lagring. */}
      <Serieskjema key={serie.updated_at} serie={serie} />
      <Oversettelser
        modell="planteserie"
        id={serie.id}
        felter={[{ felt: "omtale", navn: "Omtale", norsk: serie.omtale, maks: MAKS.serieomtale }]}
        oversatt={serie.oversettelser}
        sporring={SPORRING}
      />
    </Apning>
  )
}

function Sortrad({ sort, serier }: { sort: AdminSort; serier: AdminSerie[] }) {
  const [apen, setApen] = useState(false)
  return (
    <Apning
      apen={apen}
      settApen={setApen}
      tittel={
        <>
          {sort.portrett ? (
            <img src={sort.portrett} alt="" className="h-10 w-10 rounded object-contain" />
          ) : (
            <div className="bg-ui-bg-subtle h-10 w-10 rounded" />
          )}
          <div>
            <Text size="small" weight="plus">
              {sort.fullt_navn}
            </Text>
            <Text size="xsmall" className="text-ui-fg-subtle">
              <a href={sort.lenke} target="_blank" rel="noreferrer" className="text-ui-fg-interactive underline">
                {new URL(sort.lenke).pathname}
              </a>
              {sort.farge ? ` · ${sort.farge}` : ""}
            </Text>
          </div>
        </>
      }
    >
      <Sortsskjema key={sort.updated_at} sort={sort} serier={serier} />
      <Oversettelser
        modell="plantesort"
        id={sort.id}
        felter={[
          { felt: "farge", navn: "Farge med ord", norsk: sort.farge, maks: MAKS.sortsfarge },
          { felt: "omtale", navn: "Omtale", norsk: sort.omtale, maks: MAKS.sortsomtale },
        ]}
        oversatt={sort.oversettelser}
        sporring={SPORRING}
      />
    </Apning>
  )
}

function Artskort({ art }: { art: AdminArt }) {
  const [apen, setApen] = useState(false)

  return (
    <Container className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-x-4">
        <div>
          <Heading level="h2">{art.navn ?? art.latinsk_navn}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {art.latinsk_navn} · {LEVETID[art.levetid]} · slekten {art.slekt.navn} ·{" "}
            <a href={art.lenke} target="_blank" rel="noreferrer" className="text-ui-fg-interactive underline">
              /blomst/{art.slekt.handle}
            </a>
          </Text>
        </div>
        <StatusBadge color="green">Godkjent</StatusBadge>
      </div>

      <Apning
        apen={apen}
        settApen={setApen}
        tittel={
          <Text size="small" weight="plus">
            Arten: navn, fakta, omtale og dyrkeråd
          </Text>
        }
      >
        <Artsskjema key={art.updated_at} art={art} />
        <Oversettelser
          modell="planteart"
          id={art.id}
          felter={[
            { felt: "navn", navn: "Navn", norsk: art.navn, maks: MAKS.artsnavn },
            { felt: "omtale", navn: "Omtale", norsk: art.omtale, maks: MAKS.artsomtale },
            { felt: "dyrkerad", navn: "Dyrkeråd", norsk: art.dyrkerad, maks: MAKS.dyrkerad },
          ]}
          oversatt={art.oversettelser}
          sporring={SPORRING}
        />
      </Apning>

      <div className="flex flex-col gap-y-1">
        <Heading level="h3">Serier ({art.serier.length})</Heading>
        {art.serier.length === 0 && (
          <Text size="small" className="text-ui-fg-subtle">
            Arten har ingen serier.
          </Text>
        )}
        {art.serier.map((serie) => (
          <Serierad key={serie.id} serie={serie} />
        ))}
      </div>

      <div className="flex flex-col gap-y-1">
        <Heading level="h3">Godkjente sorter ({art.sorter.length})</Heading>
        {art.sorter.map((sort) => (
          <Sortrad key={sort.id} sort={sort} serier={art.serier} />
        ))}
      </div>
    </Container>
  )
}

export function Arter() {
  const { data, isLoading, error } = useQuery({
    queryKey: [SPORRING],
    queryFn: () => kall<{ arter: AdminArt[] }>("/admin/plantebibliotek/arter"),
  })

  return (
    <div className="flex flex-col gap-y-3">
      <Text size="small" className="text-ui-fg-subtle">
        Artene som er godkjent, med seriene og sortene. Teksten i skjemaene er den norske. Svensk, dansk og engelsk
        rettes under Oversettelser.
      </Text>
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.arter.length === 0 && <Text>Ingen arter er godkjent ennå.</Text>}
      {data?.arter.map((art) => (
        <Artskort key={art.id} art={art} />
      ))}
    </div>
  )
}
