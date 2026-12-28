/// <reference types="jest" />
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import type { MedusaContainer } from "@medusajs/framework/types"
import { nesteMandag } from "../../../lib/folging"
import { tekst } from "../../../lib/tekster"
import { BONDE_MODULE } from "../../../modules/bonde"
import { FOLGING_MODULE } from "../../../modules/folging"
import { sendVarsler } from "../send"

// UKESAMLINGEN (takt «uke» i src/workflows/folging/send.ts): det nye utsettes til neste mandag kl. 08 norsk tid, og
// sendes da som én e-post. En påminnelse om en frist som er passert når mandagen kommer, hoppes over.
// sendVarsler kjøres med en container der databasen er byttet ut med rader i minnet. Alt annet er den ekte koden:
// reglene, utsettelsen, oppslagene og e-posten som lages. Det som ikke er dekket: spørringene mot Postgres selv.

const ONSDAG = new Date("2027-01-06T09:00:00Z") // onsdag 6. januar kl. 10 norsk tid
const SONDAG = new Date("2027-01-10T12:00:00Z")
const MANDAG = new Date("2027-01-11T07:00:00Z") // mandag 11. januar kl. 08 norsk tid
const FRIST = "2027-01-09T22:59:59Z" // lørdag

const abonnent = {
  id: "abon_1",
  epost: "kari@example.com",
  sprak: "nb",
  takt: "uke",
  stoppet_at: null,
  pause_til: null,
  sperret_at: null,
  hemmelighet: "hemmelig",
}
const bonde = (id: string, merke: string) => ({ id, handle: id, merke, navn: "Marte", sted: "Stavanger" })
const BONDER = [bonde("bonde_a", "Blomster i Byen"), bonde("bonde_b", "Blom i Vase")]
const dropp = (id: string, b: (typeof BONDER)[number]) => ({
  id,
  handle: id,
  navn: `Dropp ${id}`,
  ingress: "Tretten sorter",
  status: "apent",
  frist_at: FRIST,
  stenger_at: null,
  sendes: "April 2027",
  frakt: 79,
  varer: [],
  bonde: b,
  medbonder: [],
})
const DROPP = [dropp("dropp_a", BONDER[0]), dropp("dropp_b", BONDER[1])]
const FOLGINGER = BONDER.map((b) => ({
  id: `folg_${b.id}`,
  abonnent_id: abonnent.id,
  mal_type: "bonde",
  mal_id: b.id,
  valg: ["dropp", "frist", "hendelser"],
  avsluttet_at: null,
}))

type Rad = {
  id: string
  abonnent_id: string
  abonnent: typeof abonnent
  utsending: { type: string; kilde_type: string; kilde_id: string; bonde_id: string }
  grunn: { folginger: { id: string; mal_type: string; mal_id: string }[] }
  folging_id: string
  status: string
  planlagt_at: Date
  forsok: number
  nokkel: string
  merknad?: string | null
  resend_id?: string | null
}

const mottaker = (id: string, type: string, dropp_id: string, b: (typeof BONDER)[number]): Rad => ({
  id,
  abonnent_id: abonnent.id,
  abonnent,
  utsending: { type, kilde_type: "dropp", kilde_id: dropp_id, bonde_id: b.id },
  grunn: { folginger: [{ id: `folg_${b.id}`, mal_type: "bonde", mal_id: b.id }] },
  folging_id: `folg_${b.id}`,
  status: "venter",
  planlagt_at: new Date("2027-01-06T08:00:00Z"),
  forsok: 0,
  nokkel: `nokkel_${id}`,
})

const ider = (verdi: unknown) => (Array.isArray(verdi) ? verdi : [verdi])

