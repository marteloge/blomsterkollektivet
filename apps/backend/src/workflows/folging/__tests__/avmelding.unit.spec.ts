/// <reference types="jest" />
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { MedusaContainer } from "@medusajs/framework/types"
import { FOLGING_MODULE } from "../../../modules/folging"
import {
  angring,
  bruk,
  lesAvmelding,
  meldAvMedNokkel,
  valgEndringer,
  velgMedNokkel,
  type Stand,
} from "../avmelding"

// AVMELDINGSLENKEN (src/workflows/folging/avmelding.ts). Regelen: en lenke får bare endre det lenken gjelder, og bare
// angre det den selv har gjort. Først regelen for «Angre» alene, så valgene med rader i minnet i stedet for databasen.
// Alt annet er den ekte koden. Det som ikke er dekket: spørringene mot Postgres selv.

const NA = new Date("2027-01-06T09:00:00Z")
const BONDE = { id: "folg_bonde", mal_type: "bonde" }

const stand = (endring: Partial<Stand["abonnent"]> = {}, folginger: Stand["folginger"] = {}): Stand => ({
  abonnent: { takt: "straks", pause_til: null, stoppet_at: null, sperret_at: null, ...endring },
  folginger: { folg_bonde: { valg: ["dropp", "frist", "hendelser"], avsluttet_at: null }, ...folginger },
})

describe("Angre setter bare tilbake det som fortsatt har verdien valget satte", () => {
  it("setter tilbake et felt ingen har rørt siden", () => {
    const fra = stand()
    const endringer = valgEndringer("bare_dropp", fra, [BONDE], NA)
    expect(bruk(bruk(fra, endringer), angring(endringer, bruk(fra, endringer)))).toEqual(fra)
  })

  it("lar pause og takt stå når de er endret et annet sted etter valget", () => {
    const fra = stand()
    const endringer = valgEndringer("pause", fra, [BONDE], NA)
    const etterpa = bruk(bruk(fra, endringer), [
      { folging_id: null, felt: "pause_til", for: null, etter: "2027-02-20T09:00:00.000Z" },
      { folging_id: null, felt: "takt", for: "straks", etter: "uke" },
    ])
    expect(angring(endringer, etterpa)).toEqual([])
  })

  it("setter et felt valget endret to ganger tilbake til verdien fra før det første", () => {
    const fra = stand({}, { folg_bonde: { valg: ["dropp"], avsluttet_at: "2026-12-01T10:00:00.000Z" } })
    const mildt = valgEndringer("uke", fra, [BONDE], NA)
    const av = valgEndringer("av", bruk(fra, mildt), [BONDE], NA)
    const na = bruk(bruk(fra, mildt), av)
    expect(bruk(na, angring([...mildt, ...av], na))).toEqual(fra)
  })
})

describe("et mildt valg", () => {
  it("rører aldri stopp eller sperre", () => {
    for (const valg of ["bare_dropp", "uke", "pause"] as const) {
      const felt = valgEndringer(valg, stand({ stoppet_at: "2026-12-01T10:00:00.000Z" }), [BONDE], NA).map((e) => e.felt)
      expect(felt).not.toContain("stoppet_at")
      expect(felt).not.toContain("sperret_at")
    }
  })
})

// RADER I MINNET: én abonnent, følgingene og mottakerne, og samtykkene som skrives.
type Abonnent = {
  id: string
  epost: string
  sprak: string
  takt: "straks" | "uke"
  stoppet_at: Date | null
  pause_til: Date | null
  sperret_at: Date | null
  sperregrunn: string | null
  hvem: string | null
  hemmelighet: string
}
type Folging = { id: string; abonnent_id: string; mal_type: string; mal_id: string | null; valg: string[]; avsluttet_at: Date | null; kilde: string | null }
type Mottaker = {
  id: string
  nokkel: string
  abonnent_id: string
  utsending: { type: string }
  grunn: { folginger: { id: string; mal_type: string; mal_id: string | null }[] }
  folging_id: string | null
  avmeldt_at: Date | null
  etter_valg: string | null
  for_valg: unknown
}

