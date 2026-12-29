import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { SubscriberArgs } from "@medusajs/medusa"
import { utbetalingFeilet, utbetalingPaVei, type Feiletepost, type Utbetalingsepost } from "../../lib/epost/utbetaling"
import { ANDELER } from "../../lib/niva"
import { butikkLenke, sendEpost } from "../../lib/varsel"
import utbetalingEpost from "../../subscribers/utbetaling-epost"
import utbetaltUtenSending from "../../subscribers/utbetalt-uten-sending"
import varsleAdmin from "../../subscribers/varsle-admin"
import varsleBonde from "../../subscribers/varsle-bonde"
import { STRIPE_KONTO_KLAR } from "../../workflows/betaling/konto"
import { UTBETALT_UTEN_SENDING } from "../../workflows/betaling/utbetal"
import type { Hjelp, Scene } from "./felles"

// Beskjeder til bonden (svar på søknader og forslag, utbetalinger) og til administrator (det som venter på henne).

// Abonnentene kalles som Medusa kaller dem. Hendelsen har flere felt enn dem abonnentene leser.
async function kall<T>(
  abonnent: (args: SubscriberArgs<T>) => Promise<void>,
  container: MedusaContainer,
  name: string,
  data: T
) {
  await abonnent({ event: { name, data }, container, pluginOptions: {} } as unknown as SubscriberArgs<T>)
}

// Testgården er bonden med flest søknader, forslag og ordre i testdataene.
const TESTGARDEN = "testgarden"

const bondeId = async (h: Hjelp, handle: string) =>
  (await h.sql<{ id: string }>("select id from bonde where handle = ? and deleted_at is null", [handle]))[0].id

// Søknader og forslag fra Testgården, eldste først. merknad: bare de med en merknad fra administrator.
async function droppsoknad(h: Hjelp, valg: { merknad?: boolean; nr?: number } = {}) {
  const rader = await h.sql<{ id: string }>(
    `select ds.id from droppsoknad ds join bonde_bonde_dropp_droppsoknad l on l.droppsoknad_id = ds.id join bonde b on b.id = l.bonde_id
     where b.handle = ? and ds.deleted_at is null ${valg.merknad ? "and ds.merknad is not null" : ""} order by ds.created_at`,
    [TESTGARDEN]
  )
  return rader[valg.nr ?? 0].id
}

// Testdataene har to forslag som står: Rosa Drømmen (merknad om navnet) og Morgengry (ba om blomstringstiden).
async function sortforslag(h: Hjelp, nr: 0 | 1) {
  const rader = await h.sql<{ id: string }>(
    `select ps.id from plantesort ps join bonde_bonde_plantebibliotek_plantesort l on l.plantesort_id = ps.id join bonde b on b.id = l.bonde_id
     where b.handle = ? and ps.deleted_at is null and ps.status = 'foreslatt' order by ps.created_at`,
    [TESTGARDEN]
  )
  return rader[nr].id
}

// Ingen bonde i testdataene er avvist. Abonnenten leser statusen selv, så den får se bonden med en annen status,
// uten at raden endres.
function medBondestatus(container: MedusaContainer, status: string): MedusaContainer {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const les = query.graph as unknown as (...args: unknown[]) => Promise<{ data: Record<string, unknown>[] }>
  const lest = {
    graph: async (inn: { entity: string }, ...resten: unknown[]) => {
      const svar = await les.call(query, inn, ...resten)
      return inn.entity === "bonde" ? { ...svar, data: svar.data.map((b) => ({ ...b, status })) } : svar
    },
  }
  return new Proxy(container, {
    get: (mal, navn) =>
      navn === "resolve"
        ? (nokkel: string) => (nokkel === ContainerRegistrationKeys.QUERY ? lest : mal.resolve(nokkel))
        : Reflect.get(mal, navn),
  })
}

// UTBETALINGENE. sendUtbetalingPaVei og sendUtbetalingFeilet henter tallene hos Stripe, så scenene bygger det samme
// innholdet fra ordrene som er utbetalt i testdataene, og sender det med samme kall som send-funksjonene.

// Bonden slik lesBonden i src/lib/epost/utbetaling.ts leser henne.
async function utbetalingsbonde(container: MedusaContainer, h: Hjelp) {
  const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: "bonde",
    fields: ["id", "sprak", "epost", "customers.email"],
    filters: { id: await bondeId(h, TESTGARDEN) },
  })
  const b = data[0]
  const kontoer = (b.customers ?? []).flatMap((k) => (k?.email ? [k.email] : []))
  return { sprak: b.sprak ?? "nb", til: b.epost ? [b.epost] : kontoer }
}

