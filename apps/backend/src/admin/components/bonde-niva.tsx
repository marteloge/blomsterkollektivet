import { Badge, Button, Checkbox, Input, Label, Select, Text, toast } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { kall } from "../routes/plantebibliotek/kall"

// NIVÅET til en bonde: Gratis, Pro eller Premium (src/lib/niva.ts). Administrator setter nivået og datoene. Betaling
// for abonnement er ikke valgt, så det er her et betalt år legges inn. Står på kortet til hver bonde under Bønder.

type Niva = "gratis" | "pro" | "premium"

type Abonnement = {
  niva: Niva
  valgt_niva: Niva
  provetid_til: string | null
  gyldig_til: string | null
  prove_brukt: boolean
  i_provetid: boolean
  andeler: { andel_dropp: number; andel_plass: number; fast_avgift_dropp: number }
  uten_andel: boolean
}

const NIVANAVN: Record<Niva, string> = { gratis: "Gratis", pro: "Pro", premium: "Premium" }

// Datoen i Norden, som «2027-10-31», slik datofeltet vil ha den.
const dag = (tid: string | null) => (tid ? new Date(tid).toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" }) : "")
const visDag = (tid: string) => new Date(tid).toLocaleDateString("nb-NO", { timeZone: "Europe/Oslo" })

export const BondeNiva = ({ bondeId }: { bondeId: string }) => {
  const klient = useQueryClient()
  const nokkel = ["bonde-abonnement", bondeId]
  const { data, error } = useQuery({
    queryKey: nokkel,
    queryFn: () => kall<{ abonnement: Abonnement }>(`/admin/bonder/${bondeId}/abonnement`),
  })
  const abonnement = data?.abonnement
  const [niva, setNiva] = useState<Niva>("gratis")
  const [provetid, setProvetid] = useState("")
  const [gyldig, setGyldig] = useState("")
  const [utenAndel, setUtenAndel] = useState(false)

  useEffect(() => {
    if (abonnement) {
      setNiva(abonnement.valgt_niva)
      setProvetid(dag(abonnement.provetid_til))
      setGyldig(dag(abonnement.gyldig_til))
      setUtenAndel(abonnement.uten_andel)
    }
  }, [abonnement])

  const lagre = useMutation({
    mutationFn: (ny_prove: boolean) =>
      kall<{ abonnement: Abonnement }>(`/admin/bonder/${bondeId}/abonnement`, "POST", {
        niva,
        provetid_til: provetid || null,
        gyldig_til: gyldig || null,
        ny_prove,
        uten_andel: utenAndel,
      }),
    onSuccess: (svar) => {
      klient.setQueryData(nokkel, svar)
      toast.success(
        `Nivået er ${NIVANAVN[svar.abonnement.niva]}${svar.abonnement.uten_andel ? ", og vi tar ingen andel" : ""}`
      )
    },
    onError: (feil: Error) => toast.error(feil.message),
  })

  if (error) {
    return <Text className="text-ui-fg-error">{error.message}</Text>
  }
  if (!abonnement) {
    return <Text size="small">Henter nivået …</Text>
  }

  const { andeler } = abonnement
  return (
    <div className="flex flex-col gap-y-2">
      <div className="flex items-center gap-x-2">
        <Text size="small" weight="plus">
          Nivå
        </Text>
        <Badge size="2xsmall" color={abonnement.niva === "gratis" ? "grey" : "purple"}>
          {NIVANAVN[abonnement.niva]}
        </Badge>
        <Text size="small" className="text-ui-fg-subtle">
          {abonnement.i_provetid && abonnement.provetid_til && `Prøver Pro til ${visDag(abonnement.provetid_til)}. `}
          {abonnement.valgt_niva !== abonnement.niva &&
            `${NIVANAVN[abonnement.valgt_niva]} er gått ut, så Gratis gjelder. `}
          {abonnement.prove_brukt ? "Har brukt prøven. " : ""}
          {abonnement.uten_andel ? (
            "Ingen andel: vi tar 0 % og 0 kr."
          ) : (
            <>
              Andel {andeler.andel_dropp} % av dropp, {andeler.andel_plass} % per plass
              {andeler.fast_avgift_dropp ? `, ${andeler.fast_avgift_dropp} kr per dropp` : ""}.
            </>
          )}
        </Text>
      </div>
      <form
        className="flex items-end gap-x-2"
        onSubmit={(e) => {
          e.preventDefault()
          lagre.mutate(false)
        }}
      >
        <div className="flex w-36 flex-col gap-y-1">
          <Label size="xsmall" htmlFor={`niva-${bondeId}`}>
            Nivå
          </Label>
          <Select value={niva} onValueChange={(verdi) => setNiva(verdi as Niva)}>
            <Select.Trigger id={`niva-${bondeId}`}>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {(Object.keys(NIVANAVN) as Niva[]).map((valg) => (
                <Select.Item key={valg} value={valg}>
                  {NIVANAVN[valg]}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
        <div className="flex flex-col gap-y-1">
          <Label size="xsmall" htmlFor={`provetid-${bondeId}`}>
            Prøvetid til
          </Label>
          <Input
            id={`provetid-${bondeId}`}
            type="date"
            size="small"
            value={provetid}
            onChange={(e) => setProvetid(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-y-1">
          <Label size="xsmall" htmlFor={`gyldig-${bondeId}`}>
            Betalt til
          </Label>
          <Input
            id={`gyldig-${bondeId}`}
            type="date"
            size="small"
            value={gyldig}
            onChange={(e) => setGyldig(e.target.value)}
          />
        </div>
        <Button size="small" variant="secondary" disabled={lagre.isPending}>
          Lagre nivået
        </Button>
        {abonnement.prove_brukt && (
          <Button
            type="button"
            size="small"
            variant="transparent"
            disabled={lagre.isPending}
            onClick={() => lagre.mutate(true)}
          >
            Gi prøven tilbake
          </Button>
        )}
      </form>
      <div className="flex items-center gap-x-2">
        <Checkbox
          id={`uten-andel-${bondeId}`}
          checked={utenAndel}
          onCheckedChange={(verdi) => setUtenAndel(verdi === true)}
        />
        <Label size="xsmall" htmlFor={`uten-andel-${bondeId}`}>
          Ingen andel: vi tar 0 % og 0 kr av denne bonden til krysset tas bort. Lagres med «Lagre nivået».
        </Label>
      </div>
      <Text size="xsmall" className="text-ui-fg-subtle">
        Uten datoer gjelder nivået til det endres. Med datoer gjelder det ut den siste av dem, så Gratis. Stripes eget
        gebyr trekkes fra bonden uansett.
      </Text>
    </div>
  )
}
