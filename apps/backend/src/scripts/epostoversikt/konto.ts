import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { avslag, kvittering, tilBonde, type Foresporselinnhold } from "../../lib/epost/foresporsel"
import {
  bondelenke,
  kundelenke,
  sendKontaktkvittering,
  sendMeldtSamtaleTilAdmin,
  sendNyeMeldinger,
} from "../../lib/epost/samtale"
import { lesBondetema } from "../../lib/epost/tema"
import { sendInnloggingslenke } from "../../lib/epost/innlogging"
import { stedMedNavn } from "../../lib/foresporsel"
import { lesBondeTilSamtale } from "../../lib/samtale"
import { tekst } from "../../lib/tekster"
import { butikkLenke, locale, sendEpost } from "../../lib/varsel"
import { OVERRASK } from "../../modules/foresporsel/models/felles"
import glemtPassord from "../../subscribers/glemt-passord"
import { folgingene } from "../../workflows/folging/felles"
import { sendKoblingWorkflow } from "../../workflows/folging/kobling"
import type { Hjelp, Scene } from "./felles"

// Konto, samtaler og forespørsler.

type Samtalerad = {
  id: string
  bonde_id: string
  emne: string
  kunde_navn: string
  kunde_epost: string
  kunde_sprak: string
  nokkel: string
}

const SAMTALEFELT = "id, bonde_id, emne, kunde_navn, kunde_epost, kunde_sprak, nokkel"

type Foresporselrad = Omit<Foresporselinnhold, "sted" | "blomster"> & {
  id: string
  sted: string
  sted_navn: string | null
  blomster: string[]
  sprak: string
}

// De nye meldingene fra den andre siden, eldste først, slik src/workflows/samtale/varsle.ts plukker dem.
async function nyeMeldinger(h: Hjelp, samtale_id: string, fra: "kunde" | "bonde", antall: number) {
  const rader = await h.sql<{ tekst: string }>(
    "select tekst from melding where samtale_id = ? and fra = ? and tekst is not null and deleted_at is null order by created_at desc limit ?",
    [samtale_id, fra, antall]
  )
  return rader.reverse().map((r) => r.tekst)
}

// Kari Testesens bryllupsforespørsel: norsk, med telefon, budsjett, tekst og to bønder.
async function forsteForesporsel(h: Hjelp) {
  const [f] = await h.sql<Foresporselrad>(
    "select * from foresporsel where sprak = 'nb' and tekst is not null and deleted_at is null and (select count(*) from foresporsel_mottaker m where m.foresporsel_id = foresporsel.id) > 1 order by created_at limit 1"
  )
  const mottakere = await h.sql<{ id: string; bonde_id: string }>(
    "select id, bonde_id from foresporsel_mottaker where foresporsel_id = ? and deleted_at is null order by created_at, id",
    [f.id]
  )
  return { f, mottakere }
}

// Det samme innholdet som send-foresporsel-eposter i src/workflows/foresporsel/send.ts bygger.
const innhold = (f: Foresporselrad, blomster: string[]): Foresporselinnhold => ({
  anledning: f.anledning,
  dato: f.dato,
  fleksibel: f.fleksibel,
  sted: stedMedNavn(f.sted, f.sted_navn),
  levering: f.levering,
  produkter: f.produkter,
  farger: f.farger,
  blomster,
  budsjett: f.budsjett,
  tekst: f.tekst,
  usproytet: f.usproytet,
  navn: f.navn,
  epost: f.epost,
  telefon: f.telefon,
})

// Kopi av slektnavn i src/workflows/foresporsel/send.ts, som ikke er eksportert.
async function slektnavn(container: MedusaContainer, handles: string[], sprak: string) {
  const ekte = handles.filter((handle) => handle !== OVERRASK)
  if (!ekte.length) {
    return handles
  }
  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({ entity: "planteslekt", fields: ["handle", "navn"], filters: { handle: ekte } }, { locale: locale(sprak) })
  const navn = new Map(data.map((slekt) => [slekt.handle, slekt.navn]))
  return handles.map((handle) => navn.get(handle) ?? handle)
}

