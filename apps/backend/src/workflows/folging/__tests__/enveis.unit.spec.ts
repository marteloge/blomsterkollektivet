/// <reference types="jest" />
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import type { MedusaContainer } from "@medusajs/framework/types"
import { standardside } from "../../../lib/bonde"
import { BONDE_MODULE } from "../../../modules/bonde"
import { FOLGING_MODULE } from "../../../modules/folging"
import { sendVarsler } from "../send"

// E-POST ER ENVEIS (Marte 2026-12-28): e-posten til en følger om én bonde går i hennes navn, fra adressen som ikke tar
// imot svar, uten svaradresse, og med lenken til kontaktskjemaet hennes nederst. sendVarsler kjøres med en container
// der databasen er byttet ut med rader i minnet, som i ukesamling.unit.spec.ts.

const ONSDAG = new Date("2027-01-06T09:00:00Z") // kl. 10 norsk tid, utenfor de stille timene
const abonnent = {
  id: "abon_1",
  epost: "kari@example.com",
  sprak: "nb",
  takt: "straks",
  stoppet_at: null,
  pause_til: null,
  sperret_at: null,
  hemmelighet: "hemmelig",
}
const bonde = {
  id: "bonde_a",
  handle: "blomster-i-byen",
  merke: "Blomster i Byen",
  navn: "Marte",
  sted: "Stavanger",
  sprak: "nb",
  omtale: null,
  bilde: null,
  bilde_fokus: null,
}
const dropp = {
  id: "dropp_a",
  handle: "scoop",
  navn: "Scoop",
  ingress: "Tretten sorter",
  status: "apent",
  frist_at: "2027-01-31T22:59:59Z",
  stenger_at: null,
  sendes: "April 2027",
  frakt: 79,
  varer: [],
  bonde,
  medbonder: [],
}

function send(deler: { rekkefolge: string[]; skjult: string[] } | null) {
  const rader = [
    {
      id: "mott_a",
      abonnent_id: abonnent.id,
      abonnent,
      utsending: { type: "dropp_apnet", kilde_type: "dropp", kilde_id: dropp.id, bonde_id: bonde.id },
      grunn: { folginger: [{ id: "folg_a", mal_type: "bonde", mal_id: bonde.id }] },
      folging_id: "folg_a",
      status: "venter",
      planlagt_at: new Date("2027-01-06T08:00:00Z"),
      forsok: 0,
      nokkel: "nokkel_a",
    },
  ]
  const createNotifications = jest.fn(async (_: unknown) => ({ external_id: "re_1" }))
  const tjenester: Record<string, unknown> = {
    [FOLGING_MODULE]: {
      // Mottakerne som venter. Ingen har fått e-post fra bonden i dag (status «sendt»).
      listMottakers: async (filter: { status: string | string[] }) =>
        filter.status === "sendt" ? [] : rader.map((m) => ({ ...m })),
      listFolgings: async () => [
        { id: "folg_a", abonnent_id: abonnent.id, mal_type: "bonde", mal_id: bonde.id, valg: ["dropp"], avsluttet_at: null },
      ],
      updateMottakers: async () => undefined,
    },
    [ContainerRegistrationKeys.QUERY]: {
      graph: async ({ entity }: { entity: string }) => {
        if (entity === "dropp") {
          return { data: [dropp] }
        }
        if (entity === "bonde") {
          return { data: [bonde] }
        }
        throw new Error(`Uventet oppslag: ${entity}`)
      },
    },
    // Siden hennes: uten rad står standardsiden, som viser kontaktskjemaet.
    [BONDE_MODULE]: {
      listBondesides: async () => (deler ? [{ ...standardside(bonde), deler }] : []),
      listAbonnements: async () => [],
    },
    [ContainerRegistrationKeys.LOGGER]: {
      info: () => undefined,
      warn: (melding: string) => {
        throw new Error(melding)
      },
    },
    [ContainerRegistrationKeys.CONFIG_MODULE]: {
      projectConfig: { http: { cookieSecret: "test" } },
      admin: { storefrontUrl: "https://butikk.test", backendUrl: "https://api.test" },
    },
    [Modules.NOTIFICATION]: { createNotifications },
  }
  const container = {
    resolve: (navn: string) => {
      if (!(navn in tjenester)) {
        throw new Error(`Uventet tjeneste: ${navn}`)
      }
      return tjenester[navn]
    },
  } as unknown as MedusaContainer
  return { kjor: () => sendVarsler(container, { na: ONSDAG }), createNotifications }
}

type Varsel = { from?: string; content: { html: string; text: string }; provider_data: Record<string, unknown> }

describe("e-posten til en følger om én bonde", () => {
  const adresse = process.env.EPOST_INGEN_SVAR
  afterEach(() => {
    if (adresse === undefined) {
      delete process.env.EPOST_INGEN_SVAR
    } else {
      process.env.EPOST_INGEN_SVAR = adresse
    }
  })

  it("har ingen svaradresse, går fra adressen uten svar, og lenker til kontaktskjemaet", async () => {
    process.env.EPOST_INGEN_SVAR = "Blomsterkollektivet <ikke-svar@example.com>"
    const { kjor, createNotifications } = send(null)
    expect((await kjor()).sendt).toBe(1)
    const varsel = createNotifications.mock.calls[0][0] as Varsel
    expect(varsel.provider_data).not.toHaveProperty("reply_to")
    expect(varsel.provider_data.avsendernavn).toBe("Blomster i Byen via Blomsterkollektivet")
    expect(varsel.from).toBe("Blomsterkollektivet <ikke-svar@example.com>")
    const kontakt = "https://butikk.test/bonde/blomster-i-byen#kontakt"
    expect(varsel.content.text).toContain(
      `Svarer du på denne e-posten, kommer svaret ikke fram. Skriv til Blomster i Byen (${kontakt})`
    )
    expect(varsel.content.html).toContain(`href="${kontakt}"`)
  })

  it("har bare setningen når kontaktskjemaet er skjult på siden hennes", async () => {
    const { kjor, createNotifications } = send({ rekkefolge: ["om", "kontakt"], skjult: ["kontakt"] })
    expect((await kjor()).sendt).toBe(1)
    const varsel = createNotifications.mock.calls[0][0] as Varsel
    expect(varsel.provider_data).not.toHaveProperty("reply_to")
    expect(varsel.content.text).toContain("Svarer du på denne e-posten, kommer svaret ikke fram.")
    expect(varsel.content.text).not.toContain("#kontakt")
  })
})
