/// <reference types="jest" />
// Lenkene trenger Medusas lenkemodul, som ikke er lastet i enhetstestene. Kontrollene under bruker dem ikke.
jest.mock("../../links/droppvare-produkt", () => ({ __esModule: true, default: { entryPoint: "droppvare_product" } }))
import { type Brettgrunnlag, kontrollerBrett } from "../brett"
import {
  andelOre,
  erRegelbrudd,
  faseVed,
  type Kortkrav,
  kontrollerBetalingsmater,
  kontrollerFrakt,
  kontrollerKortbetaling,
  kontrollerLager,
  kontrollerOktdata,
  MANUELL_BETALING,
  ordremetadata,
  sammeNokkel,
  type Stripebetaling,
  stripeSaNei,
  vilkarGodtattAt,
} from "../kasse"

// Reglene i kassen som har med penger å gjøre: den manuelle betalingen er stengt uten BETALING_MANUELL=1, brettet
// må ha droppets egen frakt til droppets pris, bare et tillegg til en bestilling slipper frakten, og lageret regner
// med pluggene i pakkene.

const sort = (id: string, enhet = 3) => ({
  id,
  type: "sort" as const,
  navn: `Sort ${id}`,
  med_i_rabatt: true,
  product_id: `prod_${id}`,
  variant_id: `var_${id}`,
  enhet,
  innhold: [],
})
const pakke = {
  id: "pakke",
  type: "pakke" as const,
  navn: "Pakken",
  med_i_rabatt: false,
  product_id: "prod_pakke",
  variant_id: "var_pakke",
  enhet: 1,
  innhold: [{ vare_id: "a", antall: 3 }],
}

const brett = (linjer: { vare: Brettgrunnlag["linjer"][number]["vare"]; antall: number }[]): Brettgrunnlag => ({
  id: "cart_1",
  ferdig: false,
  tillegg_til: null,
  tillegg: null,
  salgskanal_id: "sc_1",
  sum: 0,
  a_betale: 0,
  rabattkode: null,
  rabatter: {},
  dropp: {
    id: "dropp_1",
    handle: "scoop",
    navn: "Scoop",
    status: "apent",
    frist_at: null,
    stenger_at: null,
    frakt: 79,
    rabattrinn: [],
    rabattkoder: [],
    varer: [sort("a"), pakke],
  },
  linjer: linjer.map((l, i) => ({ linje_id: `li_${i}`, sum: 0, a_betale: 0, ...l })),
  fremmede: 0,
  teller: 0,
  trinn: null,
  koder: [],
})

// Andelen vår av en kortbetaling (application_fee_amount): prosenten av plantesalget etter rabatt, med mva, uten frakt.
describe("andelOre", () => {
  it("gir 444 øre av 111 kr i plugger på Gratis (4 %), uansett frakten på 99 kr i summen på 210 kr", () => {
    expect(andelOre(111, 4)).toBe(444)
  })

  it("gir 0 når det ikke er noe plantesalg", () => {
    expect(andelOre(0, 4)).toBe(0)
  })

  it("runder av til nærmeste hele øre", () => {
    // 99,99 kr × 3 % = 299,97 øre, 12,34 kr × 2 % = 24,68 øre, 0,13 kr × 4 % = 0,52 øre
    expect(andelOre(99.99, 3)).toBe(300)
    expect(andelOre(12.34, 2)).toBe(25)
    expect(andelOre(0.13, 4)).toBe(1)
    expect(andelOre(0.12, 4)).toBe(0)
  })

  it("regner av beløpet i hele øre, også når kronene ikke kan skrives nøyaktig som flyttall", () => {
    // 0,1 + 0,2 kr er 0,30000000000000004 som flyttall. 30 øre × 50 % = 15 øre.
    expect(andelOre(0.1 + 0.2, 50)).toBe(15)
    expect(andelOre(526.5, 4)).toBe(2106)
  })
})