// Ordrene til Testgården som er utbetalt, med det bonden fikk (metadata.utbetaling_ore) og det kunden betalte.
async function utbetalteOrdre(h: Hjelp) {
  return await h.sql<{
    nummer: number
    fornavn: string | null
    etternavn: string | null
    dropp: string
    ore: number
    betalt: number
    utbetaling_id: string
    utbetaling_at: string
  }>(
    `select distinct on (o.display_id) o.display_id as nummer, a.first_name as fornavn, a.last_name as etternavn, d.navn as dropp,
       (o.metadata->>'utbetaling_ore')::int as ore, (s.totals->>'original_order_total')::numeric as betalt,
       o.metadata->>'utbetaling_id' as utbetaling_id, o.metadata->>'utbetaling_at' as utbetaling_at
     from "order" o
     join dropp_dropp_order_order l on l.order_id = o.id
     join dropp d on d.id = l.dropp_id
     join bonde_bonde_dropp_dropp bl on bl.dropp_id = d.id
     join bonde b on b.id = bl.bonde_id
     left join order_address a on a.id = o.shipping_address_id
     join order_summary s on s.order_id = o.id
     where b.handle = ? and o.deleted_at is null and o.metadata->>'utbetaling_ore' is not null
     order by o.display_id, s.version desc`,
    [TESTGARDEN]
  )
}

// Én utbetaling for alle de utbetalte ordrene. Andelen er Gratis-nivåets, og gebyret er resten, som i e-posten.
// Kontonummeret og datoen den kommer, står bare hos Stripe. Datoen her er fem dager etter utbetalingen, en virkedag
// etter jul i testdataene.
async function paVei(container: MedusaContainer, h: Hjelp, test: boolean) {
  const bonde = await utbetalingsbonde(container, h)
  const ordre = await utbetalteOrdre(h)
  const ore = ordre.reduce((sum, o) => sum + o.ore, 0)
  const betalt = Math.round(ordre.reduce((sum, o) => sum + Number(o.betalt), 0) * 100)
  const andel = Math.round((betalt * ANDELER.gratis.andel_dropp) / 100)
  const siste = ordre[ordre.length - 1]
  const epost = utbetalingPaVei({
    sprak: bonde.sprak,
    test,
    belop: ore / 100,
    siste4: "4821",
    ankommer: new Date(new Date(siste.utbetaling_at).getTime() + 5 * 24 * 60 * 60 * 1000),
    ordre: ordre.map((o) => ({
      nummer: o.nummer,
      navn: [o.fornavn, o.etternavn].filter(Boolean).join(" ") || null,
      dropp: o.dropp,
      belop: o.ore / 100,
      refundert: 0,
    })),
    summer: { betalt: betalt / 100, refundert: 0, andel: andel / 100, andel_tilbake: 0, gebyr: (betalt - andel - ore) / 100 },
    lenke: butikkLenke(container, "/admin/utbetaling"),
  } satisfies Utbetalingsepost)
  await sendEpost(container, "utbetaling på vei", { til: bonde.til, ...epost, nokkel: `utbetaling:${siste.utbetaling_id}` })
}

async function feilet(container: MedusaContainer, h: Hjelp, medStripe: boolean) {
  const bonde = await utbetalingsbonde(container, h)
  const ordre = await utbetalteOrdre(h)
  const siste = ordre[ordre.length - 1]
  const epost = utbetalingFeilet({
    sprak: bonde.sprak,
    test: false,
    // Det Stripe sier om en utbetaling til en konto som er lagt ned (failure_message).
    belop: medStripe ? ordre.reduce((sum, o) => sum + o.ore, 0) / 100 : null,
    grunn: medStripe ? "The bank account has been closed." : null,
    ordre: ordre.map((o) => o.nummer),
    lenke: butikkLenke(container, "/admin/utbetaling"),
  } satisfies Feiletepost)
  await sendEpost(container, "utbetaling feilet", { til: bonde.til, ...epost, nokkel: `utbetaling-feilet:${siste.utbetaling_id}` })
}

