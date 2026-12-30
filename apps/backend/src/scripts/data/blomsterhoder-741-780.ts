import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-741-780»: 40 sorter i 3 arter, til legg-inn-blomsterhoder-741-780.ts.
// Opplysningene er hentet fra kildene i pakkens sortsoversikt og fra foredlere og sortsregistre 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-741-780.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Sortene i pakken har nummer 723–762 i sortsoversikten: 16 roser, 12 juleroser og 12 hagenelliker, alle forslag til
// biblioteket. Rosene ligger under Rosa x hybrida (Hagerose) og julerosene under Helleborus x hybridus.
// De åtte snittrosene fra David Austin Wedding Roses selges ikke som planter. Marte valgte 2026-12-30 å legge dem ut
// med en setning om det i omtalen.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "helleborus-x-hybridus",
    "latinsk_navn": "Helleborus x hybridus",
    "navn": "Hybridjulerose",
    "andre_navn": [
      "lenten rose",
      "hellebore",
      "Helleborus orientalis",
      "orientjulerose",
      "Helleborus × hybridus"
    ],
    "slekt": {
      "handle": "julerose",
      "navn": "Julerose",
      "latinsk_navn": "Helleborus",
      "andre_navn": [
        "helleborus",
        "hellebore",
        "julros"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "halvskygge",
      "skygge"
    ],
    "hoyde_cm_min": 46,
    "hoyde_cm_max": 61,
    "planteavstand_cm": 46,
    "blomstring_fra": 3,
    "blomstring_til": 4,
    "kulde": "hardfor",
    "vaseliv_dager_min": 3,
    "vaseliv_dager_max": 7,
    "omtale": "Eviggrønn til halvt eviggrønn staude med læraktige, tannete blad og nikkende blomster tidlig på våren. Blomstene finnes enkle og fylte i mange farger fra hvit og gul til rosa, rød og nesten svart. Plantene kan bli svært gamle og brukes i skyggebed og til snitt.",
    "dyrkerad": "Plant i halvskygge eller skygge, skjermet for sterk ettermiddagssol. Den trives best i dyp, næringsrik og veldrenert jord som gjerne er kalkholdig, men tåler også sand og leire. Klipp ned fjorårets blad om våren når de nye blomsterskuddene kommer. Eldre planter liker ikke å bli flyttet eller delt. Til snitt høstes blomstene først når støvbærerne har falt av og frøkapselen har begynt å vokse. Hele planten er svært giftig og saften kan irritere huden, så bruk hansker.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "wedding-party",
        "navn": "Wedding Party",
        "omtale": "Fylte julerosesorter i mange farger fra foredlingen til Hans Hansen hos Walters Gardens.",
        "foredler": "Walters Gardens (Hans Hansen)"
      },
      {
        "handle": "honeymoon",
        "navn": "Honeymoon",
        "omtale": "Enkle julerosesorter fra foredlingen til Hans Hansen hos Walters Gardens.",
        "foredler": "Walters Gardens (Hans Hansen)"
      },
      {
        "handle": "harvington",
        "navn": "Harvington",
        "omtale": "Frøformerte hybridjuleroser som kommer nokså fargeekte fra frø etter mange år med utvalg.",
        "foredler": "Hugh og Elizabeth Nunn, Harvington Hellebores"
      }
    ],
    "sorter": [
      {
        "handle": "tutu",
        "navn": "Tutu",
        "fullt_navn": "Tutu",
        "farge": "blek med rosa prikker og mørk rosarød krage",
        "nyanser": [
          "lyserosa",
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "anemoneblomstret",
          "halvfylt",
          "prikket"
        ],
        "omtale": "Blek, rosaprikket blomst med en kruset, mørk rosarød krage av små kronblad rundt kremhvite støvbærere. Blomstrer fra senvinter til vår.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/tutu-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tutu",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "first-dance",
        "navn": "First Dance",
        "fullt_navn": "First Dance",
        "serie": "wedding-party",
        "farge": "gul, ofte med vinrød kant og årer",
        "nyanser": [
          "gul",
          "burgunder"
        ],
        "fargegrupper": [
          "gul",
          "rod"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "fylt",
          "varierende farge"
        ],
        "omtale": "Fylt blomst som varierer fra klar gul til gul med smal vinrød kant og vinrøde årer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/first-dance-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til First Dance",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dark-and-handsome",
        "navn": "Dark and Handsome",
        "fullt_navn": "Dark and Handsome",
        "serie": "wedding-party",
        "farge": "nesten svart til svartlilla",
        "nyanser": [
          "svart",
          "morklilla"
        ],
        "fargegrupper": [
          "svart",
          "lilla"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylt blomst i nesten svart til svartlilla.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/dark-and-handsome-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dark and Handsome",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sandy-shores",
        "navn": "Sandy Shores",
        "fullt_navn": "Sandy Shores",
        "serie": "honeymoon",
        "farge": "blek aprikos med rosa bakside",
        "nyanser": [
          "aprikos",
          "rosa"
        ],
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Enkel blomst i blek aprikos med rosa farge på baksiden av begerbladene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/sandy-shores-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sandy Shores",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "confetti-cake",
        "navn": "Confetti Cake",
        "fullt_navn": "Confetti Cake",
        "serie": "wedding-party",
        "farge": "hvit med burgunderrøde prikker",
        "nyanser": [
          "hvit",
          "burgunder"
        ],
        "fargegrupper": [
          "hvit",
          "rod"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "fylt",
          "prikket"
        ],
        "omtale": "Fylt, hvit blomst med burgunderrøde prikker som sitter tettest inn mot midten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/confetti-cake-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Confetti Cake",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "true-love",
        "navn": "True Love",
        "fullt_navn": "True Love",
        "serie": "wedding-party",
        "farge": "dyp vinrød",
        "nyanser": [
          "morkrod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylt blomst i dyp vinrød farge.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/true-love-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til True Love",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "california-dreaming",
        "navn": "California Dreaming",
        "fullt_navn": "California Dreaming",
        "serie": "honeymoon",
        "farge": "klar gul uten prikker",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Enkle, klart gule blomster på omtrent 8 cm uten prikker. Hører til Honeymoon-serien med enkle blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/california-dreaming-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til California Dreaming",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flower-girl",
        "navn": "Flower Girl",
        "fullt_navn": "Flower Girl",
        "serie": "wedding-party",
        "farge": "blek rosa til lyserosa",
        "nyanser": [
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte blomster på 6 til 8 cm i blek rosa til lys rosa. Del av Wedding Party-serien med fylte blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/flower-girl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flower Girl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "french-kiss",
        "navn": "French Kiss",
        "fullt_navn": "French Kiss",
        "serie": "honeymoon",
        "farge": "hvit med bringebærrosa kant og årer",
        "nyanser": [
          "hvit",
          "sterkrosa"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Enkle hvite blomster på 8 til 9 cm med bringebærrosa kant som trekker inn mot midten som årer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/french-kiss-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til French Kiss",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "harvington-double-lime-green",
        "navn": "Double Lime Green",
        "fullt_navn": "Harvington Double Lime Green",
        "serie": "harvington",
        "andre_navn": [
          "Harvington double, lime-green",
          "Harvington Double Lime"
        ],
        "farge": "limegrønn med kremhvite støvbærere",
        "nyanser": [
          "lime"
        ],
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte, limegrønne blomster som henger eller vender utover, med kremhvite støvbærere. Blomstrer fra sen vinter til midt på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/harvington-double-lime-green-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Harvington Double Lime Green",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "new-york-night",
        "navn": "New York Night",
        "fullt_navn": "New York Night",
        "serie": "honeymoon",
        "farge": "nesten svart, mørk gråfiolett til svartlilla",
        "nyanser": [
          "svart",
          "morklilla"
        ],
        "fargegrupper": [
          "svart",
          "lilla"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Enkle blomster på 6 til 8 cm i nesten svarte toner, fra mørk gråfiolett til svartlilla.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/new-york-night-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til New York Night",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "wedding-crasher",
        "navn": "Wedding Crasher",
        "fullt_navn": "Wedding Crasher",
        "serie": "wedding-party",
        "farge": "lys rosa med tette mørkrosa prikker",
        "nyanser": [
          "lyserosa",
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "fylt",
          "prikket"
        ],
        "omtale": "Lys rosa blomster på omtrent 8 cm, tett dekket av mørkere rosa prikker. Del av Wedding Party-serien med fylte blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helleborus-x-hybridus/wedding-crasher-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Wedding Crasher",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "dianthus-caryophyllus",
    "latinsk_navn": "Dianthus caryophyllus",
    "navn": "Hagenellik",
    "andre_navn": [
      "carnation",
      "standard carnation",
      "Chabaud carnation"
    ],
    "slekt": {
      "handle": "nellik",
      "navn": "Nellik",
      "latinsk_navn": "Dianthus",
      "andre_navn": [
        "dianthus"
      ]
    },
    "familie": "Caryophyllaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 23,
    "vaseliv_dager_min": 14,
    "vaseliv_dager_max": 14,
    "omtale": "Gammeldags nellik med duft av kryddernellik. Blomstene sitter flere sammen på høye stilker og holder seg svært lenge i vase.",
    "dyrkerad": "Så innendørs 10 til 12 uker før siste frost og plant ut når frostfaren er over. Plant med 23 cm avstand i full sol og topp plantene når de er rundt 20 cm høye. Høst når én eller to blomster på stilken har åpnet seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "chabaud",
        "navn": "Chabaud"
      },
      {
        "handle": "nobbio",
        "navn": "Nobbio",
        "omtale": "Standardnelliker fra Selecta foredlet for god toleranse mot fusarium og gode egenskaper i feltdyrking.",
        "foredler": "Selecta Cut Flowers"
      }
    ],
    "sorter": [
      {
        "handle": "peach-wonder",
        "navn": "Peach Wonder",
        "fullt_navn": "Peach Wonder",
        "andre_navn": [
          "Lipeachwo"
        ],
        "farge": "fersken",
        "nyanser": [
          "fersken"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "egenskaper": [
          "standardnellik",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Standardnellik med én stor ferskenfarget blomst på ekstra lang og kraftig stilk. Passer i borddekorasjoner og brudebuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/peach-wonder-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Peach Wonder",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "grand-slam",
        "navn": "Grand Slam",
        "fullt_navn": "Grand Slam",
        "andre_navn": [
          "Hyslam"
        ],
        "farge": "rød",
        "nyanser": [
          "rod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "egenskaper": [
          "standardnellik",
          "sterke stilker"
        ],
        "omtale": "Rød standardnellik med svært store blomster og stilker av høy kvalitet. Middels lang stilk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/grand-slam-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Grand Slam",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "greenshot",
        "navn": "Greenshot",
        "fullt_navn": "Greenshot",
        "andre_navn": [
          "Ligresho"
        ],
        "farge": "grønn til lysegrønn",
        "nyanser": [
          "gronn",
          "lime"
        ],
        "fargegrupper": [
          "gronn"
        ],
        "egenskaper": [
          "standardnellik",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Standardnellik med grønne til lysegrønne kronblad og store blomster på ekstra lange, faste stilker. God motstand mot fusarium.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/greenshot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Greenshot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "antigua",
        "navn": "Antigua",
        "fullt_navn": "Antigua",
        "farge": "krem med lilla",
        "nyanser": [
          "kremhvit",
          "lilla"
        ],
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "egenskaper": [
          "standardnellik",
          "tofarget",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Tofarget standardnellik i krem og lilla med en gammeldags fargetone. Svært store blomster på lange, faste stilker og høy motstand mot fusarium.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/antigua-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Antigua",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "diego",
        "navn": "Diego",
        "fullt_navn": "Diego",
        "andre_navn": [
          "Lidiego"
        ],
        "farge": "oransje og gul",
        "nyanser": [
          "oransje",
          "gul"
        ],
        "fargegrupper": [
          "oransje",
          "gul"
        ],
        "egenskaper": [
          "standardnellik",
          "tofarget"
        ],
        "omtale": "Tofarget standardnellik i oransje og gult med svært store blomster på lang stilk. Rask og svært produktiv med høy motstand mot fusarium.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/diego-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Diego",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "arandu",
        "navn": "Arandu",
        "fullt_navn": "Arandu",
        "farge": "lilla med myk hvit",
        "nyanser": [
          "lilla",
          "hvit"
        ],
        "fargegrupper": [
          "lilla",
          "hvit"
        ],
        "egenskaper": [
          "standardnellik",
          "tofarget",
          "lange stilker"
        ],
        "omtale": "Tofarget standardnellik i lilla og myk hvit med store blomster på ekstra lange stilker. Jevn vekst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/arandu-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Arandu",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "midas",
        "navn": "Midas",
        "fullt_navn": "Midas",
        "andre_navn": [
          "Hilmidas"
        ],
        "farge": "gul",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "egenskaper": [
          "standardnellik",
          "lange stilker"
        ],
        "omtale": "Gul standardnellik med store blomster på ekstra lange stilker av god kvalitet. Jevn vekst, selges særlig til påske og sommer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/midas-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Midas",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ipanema",
        "navn": "Ipanema",
        "fullt_navn": "Ipanema",
        "andre_navn": [
          "Liipane"
        ],
        "farge": "fersken med krem",
        "nyanser": [
          "fersken",
          "kremhvit"
        ],
        "fargegrupper": [
          "oransje",
          "hvit"
        ],
        "egenskaper": [
          "standardnellik",
          "tofarget"
        ],
        "omtale": "Tofarget standardnellik i fersken og krem med store blomster på lang stilk. Rask vekst og svært høy produksjon.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/ipanema-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ipanema",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chabaud-benigna",
        "navn": "Benigna",
        "fullt_navn": "Chabaud Benigna",
        "serie": "chabaud",
        "farge": "hvit med smal mørk lilla kant",
        "nyanser": [
          "hvit",
          "morklilla"
        ],
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tofarget",
          "duft",
          "flere blomster per stilk"
        ],
        "omtale": "Hvite kronblad med en tynn kant i mørk bærlilla, som om de er tegnet opp med blekk. Dufter av kryddernellik.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/chabaud-benigna-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chabaud Benigna",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chabaud-jeanne-dionis",
        "navn": "Jeanne Dionis",
        "fullt_navn": "Chabaud Jeanne Dionis",
        "serie": "chabaud",
        "farge": "hvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "duft",
          "sterke stilker",
          "flere blomster per stilk"
        ],
        "omtale": "Hvit nellik med svært fyldige, krusete blomster på kraftige grågrønne stilker. Floret kaller den den fyldigste Chabaud de har dyrket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/chabaud-jeanne-dionis-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chabaud Jeanne Dionis",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chabaud-la-france",
        "navn": "La France",
        "fullt_navn": "Chabaud La France",
        "serie": "chabaud",
        "farge": "lys rosa til kremrosa",
        "nyanser": [
          "lyserosa",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "varierende farge",
          "duft",
          "flere blomster per stilk"
        ],
        "omtale": "Blomstene varierer mellom kremrosa og lys babyrosa, i samme tone som dahliaen Café au Lait. Dufter av kryddernellik.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/chabaud-la-france-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chabaud La France",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "nobbio-violet",
        "navn": "Violet",
        "fullt_navn": "Nobbio Violet",
        "serie": "nobbio",
        "andre_navn": [
          "hyb Nobbio violet"
        ],
        "farge": "tofarget lilla",
        "nyanser": [
          "lilla"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "egenskaper": [
          "standardnellik",
          "tofarget",
          "langt vaseliv"
        ],
        "omtale": "Standardnellik med én stor blomst per stilk i lilla tofarget utgave. Selges som snittblomst med stilklengde 45 til 63 cm og holder 12 til 15 dager i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/nobbio-violet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Nobbio Violet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "rosa-x-hybrida",
    "latinsk_navn": "Rosa x hybrida",
    "navn": "Hagerose",
    "andre_navn": [
      "garden rose",
      "cut rose",
      "snittrose",
      "hybrid rose",
      "trädgårdsros",
      "haverose"
    ],
    "slekt": {
      "handle": "rose",
      "navn": "Rose",
      "latinsk_navn": "Rosa",
      "andre_navn": [
        "rosa",
        "roses",
        "ros"
      ]
    },
    "familie": "Rosaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 60,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 10,
    "omtale": "Foredlede roser i mange former og farger. Hagerosene plantes som barrot eller potteplante, og snittrosene dyrkes i veksthus for blomsterbinding. En snittet rose trenger to til fire dager i vase før den er helt åpen.",
    "dyrkerad": "Plant på et solrikt sted med minst fire timer sol om dagen, i næringsrik, fuktig men veldrenert jord, med rundt 60 cm til neste plante. Barrotsroser plantes mens de er i dvale, sen høst eller tidlig vår, og røttene bør stå i vann i minst to timer først. Potteroser kan plantes hele sesongen, men ikke i frossen eller vassjuk jord. Norske kilder anbefaler plantehull på minst 50 cm og at podestedet ligger rundt 10 cm under jorda for å tåle vinteren, mens RHS sier podestedet i britisk klima skal stå i jordhøyde. Hypp gjerne jord rundt podestedet om høsten. Beskjær tidlig om våren når sterk frost er over: gjenblomstrende buskroser kortes inn med en tredjedel til halvparten eller ned til 20 til 30 cm, klaseroser og stilkroser til 10 til 15 cm. Klipp rett over en knopp som vender utover. Gjødsle om våren og etter første blomstring, og fjern visne blomster. Skjær stilken på skrå når du høster til snitt.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "david-austin-wedding",
        "navn": "David Austin Wedding Roses",
        "omtale": "Snittroser fra David Austin som dyrkes i veksthus av lisensierte produsenter for blomsterbransjen og ikke selges som hageplanter.",
        "foredler": "David Austin Roses"
      }
    ],
    "sorter": [
      {
        "handle": "juliet",
        "navn": "Juliet",
        "fullt_navn": "Juliet",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Ausjameson"
        ],
        "farge": "fersken som går over i varm aprikos",
        "nyanser": [
          "fersken",
          "aprikos"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "egenskaper": [
          "snittrose",
          "fylt",
          "varierende farge"
        ],
        "omtale": "Dyp skålformet rose der kronbladene går fra myk fersken til varm aprikos. Rundt 90 kronblad og bare svak duft med et hint av te. Bruker opptil fire dager på å åpne seg, vaseliv om lag 10 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/juliet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Juliet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tess",
        "navn": "Tess",
        "fullt_navn": "Tess",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Ausyacht"
        ],
        "farge": "dyp fløyelsrød",
        "nyanser": [
          "morkrod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 11,
        "egenskaper": [
          "snittrose",
          "fylt"
        ],
        "omtale": "Mørk rød rosett med fløyelsaktige kronblad og en liten dusk gylne støvbærere i midten. Rundt 120 kronblad og svært svak duft. Åpner seg sakte over noen dager, vaseliv om lag 10 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/tess-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tess",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "patience",
        "navn": "Patience",
        "fullt_navn": "Patience",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Auspastor"
        ],
        "farge": "kremhvit med blekt smørgult skjær i midten",
        "nyanser": [
          "kremhvit",
          "lysgul"
        ],
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "egenskaper": [
          "snittrose",
          "fylt",
          "sterk duft"
        ],
        "omtale": "Kremhvit rosett med svært mange tynne kronblad, rundt 165, og et blekt gult skjær i midten. Den sterkeste duften i serien, gammel rose med sitron. Kan bruke fire dager på å åpne seg, vaseliv om lag 8 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/patience-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Patience",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "charity",
        "navn": "Charity",
        "fullt_navn": "Charity",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Auswasher"
        ],
        "farge": "blek ferskenrosa",
        "nyanser": [
          "lyserosa",
          "fersken"
        ],
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 11,
        "egenskaper": [
          "snittrose",
          "fylt",
          "sterk duft"
        ],
        "omtale": "Blek ferskenrosa rosett med rundt 153 kronblad og en limegrønn midte som skiller den fra de andre. Sterk og sammensatt duft av fiol, moskus og vanilje. Åpner seg raskt, vaseliv 5 til 7 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/charity-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Charity",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "edith",
        "navn": "Edith",
        "fullt_navn": "Edith",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Auspluto"
        ],
        "farge": "aprikos og gull i midten, støvrosa ytterblad",
        "nyanser": [
          "aprikos",
          "gammelrosa",
          "gyllen"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "gul"
        ],
        "blomst_cm_min": 15,
        "blomst_cm_max": 15,
        "egenskaper": [
          "snittrose",
          "fylt",
          "sterk duft",
          "tofarget"
        ],
        "omtale": "Tofarget rose med krusete kronblad i aprikos, gull og gult i midten og en krans av støvrosa til korallrosa ytterblad. Stor blomst med rundt 87 kronblad og sterk fruktig duft med myrra. Vaseliv 7 til 9 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/edith-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Edith",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "keira",
        "navn": "Keira",
        "fullt_navn": "Keira",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Ausboxer"
        ],
        "farge": "lyserosa og krem i marmorerte strøk",
        "nyanser": [
          "lyserosa",
          "kremhvit",
          "rosa"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "egenskaper": [
          "snittrose",
          "fylt",
          "duft",
          "varierende farge"
        ],
        "omtale": "Skålformet rose med rundt 100 kronblad der lyserosa og kremhvitt blander seg i strøk, så hver blomst blir litt ulik. Middels sterk duft av myrra, mandel og vanilje. Vaseliv om lag 10 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/keira-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Keira",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "beatrice",
        "navn": "Beatrice",
        "fullt_navn": "Beatrice",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Auslevity"
        ],
        "farge": "varm smørgul med lysere ytterblad",
        "nyanser": [
          "gul",
          "lysgul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 11,
        "egenskaper": [
          "snittrose",
          "fylt",
          "sterk duft"
        ],
        "omtale": "Rosett i varm smørgul der ytterbladene blekner mot lysere gult. Rundt 83 kronblad og sterk duft av myrra med frukt og mandel. Bruker opptil fire dager på å åpne seg, vaseliv 7 til 9 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/beatrice-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Beatrice",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "capability",
        "navn": "Capability",
        "fullt_navn": "Capability",
        "serie": "david-austin-wedding",
        "andre_navn": [
          "Ausapply"
        ],
        "farge": "sterk fuksiarosa",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "egenskaper": [
          "snittrose",
          "fylt",
          "sterk duft"
        ],
        "omtale": "Fuksiarosa rosett med rundt 115 kronblad der ytterbladene bøyer seg bakover og små gylne støvbærere viser i midten. Sterk rosenduft med sitrus. Vaseliv 7 til 9 dager. Dyrkes bare av lisensierte snittblomstprodusenter og selges ikke som plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/capability-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Capability",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "koko-loko",
        "navn": "Koko Loko",
        "fullt_navn": "Koko Loko",
        "andre_navn": [
          "WEKbijou"
        ],
        "farge": "melkebrun som går over i lavendel",
        "nyanser": [
          "brun",
          "lavendel"
        ],
        "fargegrupper": [
          "brun",
          "lilla"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "floribunda",
          "hagerose",
          "duft",
          "varierende farge"
        ],
        "omtale": "Floribunda med høy midte og 30 til 35 kronblad. Blomsten åpner seg i lys kaffebrun og får mer lavendel etter hvert, mest i varmt vær. Holder godt i vase. Foredlet av Christian Bédard for Weeks Roses, introdusert 2012.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/koko-loko-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Koko Loko",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "munstead-wood",
        "navn": "Munstead Wood",
        "fullt_navn": "Munstead Wood",
        "andre_navn": [
          "Ausbernard"
        ],
        "farge": "dyp fløyelsaktig karmosinrød med solbærtoner",
        "nyanser": [
          "morkrod",
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "engelsk rose",
          "hagerose",
          "sterk duft",
          "remonterende"
        ],
        "omtale": "Engelsk rose med store skåler i dyp, fløyelsaktig karmosin, med lysere ytre kronblad. Kraftig gammelrose-duft med fruktige toner. Danner en bred, busket plante. David Austin, 2007.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/munstead-wood-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Munstead Wood",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "desdemona",
        "navn": "Desdemona",
        "fullt_navn": "Desdemona",
        "andre_navn": [
          "Auskindling"
        ],
        "farge": "hvit med et svakt rosa skjær",
        "nyanser": [
          "hvit",
          "lyserosa"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 110,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "engelsk rose",
          "hagerose",
          "fylt",
          "sterk duft",
          "remonterende"
        ],
        "omtale": "Engelsk rose der fersken-rosa knopper åpner seg til hvite, begerformede blomster med rosa skjær og innoverbøyde kronblad. Sterk gammelrose-duft. Rund, tett busk. David Austin, 2015.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/desdemona-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Desdemona",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lady-of-shalott",
        "navn": "Lady of Shalott",
        "fullt_navn": "Lady of Shalott",
        "andre_navn": [
          "Ausnyson"
        ],
        "farge": "aprikos med laksrosa ytterblad og gylne undersider",
        "nyanser": [
          "aprikos",
          "laks",
          "gyllen"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "gul"
        ],
        "hoyde_cm_min": 125,
        "hoyde_cm_max": 125,
        "egenskaper": [
          "engelsk rose",
          "hagerose",
          "fylt",
          "duft",
          "remonterende",
          "tofarget"
        ],
        "omtale": "Engelsk rose med oransjerøde knopper og begerformede blomster fylt med oransje kronblad. Ytterbladene er laksrosa på oversiden og gyllengule under, så blomsten virker aprikos. Lett te-duft. David Austin, 2009.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/lady-of-shalott-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady of Shalott",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "gertrude-jekyll",
        "navn": "Gertrude Jekyll",
        "fullt_navn": "Gertrude Jekyll",
        "andre_navn": [
          "Ausbord"
        ],
        "farge": "klar, lysende rosa",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 110,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "engelsk rose",
          "hagerose",
          "fylt",
          "sterk duft",
          "remonterende",
          "tidlig"
        ],
        "omtale": "Engelsk rose med spisse knopper som åpner seg til flate, tettfylte rosetter i klar rosa. Kjent for sterk gammelrose-duft og blomstrer fra tidlig sommer til frost. Kan også trekkes som lav klatrer. David Austin, 1986.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/gertrude-jekyll-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Gertrude Jekyll",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "the-lark-ascending",
        "navn": "The Lark Ascending",
        "fullt_navn": "The Lark Ascending",
        "andre_navn": [
          "Ausursula"
        ],
        "farge": "lys aprikos med gylne støvbærere",
        "nyanser": [
          "aprikos"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "engelsk rose",
          "hagerose",
          "halvfylt",
          "duft",
          "remonterende",
          "flere blomster per stilk"
        ],
        "omtale": "Høy, luftig engelsk rose med halvfylte, skålformede aprikosblomster med rundt tjue kronblad, i klaser på opptil femten. Lett duft av te og myrra. David Austin, 2012.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/the-lark-ascending-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til The Lark Ascending",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "blue-for-you",
        "navn": "Blue for You",
        "fullt_navn": "Blue for You",
        "andre_navn": [
          "Pejamblu",
          "Pacific Dream"
        ],
        "farge": "lillamauve som blekner mot skiferblå, lys midte",
        "nyanser": [
          "mauve",
          "lilla",
          "lysebla"
        ],
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "floribunda",
          "hagerose",
          "halvfylt",
          "duft",
          "remonterende",
          "flere blomster per stilk"
        ],
        "omtale": "Floribunda med halvfylte blomster i klaser, rik lillamauve som blekner mot skiferblå, med lys midte og gule støvbærere. Søt duft, og den åpne blomsten trekker til seg insekter. Foredlet av Peter J. James i Storbritannia (2001), introdusert av Warner's Roses i 2007.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/blue-for-you-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blue for You",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "distant-drums",
        "navn": "Distant Drums",
        "fullt_navn": "Distant Drums",
        "farge": "bronsebrun midte som går over i lavendel ytterst",
        "nyanser": [
          "bronse",
          "lavendel"
        ],
        "fargegrupper": [
          "brun",
          "lilla"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 120,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "buskrose",
          "hagerose",
          "fylt",
          "duft",
          "remonterende",
          "tofarget"
        ],
        "omtale": "Buskrose med krusete, fylte og skålformede blomster på rundt 10 cm med over 24 kronblad. Bronsebrun i midten og lavendel mot kantene, med myrraduft. Foredlet av Griffith Buck, 1985.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rosa-x-hybrida/distant-drums-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Distant Drums",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-741-780",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