// Den siste kontrollen før ordren lages: betalingen hos Stripe må være den serveren ville laget nå.
describe("kontrollerKortbetaling", () => {
  const krav: Kortkrav = {
    cart_id: "cart_1",
    konto: "acct_bonde",
    klar: true,
    belop_ore: 21000,
    avgift_ore: 444,
    metadata: {},
  }
  const betaling: Stripebetaling = {
    amount: 21000,
    currency: "nok",
    application_fee_amount: 444,
    status: "requires_capture",
    metadata: { cart_id: "cart_1" },
  }

  it("godtar en reservert betaling på bondens konto med riktig sum og andel", () => {
    expect(() => kontrollerKortbetaling(krav, betaling)).not.toThrow()
  })

  // Økten peker på betalingen. Den hentes med bondens konto, så en økt med en annen konto nektes før Stripe spørres.
  it("nekter en økt med betaling på en annen konto, eller uten betaling", () => {
    expect(kontrollerOktdata(krav, { id: "pi_1", konto: "acct_bonde" })).toEqual({ id: "pi_1", konto: "acct_bonde" })
    expect(() => kontrollerOktdata(krav, { id: "pi_1", konto: "acct_noen_andre" })).toThrow(/stemmer ikke/)
    expect(() => kontrollerOktdata(krav, { id: "pi_1" })).toThrow(/stemmer ikke/)
    expect(() => kontrollerOktdata(krav, { id: "seti_1", konto: "acct_bonde" })).toThrow(/stemmer ikke/)
    expect(() => kontrollerOktdata({ ...krav, klar: false }, { id: "pi_1", konto: "acct_bonde" })).toThrow(
      /kan ikke ta imot kortbetaling/
    )
  })

  it("nekter en betaling med et annet beløp enn handlekurven har nå", () => {
    expect(() => kontrollerKortbetaling(krav, { ...betaling, amount: 20900 })).toThrow(/stemmer ikke/)
    expect(() => kontrollerKortbetaling({ ...krav, belop_ore: 19000 }, betaling)).toThrow(/stemmer ikke/)
  })

  it("nekter en betaling med en annen andel, også ingen andel", () => {
    expect(() => kontrollerKortbetaling(krav, { ...betaling, application_fee_amount: 0 })).toThrow(/stemmer ikke/)
    expect(() => kontrollerKortbetaling(krav, { ...betaling, application_fee_amount: null })).toThrow(/stemmer ikke/)
    expect(() => kontrollerKortbetaling({ ...krav, avgift_ore: 333 }, betaling)).toThrow(/stemmer ikke/)
  })

  it("nekter en betaling for en annen handlekurv eller i en annen valuta", () => {
    expect(() => kontrollerKortbetaling(krav, { ...betaling, metadata: { cart_id: "cart_2" } })).toThrow(/stemmer ikke/)
    expect(() => kontrollerKortbetaling(krav, { ...betaling, metadata: null })).toThrow(/stemmer ikke/)
    expect(() => kontrollerKortbetaling(krav, { ...betaling, currency: "sek" })).toThrow(/stemmer ikke/)
  })

  it("nekter når kortet ikke er reservert", () => {
    expect(() => kontrollerKortbetaling(krav, { ...betaling, status: "requires_payment_method" })).toThrow(/ikke godkjent/)
    expect(() => kontrollerKortbetaling(krav, { ...betaling, status: "canceled" })).toThrow(/ikke godkjent/)
  })

  it("nekter når bonden ikke kan ta imot kort", () => {
    expect(() => kontrollerKortbetaling({ ...krav, klar: false }, betaling)).toThrow(/kan ikke ta imot kortbetaling/)
    expect(() => kontrollerKortbetaling({ ...krav, konto: null }, betaling)).toThrow(/kan ikke ta imot kortbetaling/)
  })
})

// Når Stripe ikke svarer, er det ikke et brudd på reglene, og en gyldig reservasjon skal ikke kanselleres.
describe("stripeSaNei og erRegelbrudd", () => {
  it("skiller et nei fra Stripe fra at vi ikke fikk svar", () => {
    expect(stripeSaNei({ statusCode: 404 })).toBe(true)
    expect(stripeSaNei({ statusCode: 400 })).toBe(true)
    expect(stripeSaNei({ statusCode: 500 })).toBe(false)
    expect(stripeSaNei({ statusCode: 429 })).toBe(false)
    expect(stripeSaNei({ statusCode: 401 })).toBe(false)
    expect(stripeSaNei(new Error("socket hang up"))).toBe(false)
  })

  it("regner reglene i kassen som regelbrudd, og låsen, Stripe og databasen som forbigående", () => {
    expect(erRegelbrudd({ type: "not_allowed", message: "Utsolgt" })).toBe(true)
    expect(erRegelbrudd({ type: "conflict" })).toBe(true)
    expect(erRegelbrudd({ type: "unexpected_state" })).toBe(false)
    expect(erRegelbrudd({ type: "payment_authorization_error" })).toBe(false)
    expect(erRegelbrudd(new Error("Timed-out acquiring lock."))).toBe(false)
    expect(erRegelbrudd(null)).toBe(false)
  })
})

