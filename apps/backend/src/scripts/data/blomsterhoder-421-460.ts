import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-421-460»: 38 sorter i 3 arter, til legg-inn-blomsterhoder-421-460.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-421-460.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// De to lupinene i pakken (nr. 379 og 380) er holdt utenfor: butikken selger dem som hagelupin, som det er forbudt å
// innføre, omsette og sette ut i Norge (forskrift om fremmede organismer, vedlegg I).
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "matthiola-incana",
    "latinsk_navn": "Matthiola incana",
    "navn": "Levkøy",
    "andre_navn": [
      "stock",
      "stocks"
    ],
    "slekt": {
      "handle": "levkoy",
      "navn": "Levkøy",
      "latinsk_navn": "Matthiola",
      "andre_navn": [
        "matthiola"
      ]
    },
    "familie": "Brassicaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "omtale": "Levkøy gir tette spir av sterkt duftende blomster på kraftige stilker, enkle eller fylte. Den er en verdsatt snittblomst og passer også i krukke og bed.",
    "dyrkerad": "Så på overflaten av lett såjord og dekk tynt med vermikulitt. Spirer på 7 til 10 dager ved 18 til 20 grader. Senk temperaturen til 5 til 8 grader når frøplantene er oppe (rundt 14 dager). Lyse frøplanter gir oftest fylte blomster, mørke gir enkle, så sorter ved prikling. Prikle forsiktig i store pluggbrett, hold kjølig og plant ut når frostfaren er over. Vil ha sol og gjerne en lun plass.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "summer",
        "navn": "Summer",
        "omtale": "Levkøyserie i mange farger med duft, kraftige snittstilker og blomstring fra forsommer til høst."
      }
    ],
    "sorter": [
      {
        "handle": "summer-blue",
        "navn": "Blue",
        "fullt_navn": "Summer Blue",
        "serie": "summer",
        "farge": "klar blå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Klar blå levkøy i Summer-serien med kraftige stilker. Blomstrer fra forsommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-buttermilk",
        "navn": "Buttermilk",
        "fullt_navn": "Summer Buttermilk",
        "serie": "summer",
        "farge": "kremgul",
        "fargegrupper": [
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Kremgul levkøy i Summer-serien med kraftige stilker. Blomstrer fra forsommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-buttermilk-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Buttermilk",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-cherry",
        "navn": "Cherry",
        "fullt_navn": "Summer Cherry",
        "serie": "summer",
        "farge": "myk lyserosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Myk lyserosa levkøy i Summer-serien, til tross for navnet ikke kirsebærrød. Kraftige stilker og blomstring fra forsommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-cherry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Cherry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-pastels-mixed",
        "navn": "Pastels Mixed",
        "fullt_navn": "Summer Pastels Mixed",
        "serie": "summer",
        "farge": "blanding av aprikos, kremgult og lyserosa",
        "fargegrupper": [
          "oransje",
          "gul",
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft",
          "blanding"
        ],
        "omtale": "Frøblanding i Summer-serien med myk aprikos, kremgult (buttermilk) og lyserosa (cherry blossom). Kraftige stilker og blomstring fra forsommer til høst. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-pastels-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Pastels Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-pink",
        "navn": "Pink",
        "fullt_navn": "Summer Pink",
        "serie": "summer",
        "farge": "lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Lys rosa levkøy i Summer-serien med kraftige stilker. Blomstrer fra forsommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-rose",
        "navn": "Rose",
        "fullt_navn": "Summer Rose",
        "serie": "summer",
        "farge": "dyp rosenrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Dyp rosenrosa levkøy i Summer-serien med kraftige stilker. Blomstrer fra forsommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/summer-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "turkish-delight",
        "navn": "Turkish Delight",
        "fullt_navn": "Turkish Delight",
        "farge": "blanding av pudderblått, lyserosa og rosenrosa",
        "fargegrupper": [
          "bla",
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft",
          "blanding",
          "tidlig",
          "ca. 55 % fylte"
        ],
        "omtale": "Frøblanding med pudderblått, lyserosa og rosenrosa. Avlet for kort dag og lite lys, og gir en ekstra tidlig blomstring om våren. Omtrent 55 % av plantene får fylte blomster, og stilkene holder lenge i vase. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/turkish-delight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Turkish Delight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eustoma-grandiflorum",
    "latinsk_navn": "Eustoma grandiflorum",
    "andre_navn": [
      "lisianthus",
      "prairie gentian",
      "Texas bluebell",
      "Eustoma russellianum",
      "Lisianthus grandiflorum"
    ],
    "slekt": {
      "handle": "lisianthus",
      "navn": "Lisianthus",
      "latinsk_navn": "Eustoma",
      "andre_navn": [
        "eustoma"
      ]
    },
    "familie": "Gentianaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "omtale": "Flerårig i naturen, men dyrkes som ettårig. Rose- eller klokkelignende blomster på lange stengler, mye brukt som snittblomst med lang holdbarhet.",
    "dyrkerad": "Sås februar til april på fuktig, godt drenert jord uten å dekke frøet, ved 21–24 °C; spiring tar 10–20 dager. Frøet må ikke tørke ut. Etter spiring kan småplantene stå kjøligere, 16–20 °C. Veksten går sakte i starten mens røttene utvikles. Prikles i små potter ved 4–5 varige blad. Liker ikke sur jord; kalk ved behov. Vann jevnt, men ikke for mye, og gi støtte til stenglene. Full sol.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "aube",
        "navn": "Aube",
        "omtale": "Store, godt fylte blomster med harde kronblad og langt vaseliv, i blomstringsgruppe 3 og 4.",
        "foredler": "Sakata"
      },
      {
        "handle": "can-can",
        "navn": "Can Can",
        "omtale": "Middels store, fylte blomster samlet i toppen av stengelen, som åpner seg samtidig og gir buketteffekt.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "corelli-sugoi",
        "navn": "Corelli Sugoi"
      },
      {
        "handle": "croma",
        "navn": "Croma"
      },
      {
        "handle": "pucchino",
        "navn": "Pucchino",
        "omtale": "Enkle, små, koppformede blomster med tykke, harde kronblad og svært langt vaseliv; farger Mint, Choco og Prune.",
        "foredler": "Miyoshi"
      }
    ],
    "sorter": [
      {
        "handle": "aube-light-pink",
        "navn": "Light Pink",
        "fullt_navn": "Aube Light Pink",
        "serie": "aube",
        "andre_navn": [
          "Aube 3 Light Pink"
        ],
        "farge": "klar lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "stor blomst",
          "blomstringsgruppe III",
          "tidlig"
        ],
        "omtale": "Store, godt fylte blomster med kronblad i lag, i klar lys rosa. Rette stengler med mange knopper, og kronbladene er harde og tåler håndtering. Langt vaseliv, mye brukt i brudebinderi.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/aube-light-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Aube Light Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "can-can-carmine-rose",
        "navn": "Carmine Rose",
        "fullt_navn": "Can Can Carmine Rose",
        "serie": "can-can",
        "farge": "dyp karminrosa",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "middels blomst",
          "buketteffekt",
          "blomstringsgruppe II"
        ],
        "omtale": "Middels store, fylte blomster i dyp, rik rosa. Blomstene samles i toppen av stengelen og åpner seg nesten samtidig, så hver stengel blir som en liten bukett. Trenger ikke toppes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/can-can-carmine-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Can Can Carmine Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "corelli-sugoi-deep-pink-iii",
        "navn": "Deep Pink III",
        "fullt_navn": "Corelli Sugoi Deep Pink III",
        "serie": "corelli-sugoi",
        "farge": "rosenrosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 9,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 79,
        "hoyde_cm_max": 99,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "frynsete kronblad",
          "ekstra stor blomst",
          "blomstringsgruppe III"
        ],
        "omtale": "Fylte, rosenrosa blomster med store, sterkt frynsete kronblad. Blomstrer i toppen av stengelen og har mange, tykke kronblad. Takii advarer mot tippbrann og stengelbrekk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/corelli-sugoi-deep-pink-iii-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Corelli Sugoi Deep Pink III",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "corelli-sugoi-light-pink-iii",
        "navn": "Light Pink III",
        "fullt_navn": "Corelli Sugoi Light Pink III",
        "serie": "corelli-sugoi",
        "farge": "sukkerrosa, lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 79,
        "hoyde_cm_max": 99,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "frynsete kronblad",
          "stor blomst",
          "blomstringsgruppe III"
        ],
        "omtale": "Store, lyst sukkerrosa blomster med frynsete kronblad. Kraftige stengler med god fylde, og blomstrer litt tidligere enn Deep Pink III. Kan få tippbrann og stengelbrekk fordi den vokser kraftig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/corelli-sugoi-light-pink-iii-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Corelli Sugoi Light Pink III",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "corelli-sugoi-yellow-iii",
        "navn": "Yellow III",
        "fullt_navn": "Corelli Sugoi Yellow III",
        "serie": "corelli-sugoi",
        "farge": "kremet sitrongul",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 79,
        "hoyde_cm_max": 99,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "frynsete kronblad",
          "stor blomst",
          "blomstringsgruppe III"
        ],
        "omtale": "Store, kremet sitrongule blomster med frynsete kronblad. Blomstrer litt senere enn de andre gruppe III-sortene fra Takii, jevnt, og er mindre utsatt for tippbrann. Følg med på gråskimmel.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/corelli-sugoi-yellow-iii-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Corelli Sugoi Yellow III",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "croma-red",
        "navn": "Red",
        "fullt_navn": "Croma Red",
        "serie": "croma",
        "andre_navn": [
          "Funny Valentine",
          "Croma III Red"
        ],
        "farge": "kirsebærrød, dyp rød",
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "middels blomst",
          "sterk stengel",
          "blomstringsgruppe III"
        ],
        "omtale": "Roseformede, fylte blomster i kirsebærrød til dyp rød. Færre kronblad og litt mindre blomst enn andre Croma-sorter, men svært stive stengler og god forgreining. Holder rundt to uker i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/croma-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Croma Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pucchino-mint",
        "navn": "Mint",
        "fullt_navn": "Pucchino Mint",
        "serie": "pucchino",
        "farge": "frisk limegrønn",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid",
          "enkel blomst",
          "småblomstret",
          "koppformet"
        ],
        "omtale": "Enkle, små, koppformede blomster i frisk limegrønn med grønt øye. Tykke, harde kronblad gir svært langt vaseliv. Miyoshi oppgir at rundt 10 prosent av plantene kan få avvikende farge (rosa eller hvit).",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/pucchino-mint-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pucchino Mint",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pucchino-prune",
        "navn": "Prune",
        "fullt_navn": "Pucchino Prune",
        "serie": "pucchino",
        "farge": "dyp, dempet plommelilla med mørkt øye",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid",
          "enkel blomst",
          "småblomstret",
          "koppformet",
          "mørkt øye"
        ],
        "omtale": "Enkle, koppformede blomster i dyp, dempet plommelilla rundt et mørkt, nesten svart øye. Tykke kronblad og langt vaseliv. Miyoshi oppgir at rundt 10 prosent av plantene kan få avvikende farge (blå eller hvit).",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/pucchino-prune-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pucchino Prune",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "antirrhinum-majus",
    "latinsk_navn": "Antirrhinum majus",
    "navn": "Løvemunn",
    "andre_navn": [
      "snapdragon",
      "snapdragons"
    ],
    "slekt": {
      "handle": "lovemunn",
      "navn": "Løvemunn",
      "latinsk_navn": "Antirrhinum",
      "andre_navn": [
        "antirrhinum"
      ]
    },
    "familie": "Plantaginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "spiselig",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 102,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig snittblomst med tette aks av leppeformede blomster i mange farger. Sortene deles i blomstringsgruppe 1 til 4 etter hvor mye lys, daglengde og varme de trenger; lave grupper blomstrer tidlig i kjølig vær, høye grupper tåler sommervarme. Blomstene kan spises.",
    "dyrkerad": "Så inne 6 til 10 uker før siste frost, fra februar til april. Frøene er lysspirere: trykk dem mot fuktig såjord uten å dekke. Spirer på 7 til 21 dager ved 18 til 21 °C. Prikle ut etter ca. 5 uker, herd plantene og plant ut når frostfaren er over, i sol og næringsrik, veldrenert jord. Nett eller støtte gir rette stengler. Høst når de nederste tredjedelen til halvparten av blomstene i akset er åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "avignon",
        "navn": "Avignon",
        "omtale": "F1-serie for snitt med kraftige stengler, blomstringsgruppe 2."
      },
      {
        "handle": "cannes",
        "navn": "Cannes",
        "omtale": "F1-serie i blomstringsgruppe 2 til 3 for overgangen fra vår til sommer, med stabile, robuste stengler på 80 til 100 cm.",
        "foredler": "Evanthia"
      },
      {
        "handle": "chantilly",
        "navn": "Chantilly",
        "omtale": "Høye løvemunn med åpne sommerfuglblomster som vender oppover; blomstringsgruppe 1-2."
      },
      {
        "handle": "double-frappe",
        "navn": "Double Frappe",
        "omtale": "Fylte, asalealignende blomster i laks, aprikos, lys rosa, rosa, gul og hvit; blomstringsgruppe 2."
      },
      {
        "handle": "doubleshot",
        "navn": "DoubleShot",
        "omtale": "Høye hagesorter med åpne, fylte blomster på kraftige, forgreinete og vindsterke planter.",
        "foredler": "Hem Genetics"
      },
      {
        "handle": "legend",
        "navn": "Legend",
        "omtale": "Snittserie i blomstringsgruppe 1 med tette aks og kraftige stilker som tåler transport.",
        "foredler": "Takii"
      },
      {
        "handle": "legend-double",
        "navn": "Legend Double",
        "omtale": "Fylt utgave av Legend med tette, krusete blomster på stilker på 70–90 cm.",
        "foredler": "Takii"
      }
    ],
    "sorter": [
      {
        "handle": "appleblossom-time",
        "navn": "Appleblossom Time",
        "fullt_navn": "Appleblossom Time",
        "farge": "kremhvit med rosa og aprikos tone",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "tofarget"
        ],
        "omtale": "Lange aks med tofargede blomster: kremhvite kronblader med et svakt drag av rosa og aprikos. Kraftige stengler til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/appleblossom-time-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Appleblossom Time",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "avignon-light-rose",
        "navn": "Light Rose",
        "fullt_navn": "Avignon Light Rose",
        "serie": "avignon",
        "farge": "lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2"
        ],
        "omtale": "Lyserosa blomster på kraftige stengler, til buketter og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/avignon-light-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Avignon Light Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "avignon-mixed",
        "navn": "Mixed",
        "fullt_navn": "Avignon Mixed",
        "serie": "avignon",
        "farge": "blanding av rosa, lys rosa, hvit, burgunder og aprikos",
        "fargegrupper": [
          "rosa",
          "hvit",
          "rod",
          "oransje"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "blomstringsgruppe 2"
        ],
        "omtale": "Frøblanding av Avignon-serien med rosa, sølvrosa (svært lys rosa), hvite, burgunderrøde og aprikosfargede blomster på stive stengler for snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/avignon-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Avignon Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "avignon-rose",
        "navn": "Rose",
        "fullt_navn": "Avignon Rose",
        "serie": "avignon",
        "farge": "varm rosenrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2"
        ],
        "omtale": "Varm rosenrosa snittløvemunn med lang holdbarhet i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/avignon-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Avignon Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "avignon-white",
        "navn": "White",
        "fullt_navn": "Avignon White",
        "serie": "avignon",
        "farge": "klar hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2"
        ],
        "omtale": "Klar hvit snittløvemunn med kraftige, ranke stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/avignon-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Avignon White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bridal-pink",
        "navn": "Bridal Pink",
        "fullt_navn": "Bridal Pink",
        "farge": "rosa i midten, blekner mot lys rosa kant",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2",
          "tidlig"
        ],
        "omtale": "Blomstene går fra rosa i midten via skjellrosa til blek rosa ytterst, og sitter tett i akset. Avlet for korte dager og lave temperaturer, og egner seg til tidlige vårbuketter i tunnel.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/bridal-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bridal Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bronze-beauty",
        "navn": "Bronze Beauty",
        "fullt_navn": "Bronze Beauty",
        "farge": "mangooransje som blekner til gyllengul",
        "fargegrupper": [
          "oransje",
          "gul"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Mangooransje blomster som blekner til varm gyllengul etter hvert som de eldes. Svært kraftige stengler til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/bronze-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bronze Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cannes-lavender",
        "navn": "Lavender",
        "fullt_navn": "Cannes Lavender",
        "serie": "cannes",
        "andre_navn": [
          "Cannes Lavender II-III",
          "Costa Summer Lavender III"
        ],
        "farge": "myk lavendel",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2–3"
        ],
        "omtale": "Myk lavendelfarget snittløvemunn, ca. fem dager tidligere enn Potomac Lavender med lignende farge og stengellengde. Passer på friland og i veksthus.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/cannes-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cannes Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-deep-orange",
        "navn": "Deep Orange",
        "fullt_navn": "Chantilly Deep Orange",
        "serie": "chantilly",
        "farge": "dyp oransje med rustrødt, blekner mot krem",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "F1-hybrid",
          "åpen blomst",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Varm, dyp oransje med innslag av rustrødt. Fargen blekner gradvis mot krem i vasen. Åpne sommerfuglblomster som vender oppover.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-deep-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Deep Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-delight-mixed",
        "navn": "Delight Mixed",
        "fullt_navn": "Chantilly Delight Mixed",
        "serie": "chantilly",
        "farge": "sukkerrosa og myk laks",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "åpen blomst",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Frøblanding av sukkerrosa og myk laksefarget Chantilly med frynsete kanter. God til buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-delight-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Delight Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-mixed",
        "navn": "Mixed",
        "fullt_navn": "Chantilly Mixed",
        "serie": "chantilly",
        "farge": "sju farger: laks, kobber, sitrongul og flere rosa",
        "fargegrupper": [
          "oransje",
          "rosa",
          "gul"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "åpen blomst",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Frøblanding av sju Chantilly-farger, blant annet laks, kobber, sitrongul og flere rosa. Høye planter med store, åpne sommerfuglblomster og sterke stilker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-pretty-in-pink",
        "navn": "Pretty In Pink",
        "fullt_navn": "Chantilly Pretty In Pink",
        "serie": "chantilly",
        "farge": "lys sukkerrosa og candyrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "åpen blomst",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Frøblanding av to rosatoner, lys sukkerrosa og candyrosa. Laget for snitt og buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-pretty-in-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Pretty In Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-soft-mix",
        "navn": "Soft mix",
        "fullt_navn": "Chantilly Soft mix",
        "serie": "chantilly",
        "farge": "bronse, lys laks og lys rosa",
        "fargegrupper": [
          "oransje",
          "rosa",
          "brun"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "åpen blomst"
        ],
        "omtale": "Frøblanding satt sammen av FloraMuse av Chantilly Bronze, Chantilly Light Salmon og Chantilly Light Pink. Myke, pudrete toner som blekner mot krem i vasen. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-soft-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Soft mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-frappe-pink",
        "navn": "Pink",
        "fullt_navn": "Double Frappe Pink",
        "serie": "double-frappe",
        "farge": "klar, fyldig rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte, asalealignende blomster på godt forgreinede planter. Klar og fyldig rosa, sterkere enn Light Pink.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/double-frappe-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Frappe Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-frappe-white",
        "navn": "White",
        "fullt_navn": "Double Frappe White",
        "serie": "double-frappe",
        "farge": "ren hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte, asalealignende blomster på godt forgreinede planter. Ren hvit.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/double-frappe-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Frappe White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-frappe-yellow",
        "navn": "Yellow",
        "fullt_navn": "Double Frappe Yellow",
        "serie": "double-frappe",
        "farge": "klar gul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte, asalealignende blomster på godt forgreinede planter. Frisk, klar gul.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/double-frappe-yellow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Frappe Yellow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "doubleshot-yellow-red-heart",
        "navn": "Yellow Red Heart",
        "fullt_navn": "Double Shot Yellow Red Heart",
        "serie": "doubleshot",
        "andre_navn": [
          "DoubleShot Yellow Red Heart"
        ],
        "farge": "klargul med rødt svelg",
        "fargegrupper": [
          "gul",
          "rod"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "F1-hybrid",
          "halvfylt",
          "åpen blomst",
          "duft",
          "blomstringsgruppe 2–3"
        ],
        "omtale": "Åpne, halvfylte blomster i klar gul med en rød flekk i svelget. Kompakt og vindsterk, med duft, og trekker til seg bier og sommerfugler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/doubleshot-yellow-red-heart-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Shot Yellow Red Heart",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "doubleshot-appleblossom",
        "navn": "Appleblossom",
        "fullt_navn": "Doubleshot Appleblossom",
        "serie": "doubleshot",
        "andre_navn": [
          "Double Shot Appleblossom"
        ],
        "farge": "sukkerrosa og krem, epleblomsttoner",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "åpen blomst",
          "blomstringsgruppe 2–3"
        ],
        "omtale": "Åpne, fylte blomster i myk rosa med innslag av krem. Lav og godt forgrenet, egnet til bed, krukke og mindre buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/doubleshot-appleblossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Doubleshot Appleblossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "doubleshot-peach",
        "navn": "Peach",
        "fullt_navn": "Doubleshot Peach",
        "serie": "doubleshot",
        "andre_navn": [
          "Double Shot Peach"
        ],
        "farge": "fersken med aprikos og pudret rosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "åpen blomst",
          "blomstringsgruppe 2–3"
        ],
        "omtale": "Åpne, fylte blomster i varm fersken som går over i aprikos og lys rosa. Kompakt og godt forgrenet, til bed, krukke og mindre buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/doubleshot-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Doubleshot Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "frappe-serenade-mixed",
        "navn": "Frappe Serenade Mixed",
        "fullt_navn": "Frappe Serenade Mixed",
        "farge": "blanding av aprikos, skjellrosa og kremhvit",
        "fargegrupper": [
          "oransje",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "blanding",
          "enkel blomst",
          "åpen blomst",
          "blomstringsgruppe 2"
        ],
        "omtale": "Frøblanding i pastell: aprikos, lys rosa og kremhvit. Enkle, åpne sommerfuglblomster på greinete stilker, laget for snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/frappe-serenade-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Frappe Serenade Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "legend-double-pink",
        "navn": "Pink",
        "fullt_navn": "Legend Double Pink",
        "serie": "legend-double",
        "andre_navn": [
          "Legend Double™ Pink"
        ],
        "farge": "rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "blomstringsgruppe 1",
          "langt vaseliv"
        ],
        "omtale": "Fullt fylte, krusete rosa blomster tett på kraftige stilker. Gruppe 1, laget for tidlig dyrking i kjølig tunnel eller veksthus.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/legend-double-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Legend Double Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "legend-sherbet-lemons",
        "navn": "Sherbet Lemons",
        "fullt_navn": "Legend Sherbet Lemons",
        "serie": "legend",
        "farge": "blek sitrongul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 1",
          "tett aks"
        ],
        "omtale": "Blek sitrongule blomster tett på aksen. Gruppe 1, best til vinter- og tidlig vårdyrking under kort dag og lav temperatur.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/legend-sherbet-lemons-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Legend Sherbet Lemons",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "legend-sugar-candy",
        "navn": "Sugar Candy",
        "fullt_navn": "Legend Sugar Candy",
        "serie": "legend",
        "farge": "kjølig lavendelrosa",
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 1",
          "tett aks"
        ],
        "omtale": "Lavendelrosa blomster tett på aksen, en uvanlig kjølig rosatone. Gruppe 1, best til vinter- og tidlig vårdyrking.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/legend-sugar-candy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Legend Sugar Candy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-421-460",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
