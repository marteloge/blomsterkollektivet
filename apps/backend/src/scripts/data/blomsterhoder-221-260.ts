import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-221-260»: 40 sorter i 18 arter, til legg-inn-blomsterhoder-221-260.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-221-260.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "viola-x-wittrockiana",
    "latinsk_navn": "Viola x wittrockiana",
    "navn": "Stemorsblomst",
    "andre_navn": [
      "pansy",
      "fiol"
    ],
    "slekt": {
      "handle": "fiol",
      "navn": "Fiol",
      "latinsk_navn": "Viola",
      "andre_navn": [
        "viola"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "krukke",
      "bed",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 15,
    "hoyde_cm_max": 20,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Stemorsblomst er en lav, blomstringsvillig plante til krukker og bed, og de nyere italienske snittsortene gir stengler lange nok til små buketter. Blomstene er spiselige og trives i kjølig vær.",
    "dyrkerad": "Sås innendørs 6–8 uker før siste frost ved 15–18 grader. Frøene dekkes høyst med et tynt lag vermikulitt. Spiretid 10–14 dager; hold jorden jevnt fuktig, høy temperatur gir dårlig spiring. Plantes ut når faren for hard frost er over. Til snitt plantes de tett og gjerne lunt, slik at stenglene strekker seg. Plukk ofte for å holde blomstringen i gang.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "flamenco",
        "navn": "Flamenco",
        "omtale": "Italienske stemorsblomster med store, fylte og halvfylte, krusete blomster på opprette, godt forgrenede planter for snitt."
      }
    ],
    "sorter": [
      {
        "handle": "flamenco-terracotta",
        "navn": "Terracotta",
        "fullt_navn": "Flamenco Terracotta",
        "serie": "flamenco",
        "farge": "terrakotta, kobber og bronse",
        "fargegrupper": [
          "oransje",
          "brun"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "krusete kant",
          "snittsort",
          "spiselig"
        ],
        "omtale": "Krusete blomster i terrakotta, brent oransje, kobber og bronse, ofte med mørkere midte. Fargene varierer fra blomst til blomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/flamenco-terracotta-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flamenco Terracotta",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "soft-light-azure-limonetto",
        "navn": "Soft Light Azure Limonetto",
        "fullt_navn": "Soft Light Azure Limonetto",
        "serie": "flamenco",
        "andre_navn": [
          "Flamenco Soft Light Azure Limonette"
        ],
        "farge": "sitrongul, krem og lys lavendel",
        "fargegrupper": [
          "gul",
          "lilla"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "krusete kant",
          "snittsort",
          "spiselig"
        ],
        "omtale": "Lyse pasteller i syrlig gult og krem med innslag av lys lavendel, og bølgete kronblad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/soft-light-azure-limonetto-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soft Light Azure Limonetto",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flamenco-black-moon",
        "navn": "Black Moon",
        "fullt_navn": "Flamenco Black Moon",
        "serie": "flamenco",
        "farge": "nesten svart",
        "fargegrupper": [
          "svart"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "krusete kant",
          "snittsort"
        ],
        "omtale": "Fløyelsaktig, nesten svart stemorsblomst med myke, krusete kanter. Blomstene er 5–6 cm, og stenglene strekker seg godt til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/flamenco-black-moon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flamenco Black Moon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "imperial-antique-shades",
        "navn": "Antique Shades",
        "fullt_navn": "Imperial Antique Shades",
        "farge": "pastell fersken, rosa, krem, burgunder og gull",
        "fargegrupper": [
          "oransje",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 20,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "svak duft"
        ],
        "omtale": "Blanding av pastellfarger i fersken, rosa, krem, burgunder, gull og hvitt. Blomstene dufter svakt og kan gi stengler på 38–50 cm til snitt om våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/imperial-antique-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Imperial Antique Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "cynoglossum-amabile",
    "latinsk_navn": "Cynoglossum amabile",
    "navn": "Kinesisk forglemmegei",
    "andre_navn": [
      "chinese forget-me-not"
    ],
    "slekt": {
      "handle": "hundetunge",
      "navn": "Hundetunge",
      "latinsk_navn": "Cynoglossum",
      "andre_navn": [
        "cynoglossum"
      ]
    },
    "familie": "Boraginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "kulde": "hardfor",
    "omtale": "Hardfør ettårig med mengder av små, indigoblå blomster fra forsommeren. Fin i blandede buketter.",
    "dyrkerad": "Så direkte i mars og april rett før siste frost, 5 mm dypt, eller inne i januar og februar 6 til 8 uker før siste frost. Spirer på 7 til 10 dager ved 18 til 21 grader. Kan også sås direkte i september for blomstring neste år. Trives i fuktig, veldrenert jord i sol, gjerne med skygge på ettermiddagen. Unngå tung leire.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cynoglossum-amabile",
        "navn": "Kinesisk forglemmegei",
        "fullt_navn": "Cynoglossum amabile",
        "andre_navn": [
          "Chinese Forget-me-Not"
        ],
        "farge": "indigoblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "arten"
        ],
        "omtale": "Arten selv, med mange små indigoblå blomster tidlig på sommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cynoglossum-amabile/cynoglossum-amabile-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cynoglossum amabile",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "callistephus-chinensis",
    "latinsk_navn": "Callistephus chinensis",
    "navn": "Kinaaster",
    "andre_navn": [
      "china aster",
      "annual aster",
      "sommaraster",
      "sommeraster"
    ],
    "slekt": {
      "handle": "kinaaster",
      "navn": "Kinaaster",
      "latinsk_navn": "Callistephus",
      "andre_navn": [
        "callistephus"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "omtale": "Ettårig korgplante med fylte eller halvfylte blomster i hvitt, rosa, lilla, blått, rødt og aprikos. Blomstrer fra midtsommer og utover høsten, og er en klassisk snittblomst. Noen typer er lave, andre høye og trenger støtte.",
    "dyrkerad": "Sås innendørs i februar til mars på overflaten av fuktig, godt drenert såjord, gjerne i pluggbrett, og dekkes tynt med vermikulitt. Spirer på 7 til 10 dager ved 18 til 21 grader. Prikles til egne potter etter om lag fem uker. Herdes og plantes ut når faren for frost er over. Høye sorter bør få støtte.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "lady-coral",
        "navn": "Lady Coral",
        "omtale": "Høye kinaaster med tettfylte blomster av smale, innbøyde kronblad på kraftige, rette stilker, laget for snitt."
      },
      {
        "handle": "matsumoto",
        "navn": "Matsumoto",
        "omtale": "Kinaaster for snittproduksjon med halvfylte blomster, rett vekst og bredt fargeutvalg.",
        "foredler": "Takii"
      }
    ],
    "sorter": [
      {
        "handle": "lady-coral-chamois",
        "navn": "Chamois",
        "fullt_navn": "Lady Coral Chamois",
        "serie": "lady-coral",
        "farge": "blek aprikos til fersken",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "snittsort"
        ],
        "omtale": "Tettfylte blomster i blek aprikos og fersken med innbøyde kronblad som minner om krysantemum. Sterke, rette stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/lady-coral-chamois-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady Coral Chamois",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lady-coral-light-blue",
        "navn": "Light Blue",
        "fullt_navn": "Lady Coral Light Blue",
        "serie": "lady-coral",
        "farge": "lys himmelblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "snittsort"
        ],
        "omtale": "Lyseblå blomster tett pakket med smale, innbøyde kronblad på kraftige, forgreinede stilker. Fargen skal holde seg også i varme somre.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/lady-coral-light-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady Coral Light Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lady-coral-salmon",
        "navn": "Salmon",
        "fullt_navn": "Lady Coral Salmon",
        "serie": "lady-coral",
        "farge": "korall til laks",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "snittsort"
        ],
        "omtale": "Kraftig korall- og laksefarget kinaaster med innbøyde kronblad i krysantemumform. Sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/lady-coral-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady Coral Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "matsumoto-apricot",
        "navn": "Apricot",
        "fullt_navn": "Matsumoto Apricot",
        "serie": "matsumoto",
        "farge": "fersken med gul midte",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 65,
        "egenskaper": [
          "halvfylt",
          "tidlig",
          "snittsort"
        ],
        "omtale": "Mange små ferskenfargede blomster, 4 til 5 cm, med gyllen midte. Tidlig blomstring og rett, forgreinet vekst; stilkene blir 30 til 45 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/matsumoto-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Matsumoto Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "agrostemma-githago",
    "latinsk_navn": "Agrostemma githago",
    "navn": "Klinte",
    "andre_navn": [
      "corn cockle",
      "corncockle",
      "klätt"
    ],
    "slekt": {
      "handle": "klinte",
      "navn": "Klinte",
      "latinsk_navn": "Agrostemma",
      "andre_navn": [
        "agrostemma",
        "klinteslekta"
      ]
    },
    "familie": "Caryophyllaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 15,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Ettårig åkerugras i nellikfamilien med store, enkle blomster på lange, tynne stilker og sparsomt, grågrønt bladverk. Var tidligere vanlig i åkrer på Østlandet, men er nå sjelden i Norge. Brukes som luftig fyllblomst i buketter; hver blomst står kort, men nye knopper åpner seg i vasen. Planten er giftig ved inntak, og frøene må ikke spises.",
    "dyrkerad": "Sås helst direkte ute så snart jorda kan bearbeides om våren, ca. 3 mm dypt. Spirer på 7–14 dager ved 16–21 °C. Tynnes til 15–23 cm når de første varige bladene kommer. Kan også forkultiveres 4–5 uker før siste frost. Så i omganger hver 2.–3. uke fram til midtsommer for lengre blomstring. Trives best i kjølig vær, sol og veldrenert jord. Støtte kan trengs på vindutsatt plass. Høstes når 1–2 blomster i stilken er helt åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "pink-pearls",
        "navn": "Pink Pearls",
        "fullt_navn": "Pink Pearls",
        "farge": "lyserosa med fine årer",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "omtale": "Åpne, lyserosa blomster med fine årer fra midten, på lange stilker. Minner om linblomster, men er større.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/agrostemma-githago/pink-pearls-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Pearls",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "queen-white",
        "navn": "Queen White",
        "fullt_navn": "Queen White",
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "omtale": "Renhvite, store blomster på lange, luftige stilker med sparsomt grågrønt bladverk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/agrostemma-githago/queen-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Queen White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "cosmos-bipinnatus",
    "latinsk_navn": "Cosmos bipinnatus",
    "navn": "Pyntekorg",
    "andre_navn": [
      "cosmos",
      "mexican aster",
      "garden cosmos",
      "rosenskära"
    ],
    "slekt": {
      "handle": "kosmos",
      "navn": "Kosmos",
      "latinsk_navn": "Cosmos",
      "andre_navn": [
        "cosmos"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 35,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 6,
    "omtale": "Ettårig sommerblomst med fint fliket bladverk og enkle eller fylte kurver på lange, forgreinede stilker. Gir blomster fra sommer til frost og er mye brukt i bed og til snitt.",
    "dyrkerad": "Så inne tidlig vår, dekk frøet med om lag 5 mm jord. Spirer på 1 til 3 uker ved 15 til 20 grader. Prikles i egne potter og plantes ut etter siste frost, med 25 til 35 cm avstand i full sol. Topp over 2 til 3 bladpar for buskete planter. Høye sorter trenger oppbinding. Høst i knoppstadiet og høst ofte, ellers setter planten frø og stopper blomstringen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cupcakes",
        "navn": "Cupcakes"
      },
      {
        "handle": "popsocks",
        "navn": "Popsocks"
      }
    ],
    "sorter": [
      {
        "handle": "cupcakes-white",
        "navn": "White",
        "fullt_navn": "Cupcakes White",
        "serie": "cupcakes",
        "farge": "krystallhvit med gule pollenbærere",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 101,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "sammenvokste kronblad",
          "skålform"
        ],
        "omtale": "Hvit sort i Cupcakes-serien, der kronbladene er vokst sammen til en bølgete skål som minner om en muffinsform. Gule pollenbærere i midten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/cupcakes-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cupcakes White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "kiiro",
        "navn": "Kiiro",
        "fullt_navn": "Kiiro",
        "farge": "blek primulagul med ferskenfarget bakside",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "enkel blomst",
          "høy",
          "frøekte"
        ],
        "omtale": "Høy pyntekorg med enkle, blekgule blomster der baksiden av kronbladene har et ferskenfarget skjær. Fargen varierer litt fra plante til plante, fra kremgul til nesten aprikos. Lange stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/kiiro-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Kiiro",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sweet-dreams",
        "navn": "Sweet Dreams",
        "fullt_navn": "Sweet Dreams",
        "farge": "hvit med gammelrosa tegning rundt gult øye",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Skålformede, hvite blomster med en gammelrosa tegning innerst som rammer inn et gult øye. Blomstrer rikt fra juli til oktober.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/sweet-dreams-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweet Dreams",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "white-popsocks",
        "navn": "White",
        "fullt_navn": "White Popsocks",
        "serie": "popsocks",
        "farge": "snøhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "anemoneblomstret",
          "nektarrik"
        ],
        "omtale": "Snøhvite, anemoneblomstrede kurver med en tett pute av småblomster i midten over en krans av kronblad. Enkelte blomster blir enkle. Blomstrer fra sommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/white-popsocks-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Popsocks",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinops-bannaticus",
    "latinsk_navn": "Echinops bannaticus",
    "navn": "Blå kuletistel",
    "andre_navn": [
      "globe thistle",
      "blå bolltistel",
      "Echinops banaticus"
    ],
    "slekt": {
      "handle": "kuletistel",
      "navn": "Kuletistel",
      "latinsk_navn": "Echinops",
      "andre_navn": [
        "echinops",
        "globe thistle"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 100,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 50,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "herdighet": "H6",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Høy, stivt opprett staude fra Sørøst-Europa med grågrønne, taggete blad og kulerunde blomsterhoder i toppen av stenglene. God til snitt og tørking, og trekker til seg bier og sommerfugler.",
    "dyrkerad": "Så i pluggbrett, trykk frøet lett ned uten å dekke det; lys hjelper spiringen. Spirer på 2 til 3 uker ved 18 til 21 grader. Kan blomstre første år når den sås tidlig. Plant i sol med 50 cm avstand i veldrenert, gjerne kalkrik jord. Tåler tørke når den er etablert. Fjern avblomstrede hoder hvis du vil unngå selvsåing.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "star-frost",
        "navn": "Star Frost",
        "fullt_navn": "Star Frost",
        "farge": "sølvhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "hvit kuletistel",
          "blomstrer første år"
        ],
        "omtale": "Hvit kuletistel med kulerunde, piggete hoder på kraftige, forgreinede stilker. Litt lavere enn de blå sortene. Best å høste før småblomstene har åpnet seg helt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinops-bannaticus/star-frost-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Star Frost",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinops-ritro",
    "latinsk_navn": "Echinops ritro",
    "navn": "Sørkuletistel",
    "andre_navn": [
      "kuletistel",
      "small globe thistle",
      "globe thistle",
      "Echinops ruthenicus",
      "bolltistel"
    ],
    "slekt": {
      "handle": "kuletistel",
      "navn": "Kuletistel",
      "latinsk_navn": "Echinops",
      "andre_navn": [
        "echinops",
        "globe thistle"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 50,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "herdighet": "H6",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Stiv, opprett staude med taggete, fliket bladverk som er hvitt på undersiden og kulerunde, metallisk stålblå blomsterhoder. Hodene er 2,5 til 7,5 cm og brukes friske og tørket. Populær hos bier og sommerfugler.",
    "dyrkerad": "Så inne i februar og mars i dype pluggbrett eller små potter, dekk lett. Spirer på inntil 2 uker. Planten trenger mye rotplass; flytt til egne potter når første ekte blad kommer, og plant ut når nattefrosten er over. Trives best i mager, veldrenert jord i full sol, tåler halvskygge. Blomstrer ofte først andre år. Til snitt høstes hodene når halvparten til tre firedeler av kula har fått farge; til tørk før småblomstene åpner seg. Heng opp til tørk. Del plantene etter 4 til 5 år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "echinops-ritro",
        "navn": "Sørkuletistel",
        "fullt_navn": "Echinops ritro",
        "farge": "stålblå",
        "fargegrupper": [
          "bla"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "arten",
          "tørkeblomst"
        ],
        "omtale": "Arten selv, med blanke, stålblå kulehoder på 2,5 til 7,5 cm. Gir struktur i både friske og tørkede buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinops-ritro/echinops-ritro-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Echinops ritro",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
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
      "Eustoma russellianum"
    ],
    "slekt": {
      "handle": "lisianthus",
      "navn": "Lisianthus",
      "latinsk_navn": "Eustoma",
      "andre_navn": [
        "eustoma"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "kulde": "halvhardfor",
    "omtale": "Lisianthus er egentlig flerårig, men dyrkes som ettårig snittblomst. Den bruker lang tid fra frø til blomstring og egner seg best for drivhus eller tunnel.",
    "dyrkerad": "Sås februar til april på overflaten av fuktig, godt drenert jord uten å dekkes, ved 21–24 grader. Spiretid 10–20 dager. Hold frøene jevnt fuktige; et tynt lag vermikulitt hjelper. Etter spiring kan småplantene stå litt kjøligere (15–20 grader). Prikles i små potter ved 4–5 varige blad. Planten tåler ikke sur jord, og stenglene trenger ofte støttenett.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "corelli-sugoi",
        "navn": "Corelli Sugoi",
        "omtale": "Fylte blomster med store, sterkt frynsete kronblad på kraftige, godt forgrenede stengler.",
        "foredler": "Takii"
      },
      {
        "handle": "croma",
        "navn": "Croma",
        "omtale": "Rosepregede, fylte blomster av middels størrelse på sterke stengler med tykke kronblad, i grupper fra tidlig til sen blomstring.",
        "foredler": "Takii"
      },
      {
        "handle": "rosanne",
        "navn": "Rosanne"
      }
    ],
    "sorter": [
      {
        "handle": "corelli-sugoi-lavender-i",
        "navn": "Lavender I",
        "fullt_navn": "Corelli Sugoi Lavender I",
        "serie": "corelli-sugoi",
        "andre_navn": [
          "Corelli Sugoi Light Lavender"
        ],
        "farge": "blek lavendel",
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "frynsete kronblad"
        ],
        "omtale": "Fylte, krusete blomster i blek lavendel med frynsete kronblad. Planten forgrener seg godt og har sterke stengler til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/corelli-sugoi-lavender-i-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Corelli Sugoi Lavender I",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "croma-champagne",
        "navn": "Champagne",
        "fullt_navn": "Croma Champagne",
        "serie": "croma",
        "farge": "champagne, kremhvit",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "rosepreget"
        ],
        "omtale": "Fylte, rosepregede blomster i kremhvit champagnefarge med krusete kronblad, på sterke stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/croma-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Croma Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pucchino-choco",
        "navn": "Pucchino Choco",
        "fullt_navn": "Pucchino Choco",
        "andre_navn": [
          "Pucchino Choco 3"
        ],
        "farge": "lys rosebrun med tranebærrødt øye",
        "fargegrupper": [
          "rosa",
          "brun"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "F1-hybrid",
          "enkel blomst",
          "småblomstret"
        ],
        "omtale": "Enkle, skålformede småblomster i lys rosebrun antikk tone med mørkt tranebær- til vinrødt midtparti og svakt bølget kant. Kronbladene kan bøyes ut så blomsten minner om sommerfuglranunkel.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/pucchino-choco-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pucchino Choco",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rosanne-deep-brown",
        "navn": "Deep Brown",
        "fullt_navn": "Rosanne Deep Brown",
        "serie": "rosanne",
        "andre_navn": [
          "Rosanne Dark Brown",
          "Rosanne Brown"
        ],
        "farge": "anløpet kobber til plomme",
        "fargegrupper": [
          "brun",
          "lilla"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "krusete",
          "pelletert frø"
        ],
        "omtale": "Krusete blomster i anløpet kobberbrunt som går over i plomme. Blomstene er 5–8 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/rosanne-deep-brown-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rosanne Deep Brown",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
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
      "snapdragon"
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
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig snittblomst med blomster i tette spir på stive stengler. Finnes med klassiske leppeblomster, åpne oppovervendte blomster og fylte blomster. Blomstrer fra sommer til frost og trekker til seg humler.",
    "dyrkerad": "Sås inne 6–8 uker før utplanting. Frøene er lysspirere og skal ikke dekkes med jord, gjerne et tynt lag vermikulitt. Spirer på 1–2 uker ved ca. 20 °C. Prikles når plantene kan håndteres, og herdes før utplanting. Planteavstand 25–30 cm, støtte kan trengs på vindutsatt plass. Toppes ikke; høst hovedskuddet først og la 2–3 bladpar stå, så kommer nye sideskudd. Høstes når omtrent en tredjedel av blomstene på stengelen er åpne. Tåler lave temperaturer og litt frost.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "chantilly",
        "navn": "Chantilly"
      },
      {
        "handle": "madame-butterfly",
        "navn": "Madame Butterfly"
      },
      {
        "handle": "potomac",
        "navn": "Potomac"
      }
    ],
    "sorter": [
      {
        "handle": "chantilly-bronze",
        "navn": "Bronze",
        "fullt_navn": "Chantilly Bronze",
        "serie": "chantilly",
        "farge": "bronse og kobber med støvete rosa toner",
        "fargegrupper": [
          "oransje",
          "brun"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 137,
        "egenskaper": [
          "F1-hybrid",
          "åpen blomst"
        ],
        "omtale": "Åpne, oppovervendte blomster i bronse, kobber og dempet oransje med støvete rosa undertone. Fargen blekner mot krem og hvitt etter hvert som blomstene utvikler seg i vasen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-bronze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Bronze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-white",
        "navn": "White",
        "fullt_navn": "Chantilly White",
        "serie": "chantilly",
        "farge": "renhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "åpen blomst"
        ],
        "omtale": "Renhvite, åpne og oppovervendte blomster i Chantilly-typen. Grei som nøytral farge sammen med både sterke farger og pasteller.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "madame-butterfly-rose",
        "navn": "Rose",
        "fullt_navn": "Madame Butterfly Rose",
        "serie": "madame-butterfly",
        "andre_navn": [
          "Madam Butterfly Rose"
        ],
        "farge": "lys kirsebærrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "fylt"
        ],
        "omtale": "Fylte, azalealignende blomster i en lys cerise til rosenrosa farge, i tette spir på sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-plumblossom",
        "navn": "Plumblossom",
        "fullt_navn": "Potomac Plumblossom",
        "serie": "potomac",
        "farge": "hvit med plommefarget prikker og plommefarget svelg",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "svak duft"
        ],
        "omtale": "Hvite blomster drysset med plommefarget prikker, og hver blomst har et dypt plommefarget svelg. Har svak, søtlig duft. Gruppe 3–4, altså for sommerdyrking.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-plumblossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Plumblossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "tanacetum-parthenium",
    "latinsk_navn": "Tanacetum parthenium",
    "navn": "Matrem",
    "andre_navn": [
      "feverfew",
      "matricaria"
    ],
    "slekt": {
      "handle": "matrem",
      "navn": "Matrem",
      "latinsk_navn": "Tanacetum",
      "andre_navn": [
        "tanacetum"
      ]
    },
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 25,
    "kulde": "halvhardfor",
    "omtale": "Matrem gir mengder av små blomster i forgrenede klaser på lange stilker. Den er en mye brukt fyllblomst i buketter og kan også tørkes.",
    "dyrkerad": "Sås innendørs om våren 6–8 uker før utplanting. Frøene er lysspirere og skal ikke dekkes; spiretid 10–14 dager ved ca. 21 grader. Prikles i egne potter, herdes og plantes ut når faren for frost er over. Høstes når omtrent tre fjerdedeler av blomstene i klasen har åpnet seg; til tørking henges stilkene opp ned.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "vegmo",
        "navn": "Vegmo",
        "omtale": "Matrem for snittproduksjon med jevne, lange stilker og god holdbarhet."
      }
    ],
    "sorter": [
      {
        "handle": "sunny-ball",
        "navn": "Sunny Ball",
        "fullt_navn": "Sunny Ball",
        "serie": "vegmo",
        "andre_navn": [
          "Vegmo Sunny Ball"
        ],
        "farge": "klar gul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "knappeblomst",
          "fyllblomst",
          "pelletert frø"
        ],
        "omtale": "Klaser av små, klargule knappeblomster uten kantkronblad, ca. 1 cm, på sterke stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tanacetum-parthenium/sunny-ball-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sunny Ball",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "vegmo-single",
        "navn": "Single",
        "fullt_navn": "Vegmo Single",
        "serie": "vegmo",
        "farge": "hvit med gul midte",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "enkel blomst",
          "fyllblomst",
          "pelletert frø"
        ],
        "omtale": "Små, hvite prestekragelignende blomster med gul midte i forgrenede klaser på lange, sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tanacetum-parthenium/vegmo-single-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Vegmo Single",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinacea-purpurea",
    "latinsk_navn": "Echinacea purpurea",
    "navn": "Purpursolhatt",
    "andre_navn": [
      "purple coneflower",
      "coneflower"
    ],
    "slekt": {
      "handle": "purpursolhatt",
      "navn": "Purpursolhatt",
      "latinsk_navn": "Echinacea",
      "andre_navn": [
        "echinacea"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 30,
    "herdighet": "H5",
    "kulde": "hardfor",
    "omtale": "Flerårig staude med kurvblomster rundt en hvelvet, piggete midtknapp. Populær hos bier, humler og sommerfugler. Når kronbladene er slitne, kan de fjernes, og midtknappen brukes fersk eller tørket.",
    "dyrkerad": "Sås inne tidlig på våren, uten kuldebehandling. Dekk frøene lett med vermikulitt eller fin jord; spirer på et par uker ved 18–22 °C. Prikles i potter, herdes og plantes ut når frostfaren er over, ca. 30–40 cm mellom plantene. Blomstrer ofte først andre året. Høstes når blomstene er nesten helt åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "primadonna",
        "navn": "Primadonna",
        "omtale": "Frøserie av purpursolhatt med kraftige, blomsterrike planter i klare enkeltfarger, ca. 75 cm høy.",
        "foredler": "Benary"
      }
    ],
    "sorter": [
      {
        "handle": "primadonna-deep-pink",
        "navn": "Deep Pink",
        "fullt_navn": "Primadonna Deep Pink",
        "serie": "primadonna",
        "andre_navn": [
          "Primadonna Deep Rose"
        ],
        "farge": "dyp rosa med mørk, rosaoransje midtknapp",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 90,
        "omtale": "Dyprosa kronblad rundt en mørk, rosaoransje midtknapp. Høy sort som blomstrer fra sommer til høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/primadonna-deep-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Primadonna Deep Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "primadonna-white",
        "navn": "White",
        "fullt_navn": "Primadonna White",
        "serie": "primadonna",
        "farge": "kremhvit med gyllenbrun midtknapp",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "omtale": "Kremhvite kronblad rundt en gyllenbrun, piggete midtknapp. FloraMuse har god erfaring med den også på tung leirjord.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/primadonna-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Primadonna White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "ranunculus-asiaticus",
    "latinsk_navn": "Ranunculus asiaticus",
    "navn": "Ranunkel",
    "andre_navn": [
      "persian buttercup"
    ],
    "slekt": {
      "handle": "ranunkel",
      "navn": "Ranunkel",
      "latinsk_navn": "Ranunculus",
      "andre_navn": [
        "ranunculus"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 23,
    "kulde": "halvhardfor",
    "omtale": "Knollvekst med rosettformede eller enkle blomster i mange farger på lange stilker. Mye brukt som snittblomst.",
    "dyrkerad": "Bløtlegg knollene 3 til 4 timer i romtemperert vann, ikke lenger, ellers råtner de. Plant 5 til 8 cm dypt med «fingrene» ned og om lag 23 cm avstand, i solrik, lun og veldrenert jord. Hold jevnt fuktig uten at det blir vassjuk. Ta knollene opp etter at bladverket har visnet og lagre dem kjølig og tørt.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "natura-moderna",
        "navn": "Natura Moderna"
      }
    ],
    "sorter": [
      {
        "handle": "natura-moderna-energia",
        "navn": "Energia",
        "fullt_navn": "Natura Moderna Energia",
        "serie": "natura-moderna",
        "andre_navn": [
          "Cloni Natura Moderna Energia"
        ],
        "farge": "sterk rosa med rosenrød midte",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "glansfulle kronblad",
          "godt forgreinet"
        ],
        "omtale": "Sterkt rosa blomster med rosenrød midte og en svak glans på kronbladene. Kraftige, godt forgreinede stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/natura-moderna-energia-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Natura Moderna Energia",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "natura-moderna-venus",
        "navn": "Venus",
        "fullt_navn": "Natura Moderna Venus",
        "serie": "natura-moderna",
        "andre_navn": [
          "Cloni Natura Moderna Venus"
        ],
        "farge": "rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "spisse kronblad",
          "edderkoppform"
        ],
        "omtale": "Rosa ranunkel med smale, spisse kronblad som gir en edderkoppaktig, skulpturell form, ulik de fylte ranunklene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/natura-moderna-venus-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Natura Moderna Venus",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "rudbeckia-hirta",
    "latinsk_navn": "Rudbeckia hirta",
    "navn": "Rudbeckia",
    "andre_navn": [
      "black-eyed susan"
    ],
    "slekt": {
      "handle": "rudbeckia",
      "navn": "Rudbeckia",
      "latinsk_navn": "Rudbeckia"
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "omtale": "Kortlivet staude som dyrkes som ettårig, med korgblomster i gult, oransje og rødbrunt rundt en mørk midte. Blomstrer fra juli til høsten og holder seg godt som snittblomst.",
    "dyrkerad": "Sås innendørs februar til april og dekkes med et tynt lag jord. Spirer på 14 til 21 dager ved 15 til 20 grader. Prikles når småplantene er 5 til 7 cm, og holdes i blad, ikke i stengel. Herdes og plantes ut i slutten av mai eller tidlig i juni med ca. 30 cm avstand. Fjern visne blomster.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cherokee-sunset",
        "navn": "Cherokee Sunset",
        "fullt_navn": "Cherokee Sunset",
        "farge": "gult, oransje, bronse og mahogni",
        "fargegrupper": [
          "gul",
          "oransje",
          "brun"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 11,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "fylt og halvfylt"
        ],
        "omtale": "Blanding med fylte og halvfylte blomster i gult, oransje, bronse, kobber og mahogni rundt mørk midte; ingen blomster er helt like. Blomstene blir 8 til 11 cm. Vant All-America Selections i 2002.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/cherokee-sunset-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cherokee Sunset",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "rudbeckia-triloba",
    "latinsk_navn": "Rudbeckia triloba",
    "andre_navn": [
      "brown-eyed susan"
    ],
    "slekt": {
      "handle": "rudbeckia",
      "navn": "Rudbeckia",
      "latinsk_navn": "Rudbeckia"
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 91,
    "hoyde_cm_max": 107,
    "blomstring_fra": 7,
    "blomstring_til": 11,
    "kulde": "hardfor",
    "omtale": "Staude som blomstrer første år fra frø, sent i sesongen. Passer i bed og som snittblomst.",
    "dyrkerad": "Sås innendørs februar til april i fuktig, godt drenert såjord og dekkes tynt med vermikulitt. Spirer på 10 til 14 dager ved ca. 20 grader. Spirer den ikke etter 3 til 4 uker, sett brettet i kjøleskap i fire uker og så tilbake i varmen. Prikles i 9 cm potter, dyrkes kjølig og plantes ut etter frost på et solrikt, godt drenert sted. Del plantene med noen års mellomrom om våren.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "prairie-glow",
        "navn": "Prairie Glow",
        "fullt_navn": "Prairie Glow",
        "andre_navn": [
          "Triloba Prairie Glow"
        ],
        "farge": "gul med rødt øye, røde og oransje toner",
        "fargegrupper": [
          "gul",
          "rod",
          "oransje"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 152,
        "egenskaper": [
          "blomstrer første år",
          "sen"
        ],
        "omtale": "Blomster i røde og oransje toner, mange med gule spisser; øyet er rødt og blekner mot oransjerødt og bronse. Mange forgreinede, mørkt rødlige stengler. Blomstrer sent og første år fra frø.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-triloba/prairie-glow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Prairie Glow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "silene-vulgaris",
    "latinsk_navn": "Silene vulgaris",
    "navn": "Engsmelle",
    "andre_navn": [
      "bladder campion",
      "maiden's tears",
      "Silene cucubalus",
      "smällglim"
    ],
    "slekt": {
      "handle": "smelle",
      "navn": "Smelle",
      "latinsk_navn": "Silene",
      "andre_navn": [
        "silene",
        "campion"
      ]
    },
    "familie": "Caryophyllaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "herdighet": "H7",
    "kulde": "hardfor",
    "vaseliv_dager_min": 3,
    "vaseliv_dager_max": 5,
    "omtale": "Flerårig viltvoksende urt i nellikfamilien, vanlig i enger over hele Norge. Har grågrønne blad og hvite blomster med et oppblåst, ballongformet beger, ofte med rosa eller fiolette årer. Gir et lett, naturlig preg i bed og buketter.",
    "dyrkerad": "Kan sås direkte på voksestedet høst eller tidlig vår, eller inne. Frøet er lysspirer: trykk det ned uten å dekke. Spirer på 2 til 3 uker. Plant med 25 til 30 cm avstand i sol eller lett halvskygge i mager, veldrenert jord; næringsrik jord gir mye blad og færre blomster. Trenger ikke oppbinding eller topping. Klipp ned etter blomstring. Sår seg lett selv.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "silene-vulgaris",
        "navn": "Engsmelle",
        "fullt_navn": "Silene vulgaris",
        "farge": "hvit med støvrosa beger",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "arten",
          "oppblåst beger"
        ],
        "omtale": "Arten selv, med små hvite blomster over runde, oppblåste beger i støvrosa på tynne, forgreinede stengler. Brukes som lett innslag i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/silene-vulgaris/silene-vulgaris-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Silene vulgaris",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "helianthus-annuus",
    "latinsk_navn": "Helianthus annuus",
    "navn": "Solsikke",
    "andre_navn": [
      "sunflower",
      "solros"
    ],
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus",
      "andre_navn": [
        "helianthus"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 15,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "omtale": "Ettårig solsikke med store korgblomster fra midtsommer til høst. Snittsortene er ofte enstilkede og pollenfrie, i gult, krem, oransje og rødbrune toner.",
    "dyrkerad": "Kan sås direkte, men forkultur innendørs i pluggbrett fra mars gir mindre tap til fugl og gnagere. Plant ut etter siste frost, før plantene blir lange. Enstilkede snittsorter skal ikke toppes og kan plantes tett, ca. 15 cm, for slankere stilker. Bind opp høye planter. Høst når blomsten så vidt åpner seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "sun-fill",
        "navn": "Sun Fill",
        "omtale": "Pollenfrie solsikker som høstes i knopp for de dekorative begerbladene som omslutter blomsten, brukt som grønt i buketter.",
        "foredler": "Tom Heaton"
      }
    ],
    "sorter": [
      {
        "handle": "limoncello",
        "navn": "Limoncello",
        "fullt_navn": "Limoncello",
        "farge": "sitrongul med lysere spisser, mørk midte",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 130,
        "hoyde_cm_max": 182,
        "egenskaper": [
          "pollenfri",
          "enstilket",
          "tidlig",
          "F1-hybrid"
        ],
        "omtale": "Sitrongule kronblad med kremgule spisser rundt en mørk midte. Uforgreinet og pollenfri snittsort som blomstrer tidlig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/limoncello-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Limoncello",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ruby-eclipse",
        "navn": "Ruby Eclipse",
        "fullt_navn": "Ruby Eclipse",
        "farge": "rubinrød med krem kant, mørk midte",
        "fargegrupper": [
          "rod",
          "hvit"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "enstilket",
          "snittsort"
        ],
        "omtale": "Mørk, nesten sjokoladebrun midte som går over i rubin- og vinrødt, før kronbladene lysner mot krem og beigegult ytterst. Enstilket snittsort med sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/ruby-eclipse-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ruby Eclipse",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sun-fill-green",
        "navn": "Green",
        "fullt_navn": "Sun Fill Green",
        "serie": "sun-fill",
        "andre_navn": [
          "SunFill Green",
          "Sun-Fill Green"
        ],
        "farge": "grønne begerblad",
        "fargegrupper": [
          "gronn"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 183,
        "egenskaper": [
          "F1-hybrid",
          "pollenfri",
          "enstilket",
          "høstes i knopp",
          "bladverk"
        ],
        "omtale": "Dyrkes for de grønne, spisse begerbladene som omslutter knoppen, ikke for kronbladene. Hodene blir 8 til 10 cm og brukes som grønt i buketter. Høstes før de gule kronbladene kommer frem.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/sun-fill-green-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sun Fill Green",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sun-fill-purple",
        "navn": "Purple",
        "fullt_navn": "Sun Fill Purple",
        "serie": "sun-fill",
        "andre_navn": [
          "SunFill Purple",
          "Sun-Fill Purple"
        ],
        "farge": "grønne begerblad med lilla spisser",
        "fargegrupper": [
          "gronn",
          "lilla"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 182,
        "hoyde_cm_max": 182,
        "egenskaper": [
          "F1-hybrid",
          "høstes i knopp",
          "bladverk"
        ],
        "omtale": "Dyrkes for begerbladene, som er grønne og går over i lilla mot spissene. Hodene blir 8 til 10 cm og brukes som grønt i buketter. Høstes før de gule kronbladene kommer frem.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/sun-fill-purple-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sun Fill Purple",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "papaver-nudicaule",
    "latinsk_navn": "Papaver nudicaule",
    "navn": "Sibirvalmue",
    "andre_navn": [
      "iceland poppy"
    ],
    "slekt": {
      "handle": "valmue",
      "navn": "Valmue",
      "latinsk_navn": "Papaver",
      "andre_navn": [
        "papaver",
        "poppy"
      ]
    },
    "familie": "Papaveraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "dyrkerad": "Spiring kan ta opptil 30 dager.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "colibri",
        "navn": "Colibri"
      }
    ],
    "sorter": [
      {
        "handle": "colibri-bianco",
        "navn": "Bianco",
        "fullt_navn": "Colibri Bianco",
        "serie": "colibri",
        "farge": "snøhvit med gule støvbærere",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 63,
        "hoyde_cm_max": 63,
        "egenskaper": [
          "store blomster"
        ],
        "omtale": "Store, kruset snøhvite blomster med gule støvbærere. Colibri er foredlet i Italia for snittblomstproduksjon.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-nudicaule/colibri-bianco-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colibri Bianco",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "papaver-somniferum",
    "latinsk_navn": "Papaver somniferum",
    "navn": "Opiumsvalmue",
    "andre_navn": [
      "opium poppy",
      "peony poppy",
      "breadseed poppy",
      "Papaver paeoniflorum",
      "Papaver somniferum var. paeoniiflorum"
    ],
    "slekt": {
      "handle": "valmue",
      "navn": "Valmue",
      "latinsk_navn": "Papaver",
      "andre_navn": [
        "papaver",
        "poppy"
      ]
    },
    "familie": "Papaveraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 90,
    "hoyde_cm_max": 150,
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "omtale": "Ettårig valmue med blågrønne, tannete blader, hul stengel og store blomster i hvitt, rosa, lilla eller rødt. Etter blomstringen kommer store frøkapsler som er fine i buketter, ferske eller tørket. Hele planten har melkesaft, og den er skadelig å spise.",
    "dyrkerad": "Tåler dårlig omplanting og sås best direkte der den skal stå, om våren eller høsten. Spiring kan ta opptil 30 dager. Trives i veldrenert jord i sol eller lett skygge. Plukk eller fjern visne blomster for lengre blomstring, og fjern frøkapslene om du ikke vil at den skal så seg selv.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "paeoniflorum-black-beauty",
        "navn": "Paeoniflorum Black Beauty",
        "fullt_navn": "Paeoniflorum Black Beauty",
        "andre_navn": [
          "Black Beauty",
          "Papaver somniferum (Paeoniiflorum Group) 'Black Beauty'"
        ],
        "farge": "mørk rødlilla, nesten svart",
        "fargegrupper": [
          "lilla",
          "svart"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte, silkeaktige pionlignende blomster i mørk rødlilla som nesten virker svart, etterfulgt av store, blågrønne frøkapsler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-somniferum/paeoniflorum-black-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Paeoniflorum Black Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-221-260",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