// Ordren arver bare det kassen har skrevet på handlekurven. Det klienten kan ha skrevet selv, tas bort.
describe("ordremetadata", () => {
  const fra = {
    sprak: "sv",
    melding: "Ring først",
    tillegg_til: null,
    vilkar: "2026-12-23",
    vilkar_godtatt_at: "1999-01-01T00:00:00.000Z",
    utbetaling_id: "po_x",
    utbetaling_nokkel: "x",
    fase: "ordinaer",
    frist_at: "2027-06-01T00:00:00Z",
    selger: { firmanavn: "Falsk AS" },
    kvittering_nokkel: "kjent",
    rabattkode: "SKRAP",
  }
  const server = {
    rabattkode: null,
    fase: "sluttsalg",
    frist_at: "2026-12-20T22:59:59.000Z",
    selger: { firmanavn: "Testgården" },
    kvittering_nokkel: "ny",
    vilkar_godtatt_at: "2026-12-23T10:00:00.000Z",
  }

  it("tar bort utbetalingen og andre nøkler klienten kan ha skrevet, og bruker serverens verdier", () => {
    const ut = ordremetadata(fra, server)
    // "" tar nøkkelen bort når Medusa slår sammen metadata.
    expect(ut.utbetaling_id).toBe("")
    expect(ut.utbetaling_nokkel).toBe("")
    expect(ut.rabattkode).toBe("")
    expect(ut).toMatchObject({
      sprak: "sv",
      melding: "Ring først",
      tillegg_til: null,
      vilkar: "2026-12-23",
      fase: "sluttsalg",
      frist_at: "2026-12-20T22:59:59.000Z",
      selger: { firmanavn: "Testgården" },
      kvittering_nokkel: "ny",
      vilkar_godtatt_at: "2026-12-23T10:00:00.000Z",
    })
  })

  it("beholder rabattkoden når serveren har funnet den i ordren", () => {
    expect(ordremetadata(fra, { ...server, rabattkode: "SKRAP" }).rabattkode).toBe("SKRAP")
  })
})

describe("vilkarGodtattAt og faseVed", () => {
  const laget = "2026-12-23T09:00:00.000Z"
  const ordre = "2026-12-23T10:00:00.000Z"

  it("godtar tidspunktet fra kassen bare mellom handlekurven og ordren", () => {
    expect(vilkarGodtattAt("2026-12-23T09:30:00.000Z", laget, ordre)).toBe("2026-12-23T09:30:00.000Z")
    expect(vilkarGodtattAt("1999-01-01T00:00:00.000Z", laget, ordre)).toBe(ordre)
    expect(vilkarGodtattAt("2030-01-01T00:00:00.000Z", laget, ordre)).toBe(ordre)
    expect(vilkarGodtattAt("i går", laget, ordre)).toBe(ordre)
    expect(vilkarGodtattAt(undefined, laget, ordre)).toBe(ordre)
  })

  it("gir fasen da ordren ble laget, ikke når den lenkes", () => {
    expect(faseVed("2026-12-23T09:59:59.000Z", ordre)).toBe("sluttsalg")
    expect(faseVed("2026-12-23T10:00:01.000Z", ordre)).toBe("ordinaer")
    expect(faseVed(null, ordre)).toBe("ordinaer")
  })
})

describe("kontrollerBetalingsmater", () => {
  it("nekter den manuelle betalingen når BETALING_MANUELL ikke er satt", () => {
    expect(() => kontrollerBetalingsmater([MANUELL_BETALING], {})).toThrow(/Betaling er ikke koblet på/)
    expect(() => kontrollerBetalingsmater([MANUELL_BETALING], { BETALING_MANUELL: "0" })).toThrow()
    expect(() => kontrollerBetalingsmater([MANUELL_BETALING], { BETALING_MANUELL: "true" })).toThrow()
  })

  it("slipper den manuelle betalingen gjennom bare med BETALING_MANUELL=1", () => {
    expect(() => kontrollerBetalingsmater([MANUELL_BETALING], { BETALING_MANUELL: "1" })).not.toThrow()
  })

  it("lar andre betalingsmåter være", () => {
    expect(() => kontrollerBetalingsmater(["pp_stripe_stripe"], {})).not.toThrow()
  })
})

