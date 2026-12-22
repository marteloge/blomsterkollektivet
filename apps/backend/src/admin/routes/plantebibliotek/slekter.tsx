import { Button, Container, Heading, Input, Label, StatusBadge, Text, Textarea, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { GYLDIG_ADRESSE, kall, somListe } from "./kall"
import { Oversettelser, type Oversatt } from "./oversettelser"

type AdminSlekt = {
  id: string
  handle: string
  navn: string
  latinsk_navn: string
  andre_navn: string[]
  omtale: string | null
  arter: { latinsk_navn: string; navn: string | null; status: "foreslatt" | "godkjent" }[]
  antall_sorter: number
  synlig: boolean
  lenke: string
  oversettelser: Oversatt
}

type Slektsendring = { handle: string; navn: string; andre_navn: string[]; omtale: string | null }

const MAKS_OMTALE = 3000

function Slektskort({ slekt }: { slekt: AdminSlekt }) {
  const klient = useQueryClient()
  const sporOm = usePrompt()
  const [navn, setNavn] = useState(slekt.navn)
  const [handle, setHandle] = useState(slekt.handle)
  const [andreNavn, setAndreNavn] = useState(slekt.andre_navn.join(", "))
  const [omtale, setOmtale] = useState(slekt.omtale ?? "")

  const lagring = useMutation({
    mutationFn: (innhold: Slektsendring) =>
      kall<{ slekt: AdminSlekt }>(`/admin/plantebibliotek/slekter/${slekt.id}`, "POST", innhold),
    onSuccess: () => {
      toast.success("Slekten er lagret.")
      return klient.invalidateQueries({ queryKey: ["plantebibliotek-slekter"] })
    },
    onError: (feil: Error) => toast.error(feil.message),
  })

  const lagre = async () => {
    const nyHandle = handle.trim()
    if (!navn.trim()) {
      toast.error("Slekten må ha et navn.")
      return
    }
    if (!GYLDIG_ADRESSE.test(nyHandle)) {
      toast.error("Adressen kan bare ha små bokstaver, tall og bindestrek.")
      return
    }
    if (omtale.length > MAKS_OMTALE) {
      toast.error(`Omtalen kan være høyst ${MAKS_OMTALE} tegn.`)
      return
    }
    if (slekt.synlig && nyHandle !== slekt.handle) {
      const ja = await sporOm({
        title: "Endre adressen?",
        description: `Adressen til slektssiden og til alle sortene i slekten endres fra /blomst/${slekt.handle} til /blomst/${nyHandle}. Gamle lenker og trykte QR-koder slutter å virke.`,
        confirmText: "Endre adressen",
        cancelText: "Avbryt",
      })
      if (!ja) {
        return
      }
    }
    lagring.mutate({
      handle: nyHandle,
      navn: navn.trim(),
      andre_navn: somListe(andreNavn),
      omtale: omtale.trim() || null,
    })
  }

  const id = (felt: string) => `slekt-${slekt.id}-${felt}`

  return (
    <Container className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-x-4">
        <div>
          <Heading level="h2">{slekt.navn}</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {slekt.latinsk_navn} · {slekt.antall_sorter}{" "}
            {slekt.antall_sorter === 1 ? "godkjent sort" : "godkjente sorter"}
          </Text>
        </div>
        {slekt.synlig ? (
          <StatusBadge color="green">Synlig i butikken</StatusBadge>
        ) : (
          <StatusBadge color="grey">Ikke synlig i butikken</StatusBadge>
        )}
      </div>

      {slekt.synlig ? (
        <Text size="small">
          <a href={slekt.lenke} target="_blank" rel="noreferrer" className="text-ui-fg-interactive underline">
            {slekt.lenke}
          </a>
        </Text>
      ) : (
        <Text size="small" className="text-ui-fg-subtle">
          Siden vises i butikken når slekten har minst én godkjent sort.
        </Text>
      )}

      <div className="flex flex-col gap-y-1">
        <Text size="small" weight="plus">
          Arter
        </Text>
        {slekt.arter.length === 0 && (
          <Text size="small" className="text-ui-fg-subtle">
            Ingen arter ennå.
          </Text>
        )}
        {slekt.arter.map((art) => (
          <div key={art.latinsk_navn} className="flex items-center gap-x-2">
            <Text size="small">
              {art.latinsk_navn}
              {art.navn ? ` (${art.navn})` : ""}
            </Text>
            <StatusBadge color={art.status === "godkjent" ? "green" : "orange"}>
              {art.status === "godkjent" ? "Godkjent" : "Foreslått"}
            </StatusBadge>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={id("navn")} size="small">
            Navnet på slekten
          </Label>
          <Input id={id("navn")} size="small" value={navn} onChange={(e) => setNavn(e.target.value)} />
        </div>
        <div className="flex flex-col gap-y-1">
          <Label htmlFor={id("handle")} size="small">
            Adressen til slekten
          </Label>
          <Input id={id("handle")} size="small" value={handle} onChange={(e) => setHandle(e.target.value)} />
          <Text size="xsmall" className="text-ui-fg-subtle">
            Siden ligger på /blomst/{handle.trim() || "adresse"}.
          </Text>
        </div>
        <div className="flex flex-col gap-y-1 md:col-span-2">
          <Label htmlFor={id("andre-navn")} size="small">
            Andre navn, skilt med komma
          </Label>
          <Input id={id("andre-navn")} size="small" value={andreNavn} onChange={(e) => setAndreNavn(e.target.value)} />
        </div>
      </div>
      <div className="flex flex-col gap-y-1">
        <Label htmlFor={id("omtale")} size="small">
          Omtale
        </Label>
        <Textarea id={id("omtale")} value={omtale} maxLength={MAKS_OMTALE} onChange={(e) => setOmtale(e.target.value)} />
        <Text size="xsmall" className="text-ui-fg-subtle">
          {omtale.length} av {MAKS_OMTALE} tegn.
        </Text>
      </div>
      <div>
        <Button size="small" disabled={lagring.isPending} onClick={lagre}>
          Lagre slekten
        </Button>
      </div>
      <Oversettelser
        modell="planteslekt"
        id={slekt.id}
        felter={[
          { felt: "navn", navn: "Navn", norsk: slekt.navn, maks: 60 },
          { felt: "omtale", navn: "Omtale", norsk: slekt.omtale, maks: MAKS_OMTALE },
        ]}
        oversatt={slekt.oversettelser}
        sporring="plantebibliotek-slekter"
      />
    </Container>
  )
}

export function Slekter() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["plantebibliotek-slekter"],
    queryFn: () => kall<{ slekter: AdminSlekt[] }>("/admin/plantebibliotek/slekter"),
  })

  return (
    <div className="flex flex-col gap-y-3">
      {isLoading && <Text>Henter …</Text>}
      {error && <Text className="text-ui-fg-error">{error.message}</Text>}
      {data?.slekter.length === 0 && <Text>Det finnes ingen slekter ennå.</Text>}
      {data?.slekter.map((slekt) => (
        // Nøkkelen tar med adressen, så skjemaet fylles på nytt etter lagring.
        <Slektskort key={`${slekt.id}-${slekt.handle}`} slekt={slekt} />
      ))}
    </div>
  )
}
