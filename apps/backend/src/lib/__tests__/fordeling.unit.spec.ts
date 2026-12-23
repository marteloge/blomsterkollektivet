/// <reference types="jest" />
import { andelEtterRefusjon, delEtterVekt, fordel, Fordelingsgrunnlag, Fordelingsordre, Fordelingsrapport } from "../fordeling"

// Fordelingen av salget mellom hovedbonden og medbøndene (regel A, pro rata). Pengene må gå opp til øret: det
// bøndene får for en sort, er alltid det kundene betalte for den.

const grunnlag = (inn: Partial<Fordelingsgrunnlag>): Fordelingsgrunnlag => ({
  hovedbonde: "fjola",
  medbonder: ["marte"],
  sorter: [],
  pakker: [],
  ordre: [],
  plattform_prosent: null,
  ...inn,
})

const ordre = (linjer: Fordelingsordre["linjer"], status = "betalt", frakt = 99): Fordelingsordre => ({ status, frakt, linjer })

const sumFor = (rapport: Fordelingsrapport, vare_id: string) =>
  Math.round(rapport.sorter.find((s) => s.vare_id === vare_id)!.bonder.reduce((s, b) => s + b.belop * 100, 0))

describe("fordel", () => {
  it("deler 70/30 når hovedbonden har 70 og medbonden 30 av 100 plugger", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [{ vare_id: "scoop", navn: "Scoop", lager: 100, andeler: { marte: 30 } }],
        // 60 plugger solgt til 49 kr, i to bestillinger.
        ordre: [ordre([{ vare_id: "scoop", antall: 36, belop: 36 * 49 }]), ordre([{ vare_id: "scoop", antall: 24, belop: 24 * 49 }])],
        plattform_prosent: 4,
      })
    )
    const [sort] = rapport.sorter
    expect(sort.solgt).toBe(60)
    expect(sort.omsetning).toBe(2940)
    expect(sort.bonder).toEqual([
      { bonde: "fjola", antall: 70, andel: 70, belop: 2058 },
      { bonde: "marte", antall: 30, andel: 30, belop: 882 },
    ])
    expect(rapport.bonder).toEqual([
      { bonde: "fjola", belop: 2058, plattform: 82.32 },
      { bonde: "marte", belop: 882, plattform: 35.28 },
    ])
    // Frakten deles ikke, men står for seg.
    expect(rapport.frakt).toBe(198)
    expect(rapport.omsetning).toBe(2940)
  })

  it("gir øret som ikke går opp til den med størst rest, så tre bønder får nøyaktig omsetningen", () => {
    const rapport = fordel(
      grunnlag({
        medbonder: ["marte", "kari"],
        sorter: [{ vare_id: "scoop", navn: "Scoop", lager: 3, andeler: { marte: 1, kari: 1 } }],
        ordre: [ordre([{ vare_id: "scoop", antall: 1, belop: 100 }])],
      })
    )
    expect(rapport.sorter[0].bonder.map((b) => b.belop)).toEqual([33.34, 33.33, 33.33])
    expect(sumFor(rapport, "scoop")).toBe(10000)

    // 7 plugger 50/30/20 av 99,99 kr: 4999,5 / 2999,7 / 1999,8 øre. Restene 0,5, 0,7 og 0,8 gir de to øre som er igjen.
    const skjev = fordel(
      grunnlag({
        medbonder: ["marte", "kari"],
        sorter: [{ vare_id: "scoop", navn: "Scoop", lager: 10, andeler: { marte: 3, kari: 2 } }],
        ordre: [ordre([{ vare_id: "scoop", antall: 7, belop: 99.99 }])],
      })
    )
    expect(skjev.sorter[0].bonder.map((b) => b.belop)).toEqual([49.99, 30, 20])
    expect(sumFor(skjev, "scoop")).toBe(9999)
  })

  it("holder refunderte bestillinger utenfor, også frakten", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [{ vare_id: "scoop", navn: "Scoop", lager: 100, andeler: { marte: 30 } }],
        ordre: [
          ordre([{ vare_id: "scoop", antall: 10, belop: 490 }], "sendt"),
          ordre([{ vare_id: "scoop", antall: 20, belop: 980 }], "refundert"),
        ],
      })
    )
    expect(rapport.sorter[0]).toMatchObject({ solgt: 10, omsetning: 490 })
    expect(rapport.bonder.map((b) => b.belop)).toEqual([343, 147])
    expect(rapport).toMatchObject({ ordre: 1, refundert: 1, frakt: 99 })
  })

  it("deler en pakke på sortene etter plugger, og så hver sort etter nøkkelen", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [
          { vare_id: "banana", navn: "Banana", lager: 40, andeler: { marte: 20 } },
          { vare_id: "candy", navn: "Candy", lager: 40, andeler: {} },
        ],
        // Pakken har 2 Banana og 1 Candy, og koster 100 kr. To pakker på én linje.
        pakker: [{ vare_id: "pakke", innhold: [{ vare_id: "banana", antall: 2 }, { vare_id: "candy", antall: 1 }] }],
        ordre: [ordre([{ vare_id: "pakke", antall: 2, belop: 200 }])],
      })
    )
    const [banana, candy] = rapport.sorter
    // 20000 øre delt 2:1 er 13333,33 og 6666,67: øret går til Candy, som har størst rest.
    expect(banana).toMatchObject({ solgt: 4, omsetning: 133.33 })
    expect(candy).toMatchObject({ solgt: 2, omsetning: 66.67 })
    expect(banana.bonder.map((b) => b.belop)).toEqual([66.67, 66.66])
    expect(candy.bonder.map((b) => b.belop)).toEqual([66.67, 0])
    expect(rapport.omsetning).toBe(200)
    expect(rapport.ufordelt).toBe(0)
  })

  it("lar medbonden få alt, aldri mer, når lageret er senket under antallet hennes", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [
          { vare_id: "senket", navn: "Senket", lager: 20, andeler: { marte: 30 } },
          { vare_id: "tom", navn: "Tom", lager: 0, andeler: {} },
        ],
        ordre: [ordre([{ vare_id: "senket", antall: 3, belop: 147 }, { vare_id: "tom", antall: 1, belop: 10 }])],
      })
    )
    const [senket, tom] = rapport.sorter
    expect(senket.bonder).toEqual([
      { bonde: "fjola", antall: 0, andel: 0, belop: 0 },
      { bonde: "marte", antall: 30, andel: 100, belop: 147 },
    ])
    // Uten plugger og uten andeler er alt hovedbondens.
    expect(tom.bonder.map((b) => [b.andel, b.belop])).toEqual([
      [100, 10],
      [0, 0],
    ])
  })
})

