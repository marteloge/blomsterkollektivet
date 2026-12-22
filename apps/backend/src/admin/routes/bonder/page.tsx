import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Input, StatusBadge, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { FormEvent } from "react"
import { BondeNiva } from "../../components/bonde-niva"

// BØNDER: her godkjenner administrator dem som har søkt om å bli bonde, og styrer hvilke kundekontoer som har
// tilgang til hver bondes sider i butikken. Bøndene selv er aldri her inne. De bruker butikken.

type Status = "soknad" | "godkjent" | "avvist"

type Bonde = {
  id: string
  handle: string
  merke: string
  navn: string
  sted: string
  omtale: string | null
  instagram: string | null
  facebook: string | null
  nettside: string | null
  epost: string | null
  telefon: string | null
  firmanavn: string | null
  orgnr: string | null
  adresse: string | null
  postnummer: string | null
  poststed: string | null
  status: Status
  sokt_at: string
  dropp: { handle: string; navn: string; status: string }[]
  medlemmer: { id: string; epost: string; navn: string }[]
}

const DROPPSTATUS: Record<string, string> = {
  planlagt: "planlagt",
  kommer: "annonsert",
  apent: "åpent",
  pakkes: "pakkes",
  sendt: "sendt",
}

const STATUS: Record<Status, { tekst: string; farge: "orange" | "green" | "red" }> = {
  soknad: { tekst: "Søknad", farge: "orange" },
  godkjent: { tekst: "Godkjent", farge: "green" },
  avvist: { tekst: "Avvist", farge: "red" },
}

// Admin og API-et ligger på samme adresse, og nettleseren sender med innloggingen.
async function kall<T>(sti: string, metode = "GET", innhold?: unknown): Promise<T> {
  const svar = await fetch(sti, {
    method: metode,
    credentials: "include",
    headers: innhold ? { "content-type": "application/json" } : undefined,
    body: innhold ? JSON.stringify(innhold) : undefined,
  })
  const data = await svar.json().catch(() => ({}))
  if (!svar.ok) {
    throw new Error(data.message ?? `Noe gikk galt (${svar.status})`)
  }
  return data
}

