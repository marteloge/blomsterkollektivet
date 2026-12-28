import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Input, Select, Table, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useState, type FormEvent } from "react"

// UTSENDINGER: e-postene om det kundene følger (docs/folg-og-varsler.md, regel 9). Hver utsending med antall som
// venter, er samlet, sendt, hoppet over og feilet. Søk på en adresse viser hva den følger, samtykkene, og hver
// e-post den har fått eller ikke fått, med grunnen. Det Marte trenger når en kunde spør.

type Status = "venter" | "samlet" | "sendt" | "hoppet_over" | "feilet"

type Utsending = {
  id: string
  type: string
  kilde: string
  bonde: string | null
  created_at: string
  antall: Record<Status, number>
}

type Liste = { utsendinger: Utsending[]; antall: number; per_side: number }

type Abonnent = {
  epost: string
  sprak: string
  takt: string
  hvem: string | null
  stoppet_at: string | null
  pause_til: string | null
  sperret_at: string | null
  sperregrunn: string | null
  created_at: string
  konto: { id: string; epost: string } | null
  folginger: { id: string; hva: string; valg: string[]; kilde: string | null; created_at: string; avsluttet_at: string | null }[]
  samtykker: { ja: boolean; tekst: string; kilde: string; grunn: string | null; created_at: string }[]
  mottakere: {
    id: string
    type: string
    kilde: string
    grunn: string[]
    status: Status
    merknad: string | null
    forsok: number
    planlagt_at: string
    sendt_at: string | null
    created_at: string
  }[]
}

type Sok = { abonnent: Abonnent | null; treff: string[] }

const TYPER: Record<string, string> = {
  velkommen: "Velkomst",
  dropp_apnet: "Dropp åpnet",
  frist_snart: "Fristen nærmer seg",
  ny_hendelse: "Nytt arrangement",
  nyhetsbrev: "Nyhetsbrev",
}

const STATUSER: { status: Status; tekst: string; farge: "grey" | "blue" | "green" | "orange" | "red" }[] = [
  { status: "venter", tekst: "Venter", farge: "blue" },
  { status: "samlet", tekst: "Samlet", farge: "grey" },
  { status: "sendt", tekst: "Sendt", farge: "green" },
  { status: "hoppet_over", tekst: "Hoppet over", farge: "orange" },
  { status: "feilet", tekst: "Feilet", farge: "red" },
]

const VALG: Record<string, string> = { dropp: "nye dropp", frist: "siste dager", hendelser: "kurs og arrangementer" }

