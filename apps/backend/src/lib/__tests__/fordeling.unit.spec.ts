/// <reference types="jest" />
import { andelEtterRefusjon, delEtterVekt, fordel, Fordelingsgrunnlag, Fordelingsordre, Fordelingsrapport } from "../fordeling"

// Fordelingen av salget mellom hovedbonden og medbøndene. Hver sort har én eier eller er felles, og pengene må gå
// opp til øret: det bøndene får for en sort, er alltid det kundene betalte for den.

const grunnlag = (inn: Partial<Fordelingsgrunnlag>): Fordelingsgrunnlag => ({
  hovedbonde: "fjola",
  medbonder: ["marte"],
  prosent: { marte: 50 },
  sorter: [],
  pakker: [],
  ordre: [],
  plattform_prosent: null,
  ...inn,
})

type Sort = Fordelingsgrunnlag["sorter"][number]
// Hovedbondens egen sort, en felles sort, og en sort en medbonde har lagt inn.
const egen = (vare_id: string, lager = 100): Sort => ({ vare_id, navn: vare_id, lager, eier: null, felles: false })
const felles = (vare_id: string, lager = 100): Sort => ({ ...egen(vare_id, lager), felles: true })
const fra = (eier: string, vare_id: string, lager = 100): Sort => ({ ...egen(vare_id, lager), eier })

const ordre = (linjer: Fordelingsordre["linjer"], status = "betalt", frakt = 99): Fordelingsordre => ({ status, frakt, linjer })

const sumFor = (rapport: Fordelingsrapport, vare_id: string) =>
  Math.round(rapport.sorter.find((s) => s.vare_id === vare_id)!.bonder.reduce((s, b) => s + b.belop * 100, 0))

