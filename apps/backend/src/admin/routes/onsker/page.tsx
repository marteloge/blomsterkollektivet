import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Badge, Container, Heading, Table, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"

// ØNSKER: det som kommer i admin, og hvor mange bønder som har trykket «Jeg vil ha dette» på hvert av dem
// (/admin/siden i butikken). Det flest vil ha, står øverst, og lages først.

type Onske = {
  funksjon: string
  antall: number
  bonder: { id: string; handle: string; merke: string; onsket_at: string }[]
}

// Navnene slik bonden ser dem på kortene i butikken (admin.siden.kommer).
const NAVN: Record<string, string> = {
  selvplukk: "Selvplukk med bestilling",
  kurs: "Kurs med påmelding",
  aapen_hage: "Åpen hage",
  buketter: "Buketter for salg",
  butikker: "Blomster til butikker",
}

// Admin og API-et ligger på samme adresse, og nettleseren sender med innloggingen.
async function hent(): Promise<{ onsker: Onske[] }> {
  const svar = await fetch("/admin/onsker", { credentials: "include" })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

const dato = (tid: string) => new Date(tid).toLocaleDateString("nb-NO")

const Onsker = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ["onsker"], queryFn: hent })

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h1">Ønsker fra bøndene</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Det som kommer i admin, og hvor mange bønder som vil ha det. Bøndene trykker «Jeg vil ha dette» under «Mer du
          kan tilby» på siden sin.
        </Text>
      </div>
      {isLoading ? (
        <Text className="px-6 py-4">Henter …</Text>
      ) : error ? (
        <Text className="text-ui-fg-error px-6 py-4">{(error as Error).message}</Text>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Funksjon</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Bønder</Table.HeaderCell>
              <Table.HeaderCell>Hvem</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data?.onsker.map((onske) => (
              <Table.Row key={onske.funksjon}>
                <Table.Cell>{NAVN[onske.funksjon] ?? onske.funksjon}</Table.Cell>
                <Table.Cell className="text-right">
                  <Badge size="2xsmall" color={onske.antall ? "green" : "grey"}>
                    {onske.antall}
                  </Badge>
                </Table.Cell>
                <Table.Cell className="whitespace-normal">
                  {onske.bonder.length
                    ? onske.bonder.map((bonde) => `${bonde.merke} (${dato(bonde.onsket_at)})`).join(", ")
                    : "Ingen ennå"}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({ label: "Ønsker" })

export default Onsker