// Admin og API-et ligger på samme adresse, og nettleseren sender med innloggingen.
async function hent<T>(sti: string): Promise<T> {
  const svar = await fetch(sti, { credentials: "include" })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

const tid = (verdi: string | null) =>
  verdi
    ? new Date(verdi).toLocaleString("nb-NO", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Oslo" })
    : ""

const Statusmerke = ({ status }: { status: Status }) => {
  const s = STATUSER.find((x) => x.status === status)!
  return <Badge size="2xsmall" color={s.farge}>{s.tekst}</Badge>
}

const Oversikt = () => {
  const [type, setType] = useState("alle")
  const [side, setSide] = useState(0)
  const { data, isLoading, error } = useQuery({
    queryKey: ["utsendinger", type, side],
    queryFn: () => hent<Liste>(`/admin/utsendinger?side=${side}${type === "alle" ? "" : `&type=${type}`}`),
  })
  const sider = data ? Math.max(1, Math.ceil(data.antall / data.per_side)) : 1
  return (
    <Container className="flex flex-col gap-y-3 p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-4">
        <Heading level="h2">Utsendingene</Heading>
        <div className="w-60">
          <Select
            value={type}
            onValueChange={(verdi) => {
              setType(verdi)
              setSide(0)
            }}
          >
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="alle">Alt unntatt velkomster</Select.Item>
              {Object.entries(TYPER).map(([verdi, tekst]) => (
                <Select.Item key={verdi} value={verdi}>
                  {tekst}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
      </div>
      {isLoading && <Text className="px-6">Henter …</Text>}
      {error && <Text className="px-6 text-ui-fg-error">{error.message}</Text>}
      {data?.utsendinger.length === 0 && <Text className="px-6 pb-4">Ingen utsendinger ennå.</Text>}
      {!!data?.utsendinger.length && (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Laget</Table.HeaderCell>
              <Table.HeaderCell>Type</Table.HeaderCell>
              <Table.HeaderCell>Gjelder</Table.HeaderCell>
              <Table.HeaderCell>Bonde</Table.HeaderCell>
              {STATUSER.map((s) => (
                <Table.HeaderCell key={s.status} className="text-right">
                  {s.tekst}
                </Table.HeaderCell>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data.utsendinger.map((u) => (
              <Table.Row key={u.id}>
                <Table.Cell>{tid(u.created_at)}</Table.Cell>
                <Table.Cell>{TYPER[u.type] ?? u.type}</Table.Cell>
                <Table.Cell>{u.kilde}</Table.Cell>
                <Table.Cell>{u.bonde ?? ""}</Table.Cell>
                {STATUSER.map((s) => (
                  <Table.Cell key={s.status} className="text-right tabular-nums">
                    {u.antall[s.status] || ""}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
      {data && sider > 1 && (
        <div className="flex items-center justify-end gap-2 px-6 pb-4">
          <Text size="small">
            Side {side + 1} av {sider}
          </Text>
          <Button size="small" variant="secondary" disabled={side === 0} onClick={() => setSide(side - 1)}>
            Forrige
          </Button>
          <Button size="small" variant="secondary" disabled={side + 1 >= sider} onClick={() => setSide(side + 1)}>
            Neste
          </Button>
        </div>
      )}
    </Container>
  )
}

const Adresse = ({ abonnent }: { abonnent: Abonnent }) => {
  const tilstand = [
    abonnent.sperret_at && `Sperret ${tid(abonnent.sperret_at)} (${abonnent.sperregrunn ?? "ukjent grunn"})`,
    abonnent.stoppet_at && `Stoppet all e-post ${tid(abonnent.stoppet_at)}`,
    abonnent.pause_til && new Date(abonnent.pause_til) > new Date() && `Pause til ${tid(abonnent.pause_til)}`,
  ].filter(Boolean)
  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex flex-col gap-y-1">
        <Text weight="plus">{abonnent.epost}</Text>
        <Text size="small" className="text-ui-fg-subtle">
          Med siden {tid(abonnent.created_at)} · språk {abonnent.sprak} ·{" "}
          {abonnent.takt === "uke" ? "samlet én gang i uka" : "når det skjer"}
          {abonnent.hvem ? ` · ${abonnent.hvem}` : ""}
          {abonnent.konto ? ` · har konto` : " · ingen konto"}
        </Text>
        {tilstand.map((linje) => (
          <Text key={String(linje)} size="small" className="text-ui-fg-error">
            {linje}
          </Text>
        ))}
      </div>

      <div>
        <Heading level="h3" className="mb-2">
          Følger
        </Heading>
        {abonnent.folginger.map((f) => (
          <Text key={f.id} size="small">
            {f.hva}
            {f.valg.length ? `: ${f.valg.map((v) => VALG[v] ?? v).join(", ")}` : ""} · fra {f.kilde ?? "ukjent"},{" "}
            {tid(f.created_at)}
            {f.avsluttet_at ? ` · avsluttet ${tid(f.avsluttet_at)}` : ""}
          </Text>
        ))}
      </div>

      <div>
        <Heading level="h3" className="mb-2">
          E-postene
        </Heading>
        {abonnent.mottakere.length === 0 && <Text size="small">Ingen ennå.</Text>}
        {!!abonnent.mottakere.length && (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Laget</Table.HeaderCell>
                <Table.HeaderCell>Hva</Table.HeaderCell>
                <Table.HeaderCell>Hvorfor</Table.HeaderCell>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell>Merknad</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {abonnent.mottakere.map((m) => (
                <Table.Row key={m.id}>
                  <Table.Cell>{tid(m.created_at)}</Table.Cell>
                  <Table.Cell>
                    {TYPER[m.type] ?? m.type}: {m.kilde}
                  </Table.Cell>
                  <Table.Cell>Følger {m.grunn.join(" og ")}</Table.Cell>
                  <Table.Cell>
                    <Statusmerke status={m.status} />{" "}
                    {m.status === "sendt"
                      ? tid(m.sendt_at)
                      : m.status === "venter" || m.status === "samlet"
                        ? `til ${tid(m.planlagt_at)}`
                        : ""}
                  </Table.Cell>
                  <Table.Cell className="whitespace-pre-line">
                    {m.merknad ?? ""}
                    {m.forsok ? ` (${m.forsok} forsøk)` : ""}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </div>

      <div>
        <Heading level="h3" className="mb-2">
          Samtykkene
        </Heading>
        {abonnent.samtykker.map((s, i) => (
          <Text key={i} size="small">
            <Badge size="2xsmall" color={s.ja ? "green" : "orange"}>
              {s.ja ? "Ja" : "Nei"}
            </Badge>{" "}
            {tid(s.created_at)} · {s.kilde} · {s.tekst}
            {s.grunn ? ` · grunn: ${s.grunn}` : ""}
          </Text>
        ))}
      </div>
    </div>
  )
}

const Adressesok = () => {
  const [skrevet, setSkrevet] = useState("")
  const [epost, setEpost] = useState("")
  const { data, isFetching, error } = useQuery({
    queryKey: ["utsendinger-sok", epost],
    queryFn: () => hent<Sok>(`/admin/utsendinger/sok?epost=${encodeURIComponent(epost)}`),
    enabled: Boolean(epost),
  })
  const sok = (e: FormEvent) => {
    e.preventDefault()
    setEpost(skrevet.trim())
  }
  return (
    <Container className="flex flex-col gap-y-3">
      <Heading level="h2">Søk på en adresse</Heading>
      <form onSubmit={sok} className="flex gap-2">
        <Input
          type="search"
          placeholder="kari@eksempel.no"
          value={skrevet}
          onChange={(e) => setSkrevet(e.target.value)}
          className="max-w-sm"
        />
        <Button type="submit" size="small" variant="secondary" isLoading={isFetching}>
          Søk
        </Button>
      </form>
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data && !data.abonnent && (
        <div className="flex flex-col gap-y-1">
          <Text size="small">
            {data.treff.length ? "Fant ikke akkurat den adressen. Disse ligner:" : "Fant ingen adresse som ligner."}
          </Text>
          {data.treff.map((treff) => (
            <button
              key={treff}
              type="button"
              className="text-ui-fg-interactive text-left text-sm"
              onClick={() => {
                setSkrevet(treff)
                setEpost(treff)
              }}
            >
              {treff}
            </button>
          ))}
        </div>
      )}
      {data?.abonnent && <Adresse abonnent={data.abonnent} />}
    </Container>
  )
}

const PROVER: Record<string, string> = {
  velkommen: "Velkomst",
  dropp_apnet: "Dropp åpnet",
  dropp_apnet_plante: "Dropp åpnet, til en som følger en plante",
  frist_snart: "Fristen nærmer seg",
  ny_hendelse: "Nytt arrangement",
  samlet: "Samlet (dropp og arrangement)",
}

const SPRAK: Record<string, string> = { nb: "Norsk", sv: "Svensk", da: "Dansk", en: "Engelsk" }

// Sender en prøve til adressen hun er logget inn med, med ekte bonde og dropp der de finnes. Lokalt: loggen.
const Prove = () => {
  const [type, setType] = useState("dropp_apnet")
  const [sprak, setSprak] = useState("nb")
  const sending = useMutation({
    mutationFn: async () => {
      const svar = await fetch("/admin/utsendinger/prove", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type, sprak }),
      })
      const data = await svar.json().catch(() => ({}))
      if (!svar.ok) {
        throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
      }
      return data as { til: string; emne: string }
    },
    onSuccess: (data) => toast.success(`Sendt til ${data.til}: «${data.emne}»`),
    onError: (feil: Error) => toast.error(feil.message),
  })
  const velger = (verdi: string, sett: (v: string) => void, valg: Record<string, string>) => (
    <Select value={verdi} onValueChange={sett}>
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {Object.entries(valg).map(([v, tekst]) => (
          <Select.Item key={v} value={v}>
            {tekst}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  )
  return (
    <Container className="flex flex-col gap-y-3">
      <div>
        <Heading level="h2">Send en e-post til meg selv</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Se hvordan e-postene ser ut. Lenkene for avmelding i prøven melder ikke av noe.
        </Text>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-80">{velger(type, setType, PROVER)}</div>
        <div className="w-40">{velger(sprak, setSprak, SPRAK)}</div>
        <Button size="small" variant="secondary" isLoading={sending.isPending} onClick={() => sending.mutate()}>
          Send
        </Button>
      </div>
    </Container>
  )
}

const Utsendinger = () => (
  <div className="flex flex-col gap-y-3">
    <Container>
      <Heading>Utsendinger</Heading>
      <Text size="small" className="text-ui-fg-subtle">
        E-postene om bønder, planter og nyhetsbrevet som kundene følger. Sendes hvert femte minutt, ikke mellom 21 og
        08, høyst én om dagen per bonde.
      </Text>
    </Container>
    <Prove />
    <Adressesok />
    <Oversikt />
  </div>
)

export const config = defineRouteConfig({ label: "Utsendinger" })

export default Utsendinger
