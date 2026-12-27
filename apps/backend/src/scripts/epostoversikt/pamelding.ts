import type { MedusaContainer } from "@medusajs/framework/types"
import {
  sendAvlyst,
  sendAvmeldingTilBonden,
  sendAvmeldtAvBonden,
  sendBekreftelse,
  sendNyPameldingTilBonden,
  sendNyTid,
  sendPaminnelse,
} from "../../lib/epost/pamelding"
import {
  sendBehandlet,
  sendInvitasjon,
  sendMeldtTilAdmin,
  sendNyVurderingTilBonden,
  sendSvarTilKunden,
} from "../../lib/epost/vurdering"
import { lesBondenTil, lesHendelse, lesPameldingRader } from "../../lib/pamelding"
import { lesBondeTilVurdering, lesOrdreForVurdering, lesSorter, vurderingService } from "../../lib/vurdering"
import type { Hjelp, Scene } from "./felles"

// Påmeldinger til kurs og hendelser, og vurderinger.

// Påmeldingen, hendelsen og bonden slik arbeidsflytene leser dem (src/workflows/pamelding/).
async function lesPamelding(container: MedusaContainer, id: string) {
  const [pamelding] = await lesPameldingRader(container, { id })
  const [hendelse, bonde] = await Promise.all([
    lesHendelse(container, { id: pamelding.hendelse_id }),
    lesBondenTil(container, { id: pamelding.bonde_id }),
  ])
  return { pamelding, hendelse, bonde }
}

// Kurset med pris og flest detaljer, på norsk. Med melding når bonden skal se den.
async function finnPamelding(h: Hjelp, medMelding = false) {
  const [rad] = await h.sql<{ id: string }>(
    `select p.id from pamelding p join hendelse h on h.id = p.hendelse_id
     where p.sprak = 'nb' and h.pris is not null ${medMelding ? "and p.melding is not null" : ""}
     order by p.created_at desc limit 1`
  )
  return rad.id
}

async function lesVurdering(container: MedusaContainer, id: string) {
  const service = vurderingService(container)
  const [vurdering] = await service.listVurderings({ id })
  const [inv] = await service.listVurderingInvitasjons({ id: vurdering.invitasjon_id })
  const bonde = (await lesBondeTilVurdering(container, vurdering.bonde_id))!
  return { vurdering, inv, bonde }
}

// Første synlige omtale av en sort, og første av bonden (den som går til en tilbakemelding).
const vurderingAv = async (h: Hjelp, gjelder: "sort" | "bonde", status = "synlig") =>
  (
    await h.sql<{ id: string }>(
      "select id from vurdering where gjelder_type = ? and status = ? order by created_at limit 1",
      [gjelder, status]
    )
  )[0].id

// Som utsendingen (src/workflows/vurdering/send-invitasjoner.ts): ordren, bonden og sortene for blomstringen.
async function invitasjon(container: MedusaContainer, h: Hjelp, runde: "pakke" | "blomstring") {
  const [rad] = await h.sql<{ id: string }>(
    "select id from vurdering_invitasjon where runde = ? and kilde_type = 'ordre' order by created_at limit 1",
    [runde]
  )
  const [inv] = await vurderingService(container).listVurderingInvitasjons({ id: rad.id })
  const ordre = (await lesOrdreForVurdering(container, inv.kilde_id))!
  const bonde = (await lesBondeTilVurdering(container, inv.bonde_id))!
  const sorter = runde === "blomstring" ? await lesSorter(container, ordre.sorter, inv.sprak) : []
  await sendInvitasjon(container, inv, bonde, sorter)
}

const PAMELDING = "lib/epost/pamelding.ts"
const VURDERING = "lib/epost/vurdering.ts"