function lagDb(endring: Partial<Abonnent> = {}) {
  const abonnent: Abonnent = {
    id: "abon_1",
    epost: "kari@example.com",
    sprak: "nb",
    takt: "straks",
    stoppet_at: null,
    pause_til: null,
    sperret_at: null,
    sperregrunn: null,
    hvem: null,
    hemmelighet: "hemmelig",
    ...endring,
  }
  const folginger: Folging[] = [
    { id: "folg_slekt", abonnent_id: abonnent.id, mal_type: "slekt", mal_id: "pslekt_1", valg: [], avsluttet_at: null, kilde: null },
    { id: "folg_nyhet", abonnent_id: abonnent.id, mal_type: "nyhetsbrev", mal_id: null, valg: [], avsluttet_at: null, kilde: null },
  ]
  const grunn = (f: Folging) => ({ id: f.id, mal_type: f.mal_type, mal_id: f.mal_id })
  const mottakere: Mottaker[] = [
    // Velkomsten til en som fulgte skabiosa og krysset av for nyhetsbrevet: lenken gjelder begge.
    { id: "mott_velkommen", nokkel: "velkommen", abonnent_id: abonnent.id, utsending: { type: "velkommen" }, grunn: { folginger: folginger.map(grunn) }, folging_id: "folg_slekt", avmeldt_at: null, etter_valg: null, for_valg: null },
    { id: "mott_a", nokkel: "a", abonnent_id: abonnent.id, utsending: { type: "dropp_apnet" }, grunn: { folginger: [grunn(folginger[0])] }, folging_id: "folg_slekt", avmeldt_at: null, etter_valg: null, for_valg: null },
    { id: "mott_b", nokkel: "b", abonnent_id: abonnent.id, utsending: { type: "dropp_apnet" }, grunn: { folginger: [grunn(folginger[0])] }, folging_id: "folg_slekt", avmeldt_at: null, etter_valg: null, for_valg: null },
  ]
  const samtykker: { ja: boolean; folging_id: string | null; tekst: string }[] = []
  const oppdater = <T extends { id: string }>(rader: T[]) => async (e: Partial<T> & { id: string }) =>
    Object.assign(rader.find((r) => r.id === e.id)!, e)
  const tjeneste = {
    // Kopier, som fra databasen.
    listMottakers: async ({ nokkel }: { nokkel: string }) =>
      mottakere.filter((m) => m.nokkel === nokkel).map((m) => ({ ...m, abonnent: { ...abonnent } })),
    listFolgings: async ({ id, abonnent_id }: { id?: string[]; abonnent_id: string }) =>
      folginger
        .filter((f) => (id ? id.includes(f.id) : f.abonnent_id === abonnent_id))
        .map((f) => ({ ...f, valg: [...f.valg] })),
    updateMottakers: oppdater(mottakere),
    updateFolgings: oppdater(folginger),
    updateAbonnents: async (e: Partial<Abonnent>) => Object.assign(abonnent, e),
    createSamtykkes: async (rad: { ja: boolean; folging_id: string | null; tekst: string }) => {
      samtykker.push(rad)
      return { id: `samt_${samtykker.length}` }
    },
  }
  const query = {
    graph: async ({ entity }: { entity: string }) =>
      entity === "planteslekt" ? { data: [{ id: "pslekt_1", handle: "scabiosa", navn: "Scabiosa", arter: [] }] } : { data: [] },
  }
  const tjenester: Record<string, unknown> = {
    [FOLGING_MODULE]: tjeneste,
    [ContainerRegistrationKeys.QUERY]: query,
    [ContainerRegistrationKeys.CONFIG_MODULE]: { projectConfig: { http: { cookieSecret: "test" } }, admin: {} },
  }
  const container = { resolve: (navn: string) => tjenester[navn] } as unknown as MedusaContainer
  const folging = (id: string) => folginger.find((f) => f.id === id)!
  return { container, abonnent, folging, samtykker }
}

