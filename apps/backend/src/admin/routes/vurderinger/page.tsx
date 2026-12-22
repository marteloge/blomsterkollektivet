import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Button, Container, Heading, Label, Text, Textarea, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

// MELDTE OMTALER: omtaler bøndene mener bryter reglene (docs/vurderinger.md). Omtalen står på siden til vi har sett
// på den, og vi har lovet svar innen to virkedager. Bare vi kan fjerne en omtale, og grunnen må stå: den lagres og
// sendes til bonden og kunden. «La den stå» lar omtalen bli stående, og bonden får beskjed.
// Reglene: personopplysninger, sjikane, eller noe som ikke handler om kjøpet. Uenighet er ikke grunn nok.

type Melding = {
  id: string
  grunn: "personlig" | "hets" | "ikkekjop" | "annet"
  tekst: string | null
  status: "apen" | "fjernet" | "beholdt"
  dato: string
  behandlet_at: string | null
  behandlet_grunn: string | null
  bonde: { handle: string; merke: string } | null
  vurdering: {
    id: string
    gjelder_type: string
    gjelder_navn: string
    stjerner: number
    tekst: string | null
    bilder: string[]
    navn: string
    kildenavn: string
    status: string
    fjernet_grunn: string | null
    dato: string
  } | null
}

const GRUNN: Record<Melding["grunn"], string> = {
  personlig: "Personlige opplysninger",
  hets: "Hets eller stygt språk",
  ikkekjop: "Handler ikke om kjøpet",
  annet: "Noe annet",
}
const STATUS: Record<Melding["status"], { tekst: string; farge: "orange" | "red" | "green" }> = {
  apen: { tekst: "Venter på oss", farge: "orange" },
  fjernet: { tekst: "Fjernet", farge: "red" },
  beholdt: { tekst: "Står", farge: "green" },
}

async function kall<T>(sti: string, metode = "GET", body?: unknown): Promise<T> {
  const svar = await fetch(sti, {
    method: metode,
    credentials: "include",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

const dato = (tid: string) => new Date(tid).toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" })

const Meldingskort = ({ m }: { m: Melding }) => {
  const klient = useQueryClient()
  const [grunn, setGrunn] = useState("")
  const [feil, setFeil] = useState<string | null>(null)
  const behandle = useMutation({
    mutationFn: (handling: "fjern" | "behold") =>
      kall(`/admin/vurderinger/${m.vurdering!.id}`, "POST", { handling, grunn: grunn.trim() || undefined }),
    onSuccess: (_, handling) => {
      toast.success(handling === "fjern" ? "Omtalen er fjernet fra siden" : "Omtalen står på siden")
      klient.invalidateQueries({ queryKey: ["vurderinger"] })
    },
    onError: (f: Error) => toast.error(f.message),
  })
  const v = m.vurdering
  const fjern = () => {
    if (!grunn.trim()) {
      setFeil("Skriv grunnen. Den lagres og sendes til bonden og kunden.")
      return
    }
    setFeil(null)
    behandle.mutate("fjern")
  }
  return (
    <Container className="flex flex-col gap-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge color={STATUS[m.status].farge}>{STATUS[m.status].tekst}</Badge>
        <Text weight="plus">{GRUNN[m.grunn]}</Text>
        <Text size="small" className="text-ui-fg-subtle">
          Meldt av {m.bonde ? `${m.bonde.merke} (/bonde/${m.bonde.handle})` : "ukjent bonde"} {dato(m.dato)}
        </Text>
      </div>
      {m.tekst && <Text className="whitespace-pre-line">Bonden skrev: {m.tekst}</Text>}
      {v && (
        <div className="bg-ui-bg-subtle rounded-lg p-3">
          <Text size="small" className="text-ui-fg-subtle">
            {"★".repeat(v.stjerner)}
            {"☆".repeat(5 - v.stjerner)} · {v.navn} · {v.gjelder_type === "bonde" ? "Bonden" : v.gjelder_navn} ·{" "}
            {v.kildenavn} · {dato(v.dato)}
          </Text>
          <Text className="mt-1 whitespace-pre-line">{v.tekst || "(Ingen tekst, bare stjerner.)"}</Text>
          {!!v.bilder.length && (
            <div className="mt-2 flex flex-wrap gap-2">
              {v.bilder.map((b) => (
                <a key={b} href={b} target="_blank" rel="noopener noreferrer">
                  <img src={b} alt="" className="h-20 w-20 rounded-md object-cover" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
      {m.status === "apen" && v ? (
        <div className="flex flex-col gap-y-2">
          <Label htmlFor={`grunn-${m.id}`}>Grunn (må stå når du fjerner, sendes til bonden og kunden)</Label>
          <Textarea id={`grunn-${m.id}`} rows={2} maxLength={1000} value={grunn} onChange={(e) => setGrunn(e.target.value)} />
          {feil && <Text className="text-ui-fg-error">{feil}</Text>}
          <div className="flex flex-wrap gap-2">
            <Button size="small" variant="danger" isLoading={behandle.isPending} onClick={fjern}>
              Fjern omtalen
            </Button>
            <Button size="small" variant="secondary" disabled={behandle.isPending} onClick={() => behandle.mutate("behold")}>
              La den stå
            </Button>
          </div>
        </div>
      ) : (
        m.behandlet_at && (
          <Text size="small" className="text-ui-fg-subtle">
            Sett på {dato(m.behandlet_at)}
            {m.behandlet_grunn ? `. Grunn: ${m.behandlet_grunn}` : ""}
          </Text>
        )
      )}
    </Container>
  )
}

const Vurderinger = () => {
  const [alle, setAlle] = useState(false)
  const { data, isLoading, error } = useQuery({
    queryKey: ["vurderinger", alle],
    queryFn: () => kall<{ meldinger: Melding[] }>(`/admin/vurderinger${alle ? "?alle=1" : ""}`),
  })
  return (
    <div className="flex flex-col gap-y-3">
      <Container className="flex flex-col gap-y-3">
        <div>
          <Heading>Meldte omtaler</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Omtaler bøndene mener bryter reglene: personopplysninger, sjikane, eller noe som ikke handler om kjøpet.
            Omtalen står på siden til du har sett på den. Bøndene har fått løfte om svar innen to virkedager.
          </Text>
        </div>
        <div className="flex gap-2">
          <Button size="small" variant={alle ? "secondary" : "primary"} onClick={() => setAlle(false)}>
            Venter på oss
          </Button>
          <Button size="small" variant={alle ? "primary" : "secondary"} onClick={() => setAlle(true)}>
            Alle
          </Button>
        </div>
      </Container>
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.meldinger.length === 0 && <Text>{alle ? "Ingen omtaler er meldt." : "Ingen omtaler venter på oss."}</Text>}
      {data?.meldinger.map((m) => <Meldingskort key={m.id} m={m} />)}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Meldte omtaler" })

export default Vurderinger
