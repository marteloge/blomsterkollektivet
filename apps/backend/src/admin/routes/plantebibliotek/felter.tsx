import { Checkbox, Input, Label, Select, Text, Textarea } from "@medusajs/ui"
import { ReactNode } from "react"

// Feltene og de faste verdiene skjemaene i plantebiblioteket deler: forslagene, artene, seriene og sortene.
// Verdiene er de samme som i modules/plantebibliotek/models/felles.ts, med navnet administrator ser.

export type Fargegruppe = "hvit" | "gul" | "oransje" | "rosa" | "rod" | "lilla" | "bla" | "gronn" | "brun" | "svart"
export type Levetid = "ettarig" | "toarig" | "flerarig"
export type Bruk = "snittblomst" | "torkeblomst" | "bed" | "krukke" | "pollinator" | "spiselig"
export type Lys = "sol" | "halvskygge" | "skygge"
export type Kulde = "hardfor" | "halvhardfor" | "varmekjaer"

export const FARGEGRUPPER: Record<Fargegruppe, string> = {
  hvit: "Hvit",
  gul: "Gul",
  oransje: "Oransje",
  rosa: "Rosa",
  rod: "Rød",
  lilla: "Lilla",
  bla: "Blå",
  gronn: "Grønn",
  brun: "Brun",
  svart: "Svart",
}

export const LEVETID: Record<Levetid, string> = {
  ettarig: "Ettårig",
  toarig: "Toårig",
  flerarig: "Flerårig",
}

export const BRUK: Record<Bruk, string> = {
  snittblomst: "Snittblomst",
  torkeblomst: "Tørkeblomst",
  bed: "Bed",
  krukke: "Krukke",
  pollinator: "For pollinatorer",
  spiselig: "Spiselig",
}

export const LYS: Record<Lys, string> = {
  sol: "Sol",
  halvskygge: "Halvskygge",
  skygge: "Skygge",
}

export const KULDE: Record<Kulde, string> = {
  hardfor: "Hardfør, tåler frost",
  halvhardfor: "Halvhardfør, tåler litt frost",
  varmekjaer: "Varmekjær, tåler ikke frost",
}

export const MANEDER = [
  "Januar", "Februar", "Mars", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Desember",
]

// Skjemaet holder tall som tekst, så et tomt felt kan skilles fra 0.
export const somTekst = (tall: number | null) => (tall === null ? "" : String(tall))
export const somTall = (tekst: string) => {
  const renset = tekst.trim()
  if (!renset) {
    return null
  }
  const tall = Number(renset)
  return Number.isFinite(tall) ? tall : null
}
export const ellerNull = (tekst: string) => tekst.trim() || null

export function Felt({ navn, children }: { navn: string; children: ReactNode }) {
  return (
    <div>
      <Text size="small" weight="plus">
        {navn}
      </Text>
      <Text size="small" className="text-ui-fg-subtle">
        {children}
      </Text>
    </div>
  )
}

export function Tekstfelt({
  id,
  navn,
  verdi,
  endre,
  type = "text",
  hjelp,
}: {
  id: string
  navn: string
  verdi: string
  endre: (verdi: string) => void
  type?: "text" | "number"
  hjelp?: string
}) {
  return (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={id} size="small">
        {navn}
      </Label>
      <Input id={id} type={type} size="small" value={verdi} onChange={(e) => endre(e.target.value)} />
      {hjelp && (
        <Text size="xsmall" className="text-ui-fg-subtle">
          {hjelp}
        </Text>
      )}
    </div>
  )
}

// Måneden velges med navn. Verdien er tallet som tekst, «5» for mai, og tom tekst når ingen er valgt,
// slik de andre feltene i skjemaet holder tallene sine.
export function Manedsfelt({
  id,
  navn,
  verdi,
  endre,
}: {
  id: string
  navn: string
  verdi: string
  endre: (verdi: string) => void
}) {
  return (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={id} size="small">
        {navn}
      </Label>
      {/* Nedtrekket godtar ikke tom tekst som verdi, så «ingen» står for den. */}
      <Select value={verdi || "ingen"} onValueChange={(valgt) => endre(valgt === "ingen" ? "" : valgt)}>
        <Select.Trigger id={id}>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="ingen">Ikke valgt</Select.Item>
          {MANEDER.map((maned, i) => (
            <Select.Item key={maned} value={String(i + 1)}>
              {maned}
            </Select.Item>
          ))}
        </Select.Content>
      </Select>
    </div>
  )
}

// Med maks står antall tegn under feltet, og feltet tar ikke mer.
export function Tekstboks({
  id,
  navn,
  verdi,
  endre,
  maks,
}: {
  id: string
  navn: string
  verdi: string
  endre: (verdi: string) => void
  maks?: number
}) {
  return (
    <div className="flex flex-col gap-y-1">
      <Label htmlFor={id} size="small">
        {navn}
      </Label>
      <Textarea id={id} value={verdi} maxLength={maks} onChange={(e) => endre(e.target.value)} />
      {maks !== undefined && (
        <Text size="xsmall" className="text-ui-fg-subtle">
          {verdi.length} av {maks} tegn.
        </Text>
      )}
    </div>
  )
}

export function Avkrysning<T extends string>({
  id,
  navn,
  valg,
  valgt,
  endre,
}: {
  id: string
  navn: string
  valg: Record<T, string>
  valgt: T[]
  endre: (valgt: T[]) => void
}) {
  const nokler = Object.keys(valg) as T[]
  return (
    <div className="flex flex-col gap-y-1">
      <Text size="small" weight="plus">
        {navn}
      </Text>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {nokler.map((nokkel) => (
          <div key={nokkel} className="flex items-center gap-x-2">
            <Checkbox
              id={`${id}-${nokkel}`}
              checked={valgt.includes(nokkel)}
              onCheckedChange={(pa) =>
                // Behold rekkefølgen fra listen, så det som sendes, er stabilt.
                endre(nokler.filter((n) => (n === nokkel ? pa === true : valgt.includes(n))))
              }
            />
            <Label htmlFor={`${id}-${nokkel}`} size="small">
              {valg[nokkel]}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
}