// Samtalen i innboksen som hører til én mottaker av forespørselen.
const samtaleFor = async (h: Hjelp, mottaker_id: string) =>
  (
    await h.sql<{ id: string; nokkel: string }>(
      "select id, nokkel from samtale where type = 'foresporsel' and kontekst_id = ? and deleted_at is null",
      [mottaker_id]
    )
  )[0]

export const scener: Scene[] = [
  {
    id: "konto-nytt-passord",
    navn: "Nytt passord",
    gruppe: "kunden",
    nar: "Når kunden har bedt om nytt passord på innloggingssiden.",
    fil: "subscribers/glemt-passord.ts",
    kjor: async (container, h) => {
      const [kunde] = await h.sql<{ email: string }>("select email from customer where has_account and deleted_at is null order by created_at limit 1")
      await glemtPassord({
        event: { name: "auth.password_reset", data: { entity_id: kunde.email, token: "prøvenøkkel", actor_type: "customer" } },
        container,
        pluginOptions: {},
      } as Parameters<typeof glemtPassord>[0])
    },
  },
  {
    id: "konto-nytt-passord-admin",
    navn: "Nytt passord til admin",
    gruppe: "marte",
    nar: "Når en administrator har bedt om nytt passord på innloggingen til Medusa-admin.",
    fil: "subscribers/glemt-passord.ts",
    kjor: async (container, h) => {
      const [bruker] = await h.sql<{ email: string }>("select email from \"user\" where deleted_at is null order by created_at limit 1")
      await glemtPassord({
        event: { name: "auth.password_reset", data: { entity_id: bruker.email, token: "prøvenøkkel", actor_type: "user" } },
        container,
        pluginOptions: {},
      } as Parameters<typeof glemtPassord>[0])
    },
  },
  {
    id: "konto-innloggingslenke",
    navn: "Logg inn med lenke",
    gruppe: "kunden",
    nar: "Når noen har bedt om en lenke for å logge inn uten passord på innloggingssiden.",
    fil: "lib/epost/innlogging.ts",
    kjor: async (container, h) => {
      // Samme kall som send-innloggingslenke i src/workflows/konto/innlogging.ts, med en nøkkel som aldri er lagret,
      // så lenken i oversikten ikke logger noen inn.
      const [kunde] = await h.sql<{ email: string }>("select email from customer where has_account and deleted_at is null order by created_at limit 1")
      await sendInnloggingslenke(container, { til: kunde.email, sprak: "nb", nokkel: "provenokkel" })
    },
  },
  {
    id: "konto-koble-varsler",
    navn: "Koble varslene til kontoen",
    gruppe: "kunden",
    nar: "Første gang kunden åpner varslene på Min side, eller trykker «Send på nytt» der.",
    fil: "workflows/folging/kobling.ts",
    kjor: async (container, h) => {
      const [kunde] = await h.sql<{ id: string }>(
        "select c.id from customer c where c.has_account and c.deleted_at is null and c.metadata->>'sprak' = 'nb' and not exists (select 1 from bonde_bonde_customer_customer l where l.customer_id = c.id) order by c.created_at limit 1"
      )
      // E-posten lages inne i steget, uten egen sendefunksjon. Koblingen lagres i minnet i stedet for i databasen,
      // så kjøringen ikke skriver noe. Lenken signeres likevel med den ekte koden.
      const tjeneste = folgingene(container)
      const ekte = { list: tjeneste.listKontokoblings, create: tjeneste.createKontokoblings }
      const lappet = tjeneste as unknown as Record<string, unknown>
      lappet.listKontokoblings = async () => []
      lappet.createKontokoblings = async (inn: { kunde_id: string; epost: string; sendt_at: Date }) => ({
        id: "kobl_01MAOVERSIKT00000000000000",
        bekreftet_at: null,
        ...inn,
      })
      try {
        await sendKoblingWorkflow(container).run({ input: { kunde_id: kunde.id, sprak: "nb", tving: true } })
      } finally {
        lappet.listKontokoblings = ekte.list
        lappet.createKontokoblings = ekte.create
      }
    },
  },
  {
    id: "konto-nye-meldinger-kunde",
    navn: "Nye meldinger fra bonden",
    gruppe: "kunden",
    nar: "Når bonden har skrevet i en samtale og kunden ikke har lest det, høyst én gang i kvarteret.",
    fil: "lib/epost/samtale.ts",
    kjor: async (container, h) => {
      const [s] = await h.sql<Samtalerad & { ulest_kunde: number }>(
        `select ${SAMTALEFELT}, ulest_kunde from samtale where ulest_kunde > 0 and kunde_sprak = 'nb' and deleted_at is null order by ulest_kunde desc, created_at limit 1`
      )
      const bonde = (await lesBondeTilSamtale(container, s.bonde_id))!
      // Samme kall som src/workflows/samtale/varsle.ts gjør for kunden.
      await sendNyeMeldinger(container, {
        til: [s.kunde_epost],
        sprak: s.kunde_sprak,
        fra: bonde.merke,
        emne: s.emne,
        meldinger: await nyeMeldinger(h, s.id, "bonde", s.ulest_kunde),
        lenke: kundelenke(container, s.nokkel),
        bonde: bonde.handle,
      })
    },
  },
  {
    id: "konto-nye-meldinger-bonde",
    navn: "Nye meldinger fra kunden",
    gruppe: "bonden",
    nar: "Når en kunde har skrevet til bonden (også første melding fra «Ta kontakt»), høyst én gang i kvarteret.",
    fil: "lib/epost/samtale.ts",
    kjor: async (container, h) => {
      const [s] = await h.sql<Samtalerad & { ulest_bonde: number }>(
        `select ${SAMTALEFELT}, ulest_bonde from samtale where type = 'kontakt' and ulest_bonde > 0 and kunde_sprak = 'nb' and deleted_at is null order by ulest_bonde desc, created_at limit 1`
      )
      const bonde = (await lesBondeTilSamtale(container, s.bonde_id))!
      // Samme kall som src/workflows/samtale/varsle.ts gjør for bonden.
      await sendNyeMeldinger(container, {
        til: bonde.eposter,
        sprak: bonde.sprak,
        fra: s.kunde_navn,
        emne: s.emne,
        meldinger: await nyeMeldinger(h, s.id, "kunde", s.ulest_bonde),
        lenke: bondelenke(container, s.id),
      })
    },
  },
  {
    id: "konto-kontaktkvittering",
    navn: "Kvittering for melding til bonden",
    gruppe: "kunden",
    nar: "Rett etter at kunden har sendt en melding med «Ta kontakt» på bondens side.",
    fil: "lib/epost/samtale.ts",
    kjor: async (container, h) => {
      const [s] = await h.sql<Samtalerad>(
        `select ${SAMTALEFELT} from samtale where type = 'kontakt' and kunde_sprak = 'nb' and deleted_at is null order by created_at limit 1`
      )
      const bonde = (await lesBondeTilSamtale(container, s.bonde_id))!
      // Samme kall som send-kontaktvarsler i src/workflows/bondeside/kontakt.ts.
      await sendKontaktkvittering(container, {
        til: s.kunde_epost,
        sprak: s.kunde_sprak,
        merke: bonde.merke,
        lenke: kundelenke(container, s.nokkel),
        bonde: bonde.handle,
      })
    },
  },
  {
    id: "konto-meldt-samtale",
    navn: "Samtale meldt inn",
    gruppe: "marte",
    nar: "Når en bonde eller en kunde melder inn en samtale fordi den bryter reglene.",
    fil: "lib/epost/samtale.ts",
    kjor: async (container, h) => {
      const [s] = await h.sql<Samtalerad>(
        `select ${SAMTALEFELT} from samtale where type = 'ordre' and kunde_sprak = 'nb' and deleted_at is null order by created_at limit 1`
      )
      const bonde = await lesBondeTilSamtale(container, s.bonde_id)
      // Ingen samtale i testdataene er meldt inn. Grunnen er den bonden ville skrevet i skjemaet.
      await sendMeldtSamtaleTilAdmin(container, {
        samtale_id: s.id,
        av: "bonde",
        merke: bonde?.merke ?? "",
        navn: s.kunde_navn,
        emne: s.emne,
        grunn: "Kunden ber meg betale tilbake utenom butikken, og skriver stygt når jeg sier nei.",
      })
    },
  },
  {
    id: "konto-foresporsel-bonde",
    navn: "Ny forespørsel",
    gruppe: "bonden",
    nar: "Når en kunde har sendt en forespørsel fra /foresporsel og valgt denne bonden.",
    fil: "workflows/foresporsel/send.ts",
    mal: "foresporsel til bonden",
    kjor: async (container, h) => {
      // Arbeidsflyten lagrer forespørselen før den sender. Her leses en som finnes, og e-posten til den første bonden
      // sendes med det samme kallet som send-foresporsel-eposter.
      const { f, mottakere } = await forsteForesporsel(h)
      const mottaker = mottakere[0]
      const { data } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "bonde",
        fields: ["id", "merke", "epost", "sprak", "customers.email"],
        filters: { id: mottaker.bonde_id },
      })
      const bonde = data[0]
      const til = bonde.epost ? [bonde.epost] : (bonde.customers ?? []).flatMap((k) => (k?.email ? [k.email] : []))
      const samtale = await samtaleFor(h, mottaker.id)
      const epost = tilBonde(
        bonde.sprak,
        innhold(f, await slektnavn(container, f.blomster, bonde.sprak)),
        mottakere.length - 1,
        samtale ? bondelenke(container, samtale.id) : butikkLenke(container, "/admin/innboks")
      )
      await sendEpost(container, "foresporsel til bonden", { til, ...epost, ingenSvar: true })
    },
  },
  {
    id: "konto-foresporsel-kvittering",
    navn: "Kvittering for forespørsel",
    gruppe: "kunden",
    nar: "Rett etter at kunden har sendt en forespørsel fra /foresporsel.",
    fil: "workflows/foresporsel/send.ts",
    mal: "foresporsel-kvittering",
    kjor: async (container, h) => {
      const { f, mottakere } = await forsteForesporsel(h)
      const { data: bonder } = await container.resolve(ContainerRegistrationKeys.QUERY).graph({
        entity: "bonde",
        fields: ["id", "merke"],
        filters: { id: mottakere.map((m) => m.bonde_id) },
      })
      const navnene = []
      for (const m of mottakere) {
        const bonde = bonder.find((b) => b.id === m.bonde_id)
        const samtale = await samtaleFor(h, m.id)
        if (bonde) {
          navnene.push({ merke: bonde.merke, lenke: samtale ? kundelenke(container, samtale.nokkel) : null })
        }
      }
      const svar = kvittering(
        f.sprak,
        innhold(f, await slektnavn(container, f.blomster, f.sprak)),
        navnene,
        butikkLenke(container, "/foresporsel")
      )
      await sendEpost(container, "foresporsel-kvittering", { til: [f.epost], ...svar, ingenSvar: true })
    },
  },
  {
    id: "konto-foresporsel-avslag",
    navn: "Bonden kan ikke ta forespørselen",
    gruppe: "kunden",
    nar: "Når en bonde avslår forespørselen i innboksen sin.",
    fil: "workflows/foresporsel/status.ts",
    kjor: async (container, h) => {
      // Avslagene i testdataene er på svensk. Kari Testesens forespørsel og bonden med egen side (Testgården)
      // gir den norske. Samme kall som send-avslag, uten å endre statusen.
      const { f, mottakere } = await forsteForesporsel(h)
      const [{ id: bonde_id }] = await h.sql<{ id: string }>(
        "select b.id from bonde b join bondeside s on s.bonde_id = b.id where b.id = any(string_to_array(?, ',')) order by b.created_at limit 1",
        [mottakere.map((m) => m.bonde_id).join(",")]
      )
      const bonde = (await lesBondetema(container, { id: bonde_id }))!
      const epost = avslag(f.sprak, bonde.tema, bonde.merke, butikkLenke(container, "/foresporsel"))
      await sendEpost(container, "foresporsel-avslag", {
        til: [f.epost],
        ...epost,
        avsendernavn: tekst(f.sprak, "epost.folg.fra", { merke: bonde.merke }),
        ingenSvar: true,
      })
    },
  },
]