describe("valgene med lenken", () => {
  it("avviser et mildt valg når adressen er stoppet et annet sted, og stoppet står", async () => {
    const stoppet = new Date("2026-12-01T10:00:00Z")
    const db = lagDb({ stoppet_at: stoppet })
    await expect(velgMedNokkel(db.container, "a", { valg: "uke" })).rejects.toThrow("Adressen får ingen e-post nå. Endre det i innstillingene.")
    expect(db.abonnent.stoppet_at).toBe(stoppet)
    expect(db.abonnent.takt).toBe("straks")
  })

  it("avviser et mildt valg når adressen er sperret", async () => {
    const db = lagDb({ sperret_at: new Date("2026-12-01T10:00:00Z") })
    await expect(velgMedNokkel(db.container, "a", { valg: "pause" })).rejects.toThrow("Adressen får ingen e-post nå. Endre det i innstillingene.")
    expect(db.abonnent.pause_til).toBeNull()
  })

  it("avviser et mildt valg etter «Meld av alt» på samme lenke, og «Angre» er veien tilbake", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "alt" })
    const stoppet = db.abonnent.stoppet_at
    expect(stoppet).not.toBeNull()
    const samtykker = db.samtykker.length
    await expect(velgMedNokkel(db.container, "a", { valg: "bare_dropp" })).rejects.toThrow("Adressen får ingen e-post nå")
    await expect(velgMedNokkel(db.container, "a", { valg: "uke" })).rejects.toThrow("Adressen får ingen e-post nå")
    expect(db.abonnent.stoppet_at).toBe(stoppet)
    expect(db.abonnent.takt).toBe("straks")
    expect(db.samtykker).toHaveLength(samtykker)
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    expect(db.abonnent.stoppet_at).toBeNull()
  })

  it("legger full avmelding oppå «Meld av alt» på samme lenke, og «Angre» tar ett lag om gangen", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "alt" })
    await velgMedNokkel(db.container, "a", { valg: "av" })
    expect(db.abonnent.stoppet_at).not.toBeNull()
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    const { tilstand, angre, sperre, avmeldt } = await lesAvmelding(db.container, "a")
    expect({ tilstand, angre, sperre, avmeldt }).toEqual({ tilstand: "alt", angre: true, sperre: "stoppet", avmeldt: true })
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    expect(db.abonnent.stoppet_at).toBeNull()
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    expect(db.folging("folg_slekt").avsluttet_at).toBeNull()
  })

  it("rører ikke nyhetsbrevet med et mildt valg på velkomstlenken", async () => {
    const db = lagDb()
    const avsluttet = new Date("2026-12-20T10:00:00Z")
    db.folging("folg_nyhet").avsluttet_at = avsluttet
    await velgMedNokkel(db.container, "velkommen", { valg: "uke" })
    expect(db.folging("folg_nyhet").avsluttet_at).toBe(avsluttet)
    expect(db.abonnent.takt).toBe("uke")
  })

  it("melder av begge på velkomstlenken, og Angre åpner begge igjen", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "velkommen", { valg: "av" })
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    expect(db.folging("folg_nyhet").avsluttet_at).not.toBeNull()
    expect(db.samtykker.map((s) => s.tekst)).toContain("Meldt av nyhetsbrevet med lenken i en e-post.")
    await velgMedNokkel(db.container, "velkommen", { valg: "angre" })
    expect(db.folging("folg_slekt").avsluttet_at).toBeNull()
    expect(db.folging("folg_nyhet").avsluttet_at).toBeNull()
  })

  it("lar pausen fra lenke B stå når «uke» på lenke A angres", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "uke" })
    await velgMedNokkel(db.container, "b", { valg: "pause" })
    const pause = db.abonnent.pause_til
    expect(pause).not.toBeNull()
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    expect(db.abonnent.takt).toBe("straks")
    expect(db.abonnent.pause_til).toEqual(pause)
  })

  it("lar pause og takt stå når de er endret i innstillingene etter valget", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "pause" })
    const ny = new Date("2027-03-01T09:00:00Z")
    Object.assign(db.abonnent, { pause_til: ny, takt: "uke" })
    // Pausen er ikke lenger den lenken satte, så det er ingenting å angre.
    await expect(velgMedNokkel(db.container, "a", { valg: "angre" })).rejects.toThrow("Det er ingenting å angre")
    expect(db.abonnent.pause_til).toBe(ny)
    expect(db.abonnent.takt).toBe("uke")
  })

  it("«Meld av alt» legges oppå full avmelding, og «Angre» tar stoppet først, så avmeldingen", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "av" })
    await velgMedNokkel(db.container, "a", { valg: "alt" })
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    expect(db.abonnent.stoppet_at).not.toBeNull()
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    expect(db.abonnent.stoppet_at).toBeNull()
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    const { tilstand, angre } = await lesAvmelding(db.container, "a")
    expect({ tilstand, angre }).toEqual({ tilstand: "av", angre: true })
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    expect(db.folging("folg_slekt").avsluttet_at).toBeNull()
  })
})