function lagContainer(rader: Rad[]) {
  const createNotifications = jest.fn(async (_: unknown) => ({ external_id: "re_1" }))
  const folging = {
    // Kopier, som fra databasen: en endring etterpå endrer ikke radene sendingen allerede har lest.
    listMottakers: async (filter: { id?: string[]; status: string[]; planlagt_at?: { $lte: Date } }) =>
      rader
        .filter((m) =>
          filter.id
            ? filter.id.includes(m.id) && filter.status.includes(m.status)
            : filter.status.includes(m.status) && m.planlagt_at <= filter.planlagt_at!.$lte
        )
        .map((m) => ({ ...m })),
    listFolgings: async () => FOLGINGER,
    updateMottakers: async (endring: Partial<Rad> & { id: string } | (Partial<Rad> & { id: string })[]) => {
      for (const e of ider(endring) as (Partial<Rad> & { id: string })[]) {
        Object.assign(rader.find((m) => m.id === e.id)!, e)
      }
    },
  }
  const query = {
    graph: async ({ entity, fields, filters }: { entity: string; fields: string[]; filters: { id: unknown } }) => {
      if (entity === "dropp") {
        // Hvem som har bestilt i droppet: ingen.
        if (fields.some((f) => f.startsWith("orders."))) {
          return { data: [{ orders: [] }] }
        }
        return { data: DROPP.filter((d) => ider(filters.id).includes(d.id)) }
      }
      if (entity === "bonde") {
        return { data: BONDER.filter((b) => ider(filters.id).includes(b.id)) }
      }
      throw new Error(`Uventet oppslag: ${entity}`)
    },
  }
  const tjenester: Record<string, unknown> = {
    [FOLGING_MODULE]: folging,
    [ContainerRegistrationKeys.QUERY]: query,
    [ContainerRegistrationKeys.LOGGER]: { info: () => undefined, warn: () => undefined },
    [ContainerRegistrationKeys.CONFIG_MODULE]: {
      projectConfig: { http: { cookieSecret: "test" } },
      admin: { storefrontUrl: "https://butikk.test", backendUrl: "https://api.test" },
    },
    [Modules.NOTIFICATION]: { createNotifications },
    // Bondemodulen trengs bare for hendelser, som ikke er med her.
    [BONDE_MODULE]: {},
  }
  const container = {
    resolve: (navn: string) => {
      if (!(navn in tjenester)) {
        throw new Error(`Uventet tjeneste: ${navn}`)
      }
      return tjenester[navn]
    },
  } as unknown as MedusaContainer
  return { container, createNotifications }
}

describe("ukesamlingen", () => {
  it("utsetter det nye til mandag kl. 08, sender det samlet, og hopper over en frist som er passert", async () => {
    const rader = [
      mottaker("mott_a", "dropp_apnet", "dropp_a", BONDER[0]),
      mottaker("mott_b", "dropp_apnet", "dropp_b", BONDER[1]),
      mottaker("mott_frist", "frist_snart", "dropp_a", BONDER[0]),
    ]
    const { container, createNotifications } = lagContainer(rader)

    // Onsdag: ingenting sendes, alt venter til mandag morgen.
    expect(await sendVarsler(container, { na: ONSDAG })).toEqual({ sendt: 0, samlet: 3, hoppet_over: 0, feilet: 0 })
    expect(createNotifications).not.toHaveBeenCalled()
    for (const m of rader) {
      expect(m.status).toBe("samlet")
      expect(m.planlagt_at.toISOString()).toBe("2027-01-11T07:00:00.000Z")
    }

    // Søndag: ikke mandag ennå.
    expect(await sendVarsler(container, { na: SONDAG })).toEqual({ sendt: 0, samlet: 0, hoppet_over: 0, feilet: 0 })
    expect(createNotifications).not.toHaveBeenCalled()

    // Mandag kl. 08: én e-post med begge droppene. Fristen var lørdag.
    expect(await sendVarsler(container, { na: MANDAG })).toEqual({ sendt: 2, samlet: 0, hoppet_over: 1, feilet: 0 })
    expect(createNotifications).toHaveBeenCalledTimes(1)
    const epost = createNotifications.mock.calls[0][0] as {
      to: string
      content: { subject: string; text: string }
      provider_data: { headers: Record<string, string> }
    }
    expect(epost.to).toBe("kari@example.com")
    expect(epost.content.subject).toBe(tekst("nb", "epost.folg.samlet.emneUke"))
    expect(epost.content.text).toContain("Dropp dropp_a")
    expect(epost.content.text).toContain("Dropp dropp_b")
    // En ukesamling om flere bønder: e-postprogrammets avmeldingsknapp stopper all e-post.
    expect(epost.provider_data.headers["List-Unsubscribe"]).toBe("<https://api.test/varsler/av/nokkel_mott_a?alt=1>")
    expect(rader.map((m) => [m.id, m.status, m.resend_id ?? null])).toEqual([
      ["mott_a", "sendt", "re_1"],
      ["mott_b", "sendt", "re_1"],
      ["mott_frist", "hoppet_over", null],
    ])
    expect(rader[2].merknad).toBe("Fristen er passert")
  })
})

describe("nesteMandag", () => {
  it("er mandag kl. 08 norsk tid, også om sommeren, og samme mandag før kl. 08", () => {
    expect(nesteMandag(ONSDAG).toISOString()).toBe("2027-01-11T07:00:00.000Z")
    expect(nesteMandag(new Date("2027-01-11T06:59:00Z")).toISOString()).toBe("2027-01-11T07:00:00.000Z")
    expect(nesteMandag(MANDAG).toISOString()).toBe("2027-01-18T07:00:00.000Z")
    expect(nesteMandag(new Date("2027-06-09T10:00:00Z")).toISOString()).toBe("2027-06-14T06:00:00.000Z")
  })
})
