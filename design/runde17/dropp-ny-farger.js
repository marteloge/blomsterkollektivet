// LAGET AV kortfarger.py. Ikke rediger for hånd: kjør python3 design/runde17/kortfarger.py.
// Fargen bak teksten i kortene, regnet ut fra delen av toppbildet der fargelaget legger seg over, løftet til en lys tone
// (OKLCH L 0,91). farge er for hel (standard), fargeHalv for halv og felt. fokus er bondens fokuspunkt.
// I butikken: regnes ut når bildet lastes opp, og lagres på droppet.
globalThis.KORTFARGER = {
  "bukett-kosmos.jpg": {
    "bilde": "assets/topp/bukett-kosmos.jpg",
    "raa": "#312F24",
    "snitt": "#322B23",
    "andel": 0.34,
    "fokus": "50% 45%",
    "farge": "#E4E2D4",
    "fargeHalv": "#E6DFDE",
    "mork": "#4A483C",
    "kontrast": {
      "svartPaRaa": 1.6,
      "svartPaFarge": 16.1,
      "dusPaFarge": 6.5,
      "hvitPaMork": 9.2
    }
  },
  "georginer.jpg": {
    "bilde": "assets/topp/georginer.jpg",
    "raa": "#766F2D",
    "snitt": "#968A46",
    "andel": 0.25,
    "fokus": null,
    "farge": "#E7E3BE",
    "fargeHalv": "#D4E9C8",
    "mork": "#4F490A",
    "kontrast": {
      "svartPaRaa": 4.1,
      "svartPaFarge": 16.1,
      "dusPaFarge": 6.5,
      "hvitPaMork": 9.2
    }
  },
  "hage-sti.jpg": {
    "bilde": "assets/topp/hage-sti.jpg",
    "raa": "#77713A",
    "snitt": "#8A7D41",
    "andel": 0.26,
    "fokus": null,
    "farge": "#E7E3BD",
    "fargeHalv": "#E6E4BE",
    "mork": "#4F490F",
    "kontrast": {
      "svartPaRaa": 4.2,
      "svartPaFarge": 16.1,
      "dusPaFarge": 6.5,
      "hvitPaMork": 9.2
    }
  },
  "scoop.webp": {
    "bilde": "assets/topp/scoop.webp",
    "raa": "#DBB4AB",
    "snitt": "#DFBFB8",
    "andel": 0.29,
    "fokus": "70% 45%",
    "farge": "#FFD7CD",
    "fargeHalv": "#FAD9CD",
    "mork": "#5F3E37",
    "kontrast": {
      "svartPaRaa": 11.1,
      "svartPaFarge": 15.9,
      "dusPaFarge": 6.4,
      "hvitPaMork": 9.4
    }
  },
  "plugg-hender.jpg": {
    "bilde": "assets/prove/plugg-hender.jpg",
    "raa": "#494831",
    "snitt": "#707951",
    "andel": 0.35,
    "fokus": "55% 45%",
    "farge": "#E4E3C8",
    "fargeHalv": "#E5E0DC",
    "mork": "#4A4932",
    "kontrast": {
      "svartPaRaa": 2.3,
      "svartPaFarge": 16.1,
      "dusPaFarge": 6.5,
      "hvitPaMork": 9.2
    }
  },
  "scabiosa-burgunder.jpg": {
    "bilde": "assets/prove/scabiosa-burgunder.jpg",
    "raa": "#473630",
    "snitt": "#554339",
    "andel": 0.26,
    "fokus": "50% 58%",
    "farge": "#F2DCD4",
    "fargeHalv": "#E9E0D3",
    "mork": "#55433D",
    "kontrast": {
      "svartPaRaa": 1.8,
      "svartPaFarge": 16.0,
      "dusPaFarge": 6.4,
      "hvitPaMork": 9.3
    }
  },
  "cosmos-hvit.jpg": {
    "bilde": "assets/prove/cosmos-hvit.jpg",
    "raa": "#A29D97",
    "snitt": "#979389",
    "andel": 0.28,
    "fokus": "55% 40%",
    "farge": "#E6E0DA",
    "fargeHalv": "#E1E3D0",
    "mork": "#4B4742",
    "kontrast": {
      "svartPaRaa": 7.8,
      "svartPaFarge": 16.0,
      "dusPaFarge": 6.5,
      "hvitPaMork": 9.2
    }
  },
  "scabiosa-rosa-hvit.jpg": {
    "bilde": "assets/prove/scabiosa-rosa-hvit.jpg",
    "raa": "#480936",
    "snitt": "#A07381",
    "andel": 0.29,
    "fokus": "65% 40%",
    "farge": "#FAD5EA",
    "fargeHalv": "#E7E1D0",
    "mork": "#683255",
    "kontrast": {
      "svartPaRaa": 1.4,
      "svartPaFarge": 15.8,
      "dusPaFarge": 6.3,
      "hvitPaMork": 9.7
    }
  },
  "marked.jpg": {
    "bilde": "assets/prove/marked.jpg",
    "raa": "#B6A172",
    "snitt": "#565239",
    "andel": 0.24,
    "fokus": null,
    "farge": "#F0E0BC",
    "fargeHalv": "#F9DCBF",
    "mork": "#584516",
    "kontrast": {
      "svartPaRaa": 8.3,
      "svartPaFarge": 16.1,
      "dusPaFarge": 6.5,
      "hvitPaMork": 9.2
    }
  },
  "scabiosa-rosa.jpg": {
    "bilde": "assets/prove/scabiosa-rosa.jpg",
    "raa": "#976889",
    "snitt": "#A67892",
    "andel": 0.31,
    "fokus": "50% 45%",
    "farge": "#F9D5ED",
    "fargeHalv": "#D2E2FD",
    "mork": "#623756",
    "kontrast": {
      "svartPaRaa": 4.7,
      "svartPaFarge": 15.8,
      "dusPaFarge": 6.3,
      "hvitPaMork": 9.5
    }
  }
}
