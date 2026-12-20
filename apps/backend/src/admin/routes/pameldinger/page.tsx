import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Table, Text, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

// PÅMELDINGER: alle som har meldt seg på nyhetsbrevet på forsiden. Herfra kan administrator slette
// en adresse og laste ned listen. Det sendes ingen e-post herfra.

type Hvem = "jobb" | "hobby"

type Pamelding = { id: string; epost: string; hvem: Hvem | null; onske: string | null; created_at: string }

type Svar = { pameldinger: Pamelding[]; antall: { alle: number; jobb: number; hobby: number; ukjent: number } }

type Filter = "alle" | Hvem | "ukjent"

const FILTER: { verdi: Filter; tekst: string }[] = [
  { verdi: "alle", tekst: "Alle" },
  { verdi: "jobb", tekst: "Jobb" },
  { verdi: "hobby", tekst: "Hobby" },
  { verdi: "ukjent", tekst: "Ukjent" },
]

const HVEM: Record<Hvem, string> = { jobb: "Jobb", hobby: "Hobby" }

// Admin og API-et ligger på samme adresse, og nettleseren sender med innloggingen.
async function kall<T>(sti: string, metode = "GET"): Promise<T> {
  const svar = await fetch(sti, { method: metode, credentials: "include" })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

const dato = (tid: string) => {
  const d = new Date(tid)
  const to = (n: number) => String(n).padStart(2, "0")
  return `${to(d.getDate())}.${to(d.getMonth() + 1)}.${d.getFullYear()}`
}

// Ønskene er tekst fra fremmede, og filen åpnes i et regneark. En celle som begynner med et av disse tegnene,
// kan bli lest som en formel. En apostrof foran gjør den til vanlig tekst.
const celle = (verdi: string) => {
  const trygg = /^[=+\-@\t\r]/.test(verdi) ? `'${verdi}` : verdi
  return `"${trygg.replace(/"/g, '""')}"`
}

// BOM-en foran gjør at Excel leser filen som UTF-8, så æøå blir riktige. Semikolon fordi norsk Excel venter det.
function lastNed(rader: Pamelding[]) {
  const linjer = [
    ["epost", "hvem", "onske", "dato"],
    ...rader.map((rad) => [rad.epost, rad.hvem ?? "", rad.onske ?? "", dato(rad.created_at)]),
  ].map((linje) => linje.map(celle).join(";"))
  const fil = new Blob(["\uFEFF" + linjer.join("\r\n")], { type: "text/csv;charset=utf-8" })
  const lenke = document.createElement("a")
  lenke.href = URL.createObjectURL(fil)
  lenke.download = "pameldinger.csv"
  lenke.click()
  URL.revokeObjectURL(lenke.href)
}

const Pameldinger = () => {
  const [filter, setFilter] = useState<Filter>("alle")
  const klient = useQueryClient()
  const sporOm = usePrompt()
  const { data, isLoading, error } = useQuery({
    queryKey: ["pameldinger"],
    queryFn: () => kall<Svar>("/admin/pameldinger"),
  })
  const sletting = useMutation({
    mutationFn: (id: string) => kall(`/admin/pameldinger/${id}`, "DELETE"),
    onSuccess: () => klient.invalidateQueries({ queryKey: ["pameldinger"] }),
    onError: (feil: Error) => toast.error(feil.message),
  })

  const slett = async (rad: Pamelding) => {
    const ja = await sporOm({
      title: "Slette påmeldingen?",
      description: `${rad.epost} blir tatt av listen.`,
      confirmText: "Slett",
      cancelText: "Avbryt",
    })
    if (ja) {
      sletting.mutate(rad.id)
    }
  }

  const rader = (data?.pameldinger ?? []).filter((rad) =>
    filter === "alle" ? true : filter === "ukjent" ? rad.hvem === null : rad.hvem === filter
  )

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="flex flex-col gap-y-3">
        <div>
          <Heading>Påmeldinger</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Alle som har meldt seg på nyhetsbrevet på forsiden.
          </Text>
        </div>
        {data && (
          <div className="flex flex-wrap items-center gap-2">
            {FILTER.map((valg) => (
              <Button
                key={valg.verdi}
                size="small"
                variant={filter === valg.verdi ? "primary" : "secondary"}
                onClick={() => setFilter(valg.verdi)}
              >
                {valg.tekst} ({data.antall[valg.verdi]})
              </Button>
            ))}
            <Button size="small" variant="secondary" className="ml-auto" onClick={() => lastNed(rader)}>
              Last ned som CSV
            </Button>
          </div>
        )}
      </Container>
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.pameldinger.length === 0 && <Text>Ingen har meldt seg på ennå.</Text>}
      {!!rader.length && (
        <Container className="p-0">
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>E-post</Table.HeaderCell>
                <Table.HeaderCell>Jobb eller hobby</Table.HeaderCell>
                <Table.HeaderCell>Ønske</Table.HeaderCell>
                <Table.HeaderCell>Dato</Table.HeaderCell>
                <Table.HeaderCell />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {rader.map((rad) => (
                <Table.Row key={rad.id}>
                  <Table.Cell>{rad.epost}</Table.Cell>
                  <Table.Cell>{rad.hvem ? HVEM[rad.hvem] : "Ukjent"}</Table.Cell>
                  <Table.Cell className="whitespace-pre-line">{rad.onske}</Table.Cell>
                  <Table.Cell>{dato(rad.created_at)}</Table.Cell>
                  <Table.Cell className="text-right">
                    <Button size="small" variant="danger" disabled={sletting.isPending} onClick={() => slett(rad)}>
                      Slett
                    </Button>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Container>
      )}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Påmeldinger" })

export default Pameldinger
