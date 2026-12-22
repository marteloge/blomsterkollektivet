import { Button, Input, Label, Tabs, Text, Textarea, toast } from "@medusajs/ui"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { kall } from "./kall"

// OVERSETTELSENE av en slekt, art, serie eller sort. Norsk er grunnspråket og rettes i skjemaet over. Her står den
// norske teksten til venstre og språket til høyre, ett språk om gangen. Står et felt tomt, viser butikken den norske
// teksten på det språket. Lagres i Medusas oversettelsesmodul (workflows/plantebibliotek/oversettelse.ts).

type Sprak = "sv-SE" | "da-DK" | "en-GB"
export type Modell = "planteslekt" | "planteart" | "planteserie" | "plantesort"
export type Oversatt = Partial<Record<Sprak, Record<string, string>>>

// Et felt som kan oversettes, med den norske teksten og høyeste antall tegn (samme som backend).
export type Oversettbart = { felt: string; navn: string; norsk: string | null; maks: number }

const SPRAK: { kode: Sprak; navn: string; adjektiv: string }[] = [
  { kode: "sv-SE", navn: "Svensk", adjektiv: "svenske" },
  { kode: "da-DK", navn: "Dansk", adjektiv: "danske" },
  { kode: "en-GB", navn: "Engelsk", adjektiv: "engelske" },
]

// Korte felt (navn) får en linje, lengre tekst en boks.
const KORT = 100

function Spraksskjema({
  modell,
  id,
  sprak,
  felter,
  lagret,
  sporring,
}: {
  modell: Modell
  id: string
  sprak: (typeof SPRAK)[number]
  felter: Oversettbart[]
  lagret: Record<string, string>
  sporring: string
}) {
  const klient = useQueryClient()
  const [tekster, setTekster] = useState<Record<string, string>>(() =>
    Object.fromEntries(felter.map(({ felt }) => [felt, lagret[felt] ?? ""]))
  )

  const lagring = useMutation({
    mutationFn: () =>
      kall(`/admin/plantebibliotek/oversettelser`, "POST", {
        reference: modell,
        reference_id: id,
        locale_code: sprak.kode,
        tekster: Object.fromEntries(felter.map(({ felt }) => [felt, tekster[felt]?.trim() || null])),
      }),
    onSuccess: () => {
      toast.success(`Den ${sprak.adjektiv} teksten er lagret.`)
      return klient.invalidateQueries({ queryKey: [sporring] })
    },
    onError: (feil: Error) => toast.error(feil.message),
  })

  const lagre = () => {
    const forLang = felter.find(({ felt, maks }) => (tekster[felt] ?? "").trim().length > maks)
    if (forLang) {
      toast.error(`${forLang.navn} kan være høyst ${forLang.maks} tegn.`)
      return
    }
    lagring.mutate()
  }

  return (
    <div className="flex flex-col gap-y-3">
      {felter.map(({ felt, navn, norsk, maks }) => {
        const feltId = `${id}-${sprak.kode}-${felt}`
        const verdi = tekster[felt] ?? ""
        const endre = (ny: string) => setTekster((forrige) => ({ ...forrige, [felt]: ny }))
        return (
          <div key={felt} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-y-1">
              <Text size="small" weight="plus">
                {navn} på norsk
              </Text>
              <Text size="small" className="bg-ui-bg-subtle text-ui-fg-subtle whitespace-pre-wrap rounded-md px-2 py-1.5">
                {norsk || "Ingen norsk tekst ennå."}
              </Text>
            </div>
            <div className="flex flex-col gap-y-1">
              <Label htmlFor={feltId} size="small">
                {navn} på {sprak.navn.toLowerCase()}
              </Label>
              {maks <= KORT ? (
                <Input id={feltId} size="small" value={verdi} maxLength={maks} onChange={(e) => endre(e.target.value)} />
              ) : (
                <Textarea id={feltId} value={verdi} maxLength={maks} onChange={(e) => endre(e.target.value)} />
              )}
              {maks > KORT && (
                <Text size="xsmall" className="text-ui-fg-subtle">
                  {verdi.length} av {maks} tegn.
                </Text>
              )}
            </div>
          </div>
        )
      })}
      <div>
        <Button size="small" variant="secondary" disabled={lagring.isPending} onClick={lagre}>
          Lagre {sprak.navn.toLowerCase()}
        </Button>
      </div>
    </div>
  )
}

export function Oversettelser({
  modell,
  id,
  felter,
  oversatt,
  sporring,
}: {
  modell: Modell
  id: string
  felter: Oversettbart[]
  oversatt: Oversatt
  // Spørringen som henter listen på nytt etter lagring.
  sporring: string
}) {
  const antall = (sprak: Sprak) => felter.filter(({ felt }) => oversatt[sprak]?.[felt]).length

  return (
    <div className="flex flex-col gap-y-2 rounded-lg border border-dashed p-3">
      <div>
        <Text size="small" weight="plus">
          Oversettelser
        </Text>
        <Text size="xsmall" className="text-ui-fg-subtle">
          Står et felt tomt, viser butikken den norske teksten. Har du rettet den norske, se over oversettelsene.
        </Text>
      </div>
      <Tabs defaultValue="sv-SE">
        <Tabs.List>
          {SPRAK.map((sprak) => (
            <Tabs.Trigger key={sprak.kode} value={sprak.kode}>
              {sprak.navn} ({antall(sprak.kode)} av {felter.length})
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {SPRAK.map((sprak) => (
          // Alle språkene står i siden, så det hun har skrevet på ett språk, er der når hun kommer tilbake til det.
          <Tabs.Content key={sprak.kode} value={sprak.kode} forceMount className="mt-3 data-[state=inactive]:hidden">
            {/* Nøkkelen tar med det som er lagret, så skjemaet fylles på nytt etter lagring. */}
            <Spraksskjema
              key={JSON.stringify(oversatt[sprak.kode] ?? {})}
              modell={modell}
              id={id}
              sprak={sprak}
              felter={felter}
              lagret={oversatt[sprak.kode] ?? {}}
              sporring={sporring}
            />
          </Tabs.Content>
        ))}
      </Tabs>
    </div>
  )
}