describe("andelen vi tok", () => {
  it("er andelen som fulgte kortbetalingen, ikke prosenten bonden har nå, og delene går opp", () => {
    // Betalt mens bonden var på Gratis (4 % av 111 kr = 4,44 kr). Nå er hun på Premium (2 %).
    const rapport = fordel(
      grunnlag({
        sorter: [{ vare_id: "scoop", navn: "Scoop", lager: 3, andeler: { marte: 1 } }],
        ordre: [{ ...ordre([{ vare_id: "scoop", antall: 3, belop: 111 }]), andel: 4.44 }],
        plattform_prosent: 2,
      })
    )
    expect(rapport.plattform).toBe(4.44)
    expect(rapport.bonder.map((b) => b.plattform)).toEqual([2.96, 1.48])
  })

  it("trekker fra det som gikk tilbake ved refusjon, i samme forhold som Stripe", () => {
    // Modellen punkt 3: delrefusjon på 37 av 210 kr ga 0,78 av andelen på 4,44 kr tilbake.
    expect(andelEtterRefusjon(444, 21000, 3700)).toBe(366)
    expect(andelEtterRefusjon(444, 21000, 0)).toBe(444)
    expect(andelEtterRefusjon(444, 21000, 21000)).toBe(0)
  })

  it("bruker prosenten for ordre uten kortbetaling, ved siden av kortbetalte", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [{ vare_id: "scoop", navn: "Scoop", lager: 10, andeler: {} }],
        ordre: [
          { ...ordre([{ vare_id: "scoop", antall: 3, belop: 111 }]), andel: 3.66 },
          ordre([{ vare_id: "scoop", antall: 2, belop: 74 }]),
        ],
        plattform_prosent: 4,
      })
    )
    // 3,66 kr fra Stripe og 4 % av 74 kr = 2,96 kr.
    expect(rapport.plattform).toBe(6.62)
    expect(rapport.bonder.reduce((s, b) => s + Math.round(b.plattform! * 100), 0)).toBe(662)
  })
})

describe("delEtterVekt", () => {
  it("mister og finner ikke på noe øre", () => {
    for (const [ore, vekter] of [
      [1, [1, 1, 1]],
      [100, [7, 0, 3]],
      [12345, [13, 17, 19, 23]],
      [0, [1, 2]],
    ] as [number, number[]][]) {
      const deler = delEtterVekt(ore, vekter)
      expect(deler.reduce((s, d) => s + d, 0)).toBe(ore)
      expect(deler.every((d) => d >= 0)).toBe(true)
    }
  })
})