describe("kontrollerFrakt", () => {
  const g = brett([{ vare: sort("a"), antall: 3 }])
  const vanlig = { id: "so_1", dropp_id: "dropp_1", tillegg: false }
  const forTillegg = { id: "so_t", dropp_id: "dropp_1", tillegg: true }

  it("godtar droppets egen fraktmåte til droppets pris", () => {
    expect(() => kontrollerFrakt(g, [{ shipping_option_id: "so_1", belop: 79 }], [vanlig])).not.toThrow()
  })

  it("nekter en fraktmåte fra et annet dropp, en annen pris, ingen frakt og to fraktmåter", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_2", belop: 79 }], [{ id: "so_2", dropp_id: "dropp_2", tillegg: false }])
    ).toThrow()
    expect(() => kontrollerFrakt(g, [{ shipping_option_id: "so_1", belop: 0 }], [vanlig])).toThrow()
    expect(() => kontrollerFrakt(g, [], [])).toThrow()
    expect(() =>
      kontrollerFrakt(
        g,
        [
          { shipping_option_id: "so_1", belop: 79 },
          { shipping_option_id: "so_1", belop: 79 },
        ],
        [vanlig]
      )
    ).toThrow()
  })

  it("nekter et vanlig brett fraktmåten for tillegg, så frakten ikke kan hoppes over", () => {
    expect(() => kontrollerFrakt(g, [{ shipping_option_id: "so_t", belop: 0 }], [forTillegg])).toThrow(/Frakten på brettet/)
  })

  it("godtar et tillegg bare med droppets fraktmåte for tillegg, til 0 kr", () => {
    const tillegg = { ...g, tillegg_til: "order_1" }
    expect(() => kontrollerFrakt(tillegg, [{ shipping_option_id: "so_t", belop: 0 }], [forTillegg])).not.toThrow()
    expect(() => kontrollerFrakt(tillegg, [{ shipping_option_id: "so_1", belop: 79 }], [vanlig])).toThrow(/Tillegget er ikke klart/)
    expect(() => kontrollerFrakt(tillegg, [{ shipping_option_id: "so_t", belop: 10 }], [forTillegg])).toThrow()
    expect(() =>
      kontrollerFrakt(tillegg, [{ shipping_option_id: "so_x", belop: 0 }], [{ id: "so_x", dropp_id: "dropp_2", tillegg: true }])
    ).toThrow()
    expect(() => kontrollerFrakt(tillegg, [], [])).toThrow()
  })
})

// Hent selv: 0 kr bare med et aktivt hentested i droppet og hentestedets adresse på brettet. Ellers ville en kunde
// kunnet få pakken sendt hjem uten frakt, eller velge et sted bonden har slått av.
describe("kontrollerFrakt med henting", () => {
  const g = brett([{ vare: sort("a"), antall: 3 }])
  const vanlig = { id: "so_1", dropp_id: "dropp_1", tillegg: false }
  const henting = { id: "so_h", dropp_id: "dropp_1", tillegg: false, henting: true }
  const forTillegg = { id: "so_t", dropp_id: "dropp_1", tillegg: true }
  const sted = {
    id: "hsted_1",
    dropp_id: "dropp_1",
    bonde_id: "bonde_1",
    navn: "Blomster i Byen",
    adresse: "Storgata 1",
    postnummer: "4006",
    poststed: "Stavanger",
    merknad: null,
    aktiv: true,
  }
  const annetDropp = { ...sted, id: "hsted_2", dropp_id: "dropp_2" }
  const avslatt = { ...sted, id: "hsted_3", aktiv: false }
  const paStedet = { address_1: "Storgata 1", postal_code: "4006", city: "Stavanger" }
  const hjemme = { address_1: "Hjemmeveien 9", postal_code: "0150", city: "Oslo" }
  const grunnlag = (adresse: typeof paStedet, bestillingens: string | null = null) => ({
    adresse,
    hentesteder: [sted, annetDropp, avslatt],
    bestillingens,
  })

  it("godtar henting til 0 kr på et aktivt hentested i droppet, med stedets adresse", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_h", belop: 0, hentested_id: "hsted_1" }], [henting], grunnlag(paStedet))
    ).not.toThrow()
  })

  it("nekter henting med kundens egen adresse, så 0 kr frakt aldri gir pakken hjem", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_h", belop: 0, hentested_id: "hsted_1" }], [henting], grunnlag(hjemme))
    ).toThrow(/Hentestedet på brettet/)
  })

  it("nekter et hentested fra et annet dropp, og et som er slått av", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_h", belop: 0, hentested_id: "hsted_2" }], [henting], grunnlag(paStedet))
    ).toThrow(/Hentestedet på brettet/)
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_h", belop: 0, hentested_id: "hsted_3" }], [henting], grunnlag(paStedet))
    ).toThrow(/Hentestedet på brettet/)
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_h", belop: 0, hentested_id: null }], [henting], grunnlag(paStedet))
    ).toThrow(/Hentestedet på brettet/)
  })

  it("nekter hentemåten med en pris", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_h", belop: 79, hentested_id: "hsted_1" }], [henting], grunnlag(paStedet))
    ).toThrow(/Hentestedet på brettet/)
  })

  it("nekter 0 kr frakt uten henting, også med et hentested i data", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_1", belop: 0, hentested_id: "hsted_1" }], [vanlig], grunnlag(paStedet))
    ).toThrow(/Frakten på brettet/)
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_1", belop: 0 }], [vanlig], grunnlag(hjemme))
    ).toThrow(/Frakten på brettet/)
  })

  it("nekter et hentested på en vanlig sending, så bonden på stedet ikke får se andres navn og telefon", () => {
    expect(() =>
      kontrollerFrakt(g, [{ shipping_option_id: "so_1", belop: 79, hentested_id: "hsted_1" }], [vanlig], grunnlag(hjemme))
    ).toThrow(/Frakten på brettet/)
    expect(() => kontrollerFrakt(g, [{ shipping_option_id: "so_1", belop: 79 }], [vanlig], grunnlag(hjemme))).not.toThrow()
  })

  it("et tillegg arver hentestedet til bestillingen, og kan ikke bytte det eller gå fra sending til henting", () => {
    const tillegg = { ...g, tillegg_til: "order_1" }
    const metode = (hentested_id: string | null) => [{ shipping_option_id: "so_t", belop: 0, hentested_id }]
    expect(() => kontrollerFrakt(tillegg, metode("hsted_1"), [forTillegg], grunnlag(paStedet, "hsted_1"))).not.toThrow()
    expect(() => kontrollerFrakt(tillegg, metode(null), [forTillegg], grunnlag(paStedet, "hsted_1"))).toThrow(/Tillegget/)
    expect(() => kontrollerFrakt(tillegg, metode("hsted_2"), [forTillegg], grunnlag(paStedet, "hsted_1"))).toThrow(/Tillegget/)
    expect(() => kontrollerFrakt(tillegg, metode("hsted_1"), [forTillegg], grunnlag(hjemme, null))).toThrow(/Tillegget/)
    expect(() => kontrollerFrakt(tillegg, metode(null), [forTillegg], grunnlag(hjemme, null))).not.toThrow()
    // Hentemåten selv er aldri en vei for et tillegg.
    expect(() =>
      kontrollerFrakt(tillegg, [{ shipping_option_id: "so_h", belop: 0, hentested_id: "hsted_1" }], [henting], grunnlag(paStedet, "hsted_1"))
    ).toThrow(/Tillegget/)
  })
})