describe("det den tredje gjennomgangen fant", () => {
  it("et trykk på «Angre» over et stopp opphever ikke et nei fra e-postprogrammets knapp", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "alt" })
    await meldAvMedNokkel(db.container, "a", false)
    const forAngre = await lesAvmelding(db.container, "a")
    expect({ tilstand: forAngre.tilstand, angre: forAngre.angre, avmeldt: forAngre.avmeldt }).toEqual({
      tilstand: "alt",
      angre: true,
      avmeldt: true,
    })
    const ja = db.samtykker.filter((s) => s.ja).length
    await velgMedNokkel(db.container, "a", { valg: "angre" })
    // Bare stoppet er opphevet. Bonden er fortsatt meldt av, og siden viser det.
    expect(db.abonnent.stoppet_at).toBeNull()
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    expect(db.samtykker.filter((s) => s.ja && s.folging_id === "folg_slekt").length).toBe(0)
    expect(db.samtykker.filter((s) => s.ja).length).toBe(ja + 1)
    const etter = await lesAvmelding(db.container, "a")
    expect({ tilstand: etter.tilstand, angre: etter.angre }).toEqual({ tilstand: "av", angre: true })
  })

  it("«Angre» gir samme resultat for nyhetsbrevet uansett rekkefølge", async () => {
    // Velkomsten her gjelder en plante og nyhetsbrevet. «uke» er et mildt valg som finnes for planten.
    for (const rekke of [["av", "uke"], ["av", "uke", "av"]] as const) {
      const db = lagDb()
      for (const valg of rekke) {
        await velgMedNokkel(db.container, "velkommen", { valg })
      }
      await velgMedNokkel(db.container, "velkommen", { valg: "angre" })
      expect(db.folging("folg_nyhet").avsluttet_at).toBeNull()
      expect(db.folging("folg_slekt").avsluttet_at).toBeNull()
    }
  })
})

