/// <reference types="jest" />
// Lenkene trenger Medusas lenkemodul, som ikke er lastet i enhetstestene. Reglene under bruker dem ikke.
jest.mock("../../links/droppvare-produkt", () => ({ __esModule: true, default: { entryPoint: "droppvare_product" } }))
import {
  avnokkel,
  avnokkelStemmer,
  DROPPVARSEL_VERSJON,
  type Folgerkandidat,
  hvorforIkkeSende,
  type Kjoperkandidat,
  type Kodeutsending,
  velgMottakere,
} from "../kjopervarsel"
import { tekst } from "../tekster"

// HVEM SOM FÅR RABATTKODEN PÅ E-POST i sluttsalget (src/lib/kjopervarsel.ts): bare kjøpere som sa ja med teksten som
// nevner rabatt, bare følgere med «Nye dropp» og samtykket med den nye teksten, én e-post til den som er begge deler,
// ingen til stoppede og sperrede, ingen følgere når koden bare gjelder kjøperne, og bare én gang i sluttsalget.

const NA = new Date("2027-03-03T12:00:00Z").getTime()
const LAGET = "2027-03-02T10:00:00Z"
const SLUTTSALG = { status: "apent", frist_at: "2027-02-28T22:59:59Z", stenger_at: "2027-03-07T22:59:59Z" }

const kode = (endring: Partial<Kodeutsending> = {}): Kodeutsending => ({
  kode: "SLUTT20",
  hvem: "alle",
  stoppet_at: null,
  created_at: LAGET,
  sendt_kjopere_at: null,
  sendt_folgere_at: null,
  ...endring,
})

const kjoper = (epost: string, endring: Partial<Kjoperkandidat> = {}): Kjoperkandidat => ({
  epost,
  droppvarsel: true,
  versjon: DROPPVARSEL_VERSJON,
  kan_legge_til: true,
  lagt_inn: "2027-02-20T10:00:00Z",
  ...endring,
})

const NY_TEKST = tekst("nb", "samtykke.bonde", { navn: "Blom i Vase", valg: tekst("nb", "samtykke.valg.dropp") })
const GAMMEL_TEKST = "Følg Blom i Vase. E-post om: nye dropp."

const folger = (epost: string, endring: Partial<Folgerkandidat> = {}): Folgerkandidat => ({
  epost,
  sperret_at: null,
  stoppet_at: null,
  pause_til: null,
  folginger: [{ avsluttet_at: null, valg: ["dropp", "frist"], samtykke: { ja: true, tekst: NY_TEKST } }],
  ...endring,
})

const velg = (inn: { kode?: Kodeutsending; kjopere?: Kjoperkandidat[]; folgere?: Folgerkandidat[]; sperret?: string[] }) => {
  const kjopere = inn.kjopere ?? []
  const valgt = velgMottakere({
    kode: inn.kode ?? kode(),
    kjopere,
    folgere: inn.folgere ?? [],
    sperret: new Set(inn.sperret ?? []),
    // De som har betalt for en bestilling i droppet, som betalteEposter gir.
    bestilt: new Set(kjopere.flatMap((k) => (k.epost ? [k.epost.toLowerCase()] : []))),
    na: NA,
  })
  return { kjopere: valgt.kjopere.map((k) => k.epost), folgere: valgt.folgere.map((f) => f.epost) }
}

describe("kjøperne", () => {
  it("får koden når de sa ja med teksten om rabatt", () => {
    expect(velg({ kjopere: [kjoper("ja@x.no")] }).kjopere).toEqual(["ja@x.no"])
  })

  it("får den ikke uten ja, eller med ja til den gamle teksten", () => {
    const { kjopere } = velg({
      kjopere: [kjoper("nei@x.no", { droppvarsel: false }), kjoper("gammel@x.no", { versjon: null })],
    })
    expect(kjopere).toEqual([])
  })

  it("får den ikke når bestillingen er pakket", () => {
    expect(velg({ kjopere: [kjoper("pakket@x.no", { kan_legge_til: false })] }).kjopere).toEqual([])
  })

  it("får den ikke når adressen er stoppet eller sperret", () => {
    expect(velg({ kjopere: [kjoper("stopp@x.no")], sperret: ["stopp@x.no"] }).kjopere).toEqual([])
  })

  it("med hvem = kjopere: bare bestillinger lagt inn før koden ble laget", () => {
    const { kjopere } = velg({
      kode: kode({ hvem: "kjopere" }),
      kjopere: [kjoper("tidlig@x.no"), kjoper("sein@x.no", { lagt_inn: "2027-03-02T11:00:00Z" })],
    })
    expect(kjopere).toEqual(["tidlig@x.no"])
  })

  it("får én e-post per adresse", () => {
    expect(velg({ kjopere: [kjoper("Samme@x.no"), kjoper("samme@x.no")] }).kjopere).toHaveLength(1)
  })
})