// Hver sort har sin salgsenhet: Scoop selges tre og tre, og en annen bondes sort i samme dropp én og én.
describe("kontrollerBrett, salgsenheten per sort", () => {
  it("godtar tre av sorten som selges tre og tre, sammen med én av sorten som selges én og én", () => {
    const g = brett([
      { vare: sort("a", 3), antall: 3 },
      { vare: sort("b", 1), antall: 1 },
      { vare: pakke, antall: 1 },
    ])
    expect(() => kontrollerBrett(g)).not.toThrow()
  })

  it("stopper to av sorten som selges tre og tre, og sier hvilken sort og enhet det gjelder", () => {
    const g = brett([
      { vare: sort("b", 1), antall: 2 },
      { vare: sort("a", 3), antall: 2 },
    ])
    expect(() => kontrollerBrett(g)).toThrow(/Sort a selges 3 og 3/)
  })

  it("stopper fire av en sort som selges fem og fem, i et dropp der de andre selges tre og tre", () => {
    const g = brett([
      { vare: sort("a", 3), antall: 6 },
      { vare: sort("c", 5), antall: 4 },
    ])
    expect(() => kontrollerBrett(g)).toThrow(/Sort c selges 5 og 5/)
  })
})

describe("kontrollerLager", () => {
  it("regner pluggene i pakkene med i sortens lager", () => {
    const g = brett([
      { vare: sort("a"), antall: 3 },
      { vare: pakke, antall: 1 },
    ])
    expect(() => kontrollerLager(g, new Map([["a", 6]]))).not.toThrow()
    expect(() => kontrollerLager(g, new Map([["a", 5]]))).toThrow(/Sort a/)
  })
})

describe("sammeNokkel", () => {
  it("krever nøyaktig samme nøkkel", () => {
    expect(sammeNokkel("abc", "abc")).toBe(true)
    expect(sammeNokkel("abc", "abd")).toBe(false)
    expect(sammeNokkel("abc", undefined)).toBe(false)
    expect(sammeNokkel(null, "abc")).toBe(false)
    expect(sammeNokkel("", "")).toBe(false)
  })
})