export const scener: Scene[] = [
  {
    id: "pamelding-bekreftelse",
    navn: "Bekreftelse på påmelding",
    gruppe: "kunden",
    nar: "Rett etter at noen har meldt seg på et kurs eller en hendelse hos bonden.",
    fil: PAMELDING,
    kjor: async (container, h) => sendBekreftelse(container, await lesPamelding(container, await finnPamelding(h))),
  },
  {
    id: "pamelding-paminnelse",
    navn: "Påminnelse om påmelding",
    gruppe: "kunden",
    nar: "Kl. 10 dagen før kurset eller hendelsen.",
    fil: PAMELDING,
    kjor: async (container, h) => sendPaminnelse(container, await lesPamelding(container, await finnPamelding(h))),
  },
  {
    id: "pamelding-avlyst",
    navn: "Avlyst",
    gruppe: "kunden",
    nar: "Når bonden sletter hendelsen eller fjerner dagen den påmeldte skulle komme.",
    fil: PAMELDING,
    kjor: async (container, h) => sendAvlyst(container, await lesPamelding(container, await finnPamelding(h))),
  },
  {
    id: "pamelding-ny-tid",
    navn: "Ny tid",
    gruppe: "kunden",
    nar: "Når bonden flytter dagen eller endrer klokkeslettet for en hendelse noen er påmeldt.",
    fil: PAMELDING,
    kjor: async (container, h) => sendNyTid(container, await lesPamelding(container, await finnPamelding(h))),
  },
  {
    id: "pamelding-avmeldt-av-bonden",
    navn: "Meldt av av bonden",
    gruppe: "kunden",
    nar: "Når bonden melder av noen i admin.",
    fil: PAMELDING,
    kjor: async (container, h) => sendAvmeldtAvBonden(container, await lesPamelding(container, await finnPamelding(h))),
  },
  {
    id: "pamelding-ny-til-bonden",
    navn: "Ny påmelding",
    gruppe: "bonden",
    nar: "Rett etter at noen har meldt seg på et kurs eller en hendelse hos bonden.",
    fil: PAMELDING,
    kjor: async (container, h) => {
      const data = await lesPamelding(container, await finnPamelding(h, true))
      // tatt er plassene som er tatt den dagen, med denne, som lagringen regner det.
      const [{ tatt }] = await h.sql<{ tatt: number }>(
        "select coalesce(sum(antall), 0)::int as tatt from pamelding where hendelse_id = ? and dato = ? and status = 'pameldt'",
        [data.hendelse.id, data.pamelding.dato]
      )
      await sendNyPameldingTilBonden(container, { ...data, tatt: Math.max(tatt, data.pamelding.antall) })
    },
  },
  {
    id: "pamelding-avmelding-til-bonden",
    navn: "Avmelding",
    gruppe: "bonden",
    nar: "Når noen melder seg av selv fra lenken i bekreftelsen.",
    fil: PAMELDING,
    kjor: async (container, h) => sendAvmeldingTilBonden(container, await lesPamelding(container, await finnPamelding(h))),
  },
  {
    id: "pamelding-vurdering-pakke",
    navn: "Hvordan kom pakken fram?",
    gruppe: "kunden",
    nar: "Kl. 10 noen dager etter at pakken er sendt.",
    fil: VURDERING,
    kjor: async (container, h) => invitasjon(container, h, "pakke"),
  },
  {
    id: "pamelding-vurdering-blomstring",
    navn: "Hvordan blomstret det?",
    gruppe: "kunden",
    nar: "Kl. 10 i blomstringstiden til sortene kunden kjøpte.",
    fil: VURDERING,
    kjor: async (container, h) => invitasjon(container, h, "blomstring"),
  },
  {
    id: "pamelding-ny-vurdering-til-bonden",
    navn: "Ny vurdering",
    gruppe: "bonden",
    nar: "Når en kunde har sendt inn vurderingen av et kjøp.",
    fil: VURDERING,
    kjor: async (container, h) => {
      // Invitasjonen med flest vurderinger, så både omtaler og det som bare er til bonden er med.
      const [{ id }] = await h.sql<{ id: string }>(
        "select invitasjon_id as id from vurdering group by invitasjon_id order by count(*) desc, min(created_at) limit 1"
      )
      const service = vurderingService(container)
      const [inv] = await service.listVurderingInvitasjons({ id })
      const rader = await service.listVurderings({ invitasjon_id: id })
      const bonde = (await lesBondeTilVurdering(container, inv.bonde_id))!
      await sendNyVurderingTilBonden(container, bonde, inv, rader)
    },
  },
  {
    id: "pamelding-svar-pa-omtale",
    navn: "Bonden har svart på omtalen",
    gruppe: "kunden",
    nar: "Når bonden svarer offentlig under en omtale.",
    fil: VURDERING,
    kjor: async (container, h) => {
      const { vurdering, inv, bonde } = await lesVurdering(container, await vurderingAv(h, "sort"))
      const tekst = "Så hyggelig å høre! Den tåler en lett frost, så den holder ofte helt til november."
      await sendSvarTilKunden(container, { inv, vurdering, bonde, tekst, offentlig: true })
    },
  },
  {
    id: "pamelding-svar-pa-tilbakemelding",
    navn: "Bonden har svart på tilbakemeldingen",
    gruppe: "kunden",
    nar: "Når bonden svarer privat på en tilbakemelding som bare er til henne.",
    fil: VURDERING,
    kjor: async (container, h) => {
      const { vurdering, inv, bonde } = await lesVurdering(container, await vurderingAv(h, "bonde"))
      const tekst = "Takk for at du sa ifra. Vi pakker med mer avispapir rundt pluggene fra neste sending."
      await sendSvarTilKunden(container, { inv, vurdering, bonde, tekst, offentlig: false })
    },
  },
  {
    id: "pamelding-meldt-omtale",
    navn: "Bonden har meldt en omtale",
    gruppe: "marte",
    nar: "Når en bonde melder en omtale hun mener ikke hører hjemme på siden.",
    fil: VURDERING,
    kjor: async (container, h) => {
      const { vurdering, bonde } = await lesVurdering(container, await vurderingAv(h, "sort"))
      await sendMeldtTilAdmin(container, {
        bonde,
        vurdering,
        grunn: "ikkekjop",
        tekst: "Jeg finner ingen bestilling på dette navnet.",
      })
    },
  },
  {
    id: "pamelding-omtale-fjernet",
    navn: "Omtalen er fjernet",
    gruppe: "kunden",
    nar: "Når vi har fjernet en omtale bonden meldte.",
    fil: VURDERING,
    mal: "omtale fjernet",
    kjor: async (container, h) => {
      const { vurdering, inv, bonde } = await lesVurdering(container, await vurderingAv(h, "sort", "fjernet"))
      await sendBehandlet(container, { bonde, vurdering, inv, fjernet: true, grunn: "Omtalen handlet om en annen bonde." })
    },
  },
  {
    id: "pamelding-meldt-fjernet",
    navn: "Meldt omtale er fjernet",
    gruppe: "bonden",
    nar: "Når vi har sett på en omtale bonden meldte, og fjernet den.",
    fil: VURDERING,
    mal: "meldt omtale behandlet",
    kjor: async (container, h) => {
      const { vurdering, inv, bonde } = await lesVurdering(container, await vurderingAv(h, "sort", "fjernet"))
      await sendBehandlet(container, { bonde, vurdering, inv, fjernet: true, grunn: "Omtalen handlet om en annen bonde." })
    },
  },
  {
    id: "pamelding-meldt-beholdt",
    navn: "Meldt omtale blir stående",
    gruppe: "bonden",
    nar: "Når vi har sett på en omtale bonden meldte, og latt den stå.",
    fil: VURDERING,
    kjor: async (container, h) => {
      const { vurdering, inv, bonde } = await lesVurdering(container, await vurderingAv(h, "sort"))
      await sendBehandlet(container, {
        bonde,
        vurdering,
        inv,
        fjernet: false,
        grunn: "Den beskriver sorten, ikke deg, og bryter ingen av reglene.",
      })
    },
  },
]
