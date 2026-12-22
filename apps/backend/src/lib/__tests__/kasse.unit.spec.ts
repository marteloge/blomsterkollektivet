/// <reference types="jest" />
// Lenkene trenger Medusas lenkemodul, som ikke er lastet i enhetstestene. Kontrollene under bruker dem ikke.
jest.mock("../../links/droppvare-produkt", () => ({ __esModule: true, default: { entryPoint: "droppvare_product" } }))
import type { Brettgrunnlag } from "../brett"
import { kontrollerBetalingsmater, kontrollerFrakt, kontrollerLager, MANUELL_BETALING, sammeNokkel } from "../kasse"

// Reglene i kassen som har med penger å gjøre: den manuelle betalingen er stengt uten BETALING_MANUELL=1, brettet
// må ha droppets egen frakt til droppets pris, bare et tillegg til en bestilling slipper frakten, og lageret regner
// med pluggene i pakkene.

const sort = (id: string) => ({
  id,
  type: "sort" as const,
  navn: `Sort ${id}`,
  med_i_rabatt: true,
  product_id: `prod_${id}`,
  variant_id: `var_${id}`,
  innhold: [],
})
const pakke = {
  id: "pakke",
  type: "pakke" as const,
  navn: "Pakken",
  med_i_rabatt: false,
  product_id: "prod_pakke",
  variant_id: "var_pakke",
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
  dropp: { id: "dropp_1", handle: "scoop", status: "apent", frist_at: null, enhet: 3, frakt: 79, rabattrinn: [], varer: [sort("a"), pakke] },
  linjer: linjer.map((l, i) => ({ linje_id: `li_${i}`, sum: 0, a_betale: 0, ...l })),
  fremmede: 0,
  teller: 0,
  trinn: null,
  koder: [],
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
