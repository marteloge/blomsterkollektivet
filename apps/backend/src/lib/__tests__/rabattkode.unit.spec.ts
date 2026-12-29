/// <reference types="jest" />
// Lenkene trenger Medusas lenkemodul, som ikke er lastet i enhetstestene. Reglene under bruker dem ikke.
jest.mock("../../links/droppvare-produkt", () => ({ __esModule: true, default: { entryPoint: "droppvare_product" } }))
import { type Brettgrunnlag, kontrollerBrett, riktigeKoder } from "../brett"
import { rabattkodeFeil, rabattPerKode, regnestykke, sluttpris } from "../rabattkode"

// Reglene for bondens rabattkode (src/lib/rabattkode.ts): bare i sluttsalget, ikke stoppet, «bare kjøpere» bare på
// et tillegg til en bestilling lagt inn før koden ble laget, og den siste kontrollen godtar nøyaktig de riktige kodene.

const FRIST = "2027-02-28T22:59:59Z"
const STENGER = "2027-03-07T22:59:59Z"
const FOR_FRISTEN = new Date("2027-02-10T12:00:00Z").getTime()
const I_SLUTTSALGET = new Date("2027-03-02T12:00:00Z").getTime()
const ETTER = new Date("2027-03-09T12:00:00Z").getTime()
const LAGET = "2027-03-01T10:00:00Z"

const kode = (felt: Partial<Brettgrunnlag["dropp"]["rabattkoder"][number]> = {}) => ({
  kode: "SCOOP20",
  prosent: 20,
  hvem: "alle" as const,
  stoppet_at: null,
  created_at: LAGET,
  ...felt,
})

const sort = { id: "a", type: "sort" as const, navn: "Banana", med_i_rabatt: true, product_id: "p_a", variant_id: "v_a", enhet: 3, innhold: [] }
const pakke = { id: "pk", type: "pakke" as const, navn: "Pakken", med_i_rabatt: false, product_id: "p_pk", variant_id: "v_pk", enhet: 1, innhold: [{ vare_id: "a", antall: 3 }] }
const TRINN = { fra: 6, prosent: 10, kampanjekode: "DROPP-SCOOP-6-ABC" }

const brett = (felt: Partial<Brettgrunnlag> = {}, dropp: Partial<Brettgrunnlag["dropp"]> = {}): Brettgrunnlag => ({
  id: "cart_1",
  ferdig: false,
  tillegg_til: null,
  tillegg: null,
  rabattkode: "SCOOP20",
  salgskanal_id: "sc_1",
  sum: 0,
  a_betale: 0,
  dropp: {
    id: "dropp_1",
    handle: "scoop",
    navn: "Scoop",
    status: "apent",
    frist_at: FRIST,
    stenger_at: STENGER,
    frakt: 79,
    rabattrinn: [TRINN],
    rabattkoder: [kode()],
    varer: [sort, pakke],
    ...dropp,
  },
  linjer: [{ linje_id: "li_1", vare: sort, antall: 6, sum: 450, a_betale: 450 }],
  fremmede: 0,
  teller: 6,
  trinn: TRINN,
  koder: [],
  rabatter: {},
  ...felt,
})

const tillegg = (lagt_inn: string) => ({ ordre_id: "order_1", nummer: 1001, tidligere: 3, lagt_inn })

describe("rabattkodeFeil", () => {
  it("ingen kode på brettet er ingen feil", () => {
    expect(rabattkodeFeil(brett({ rabattkode: null }), "nb", I_SLUTTSALGET)).toBeNull()
  })

  it("gjelder for alle i sluttsalget", () => {
    expect(rabattkodeFeil(brett(), "nb", I_SLUTTSALGET)).toBeNull()
  })

  it("ukjent kode og en kode fra et annet dropp gir samme svar", () => {
    const ukjent = rabattkodeFeil(brett({ rabattkode: "FINNESIKKE" }), "nb", I_SLUTTSALGET)
    // Koden finnes i butikken, men ikke i dette droppet: den står ikke blant droppets koder.
    const annet = rabattkodeFeil(brett({}, { rabattkoder: [] }), "nb", I_SLUTTSALGET)
    expect(ukjent).toEqual({ nokkel: "feil.rabattkode.ukjent", verdier: { kode: "FINNESIKKE" } })
    expect(annet).toEqual({ nokkel: "feil.rabattkode.ukjent", verdier: { kode: "SCOOP20" } })
  })

  it("en stoppet kode avvises", () => {
    const g = brett({}, { rabattkoder: [kode({ stoppet_at: "2027-03-02T08:00:00Z" })] })
    expect(rabattkodeFeil(g, "nb", I_SLUTTSALGET)).toEqual({ nokkel: "feil.rabattkode.stoppet" })
  })

  it("før fristen avvises koden, med dagen den begynner å virke", () => {
    expect(rabattkodeFeil(brett(), "nb", FOR_FRISTEN)).toEqual({
      nokkel: "feil.rabattkode.forFristen",
      verdier: { dato: "1. mars" },
    })
  })

  it("etter at droppet er lukket for pakking, virker den ikke", () => {
    expect(rabattkodeFeil(brett(), "nb", ETTER)).toEqual({ nokkel: "feil.ikkeApent" })
  })

  it("«bare kjøpere» avvises på et nytt brett", () => {
    const g = brett({}, { rabattkoder: [kode({ hvem: "kjopere" })] })
    expect(rabattkodeFeil(g, "nb", I_SLUTTSALGET)).toEqual({ nokkel: "feil.rabattkode.bareKjopere", verdier: { dropp: "Scoop" } })
  })

  it("«bare kjøpere» godtas på et tillegg til en bestilling lagt inn før koden", () => {
    const g = brett({ tillegg: tillegg("2027-02-20T10:00:00Z") }, { rabattkoder: [kode({ hvem: "kjopere" })] })
    expect(rabattkodeFeil(g, "nb", I_SLUTTSALGET)).toBeNull()
  })

  it("«bare kjøpere» avvises på et tillegg til en bestilling lagt inn etter koden", () => {
    const g = brett({ tillegg: tillegg("2027-03-01T11:00:00Z") }, { rabattkoder: [kode({ hvem: "kjopere" })] })
    expect(rabattkodeFeil(g, "nb", I_SLUTTSALGET)).toEqual({ nokkel: "feil.rabattkode.bareKjopere", verdier: { dropp: "Scoop" } })
  })
})

