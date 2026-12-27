import type { MedusaContainer } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import {
  sendBestillingFeilet,
  sendKvittering,
  sendMerLagtTil,
  sendNyOrdreTilBonden,
  sendNySendetid,
  sendPakkenErSendt,
  sendRefusjon,
  sendRefusjonTilBonden,
  sendStengerSnart,
  sendTilleggKvittering,
  sendTilleggTilBonden,
  sendTilleggslenke,
} from "../../lib/epost/ordre"
import { lesBestilling, lesOrdre, type Ordre } from "../../lib/kassevisning"
import type { Hjelp, Scene } from "./felles"

// Bestillingene: kvitteringer, refusjoner og beskjedene underveis, til kunden og til bonden.
// Alle ordrene i testdataene er betalt i testmodus. Varianten uten testmerke bygges i minnet.

const FIL = "lib/epost/ordre.ts"

// Ordren med dette nummeret (display_id), lest slik e-posten leser den.
async function ordre(container: MedusaContainer, h: Hjelp, nummer: number, bestilling = false): Promise<Ordre> {
  const [rad] = await h.sql<{ id: string }>('select id from "order" where display_id = ?', [nummer])
  const o = rad && (bestilling ? await lesBestilling(container, rad.id) : await lesOrdre(container, rad.id))
  if (!o) {
    throw new Error(`Fant ikke ordre ${nummer}`)
  }
  return o
}

// Som om kortet var ekte: uten testmerket.
const ekte = (o: Ordre): Ordre => ({
  ...o,
  test: false,
  betaling: o.betaling?.mate === "kort" ? { ...o.betaling, test: false } : o.betaling,
})

// Noen e-poster merker ordren når de sendes, så de ikke går for ofte. Her svarer ordremodulen at ingen er sendt,
// og merket skrives ikke, så databasen står urørt.
function utenMerking(container: MedusaContainer): MedusaContainer {
  const ordremodul = container.resolve(Modules.ORDER)
  const stille = new Proxy(ordremodul, {
    get(mal, felt, mottaker) {
      if (felt === "updateOrders") return async () => []
      if (felt === "retrieveOrder") return async (id: string) => ({ id, metadata: {} })
      return Reflect.get(mal, felt, mottaker)
    },
  })
  return new Proxy(container, {
    get(mal, felt, mottaker) {
      if (felt === "resolve") {
        return (navn: string, ...resten: unknown[]) =>
          navn === Modules.ORDER ? stille : (mal.resolve as (...a: unknown[]) => unknown)(navn, ...resten)
      }
      return Reflect.get(mal, felt, mottaker)
    },
  })
}