export const scener: Scene[] = [
  // SVAR TIL BONDEN (src/subscribers/varsle-bonde.ts)
  {
    id: "bonde-godkjent",
    navn: "Du er godkjent som bonde",
    gruppe: "bonden",
    nar: "Når administrator har godkjent søknaden om å bli bonde.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "bonde.behandlet", { id: await bondeId(h, TESTGARDEN) })
    },
  },
  {
    id: "bonde-avvist",
    navn: "Søknaden om å bli bonde er avvist",
    gruppe: "bonden",
    nar: "Når administrator har avvist søknaden om å bli bonde.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, medBondestatus(container, "avvist"), "bonde.behandlet", { id: await bondeId(h, TESTGARDEN) })
    },
  },
  {
    id: "bonde-sort-godkjent",
    navn: "Sortforslaget er godkjent",
    gruppe: "bonden",
    nar: "Når administrator har godkjent en sort bonden foreslo til plantebiblioteket.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "sortforslag.behandlet", { id: await sortforslag(h, 1), handling: "godkjenn" })
    },
  },
  {
    id: "bonde-sort-avvist",
    navn: "Sortforslaget er avvist",
    gruppe: "bonden",
    nar: "Når administrator har avvist en sort bonden foreslo, med eller uten en beskjed.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "sortforslag.behandlet", { id: await sortforslag(h, 0), handling: "avvis" })
    },
  },
  {
    id: "bonde-sort-rettes",
    navn: "Sortforslaget må rettes",
    gruppe: "bonden",
    nar: "Når administrator ber bonden rette et sortforslag før det kan godkjennes.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "sortforslag.behandlet", {
        id: await sortforslag(h, 1),
        handling: "be_om_retting",
      })
    },
  },
  {
    id: "bonde-dropp-godkjent",
    navn: "Droppet er godkjent",
    gruppe: "bonden",
    nar: "Når administrator har godkjent søknaden om et dropp.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "droppsoknad.behandlet", { id: await droppsoknad(h), handling: "godkjenn" })
    },
  },
  {
    id: "bonde-dropp-avvist",
    navn: "Droppet er avvist",
    gruppe: "bonden",
    nar: "Når administrator har avvist søknaden om et dropp, med eller uten en beskjed.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "droppsoknad.behandlet", { id: await droppsoknad(h, { merknad: true }), handling: "avvis" })
    },
  },
  {
    id: "bonde-dropp-rettes",
    navn: "Droppsøknaden må rettes",
    gruppe: "bonden",
    nar: "Når administrator ber bonden rette søknaden om et dropp før den kan godkjennes.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "droppsoknad.behandlet", {
        id: await droppsoknad(h, { merknad: true, nr: 1 }),
        handling: "be_om_retting",
      })
    },
  },
  {
    id: "bonde-dropp-tilbake",
    navn: "Droppsøknaden er sendt tilbake",
    gruppe: "bonden",
    nar: "Når administrator sender søknaden om et dropp tilbake til bonden som utkast.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "droppsoknad.behandlet", {
        id: await droppsoknad(h, { merknad: true }),
        handling: "send_tilbake",
      })
    },
  },
  {
    id: "bonde-dropp-lagt-ut",
    navn: "Droppet er lagt ut",
    gruppe: "bonden",
    nar: "Når administrator har lagt ut droppet i butikken.",
    fil: "subscribers/varsle-bonde.ts",
    kjor: async (container, h) => {
      await kall(varsleBonde, container, "droppsoknad.lagt_ut", { id: await droppsoknad(h) })
    },
  },

  // TIL ADMINISTRATOR (src/subscribers/varsle-admin.ts)
  {
    id: "bonde-admin-ny-bonde",
    navn: "Ny søknad om å bli bonde",
    gruppe: "marte",
    nar: "Når noen har søkt om å bli bonde.",
    fil: "subscribers/varsle-admin.ts",
    kjor: async (container, h) => {
      const [bonde] = await h.sql<{ id: string }>("select id from bonde where deleted_at is null order by created_at desc limit 1")
      await kall(varsleAdmin, container, "bonde.soknad_sendt", { id: bonde.id })
    },
  },
  {
    id: "bonde-admin-droppsoknad",
    navn: "Ny søknad om dropp",
    gruppe: "marte",
    nar: "Når en bonde har søkt om et dropp.",
    fil: "subscribers/varsle-admin.ts",
    kjor: async (container, h) => {
      await kall(varsleAdmin, container, "droppsoknad.sendt", { id: await droppsoknad(h, { merknad: true, nr: 1 }) })
    },
  },
  {
    id: "bonde-admin-droppsoknad-rettet",
    navn: "Droppsøknaden er rettet",
    gruppe: "marte",
    nar: "Når en bonde har rettet en droppsøknad administrator ba om å få rettet, og sendt den på nytt.",
    fil: "subscribers/varsle-admin.ts",
    kjor: async (container, h) => {
      await kall(varsleAdmin, container, "droppsoknad.rettet", { id: await droppsoknad(h, { merknad: true, nr: 1 }) })
    },
  },
  {
    id: "bonde-admin-dropp-til-godkjenning",
    navn: "Dropp venter på godkjenning",
    gruppe: "marte",
    nar: "Når en bonde har satt opp et godkjent dropp og sendt det til godkjenning før det legges ut.",
    fil: "subscribers/varsle-admin.ts",
    kjor: async (container, h) => {
      await kall(varsleAdmin, container, "droppsoknad.til_godkjenning", { id: await droppsoknad(h) })
    },
  },
  {
    id: "bonde-admin-sortforslag",
    navn: "Ny sort foreslått",
    gruppe: "marte",
    nar: "Når en bonde har foreslått en ny sort til plantebiblioteket.",
    fil: "subscribers/varsle-admin.ts",
    kjor: async (container, h) => {
      await kall(varsleAdmin, container, "sortforslag.sendt", { id: await sortforslag(h, 0) })
    },
  },
  {
    id: "bonde-admin-sortforslag-rettet",
    navn: "Sortforslaget er rettet",
    gruppe: "marte",
    nar: "Når en bonde har rettet et sortforslag administrator ba om å få rettet, og sendt det på nytt.",
    fil: "subscribers/varsle-admin.ts",
    kjor: async (container, h) => {
      await kall(varsleAdmin, container, "sortforslag.rettet", { id: await sortforslag(h, 1) })
    },
  },

  // UTBETALINGENE (src/lib/epost/utbetaling.ts og src/subscribers/utbetalt-uten-sending.ts)
  {
    id: "bonde-utbetaling-pa-vei",
    navn: "Utbetaling på vei",
    gruppe: "bonden",
    nar: "Når Stripe har laget en utbetaling til bondens konto for bestillinger som er sendt.",
    fil: "lib/epost/utbetaling.ts",
    kjor: async (container, h) => {
      await paVei(container, h, false)
    },
  },
  {
    id: "bonde-utbetaling-pa-vei-test",
    navn: "Utbetaling på vei (testmodus)",
    gruppe: "bonden",
    nar: "Som «Utbetaling på vei», når butikken kjører med Stripes testnøkler og ingen penger flyttes.",
    fil: "lib/epost/utbetaling.ts",
    kjor: async (container, h) => {
      await paVei(container, h, true)
    },
  },
  {
    id: "bonde-utbetaling-feilet",
    navn: "Utbetalingen kom ikke fram",
    gruppe: "bonden",
    nar: "Når Stripe sier at en utbetaling til bondens konto feilet eller ble stoppet.",
    fil: "lib/epost/utbetaling.ts",
    kjor: async (container, h) => {
      await feilet(container, h, true)
    },
  },
  {
    id: "bonde-utbetaling-feilet-uten-belop",
    navn: "Utbetalingen kom ikke fram (uten beløp)",
    gruppe: "bonden",
    nar: "Som «Utbetalingen kom ikke fram», når beløpet og grunnen ikke kan leses hos Stripe.",
    fil: "lib/epost/utbetaling.ts",
    kjor: async (container, h) => {
      await feilet(container, h, false)
    },
  },
  {
    id: "bonde-konto-klar",
    navn: "Du kan nå ta imot betaling",
    gruppe: "bonden",
    nar: "Når bonden har fullført oppsettet hos Stripe og kan selge og få utbetalt.",
    fil: "lib/epost/utbetaling.ts",
    kjor: async (container, h) => {
      await kall(utbetalingEpost, container, STRIPE_KONTO_KLAR, { bonde_id: await bondeId(h, TESTGARDEN) })
    },
  },
  {
    id: "bonde-admin-utbetalt-uten-sending",
    navn: "Utbetalt uten at pakken er sendt",
    gruppe: "marte",
    nar: "Når betalingen er 85 dager gammel og bonden har fått utbetalt for bestillinger som ikke er merket sendt.",
    fil: "subscribers/utbetalt-uten-sending.ts",
    kjor: async (container, h) => {
      const bonde_id = await bondeId(h, TESTGARDEN)
      // Bestillingene som ikke er utbetalt ennå, og den siste utbetalingen hos Stripe.
      const ordre = await h.sql<{ nummer: number }>(
        `select o.display_id as nummer from "order" o where o.metadata->>'bonde_id' = ? and o.deleted_at is null
         and o.metadata->>'utbetaling_ore' is null order by o.display_id desc limit 2`,
        [bonde_id]
      )
      const [siste] = await h.sql<{ id: string }>(
        `select o.metadata->>'utbetaling_id' as id from "order" o where o.metadata->>'bonde_id' = ? and o.metadata->>'utbetaling_id' is not null
         order by o.metadata->>'utbetaling_at' desc limit 1`,
        [bonde_id]
      )
      await kall(utbetaltUtenSending, container, UTBETALT_UTEN_SENDING, {
        bonde_id,
        utbetaling_id: siste?.id ?? null,
        ordre: ordre.map((o) => o.nummer).reverse(),
      })
    },
  },
]
