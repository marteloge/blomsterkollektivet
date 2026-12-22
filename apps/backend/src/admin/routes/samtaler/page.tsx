import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

// INNMELDTE SAMTALER: samtaler i innboksen som bonden eller kunden mener bryter reglene. Bare disse ser vi. Andre
// samtaler er mellom bonden og kunden. Vi kan lukke samtalen (den tar ikke imot flere meldinger, og begge ser en linje
// om det) eller avvise innmeldingen (samtalen står som den er). Begge tar den ut av listen.

type Melding = {
  id: string
  fra: "bonde" | "kunde" | "system"
  tekst: string | null
  system_nokkel: string | null
  system_verdier: Record<string, string | number> | null
  dato: string
}

type Rad = {
  id: string
  type: string
  emne: string
  kunde_navn: string
  sist_melding_at: string | null
  status: "apen" | "lukket"
  meldt_at: string | null
  meldt_av: "bonde" | "kunde" | null
  meldt_grunn: string | null
  bonde: { navn: string; handle: string }
}

const TYPE: Record<string, string> = {
  ordre: "Bestilling",
  foresporsel: "Forespørsel",
  pamelding: "Påmelding",
  kontakt: "Spørsmål",
  vurdering: "Omtale",
}

async function kall<T>(sti: string, metode = "GET"): Promise<T> {
  const svar = await fetch(sti, { method: metode, credentials: "include" })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

const tid = (iso: string) =>
  new Date(iso).toLocaleString("nb-NO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })

const Meldinger = ({ id, bonde, kunde }: { id: string; bonde: string; kunde: string }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["samtaler", id],
    queryFn: () => kall<{ samtale: { meldinger: Melding[] } }>(`/admin/samtaler/${id}`),
  })
  if (isLoading) {
    return <Text size="small">Henter …</Text>
  }
  if (error) {
    return <Text className="text-ui-fg-error">{error.message}</Text>
  }
  return (
    <div className="bg-ui-bg-subtle flex flex-col gap-y-2 rounded-lg p-3">
      {data?.samtale.meldinger.map((m) =>
        m.fra === "system" ? (
          <Text key={m.id} size="small" className="text-ui-fg-subtle text-center">
            {m.system_nokkel} {m.system_verdier ? JSON.stringify(m.system_verdier) : ""} · {tid(m.dato)}
          </Text>
        ) : (
          <div key={m.id}>
            <Text size="small" weight="plus">
              {m.fra === "bonde" ? bonde : kunde} · {tid(m.dato)}
            </Text>
            <Text className="whitespace-pre-line">{m.tekst}</Text>
          </div>
        )
      )}
    </div>
  )
}

const Samtalekort = ({ s }: { s: Rad }) => {
  const klient = useQueryClient()
  const [vis, setVis] = useState(false)
  const behandle = useMutation({
    mutationFn: (handling: "lukk" | "avvis-melding") => kall(`/admin/samtaler/${s.id}/${handling}`, "POST"),
    onSuccess: (_, handling) => {
      toast.success(handling === "lukk" ? "Samtalen er lukket" : "Innmeldingen er avvist")
      klient.invalidateQueries({ queryKey: ["samtaler"] })
    },
    onError: (f: Error) => toast.error(f.message),
  })
  return (
    <Container className="flex flex-col gap-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge color="orange">Meldt av {s.meldt_av === "bonde" ? "bonden" : "kunden"}</Badge>
        <Badge color="grey">{TYPE[s.type] ?? s.type}</Badge>
        {s.status === "lukket" && <Badge color="red">Lukket</Badge>}
        <Text weight="plus">{s.emne}</Text>
      </div>
      <Text size="small" className="text-ui-fg-subtle">
        {s.bonde.navn} (/bonde/{s.bonde.handle}) og {s.kunde_navn} · meldt {s.meldt_at ? tid(s.meldt_at) : ""}
      </Text>
      {s.meldt_grunn && <Text className="whitespace-pre-line">Grunn: {s.meldt_grunn}</Text>}
      <div>
        <Button size="small" variant="transparent" onClick={() => setVis(!vis)}>
          {vis ? "Skjul meldingene" : "Vis meldingene"}
        </Button>
      </div>
      {vis && <Meldinger id={s.id} bonde={s.bonde.navn} kunde={s.kunde_navn} />}
      <div className="flex flex-wrap gap-2">
        <Button size="small" variant="danger" isLoading={behandle.isPending} onClick={() => behandle.mutate("lukk")}>
          Lukk samtalen
        </Button>
        <Button size="small" variant="secondary" disabled={behandle.isPending} onClick={() => behandle.mutate("avvis-melding")}>
          Avvis innmeldingen
        </Button>
      </div>
    </Container>
  )
}

const Samtaler = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["samtaler"],
    queryFn: () => kall<{ samtaler: Rad[] }>("/admin/samtaler"),
  })
  return (
    <div className="flex flex-col gap-y-3">
      <Container className="flex flex-col gap-y-1">
        <Heading>Innmeldte samtaler</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Samtaler i innboksen som bonden eller kunden har meldt inn til oss. Bare disse kan du se. Lukk samtalen hvis den
          bryter reglene, ellers avvis innmeldingen. Begge tar den ut av listen.
        </Text>
      </Container>
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.samtaler.length === 0 && <Text>Ingen samtaler er meldt inn.</Text>}
      {data?.samtaler.map((s) => <Samtalekort key={s.id} s={s} />)}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Innmeldte samtaler" })

export default Samtaler
