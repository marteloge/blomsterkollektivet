import { FARGEGRUPPER, fargegrupperAv } from "../../modules/plantebibliotek/models/felles"
import { FARGEORD } from "../../scripts/fyll-nyanser"
import { nyanserFraFarge } from "../nyanser-fra-farge"

// Nyansene sortene fikk av fargeteksten da nyansene kom (scripts/fyll-nyanser.ts), med ordene i skriptet.
describe("nyanserFraFarge", () => {
  it("gir fargegruppenes egne nyanser når sorten ikke har tekst", () => {
    expect(nyanserFraFarge(null, ["rosa", "hvit"], FARGEORD)).toEqual(["rosa", "hvit"])
    expect(nyanserFraFarge("", ["gul"], FARGEORD)).toEqual(["gul"])
  })

  it("tar to nyanser i samme gruppe i den rekkefølgen teksten har dem", () => {
    expect(nyanserFraFarge("fersken og aprikos", ["oransje"], FARGEORD)).toEqual(["fersken", "aprikos"])
    expect(nyanserFraFarge("rosa i midten, blekner mot lys rosa kant", ["rosa"], FARGEORD)).toEqual([
      "rosa",
      "lyserosa",
    ])
  })

  it("tar ikke med en nyanse fra en gruppe sorten ikke har", () => {
    expect(nyanserFraFarge("aprikos og fersken med innslag av krem og laks", ["oransje", "rosa"], FARGEORD)).toEqual([
      "aprikos",
      "fersken",
      "laks",
    ])
  })

  it("leser sammensatte ord", () => {
    // I hver sin gruppe gjelder begge delene. Bare gruppen sorten har, tas med.
    expect(nyanserFraFarge("lavendelblå", ["bla", "lilla"], FARGEORD)).toEqual(["bla", "lavendel"])
    expect(nyanserFraFarge("blekblå til lys lavendelblå", ["bla"], FARGEORD)).toEqual(["lysebla", "bla"])
    // I samme gruppe taper gruppens egen nyanse.
    expect(nyanserFraFarge("laksrosa", ["rosa", "oransje"], FARGEORD)).toEqual(["laks", "oransje"])
    expect(nyanserFraFarge("dyp, dempet plommelilla med mørkt øye", ["lilla"], FARGEORD)).toEqual(["morklilla"])
    // Et forledd gjelder bare et helt fargeord: «lys rosarød» er ikke lys rosa.
    expect(nyanserFraFarge("lys rosarød", ["rosa", "rod"], FARGEORD)).toEqual(["rosa", "rod"])
    // «lys» alene avgjør ingenting.
    expect(nyanserFraFarge("lysende oransje", ["oransje"], FARGEORD)).toEqual(["oransje"])
  })

  it("gir alltid de samme fargegruppene, i samme rekkefølge", () => {
    const sorter: [string, (typeof FARGEGRUPPER)[number][]][] = [
      ["korallrød (oransjecerise)", ["rod", "oransje"]],
      ["kremhvit, elfenben og pudderrosa", ["hvit", "rosa"]],
      ["syregrønne aks som blir burgunder og bronse", ["gronn", "rod", "brun", "lilla"]],
      ["blanding av rosa, gult, aprikos, terrakotta, rødt og hvitt", ["rosa", "gul", "oransje", "rod", "brun", "hvit"]],
      ["mørk rødbrun til nesten svart fiolett", ["rod", "lilla", "svart"]],
      ["blanding av flere farger", ["rosa"]],
    ]
    for (const [farge, grupper] of sorter) {
      expect(fargegrupperAv(nyanserFraFarge(farge, grupper, FARGEORD))).toEqual(grupper)
    }
  })
})
