import { leveringSkjema } from "../../workflows/kasse/skjema"
import { aktiveIDroppet, type Hentested, kanMerke, merkingsfeil, type Merking, rolleForOrdre } from "../hentested"

// Reglene for «Hent selv» som en kunde eller bonde merker: hvem som kan merke en bestilling klar og hentet, i hvilken
// rekkefølge, hvilke hentesteder kunden får velge, og at kassen godtar henting uten adresse, men ikke sending.

const sted = (bonde_id: string, dropp_id = "dropp_1", aktiv = true): Hentested => ({
  id: `hsted_${bonde_id}`,
  dropp_id,
  bonde_id,
  navn: bonde_id,
  adresse: "Storgata 1",
  postnummer: "4006",
  poststed: "Stavanger",
  merknad: null,
  aktiv,
})

const bestilling = (hentested_bonde: string | null, o: { medbonder?: string[]; dropp?: string; stedsdropp?: string } = {}) => ({
  hovedbonde_id: "bonde_hoved",
  ordre_dropp_id: o.dropp ?? "dropp_1",
  medbonder: o.medbonder ?? ["bonde_med"],
  sted: hentested_bonde ? sted(hentested_bonde, o.stedsdropp ?? "dropp_1") : null,
})

const merk = (b: ReturnType<typeof bestilling>, bonde_id: string, ny: Merking) => {
  const rolle = rolleForOrdre(b, bonde_id)
  return !!rolle && kanMerke(rolle, ny, !!b.sted)
}

describe("hvem som kan sette «Klar til henting» og «Hentet»", () => {
  it("hovedbonden kan merke alle bestillingene i droppet sitt", () => {
    expect(merk(bestilling("bonde_med"), "bonde_hoved", "sendt")).toBe(true)
    expect(merk(bestilling("bonde_med"), "bonde_hoved", "hentet")).toBe(true)
    expect(merk(bestilling("bonde_med"), "bonde_hoved", "pakket")).toBe(true)
    expect(merk(bestilling("bonde_hoved"), "bonde_hoved", "sendt")).toBe(true)
  })

  it("bonden på hentestedet kan merke det som hentes hos henne som klar og hentet, men ikke pakke det", () => {
    expect(merk(bestilling("bonde_med"), "bonde_med", "sendt")).toBe(true)
    expect(merk(bestilling("bonde_med"), "bonde_med", "hentet")).toBe(true)
    expect(merk(bestilling("bonde_med"), "bonde_med", "pakket")).toBe(false)
  })

  it("bonden på et hentested har ingen tilgang til det som hentes et annet sted, eller som sendes", () => {
    expect(rolleForOrdre(bestilling("bonde_hoved"), "bonde_med")).toBeNull()
    expect(rolleForOrdre(bestilling(null), "bonde_med")).toBeNull()
    expect(rolleForOrdre(bestilling("bonde_med"), "bonde_fremmed")).toBeNull()
  })

  it("en medbonde som er tatt ut av droppet, mister tilgangen til det som skulle hentes hos henne", () => {
    expect(rolleForOrdre(bestilling("bonde_med", { medbonder: [] }), "bonde_med")).toBeNull()
  })

  it("et hentested fra et annet dropp gir ingen tilgang til ordren", () => {
    expect(rolleForOrdre(bestilling("bonde_med", { stedsdropp: "dropp_2" }), "bonde_med")).toBeNull()
  })

  it("en bestilling som sendes, kan ikke merkes som hentet", () => {
    expect(merk(bestilling(null), "bonde_hoved", "hentet")).toBe(false)
    expect(merk(bestilling(null), "bonde_hoved", "sendt")).toBe(true)
  })
})

describe("rekkefølgen på statusene", () => {
  const feil = (rolle: "hovedbonde" | "hentested", ny: Merking, status: string, hentet_at: string | null = null, henting = true) =>
    merkingsfeil({ rolle, ny, henting, status, hentet_at })

  it("«Hentet» før «Klar til henting» nektes", () => {
    expect(feil("hovedbonde", "hentet", "betalt")).toBe("feil.ordre.kanIkkeHentes")
    expect(feil("hovedbonde", "hentet", "pakket")).toBe("feil.ordre.kanIkkeHentes")
    expect(feil("hovedbonde", "hentet", "sendt")).toBeNull()
  })

  it("«Hentet» to ganger nektes", () => {
    expect(feil("hentested", "hentet", "sendt", "2027-04-02T10:00:00.000Z")).toBe("feil.ordre.kanIkkeHentes")
  })

  it("medbonden kan ikke merke klar før hovedbonden har pakket", () => {
    expect(feil("hentested", "sendt", "betalt")).toBe("feil.ordre.ikkePakket")
    expect(feil("hentested", "sendt", "pakket")).toBeNull()
    expect(feil("hovedbonde", "sendt", "betalt")).toBeNull()
  })

  it("klar to ganger, eller på en refundert bestilling, nektes", () => {
    expect(feil("hovedbonde", "sendt", "sendt")).toBe("feil.ordre.kanIkkeKlar")
    expect(feil("hovedbonde", "sendt", "refundert")).toBe("feil.ordre.kanIkkeKlar")
    expect(feil("hovedbonde", "sendt", "sendt", null, false)).toBe("feil.ordre.kanIkkeSendes")
  })
})

describe("hentestedene kunden kan velge", () => {
  const godkjente = new Set(["bonde_hoved", "bonde_med"])
  const steder = [sted("bonde_hoved"), sted("bonde_med"), sted("bonde_ute"), sted("bonde_av", "dropp_1", false)]

  it("bare slåtte på steder hos hovedbonden og medbønder som fortsatt er med", () => {
    const valg = aktiveIDroppet(steder, { hovedbonde_id: "bonde_hoved", medbonder: ["bonde_med", "bonde_av"], godkjente })
    expect(valg.map((h) => h.bonde_id)).toEqual(["bonde_hoved", "bonde_med"])
  })

  it("en medbonde som er tatt ut av droppet, er ikke med", () => {
    const valg = aktiveIDroppet(steder, { hovedbonde_id: "bonde_hoved", medbonder: [], godkjente })
    expect(valg.map((h) => h.bonde_id)).toEqual(["bonde_hoved"])
  })

  it("en bonde som ikke er godkjent, er ikke med", () => {
    const valg = aktiveIDroppet(steder, { hovedbonde_id: "bonde_hoved", medbonder: ["bonde_med"], godkjente: new Set(["bonde_hoved"]) })
    expect(valg.map((h) => h.bonde_id)).toEqual(["bonde_hoved"])
  })
})

describe("skjemaet i kassen", () => {
  const navn = { epost: "kunde@example.com", fornavn: "Kari", etternavn: "Nordmann" }

  it("henting uten adresse godtas", () => {
    expect(leveringSkjema.safeParse({ ...navn, levering: "henting", hentested_id: "hsted_1" }).success).toBe(true)
  })

  it("henting uten hentested avvises", () => {
    expect(leveringSkjema.safeParse({ ...navn, levering: "henting" }).success).toBe(false)
  })

  it("sending uten adresse avvises, med adresse godtas", () => {
    expect(leveringSkjema.safeParse({ ...navn }).success).toBe(false)
    expect(leveringSkjema.safeParse({ ...navn, levering: "sending" }).success).toBe(false)
    expect(
      leveringSkjema.safeParse({ ...navn, adresse: "Hjemmeveien 9", postnummer: "0150", poststed: "Oslo" }).success
    ).toBe(true)
  })
})
