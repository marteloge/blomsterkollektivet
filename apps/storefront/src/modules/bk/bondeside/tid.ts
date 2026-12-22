import { Besokssted } from "@lib/bk/bondeside-typer"

// Tid og datoer på bondens side. Alt regnes i norsk tid, uansett hvor serveren står. Datoene bonden legger inn, er
// kalenderdager («YYYY-MM-DD») og klokkeslett («HH:MM»), uten tidssone.

export type Na = { dato: string; minutter: number }

const OSLO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Oslo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

// Dagen og klokka i Norge akkurat nå (eller for et gitt tidspunkt).
export const iOslo = (tid: Date = new Date()): Na => {
  const d = Object.fromEntries(OSLO.formatToParts(tid).map((del) => [del.type, del.value]))
  return { dato: `${d.year}-${d.month}-${d.day}`, minutter: Number(d.hour) * 60 + Number(d.minute) }
}

// En kalenderdag som tidspunkt midt på dagen i UTC. Da blir ukedagen og datoen den samme i alle tidssoner i Europa.
export const middag = (dato: string) => new Date(`${dato}T12:00:00Z`)

export const leggTilDager = (dato: string, dager: number) => {
  const d = middag(dato)
  d.setUTCDate(d.getUTCDate() + dager)
  return d.toISOString().slice(0, 10)
}

// Samme dag i måneden, så mange måneder senere. Den 31. blir siste dag i en kortere måned.
export const leggTilManeder = (dato: string, maneder: number) => {
  const [aar, mnd, dag] = dato.split("-").map(Number)
  const siste = new Date(Date.UTC(aar, mnd - 1 + maneder + 1, 0)).getUTCDate()
  return new Date(Date.UTC(aar, mnd - 1 + maneder, Math.min(dag, siste), 12)).toISOString().slice(0, 10)
}

// 0 er mandag og 6 er søndag, som i Besokssted.dager.
export const ukedag = (dato: string) => (middag(dato).getUTCDay() + 6) % 7

export const dagerMellom = (fra: string, til: string) =>
  Math.round((middag(til).getTime() - middag(fra).getTime()) / 864e5)

export const minutter = (klokke: string) => {
  const [timer, min] = klokke.split(":").map(Number)
  return timer * 60 + (min || 0)
}

// «8» for 08:00 og «8.30» for 08:30, som klokkeslett skrives i Norden. På engelsk alltid «8:30».
export const klokke = (tid: string, sprak: string) => {
  const [timer, min] = tid.split(":")
  const t = String(Number(timer))
  if (sprak === "en") {
    return `${t}:${min ?? "00"}`
  }
  return !min || min === "00" ? t : `${t}.${min}`
}

// ÅPNINGSTIDENE. En sesong som gjentas hvert år, sammenlignes på måned og dag, og kan gå over nyttår.
// Uten sesong er stedet åpent hele året på dagene som er valgt.
export const iSesong = (sted: Besokssted, dato: string) => {
  if (!sted.sesong_fra || !sted.sesong_til) {
    return true
  }
  if (!sted.hvert_aar) {
    return dato >= sted.sesong_fra && dato <= sted.sesong_til
  }
  const md = dato.slice(5)
  const fra = sted.sesong_fra.slice(5)
  const til = sted.sesong_til.slice(5)
  return fra <= til ? md >= fra && md <= til : md >= fra || md <= til
}

export const apenNa = (sted: Besokssted, na: Na) =>
  iSesong(sted, na.dato) &&
  sted.dager.includes(ukedag(na.dato)) &&
  na.minutter >= minutter(sted.fra) &&
  na.minutter < minutter(sted.til)

// Dagen stedet åpner neste gang, fra i dag og ett år frem. I dag teller bare om det ikke har åpnet ennå.
export const nesteApning = (sted: Besokssted, na: Na) => {
  for (let i = 0; i <= 366; i++) {
    const dato = leggTilDager(na.dato, i)
    if (i === 0 && na.minutter >= minutter(sted.fra)) {
      continue
    }
    if (iSesong(sted, dato) && sted.dager.includes(ukedag(dato))) {
      return dato
    }
  }
  return null
}

// Et sted med en sesong som er over for godt (ikke hvert år), vises ikke lenger.
export const erUtgatt = (sted: Besokssted, na: Na) => !sted.hvert_aar && !!sted.sesong_til && sted.sesong_til < na.dato

// Månedene i sesongen (0 er januar), til årsstreken under hvert sted.
export const sesongmaneder = (sted: Besokssted) => {
  if (!sted.sesong_fra || !sted.sesong_til) {
    return Array.from({ length: 12 }, () => true)
  }
  const fra = Number(sted.sesong_fra.slice(5, 7)) - 1
  const til = Number(sted.sesong_til.slice(5, 7)) - 1
  return Array.from({ length: 12 }, (_, i) => (fra <= til ? i >= fra && i <= til : i >= fra || i <= til))
}