function Bondekort({ bonde }: { bonde: Bonde }) {
  const klient = useQueryClient()
  const endring = useMutation({
    mutationFn: (gjor: () => Promise<unknown>) => gjor(),
    onSuccess: () => klient.invalidateQueries({ queryKey: ["bonder"] }),
    onError: (feil: Error) => toast.error(feil.message),
  })
  const settStatus = (status: Status) =>
    endring.mutate(() => kall(`/admin/bonder/${bonde.id}`, "POST", { status }))
  const fjern = (kunde: string) =>
    endring.mutate(() => kall(`/admin/bonder/${bonde.id}/medlemmer/${kunde}`, "DELETE"))
  const giTilgang = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const skjema = e.currentTarget
    const epost = new FormData(skjema).get("epost")
    if (!epost) {
      return
    }
    endring.mutate(async () => {
      await kall(`/admin/bonder/${bonde.id}/medlemmer`, "POST", { epost })
      skjema.reset()
    })
  }

  return (
    <Container className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-x-4">
        <div>
          <Heading level="h2">{bonde.merke}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {bonde.navn}, {bonde.sted} · /{bonde.handle} · lagt inn{" "}
            {new Date(bonde.sokt_at).toLocaleDateString("nb-NO")}
          </Text>
        </div>
        <StatusBadge color={STATUS[bonde.status].farge}>{STATUS[bonde.status].tekst}</StatusBadge>
      </div>

      {bonde.omtale && <Text>{bonde.omtale}</Text>}

      {/* Det bonden har fylt ut selv på profilen sin. Administrator ser det, men endrer det ikke. */}
      <div className="grid grid-cols-2 gap-x-6">
        <div>
          <Text size="small" weight="plus">
            Selger
          </Text>
          <Opplysninger
            linjer={[
              bonde.firmanavn,
              bonde.orgnr && `Org.nr. ${bonde.orgnr}`,
              bonde.adresse,
              [bonde.postnummer, bonde.poststed].filter(Boolean).join(" "),
            ]}
          />
        </div>
        <div>
          <Text size="small" weight="plus">
            Kontakt
          </Text>
          <Opplysninger
            linjer={[
              bonde.epost,
              bonde.telefon,
              bonde.instagram && `Instagram: ${bonde.instagram}`,
              bonde.facebook,
              bonde.nettside,
            ]}
          />
        </div>
      </div>

      <div>
        <Text size="small" weight="plus">
          Dropp
        </Text>
        <Text size="small" className="text-ui-fg-subtle">
          {bonde.dropp.length
            ? bonde.dropp.map((d) => `${d.navn} (${DROPPSTATUS[d.status] ?? d.status})`).join(", ")
            : "Ingen"}
        </Text>
      </div>

      {bonde.status === "godkjent" && <BondeNiva bondeId={bonde.id} />}

      <div className="flex flex-col gap-y-2">
        <Text size="small" weight="plus">
          Kontoer med tilgang til bondens sider
        </Text>
        {bonde.medlemmer.length === 0 && (
          <Text size="small" className="text-ui-fg-subtle">
            Ingen. Uten en konto kan ingen logge inn som denne bonden.
          </Text>
        )}
        {bonde.medlemmer.map((kunde) => (
          <div key={kunde.id} className="flex items-center justify-between gap-x-4">
            <Text size="small">
              {kunde.epost}
              {kunde.navn && ` · ${kunde.navn}`}
            </Text>
            <Button size="small" variant="transparent" disabled={endring.isPending} onClick={() => fjern(kunde.id)}>
              Fjern tilgang
            </Button>
          </div>
        ))}
        <form className="flex gap-x-2" onSubmit={giTilgang}>
          {/* Uten «required»: Medusas felt tegner seg rødt så lenge det er tomt. Serveren avviser en tom adresse. */}
          <div className="w-80">
            <Input
              name="epost"
              type="email"
              size="small"
              placeholder="E-postadressen til en konto i butikken"
              aria-label="E-postadresse"
            />
          </div>
          <Button size="small" variant="secondary" disabled={endring.isPending}>
            Gi tilgang
          </Button>
        </form>
      </div>

      <div className="flex gap-x-2">
        {bonde.status !== "godkjent" && (
          <Button size="small" disabled={endring.isPending} onClick={() => settStatus("godkjent")}>
            Godkjenn
          </Button>
        )}
        {/* En bonde som har dropp, må være godkjent. Da vises ikke knappen. */}
        {bonde.status !== "avvist" && bonde.dropp.length === 0 && (
          <Button size="small" variant="secondary" disabled={endring.isPending} onClick={() => settStatus("avvist")}>
            Avvis
          </Button>
        )}
      </div>
    </Container>
  )
}

function Opplysninger({ linjer }: { linjer: (string | null)[] }) {
  const utfylt = linjer.filter(Boolean)
  return (
    <Text size="small" className="text-ui-fg-subtle">
      {utfylt.length ? utfylt.map((linje) => <span key={linje} className="block">{linje}</span>) : "Ikke fylt ut"}
    </Text>
  )
}

const Bonder = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["bonder"],
    queryFn: () => kall<{ bonder: Bonde[] }>("/admin/bonder"),
  })

  return (
    <div className="flex flex-col gap-y-3">
      <Container>
        <Heading>Bønder</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Søknadene står først. En godkjent bonde kan ha dropp, og får sitt eget lagersted.
        </Text>
      </Container>
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.bonder.length === 0 && <Text>Ingen har søkt ennå.</Text>}
      {data?.bonder.map((bonde) => <Bondekort key={bonde.id} bonde={bonde} />)}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Bønder" })

export default Bonder