// Bestilling 13: to sorter, mengderabatt, betalt med kort, sendt. 33: mengderabatt og rabattkode i sluttsalget,
// med tilleggene 34 og 35. 19: betalt og ikke sendt ennå.
export const scener: Scene[] = [
  {
    id: "bestilling-kvittering",
    navn: "Kvittering",
    gruppe: "kunden",
    nar: "Rett etter at kunden har betalt.",
    fil: FIL,
    kjor: async (container, h) => sendKvittering(container, ekte(await ordre(container, h, 13))),
  },
  {
    id: "bestilling-kvittering-test",
    navn: "Kvittering i testmodus",
    gruppe: "kunden",
    nar: "Rett etter at kunden har betalt med testkort eller testbetaling, før butikken er i drift.",
    fil: FIL,
    kjor: async (container, h) => sendKvittering(container, await ordre(container, h, 13)),
  },
  {
    id: "bestilling-kvittering-rabattkode",
    navn: "Kvittering med rabattkode",
    gruppe: "kunden",
    nar: "Rett etter at kunden har betalt med en rabattkode fra bonden i sluttsalget.",
    fil: FIL,
    kjor: async (container, h) => sendKvittering(container, ekte(await ordre(container, h, 33))),
  },
  {
    id: "bestilling-kvittering-tillegg",
    navn: "Kvittering for tillegg",
    gruppe: "kunden",
    nar: "Rett etter at kunden har betalt for noe hun la til på en bestilling hun alt har i droppet.",
    fil: FIL,
    kjor: async (container, h) =>
      sendTilleggKvittering(container, ekte(await ordre(container, h, 34)), ekte(await ordre(container, h, 34, true))),
  },
  {
    id: "bestilling-ny-til-bonden",
    navn: "Ny bestilling",
    gruppe: "bonden",
    nar: "Rett etter at en kunde har betalt for en bestilling i droppet hennes.",
    fil: FIL,
    kjor: async (container, h) => sendNyOrdreTilBonden(container, ekte(await ordre(container, h, 33))),
  },
  {
    id: "bestilling-ny-til-bonden-melding",
    navn: "Ny bestilling med hilsen fra kunden",
    gruppe: "bonden",
    nar: "Rett etter at en kunde har bestilt og skrevet en melding til bonden.",
    fil: FIL,
    kjor: async (container, h) => sendNyOrdreTilBonden(container, await ordre(container, h, 6)),
  },
  {
    id: "bestilling-tillegg-til-bonden",
    navn: "Tillegg til bestilling",
    gruppe: "bonden",
    nar: "Rett etter at en kunde har lagt til og betalt for mer på bestillingen sin.",
    fil: FIL,
    kjor: async (container, h) =>
      sendTilleggTilBonden(container, ekte(await ordre(container, h, 34)), ekte(await ordre(container, h, 34, true))),
  },
  {
    id: "bestilling-refusjon-hel",
    navn: "Pengene er betalt tilbake",
    gruppe: "kunden",
    nar: "Når bonden har betalt tilbake hele bestillingen fra admin.",
    fil: FIL,
    kjor: async (container, h) => {
      const o = ekte(await ordre(container, h, 13))
      await sendRefusjon(container, o, { belop: o.sum.total, hel: true, nokkel: "epostoversikt-refusjon-hel" })
    },
  },
  {
    id: "bestilling-refusjon-del",
    navn: "Delvis tilbakebetaling",
    gruppe: "kunden",
    nar: "Når bonden har betalt tilbake en del av bestillingen fra admin.",
    fil: FIL,
    kjor: async (container, h) =>
      sendRefusjon(container, ekte(await ordre(container, h, 13)), { belop: 150, hel: false, nokkel: "epostoversikt-refusjon-del" }),
  },
  {
    id: "bestilling-refusjon-til-bonden",
    navn: "Du har betalt tilbake",
    gruppe: "bonden",
    nar: "Når bonden har betalt tilbake hele eller en del av en bestilling fra admin.",
    fil: FIL,
    kjor: async (container, h) =>
      sendRefusjonTilBonden(container, ekte(await ordre(container, h, 13)), { belop: 150, nokkel: "epostoversikt-refusjon" }),
  },
  {
    id: "bestilling-tilleggslenke",
    navn: "Lenke til å legge til på bestillingen",
    gruppe: "kunden",
    nar: "Når kunden prøver å bestille på nytt i et dropp der hun alt har en åpen bestilling.",
    fil: FIL,
    kjor: async (container, h) => {
      const [rad] = await h.sql<{ id: string }>('select id from "order" where display_id = 33')
      await sendTilleggslenke(utenMerking(container), rad.id)
    },
  },
  {
    id: "bestilling-mer-lagt-til",
    navn: "Mer er lagt til i droppet",
    gruppe: "kunden",
    nar: "Når bonden har lagt til en sort eller fylt på en utsolgt sort i droppet kunden har bestilt fra.",
    fil: FIL,
    kjor: async (container, h) => {
      const o = await ordre(container, h, 19, true)
      const sorter = (await ordre(container, h, 13, true)).linjer.map((l) => l.navn)
      await sendMerLagtTil(utenMerking(container), o, sorter)
    },
  },
  {
    id: "bestilling-stenger-snart",
    navn: "Droppet stenger snart",
    gruppe: "kunden",
    nar: "Tre dager før bestillingsfristen, til dem som har bestilt i droppet.",
    fil: FIL,
    kjor: async (container, h) => sendStengerSnart(container, await ordre(container, h, 19, true)),
  },
  {
    id: "bestilling-stenger-snart-sluttsalg",
    navn: "Bestillingsfristen går snart ut, med sluttsalg",
    gruppe: "kunden",
    nar: "Tre dager før bestillingsfristen i et dropp med sluttsalg etterpå.",
    fil: FIL,
    kjor: async (container, h) => {
      // Ingen dropp i testdataene har sluttsalg, så droppet stenger to uker etter fristen her.
      const o = await ordre(container, h, 19, true)
      const frist = new Date(o.dropp.frist_at!)
      const stenger_at = new Date(frist.getTime() + 14 * 24 * 60 * 60 * 1000)
      await sendStengerSnart(container, { ...o, dropp: { ...o.dropp, stenger_at } })
    },
  },
  {
    id: "bestilling-sendt",
    navn: "Pakken er sendt",
    gruppe: "kunden",
    nar: "Når bonden har merket bestillingen som sendt og lagt inn sporingsnummeret.",
    fil: FIL,
    kjor: async (container, h) => sendPakkenErSendt(container, await ordre(container, h, 13, true), "70712345678901234"),
  },
  {
    id: "bestilling-sendt-uten-sporing",
    navn: "Pakken er sendt, uten sporing",
    gruppe: "kunden",
    nar: "Når bonden har merket bestillingen som sendt uten sporingsnummer.",
    fil: FIL,
    kjor: async (container, h) => sendPakkenErSendt(container, await ordre(container, h, 13, true), null),
  },
  {
    id: "bestilling-ny-sendetid",
    navn: "Ny sendetid",
    gruppe: "kunden",
    nar: "Når bonden har endret når droppet sendes, til dem som ikke har fått pakken ennå.",
    fil: FIL,
    kjor: async (container, h) => sendNySendetid(container, await ordre(container, h, 19), "Slutten av april 2027"),
  },
  {
    id: "bestilling-feilet",
    navn: "Bestillingen gikk ikke gjennom",
    gruppe: "kunden",
    nar: "Når kortet ble godkjent, men plantene ble utsolgt eller droppet stengte før bestillingen ble fullført.",
    fil: FIL,
    kjor: async (container, h) => {
      const o = await ordre(container, h, 19)
      const [rad] = await h.sql<{ bonde: string }>(
        `select metadata->'selger'->>'handle' as bonde from "order" where id = ?`,
        [o.id]
      )
      await sendBestillingFeilet(container, {
        epost: o.epost!,
        sprak: "nb",
        bonde: rad.bonde,
        dropp: { navn: o.dropp.navn, handle: o.dropp.handle! },
        nokkel: "epostoversikt-bestilling-feilet",
      })
    },
  },
]