describe("fordel", () => {
  it("gir eieren hele salget av sorten sin, og deler den felles etter prosenten", () => {
    const rapport = fordel(
      grunnlag({
        prosent: { marte: 30 },
        sorter: [felles("scoop"), egen("fjolas"), fra("marte", "martes")],
        ordre: [
          // 60 felles plugger til 49 kr, i to bestillinger, og 10 av hver av de egne.
          ordre([{ vare_id: "scoop", antall: 36, belop: 36 * 49 }, { vare_id: "fjolas", antall: 10, belop: 400 }]),
          ordre([{ vare_id: "scoop", antall: 24, belop: 24 * 49 }, { vare_id: "martes", antall: 10, belop: 350 }]),
        ],
        plattform_prosent: 4,
      })
    )
    const [scoop, fjolas, martes] = rapport.sorter
    expect(scoop).toMatchObject({ solgt: 60, omsetning: 2940, eier: null, felles: true })
    expect(scoop.bonder).toEqual([
      { bonde: "fjola", andel: 70, belop: 2058 },
      { bonde: "marte", andel: 30, belop: 882 },
    ])
    expect(fjolas).toMatchObject({ eier: null, felles: false })
    expect(fjolas.bonder.map((b) => b.belop)).toEqual([400, 0])
    expect(martes).toMatchObject({ eier: "marte", felles: false })
    expect(martes.bonder.map((b) => b.belop)).toEqual([0, 350])
    expect(rapport.bonder).toEqual([
      { bonde: "fjola", belop: 2458, plattform: 98.32 },
      { bonde: "marte", belop: 1232, plattform: 49.28 },
    ])
    // Frakten deles ikke, men står for seg.
    expect(rapport.frakt).toBe(198)
    expect(rapport.omsetning).toBe(3690)
  })

  it("holder samme sort fra to bønder fra hverandre: to varer, hver sin eier og sin pris", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [
          { ...egen("purity-fjola"), navn: "Purity" },
          { ...fra("marte", "purity-marte"), navn: "Purity" },
        ],
        ordre: [ordre([{ vare_id: "purity-fjola", antall: 3, belop: 117 }, { vare_id: "purity-marte", antall: 6, belop: 270 }])],
      })
    )
    expect(rapport.sorter.map((s) => [s.navn, s.eier, s.omsetning])).toEqual([
      ["Purity", null, 117],
      ["Purity", "marte", 270],
    ])
    expect(rapport.bonder.map((b) => b.belop)).toEqual([117, 270])
  })

  it("lar ikke lageret flytte på delingen av en felles sort", () => {
    const solgt = [ordre([{ vare_id: "scoop", antall: 10, belop: 750 }])]
    const full = fordel(grunnlag({ sorter: [felles("scoop", 104)], ordre: solgt }))
    const senket = fordel(grunnlag({ sorter: [felles("scoop", 12)], ordre: solgt }))
    expect(full.bonder.map((b) => b.belop)).toEqual([375, 375])
    expect(senket.bonder.map((b) => b.belop)).toEqual([375, 375])
  })

  it("gir øret som ikke går opp til den med størst rest, så tre bønder får nøyaktig omsetningen", () => {
    const rapport = fordel(
      grunnlag({
        medbonder: ["marte", "kari"],
        prosent: { marte: 33, kari: 33 },
        sorter: [felles("scoop")],
        ordre: [ordre([{ vare_id: "scoop", antall: 1, belop: 100 }])],
      })
    )
    expect(rapport.sorter[0].bonder.map((b) => b.belop)).toEqual([34, 33, 33])

    // 50/30/20 av 99,99 kr: 4999,5 / 2999,7 / 1999,8 øre. Restene 0,5, 0,7 og 0,8 gir de to øre som er igjen.
    const skjev = fordel(
      grunnlag({
        medbonder: ["marte", "kari"],
        prosent: { marte: 30, kari: 20 },
        sorter: [felles("scoop")],
        ordre: [ordre([{ vare_id: "scoop", antall: 7, belop: 99.99 }])],
      })
    )
    expect(skjev.sorter[0].bonder.map((b) => b.belop)).toEqual([49.99, 30, 20])
    expect(sumFor(skjev, "scoop")).toBe(9999)
  })

  it("holder refunderte bestillinger utenfor, også frakten, og fører delvis refusjon som egen post", () => {
    const rapport = fordel(
      grunnlag({
        prosent: { marte: 30 },
        sorter: [felles("scoop")],
        ordre: [
          { ...ordre([{ vare_id: "scoop", antall: 10, belop: 490 }], "sendt"), refundert: 49 },
          { ...ordre([{ vare_id: "scoop", antall: 20, belop: 980 }], "refundert"), refundert: 1079 },
        ],
      })
    )
    expect(rapport.sorter[0]).toMatchObject({ solgt: 10, omsetning: 490 })
    // Den delvise refusjonen er ikke trukket fra noen: den har ingen linje å høre til.
    expect(rapport.bonder.map((b) => b.belop)).toEqual([343, 147])
    expect(rapport).toMatchObject({ ordre: 1, refundert: 1, frakt: 99, delvis_refundert: 49 })
  })

  it("deler en pakke på sortene etter plugger, og så hver sort etter eieren", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [felles("banana", 40), egen("candy", 40), fra("marte", "purity", 40)],
        // Pakken har 2 Banana, 1 Candy og 1 Purity, og koster 100 kr. To pakker på én linje.
        pakker: [
          {
            vare_id: "pakke",
            innhold: [{ vare_id: "banana", antall: 2 }, { vare_id: "candy", antall: 1 }, { vare_id: "purity", antall: 1 }],
          },
        ],
        ordre: [ordre([{ vare_id: "pakke", antall: 2, belop: 200 }])],
      })
    )
    const [banana, candy, purity] = rapport.sorter
    expect(banana).toMatchObject({ solgt: 4, omsetning: 100 })
    expect(banana.bonder.map((b) => b.belop)).toEqual([50, 50])
    expect(candy.bonder.map((b) => b.belop)).toEqual([50, 0])
    expect(purity.bonder.map((b) => b.belop)).toEqual([0, 50])
    expect(rapport.omsetning).toBe(200)
    expect(rapport.ufordelt).toBe(0)
  })

  it("regner en sort som hovedbondens når eieren ikke er medbonde i droppet lenger", () => {
    const rapport = fordel(
      grunnlag({
        sorter: [fra("kari", "karis")],
        ordre: [ordre([{ vare_id: "karis", antall: 3, belop: 147 }])],
      })
    )
    expect(rapport.sorter[0]).toMatchObject({ eier: null })
    expect(rapport.sorter[0].bonder).toEqual([
      { bonde: "fjola", andel: 100, belop: 147 },
      { bonde: "marte", andel: 0, belop: 0 },
    ])
  })

  it("deler på summen når medbøndene har over 100 prosent, så ingen får en negativ del", () => {
    const rapport = fordel(
      grunnlag({
        medbonder: ["marte", "kari"],
        prosent: { marte: 90, kari: 60 },
        sorter: [felles("scoop")],
        ordre: [ordre([{ vare_id: "scoop", antall: 1, belop: 150 }])],
      })
    )
    expect(rapport.sorter[0].bonder.map((b) => b.belop)).toEqual([0, 90, 60])
  })
})

describe("andelen vi tok", () => {
  it("er andelen som fulgte kortbetalingen, ikke prosenten bonden har nå, og delene går opp", () => {
    // Betalt mens bonden var på Gratis (4 % av 111 kr = 4,44 kr). Nå er hun på Premium (2 %).
    const rapport = fordel(
      grunnlag({
        prosent: { marte: 33 },
        sorter: [felles("scoop", 3)],
        ordre: [{ ...ordre([{ vare_id: "scoop", antall: 3, belop: 111 }]), andel: 4.44 }],
        plattform_prosent: 2,
      })
    )
    expect(rapport.plattform).toBe(4.44)
    // 111 kr delt 67/33 er 74,37 og 36,63 kr. Andelen deles i samme forhold: 297,48 og 146,52 øre, og øret går til
    // den med størst rest.
    expect(rapport.bonder.map((b) => b.plattform)).toEqual([2.97, 1.47])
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
        sorter: [egen("scoop", 10)],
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