describe("følgerne", () => {
  it("får koden med «Nye dropp» på og samtykket med den nye teksten", () => {
    expect(velg({ folgere: [folger("folger@x.no")] }).folgere).toEqual(["folger@x.no"])
  })

  it("får den ikke uten valget, eller med samtykket til den gamle teksten", () => {
    const { folgere } = velg({
      folgere: [
        folger("utenvalg@x.no", {
          folginger: [{ avsluttet_at: null, valg: ["frist"], samtykke: { ja: true, tekst: NY_TEKST } }],
        }),
        folger("gammel@x.no", {
          folginger: [{ avsluttet_at: null, valg: ["dropp"], samtykke: { ja: true, tekst: GAMMEL_TEKST } }],
        }),
      ],
    })
    expect(folgere).toEqual([])
  })

  it("får den ikke når hun er stoppet, sperret eller har pause", () => {
    const { folgere } = velg({
      folgere: [
        folger("stoppet@x.no", { stoppet_at: "2027-01-01T00:00:00Z" }),
        folger("sperret@x.no", { sperret_at: "2027-01-01T00:00:00Z" }),
        folger("pause@x.no", { pause_til: "2027-04-01T00:00:00Z" }),
        folger("pausenErOver@x.no", { pause_til: "2027-03-01T00:00:00Z" }),
      ],
    })
    expect(folgere).toEqual(["pausenErOver@x.no"])
  })

  it("den som både har bestilt og følger, får én e-post: kjøpernes", () => {
    expect(velg({ kjopere: [kjoper("begge@x.no")], folgere: [folger("begge@x.no")] })).toEqual({
      kjopere: ["begge@x.no"],
      folgere: [],
    })
  })

  it("den som har bestilt uten å si ja, får ingen, heller ikke som følger", () => {
    expect(velg({ kjopere: [kjoper("begge@x.no", { droppvarsel: false })], folgere: [folger("begge@x.no")] })).toEqual({
      kjopere: [],
      folgere: [],
    })
  })

  it("får ingenting når koden bare gjelder dem som har bestilt", () => {
    expect(velg({ kode: kode({ hvem: "kjopere" }), folgere: [folger("folger@x.no")] }).folgere).toEqual([])
  })
})

describe("når koden kan sendes", () => {
  it("i sluttsalget, når en gruppe ikke har fått den", () => {
    expect(hvorforIkkeSende(kode(), SLUTTSALG, NA)).toBeNull()
    expect(hvorforIkkeSende(kode({ sendt_kjopere_at: LAGET }), SLUTTSALG, NA)).toBeNull()
  })

  it("ikke før fristen", () => {
    expect(hvorforIkkeSende(kode(), SLUTTSALG, new Date("2027-02-20T12:00:00Z").getTime())).toEqual({
      nokkel: "feil.rabattkode.sendForSluttsalg",
    })
  })

  it("ikke når droppet har lukket for pakking", () => {
    expect(hvorforIkkeSende(kode(), SLUTTSALG, new Date("2027-03-08T12:00:00Z").getTime())).toEqual({
      nokkel: "feil.rabattkode.sendForSluttsalg",
    })
  })

  it("ikke når koden er stoppet", () => {
    expect(hvorforIkkeSende(kode({ stoppet_at: LAGET }), SLUTTSALG, NA)).toEqual({ nokkel: "feil.rabattkode.ingenASende" })
  })

  it("ikke en gang til når alle gruppene har fått den", () => {
    const sendt = { nokkel: "feil.rabattkode.sendt", verdier: { kode: "SLUTT20" } }
    expect(hvorforIkkeSende(kode({ sendt_kjopere_at: LAGET, sendt_folgere_at: LAGET }), SLUTTSALG, NA)).toEqual(sendt)
    // Bare for kjøperne: følgerne skal aldri ha den, så den er sendt når kjøperne har fått den.
    expect(hvorforIkkeSende(kode({ hvem: "kjopere", sendt_kjopere_at: LAGET }), SLUTTSALG, NA)).toEqual(sendt)
  })
})

describe("lenken som slår av e-post om droppet", () => {
  const bestilling = { id: "order_1", nokkel: "kvitteringsnokkel" }

  it("virker for bestillingen den ble laget for", () => {
    expect(avnokkelStemmer(avnokkel(bestilling), bestilling)).toBe(true)
  })

  it("kan ikke lages uten nøkkelen til kvitteringen, eller brukes på en annen bestilling", () => {
    expect(avnokkelStemmer("order_1.feil", bestilling)).toBe(false)
    expect(avnokkelStemmer(avnokkel(bestilling), { id: "order_2", nokkel: "kvitteringsnokkel" })).toBe(false)
    expect(avnokkelStemmer(avnokkel(bestilling), { id: "order_1", nokkel: null })).toBe(false)
  })
})