describe("riktigeKoder og kontrollerBrett", () => {
  it("i sluttsalget: rabattrinnets kode og rabattkoden", () => {
    expect(riktigeKoder(brett(), I_SLUTTSALGET)).toEqual([TRINN.kampanjekode, "SCOOP20"])
  })

  it("før fristen: bare rabattrinnets kode, selv om kunden har lagt på en kode", () => {
    expect(riktigeKoder(brett(), FOR_FRISTEN)).toEqual([TRINN.kampanjekode])
  })

  it("bare pakker på brettet: ingen koder, for Medusa hopper over dem", () => {
    const g = brett({ linjer: [{ linje_id: "li_1", vare: pakke, antall: 1, sum: 200, a_betale: 200 }], teller: 0, trinn: null })
    expect(riktigeKoder(g, I_SLUTTSALGET)).toEqual([])
  })

  it("den siste kontrollen stopper en kode lagt på med Medusas egen rute", () => {
    jest.useFakeTimers().setSystemTime(FOR_FRISTEN)
    try {
      // Kunden la koden rett på handlekurven før fristen. Den skal ikke være der.
      expect(() => kontrollerBrett(brett({ koder: [TRINN.kampanjekode, "SCOOP20"] }))).toThrow(/Rabatten på brettet/)
      // En kode som ikke hører til droppet i det hele tatt.
      expect(() => kontrollerBrett(brett({ koder: [TRINN.kampanjekode, "ANNEN50"] }))).toThrow(/Rabatten på brettet/)
      expect(() => kontrollerBrett(brett({ koder: [TRINN.kampanjekode] }))).not.toThrow()
    } finally {
      jest.useRealTimers()
    }
  })

  it("den siste kontrollen godtar nøyaktig rabattrinnet og en gyldig kode i sluttsalget", () => {
    jest.useFakeTimers().setSystemTime(I_SLUTTSALGET)
    try {
      expect(() => kontrollerBrett(brett({ koder: [TRINN.kampanjekode, "SCOOP20"] }))).not.toThrow()
      // Koden mangler på handlekurven: rabatten stemmer ikke med det brettet skal ha.
      expect(() => kontrollerBrett(brett({ koder: [TRINN.kampanjekode] }))).toThrow(/Rabatten på brettet/)
    } finally {
      jest.useRealTimers()
    }
  })
})

describe("regnestykket", () => {
  it("to prosenter på samme linje regnes av det som er igjen, som i Medusa: 300 kr med 10 % og 20 % blir 216 kr", () => {
    expect(sluttpris(300, 10, 20)).toBe(216)
  })

  it("viser prisen med koden og med koden og hvert rabattrinn", () => {
    expect(regnestykke(75, 20, [{ fra: 6, prosent: 5 }, { fra: 12, prosent: 10 }])).toEqual({
      pris: 75,
      med_kode: 60,
      trinn: [
        { fra: 6, prosent: 5, pris: 57 },
        { fra: 12, prosent: 10, pris: 54 },
      ],
      under: 28,
    })
  })

  it("deler rabatten på linjene etter kampanjekode", () => {
    const linjer = [
      { adjustments: [{ code: "TRINN", amount: 30 }, { code: "SCOOP20", amount: 54 }] },
      { adjustments: [{ code: "TRINN", amount: 7.5 }] },
      null,
    ]
    expect(rabattPerKode(linjer)).toEqual({ TRINN: 37.5, SCOOP20: 54 })
  })
})