describe("det den andre gjennomgangen fant", () => {
  const side = async (db: ReturnType<typeof lagDb>, nokkel: string) => {
    const { tilstand, angre, sperre } = await lesAvmelding(db.container, nokkel)
    return { tilstand, angre, sperre }
  }

  it("et mildt valg etter full avmelding på velkomstlenken melder henne ikke på nyhetsbrevet igjen", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "velkommen", { valg: "av" })
    const forMildt = db.samtykker.length
    await velgMedNokkel(db.container, "velkommen", { valg: "uke" })
    expect(db.folging("folg_slekt").avsluttet_at).toBeNull()
    expect(db.folging("folg_nyhet").avsluttet_at).not.toBeNull()
    // Bare hovedfølgingen fikk et ja.
    expect(db.samtykker.slice(forMildt).filter((s) => s.ja).map((s) => s.folging_id)).toEqual(["folg_slekt"])
    // «Angre» setter tilbake alt lenken har gjort, også neiet til nyhetsbrevet.
    await velgMedNokkel(db.container, "velkommen", { valg: "angre" })
    expect(db.folging("folg_nyhet").avsluttet_at).toBeNull()
    expect(db.abonnent.takt).toBe("straks")
  })

  it("viser «av» uten «Angre» når følgingen er avsluttet et annet sted etter et mildt valg", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "uke" })
    db.folging("folg_slekt").avsluttet_at = new Date("2027-01-07T10:00:00Z")
    expect(await side(db, "a")).toEqual({ tilstand: "av", angre: false, sperre: null })
    await expect(velgMedNokkel(db.container, "a", { valg: "angre" })).rejects.toThrow("Det er ingenting å angre")
    expect(db.abonnent.takt).toBe("uke")
  })

  it("avviser «angre» på en sperret adresse", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "av" })
    db.abonnent.sperret_at = new Date("2027-01-07T10:00:00Z")
    const samtykker = db.samtykker.length
    await expect(velgMedNokkel(db.container, "a", { valg: "angre" })).rejects.toThrow("Det er ingenting å angre")
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    expect(db.samtykker).toHaveLength(samtykker)
  })

  it("følger hovedfølgingen når nyhetsbrevet er slått på igjen etter full avmelding", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "velkommen", { valg: "av" })
    db.folging("folg_nyhet").avsluttet_at = null
    expect(await side(db, "velkommen")).toEqual({ tilstand: "av", angre: true, sperre: null })
    await velgMedNokkel(db.container, "velkommen", { valg: "angre" })
    expect(db.folging("folg_slekt").avsluttet_at).toBeNull()
    expect(db.folging("folg_nyhet").avsluttet_at).toBeNull()
  })

  it("lar en stoppet adresse melde av med full avmelding, men ikke med et mildt valg", async () => {
    const stoppet = new Date("2026-12-01T10:00:00Z")
    const db = lagDb({ stoppet_at: stoppet })
    expect(await side(db, "a")).toEqual({ tilstand: "alt", angre: false, sperre: "stoppet" })
    await expect(velgMedNokkel(db.container, "a", { valg: "pause" })).rejects.toThrow("Adressen får ingen e-post nå")
    await velgMedNokkel(db.container, "a", { valg: "av" })
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    expect(db.abonnent.stoppet_at).toBe(stoppet)
    expect(await side(db, "a")).toEqual({ tilstand: "av", angre: true, sperre: "stoppet" })
  })
})

describe("e-postprogrammets knapp", () => {
  it("avslutter følgingen og lagrer et nei på en stoppet adresse, uten å røre takt, pause eller stopp", async () => {
    const stoppet = new Date("2026-12-01T10:00:00Z")
    const pause = new Date("2027-01-20T10:00:00Z")
    const db = lagDb({ stoppet_at: stoppet, pause_til: pause, takt: "uke" })
    await meldAvMedNokkel(db.container, "a", false)
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
    expect(db.samtykker).toEqual([
      expect.objectContaining({ ja: false, folging_id: "folg_slekt", tekst: "Meldt av Scabiosa med lenken i en e-post." }),
    ])
    expect(db.abonnent).toEqual(expect.objectContaining({ stoppet_at: stoppet, pause_til: pause, takt: "uke" }))
    // Et nytt trykk endrer ingenting.
    await meldAvMedNokkel(db.container, "a", false)
    expect(db.samtykker).toHaveLength(1)
  })

  it("rører ikke det hun valgte med lenken, som Angre kan ta tilbake", async () => {
    const db = lagDb()
    await velgMedNokkel(db.container, "a", { valg: "uke" })
    await meldAvMedNokkel(db.container, "a", false)
    expect(db.abonnent.takt).toBe("uke")
    expect(db.folging("folg_slekt").avsluttet_at).not.toBeNull()
  })
})
