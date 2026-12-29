import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-261-300»: 40 sorter i 9 arter, til legg-inn-blomsterhoder-261-300.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-261-300.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "astilbe-x-arendsii",
    "latinsk_navn": "Astilbe x arendsii",
    "navn": "Sildrespir",
    "andre_navn": [
      "arendsspir",
      "astilbe",
      "false spirea",
      "false goat's beard"
    ],
    "slekt": {
      "handle": "astilbe",
      "navn": "Astilbe",
      "latinsk_navn": "Astilbe",
      "andre_navn": [
        "spir"
      ]
    },
    "familie": "Saxifragaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "halvskygge",
      "skygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 40,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "herdighet": "H6-H7",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "omtale": "Hybridgruppe av astilbe med finnete blad og tette, spirformede blomsterstander i rødt, rosa og hvitt. Brukes i fuktige, skyggefulle bed, langs dammer og i store krukker, og kan skjæres til snitt og tørking.",
    "dyrkerad": "Frøene er bittesmå og lysspirende: overflatesås inne uten å dekkes, med høy luftfuktighet. Spirer ved 21–24 °C på rundt to uker, men kan bruke opptil 4–5 uker. Prikles når småplantene har fått ekte blad. Plantene trenger en kald periode for å sette blomst og bruker gjerne et par sesonger før de blomstrer. Vil ha moldrik, jevnt fuktig jord og lett skygge; tåler sol bare når jorda holdes fuktig. Til tørking høstes blomsterstandene tidlig.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "rhapsody-mixed",
        "navn": "Rhapsody Mixed",
        "fullt_navn": "Rhapsody Mixed",
        "andre_navn": [
          "Rhapsody"
        ],
        "farge": "blanding av krem, rosa og karminrødt",
        "fargegrupper": [
          "hvit",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med lange, slanke blomsterspir i krem, rosa og karminrødt. Kraftige planter som passer i skyggefulle bed og store krukker, og stilkene kan brukes til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astilbe-x-arendsii/rhapsody-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rhapsody Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "sanguisorba-officinalis",
    "latinsk_navn": "Sanguisorba officinalis",
    "navn": "Blodtopp",
    "andre_navn": [
      "legeblodtopp",
      "great burnet",
      "burnet",
      "Poterium officinale",
      "Sanguisorba polygama"
    ],
    "slekt": {
      "handle": "blodtopp",
      "navn": "Blodtopp",
      "latinsk_navn": "Sanguisorba",
      "andre_navn": [
        "sanguisorba"
      ]
    },
    "familie": "Rosaceae",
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
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 40,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "herdighet": "H5-H7",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Staude med finnete, blågrønne blad og små, ovale til avlange blomsterhoder i mørk burgunder på lange, greinete stengler. Gir høyde og bevegelse i bed og brukes som luftig strukturblomst i buketter, fersk eller tørket.",
    "dyrkerad": "Forkultiveres inne om våren i fuktig såjord, frøene dekkes bare lett. Spiringen kan være treg og ujevn; spirer de ikke etter noen uker i romtemperatur, kan 2–4 uker kjølig hjelpe. Prikles i egne potter og herdes før utplanting. Trives i jevnt fuktig, næringsrik jord i sol til lett halvskygge og trenger ikke toppes. Høst når blomsterhodene har fått full farge; til tørking høstes de mens hodene er faste.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "sanguisorba-officinalis",
        "navn": "Blodtopp",
        "fullt_navn": "Sanguisorba officinalis",
        "andre_navn": [
          "Blodtopp"
        ],
        "farge": "mørk burgunderrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "arten"
        ],
        "omtale": "Den rene arten, med mørkt burgunderrøde blomsterhoder på lange, slanke stengler. Holder 7–10 dager i vase og kan tørkes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/sanguisorba-officinalis/sanguisorba-officinalis-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sanguisorba officinalis",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "campanula-medium",
    "latinsk_navn": "Campanula medium",
    "navn": "Mariaklokke",
    "andre_navn": [
      "Canterbury bells",
      "bell flower"
    ],
    "slekt": {
      "handle": "campanula",
      "navn": "Campanula",
      "latinsk_navn": "Campanula",
      "andre_navn": [
        "klokke"
      ]
    },
    "familie": "Campanulaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "kulde": "hardfor",
    "omtale": "Toårig klokkeblomst med store, oppadvendte klokker på stive stilker. Mye brukt som snittblomst.",
    "dyrkerad": "Kan forkultiveres inne fra høst til midt på våren. Sådd september til februar blomstrer den april til august; sådd mars–april blomstrer den juli–august. Spiringen kan ta opptil 30 dager.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "champion",
        "navn": "Champion",
        "omtale": "F1-serie for snitt med jevn vekst og oppadvendte klokker; Champion II er en nyere linje med større blomster og kortere, jevnere blomstringsvindu.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "champion-i-white",
        "navn": "I White",
        "fullt_navn": "Champion I White",
        "serie": "champion",
        "farge": "rent hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Rent hvite, oppadvendte klokker i rikt antall på stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/campanula-medium/champion-i-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Champion I White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "champion-ii-rose",
        "navn": "II Rose",
        "fullt_navn": "Champion II Rose",
        "serie": "champion",
        "farge": "varm dyp rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Klokker i varm, dyp rosa fra den nyere Champion II-linjen, som har større blomster og jevnere blomstring.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/campanula-medium/champion-ii-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Champion II Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "celosia-argentea",
    "latinsk_navn": "Celosia argentea",
    "andre_navn": [
      "celosia",
      "cockscomb",
      "hanekam",
      "Celosia cristata",
      "Celosia plumosa",
      "Celosia spicata",
      "wheat celosia",
      "prince of Wales feather"
    ],
    "slekt": {
      "handle": "celosia",
      "navn": "Celosia",
      "latinsk_navn": "Celosia"
    },
    "familie": "Amaranthaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "omtale": "Ettårig snittblomst med fløyelsaktige blomsterstander i tre former: kam (cristata), fjær (plumosa) og aks (spicata). Brukes fersk og tørket i buketter.",
    "dyrkerad": "Forkultiver innendørs 6–8 uker før utplanting. Frøet trenger lys for å spire, så dekk bare lett; spiring tar 8–14 dager ved 21–27 °C. Så gjerne i pluggbrett eller små potter, for planten har pælerot og tåler dårlig rotforstyrrelse. Plant ut etter siste frost, med 15–30 cm avstand. Toppes når plantene er 15–20 cm for flere stilker. Kald vekst og kort dag kan gi for tidlig blomstring. Høst når blomsten er fullt utviklet og stilken fast under blomsten; fjern løvet og ikke sett snittet i kjølerom.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "act",
        "navn": "Act",
        "omtale": "Kamformet celosia til snitt med brede, fyldige kammer, kraftige ugrenede stilker og jevn vekst.",
        "foredler": "Evanthia"
      },
      {
        "handle": "celway",
        "navn": "Celway",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "reprise",
        "navn": "Reprise",
        "omtale": "Kompakt kamformet celosia med fint strukturerte, tette kammer, mindre og mørkt løv og lang holdbarhet; kan forlenge sesongen utover høsten.",
        "foredler": "Evanthia"
      },
      {
        "handle": "sunday",
        "navn": "Sunday",
        "omtale": "Fjærformet celosia utviklet for profesjonell snittproduksjon, med fulle fjær og lange, sterke stilker.",
        "foredler": "Evanthia"
      }
    ],
    "sorter": [
      {
        "handle": "act-dara",
        "navn": "Dara",
        "fullt_navn": "Act Dara",
        "serie": "act",
        "farge": "purpurrød, fløyelsaktig",
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 101,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "kamformet",
          "lange stilker",
          "langt vaseliv"
        ],
        "omtale": "Kamformet celosia med brede, fløyelsaktige kammer i purpurrødt. Kraftige, lange stilker som holder seg lenge i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/act-dara-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Act Dara",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "celway-purple",
        "navn": "Purple",
        "fullt_navn": "Celway Purple",
        "serie": "celway",
        "farge": "magentalilla",
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "aksformet"
        ],
        "omtale": "Aksformet celosia med magentalilla blomsteraks på 5–10 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/celway-purple-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Celway Purple",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "celway-red",
        "navn": "Red",
        "fullt_navn": "Celway Red",
        "serie": "celway",
        "farge": "tranebærrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "aksformet"
        ],
        "omtale": "Aksformet celosia med dypt tranebærrøde blomsteraks på 5–10 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/celway-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Celway Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "celway-white",
        "navn": "White",
        "fullt_navn": "Celway White",
        "serie": "celway",
        "farge": "sølvhvit med blek sitrongrønn tone",
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "aksformet"
        ],
        "omtale": "Aksformet celosia med sølvhvite aks på 5–10 cm og et blekt sitrongrønt skjær.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/celway-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Celway White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "crystal-beauty",
        "navn": "Crystal Beauty",
        "fullt_navn": "Crystal Beauty",
        "farge": "champagne og fersken med rosa og gyllent skjær",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "kamformet",
          "forgrenet"
        ],
        "omtale": "Kamformet celosia med vifteformede kammer i champagne og fersken, med innslag av rosa og gull. Planten forgrener seg og gir mange stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/crystal-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Crystal Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "delhi-pearl",
        "navn": "Delhi Pearl",
        "fullt_navn": "Delhi Pearl",
        "farge": "ferskenlaks",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "kamformet",
          "langt vaseliv"
        ],
        "omtale": "Kamformet celosia i en dempet ferskenlaks farge som passer med de fleste andre farger. Holder seg lenge i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/delhi-pearl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delhi Pearl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "haute-couture",
        "navn": "Haute Couture",
        "fullt_navn": "Haute Couture",
        "farge": "aprikos og fersken med rosa skjær",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 101,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "kamformet",
          "kraftige stilker"
        ],
        "omtale": "Kamformet celosia i en dempet aprikos- og ferskenfarge med et svakt rosa skjær. Kraftige stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/haute-couture-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Haute Couture",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "indian-summer",
        "navn": "Indian Summer",
        "fullt_navn": "Indian Summer",
        "farge": "varm oransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "kamformet",
          "lange stilker"
        ],
        "omtale": "Kamformet celosia med varmt oransje kammer på lange, sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/indian-summer-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Indian Summer",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-champagne",
        "navn": "Pink Champagne",
        "fullt_navn": "Pink Champagne",
        "farge": "lys aprikos med grønn base",
        "fargegrupper": [
          "oransje",
          "gronn"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "kamformet",
          "langt vaseliv"
        ],
        "omtale": "Kamformet celosia der blomsten er frisk grønn ved basen og går over i en lys aprikosfarget kam. Kraftige stilker og store kammer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/pink-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "reprise-rose",
        "navn": "Rose",
        "fullt_navn": "Reprise Rose",
        "serie": "reprise",
        "farge": "gammelrosa med laksetone",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 112,
        "egenskaper": [
          "kamformet",
          "mørkt løv",
          "motstandsdyktig mot meldugg"
        ],
        "omtale": "Kamformet celosia med fint strukturerte, tette kammer i en rosa farge med laksetone. Mørkt løv og lange, robuste stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/reprise-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Reprise Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-sorbet-mixed",
        "navn": "Summer Sorbet Mixed",
        "fullt_navn": "Summer Sorbet Mixed",
        "farge": "laks, hvit og rosa",
        "fargegrupper": [
          "oransje",
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "aksformet",
          "blanding",
          "forgrenet"
        ],
        "omtale": "Frøblanding av aksformet celosia i laks, hvitt og rosa. Godt forgrenede planter som tåler varme; kan brukes fersk eller tørket. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/summer-sorbet-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Sorbet Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sunday-green",
        "navn": "Green",
        "fullt_navn": "Sunday Green",
        "serie": "sunday",
        "farge": "blek isgrønn",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "fjærformet"
        ],
        "omtale": "Fjærformet celosia med blekt isgrønne fjær på omtrent 9 cm, på lange stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/sunday-green-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sunday Green",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "clarkia-unguiculata",
    "latinsk_navn": "Clarkia unguiculata",
    "andre_navn": [
      "Clarkia elegans",
      "elegant clarkia",
      "mountain garland"
    ],
    "slekt": {
      "handle": "clarkia",
      "navn": "Clarkia",
      "latinsk_navn": "Clarkia",
      "andre_navn": [
        "godetia"
      ]
    },
    "familie": "Onagraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "pollinator",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 86,
    "hoyde_cm_max": 102,
    "planteavstand_cm": 20,
    "blomstring_fra": 5,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig sommerblomst fra California med blomster tett langs rødlige stengler, ofte fylte eller halvfylte. Blomstringen starter nederst på stilken og fortsetter oppover, og knoppene åpner seg i vasen.",
    "dyrkerad": "Sås inne fire uker før utplanting, frøene dekkes svært tynt; spirer på 5–10 dager ved 18–21 °C. Kan også direktesås så snart jorda kan bearbeides, fra mars til juni for blomstring samme år. Liker kjølig vekst (16–18 °C dag, 10 °C natt); varme gir svake stilker. Tynnes til 15–30 cm. Kan trenge støttenett. Høstes når de nederste blomstene begynner å åpne seg.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "elegant-wild-salmon",
        "navn": "Elegant Wild Salmon",
        "fullt_navn": "Elegant Wild Salmon",
        "andre_navn": [
          "Elegant Salmon"
        ],
        "farge": "laksrosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 86,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "fylt",
          "halvfylt"
        ],
        "omtale": "Fylte og halvfylte blomster i laksrosa langs purpurrøde stilker. Lager gode snittstilker og trekker til seg nyttige insekter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/clarkia-unguiculata/elegant-wild-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Elegant Wild Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "may-blossom",
        "navn": "May Blossom",
        "fullt_navn": "May Blossom",
        "farge": "lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 86,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "fylt",
          "halvfylt"
        ],
        "omtale": "Fylte og halvfylte, lyserosa blomster langs purpurrøde stilker, til snitt og buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/clarkia-unguiculata/may-blossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til May Blossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "anethum-graveolens",
    "latinsk_navn": "Anethum graveolens",
    "navn": "Dill",
    "andre_navn": [
      "florist's dill",
      "krondill",
      "blomsterdill"
    ],
    "slekt": {
      "handle": "dill",
      "navn": "Dill",
      "latinsk_navn": "Anethum",
      "andre_navn": [
        "dillslekta"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "spiselig",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 100,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 10,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig krydderurt med trådfint delte blad og gule blomster i skjermer. Blomsterskjermene, krondill, brukes både i kjøkkenet og som luftig fyll i buketter.",
    "dyrkerad": "Direktesås om våren så snart jorda kan bearbeides, 3–6 mm dypt; nye sådder hver tredje uke gir jevn høsting. Kan også forkultiveres med 3–5 frø per celle og plantes ut med 5–10 cm avstand. Frøene trenger lys for å spire og spirer på 1–3 uker ved 18–21 °C. Kan trenge støtte. Krondill høstes som hel skjerm i full blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "mariska",
        "navn": "Mariska",
        "fullt_navn": "Mariska",
        "farge": "gulgrønn",
        "fargegrupper": [
          "gul",
          "gronn"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "kompakt",
          "duft",
          "snittsort"
        ],
        "omtale": "Snittdill valgt for kraftigere vekst og tettere blomsterskjermer enn vanlig dill. Kompakt og duftende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anethum-graveolens/mariska-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mariska",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "pennisetum-villosum",
    "latinsk_navn": "Pennisetum villosum",
    "navn": "Dunbørstegress",
    "andre_navn": [
      "dunbørstegras",
      "feathertop",
      "feather grass",
      "white foxtail",
      "Cenchrus longisetus",
      "Cenchrus villosus",
      "Pennisetum longistylum"
    ],
    "slekt": {
      "handle": "dunborstegress",
      "navn": "Dunbørstegress",
      "latinsk_navn": "Pennisetum",
      "andre_navn": [
        "Cenchrus",
        "pennisetum"
      ]
    },
    "familie": "Poaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 70,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "omtale": "Tuedannende prydgress med smale, grågrønne blad og myke, fjærlette aks som først er lysegrønne og senere blir hvite. Brukes i bed og krukker og til snitt og tørking.",
    "dyrkerad": "Sås inne 8–12 uker før siste frost og prikles i pluggbrett. Spirer på 10–14 dager ved 18–21 °C, dekkes 3–5 mm. Plantes ut når det er varmt; direktesåing bare når jorda er ordentlig varm. Vil ha godt drenert jord og en solrik, varm plass. Til tørking høstes aksene når de har full fjærform, men før de drysser.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "fluffy",
        "navn": "Fluffy",
        "fullt_navn": "Fluffy",
        "andre_navn": [
          "Feathertop"
        ],
        "farge": "lys, sølvhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "prydgress"
        ],
        "omtale": "Myke, lyse aks som bøyer seg utover fra tuen i stedet for å stå stivt. Gir bevegelse i buketter og tørker godt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/pennisetum-villosum/fluffy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fluffy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lathyrus-odoratus",
    "latinsk_navn": "Lathyrus odoratus",
    "navn": "Erteblomst",
    "andre_navn": [
      "sweet pea",
      "luktärt",
      "ærteblomst"
    ],
    "slekt": {
      "handle": "erteblomst",
      "navn": "Erteblomst",
      "latinsk_navn": "Lathyrus",
      "andre_navn": [
        "lathyrus"
      ]
    },
    "familie": "Fabaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 180,
    "hoyde_cm_max": 240,
    "planteavstand_cm": 20,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 5,
    "omtale": "Ettårig klatreplante med slynger og duftende blomster på lange stilker. En klassisk snittblomst som må plukkes jevnlig for å fortsette å blomstre.",
    "dyrkerad": "Forsås innendørs i dype potter 10 til 12 uker før siste frost, eller om høsten i milde strøk. Kniper toppen når planten er 10 til 15 cm. Holdes kjølig som småplante, plantes ut rundt siste frost med 15 til 25 cm avstand og trenger høy, solid støtte. Vannes rikelig. Høstes når minst to blomster øverst på stilken er uåpnet. Frøene er giftige.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "alison-louise",
        "navn": "Alison Louise",
        "fullt_navn": "Alison Louise",
        "farge": "lys stålblå med hvitt svelg",
        "fargegrupper": [
          "bla",
          "hvit"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "multiflora",
          "duft",
          "lange stilker"
        ],
        "omtale": "Lys stålblå blomst med hvitt svelg. Multiflora-type som gir fem eller flere blomster på hver stilk, med svært lange stilker til snitt. Foredlet av Roger Parsons og oppkalt etter kona hans.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/alison-louise-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alison Louise",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "almost-black",
        "navn": "Almost Black",
        "fullt_navn": "Almost Black",
        "farge": "dyp aubergine til mørk rødbrun, nesten svart",
        "fargegrupper": [
          "svart",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "rikt blomstrende"
        ],
        "omtale": "Svært mørk blomst som ser nesten svart ut i visse lys. Middels store blomster og rik blomstring hele sommeren. Duften er klassisk, men ikke av de sterkeste. Foredlet av Dr. Keith Hammett i New Zealand.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/almost-black-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Almost Black",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "anniversary",
        "navn": "Anniversary",
        "fullt_navn": "Anniversary",
        "farge": "hvit med bred rosa kant",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "picotee",
          "lange stilker"
        ],
        "omtale": "Hvit blomst med bred, rosa kant (picotee). Lange, sterke stilker og god duft, en klassisk snittsort. Introdusert i 1986.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/anniversary-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Anniversary",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "april-in-paris",
        "navn": "April in Paris",
        "fullt_navn": "April in Paris",
        "andre_navn": [
          "High Scent"
        ],
        "farge": "kremhvit med lilla kant",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 240,
        "egenskaper": [
          "sterk duft",
          "krusete kronblad"
        ],
        "omtale": "Store, krusete kremhvite blomster med lilla kant som gradvis farger mer av kronbladet. Blant de sterkest duftende sortene. Foredlet av Dr. Keith Hammett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/april-in-paris-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til April in Paris",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "black-magic",
        "navn": "Black Magic",
        "fullt_navn": "Black Magic",
        "farge": "blanding av oransje, svart, hvit og lilla",
        "fargegrupper": [
          "oransje",
          "svart",
          "hvit",
          "lilla"
        ],
        "egenskaper": [
          "blanding",
          "duft"
        ],
        "omtale": "Frøblanding med duftende blomster i oransje, nesten svart, hvitt og lilla. Brukes både til snitt og i bed. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/black-magic-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Magic",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "blushing-bride",
        "navn": "Blushing Bride",
        "fullt_navn": "Blushing Bride",
        "farge": "blanding av krem, hvit og lys rosa",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "egenskaper": [
          "blanding",
          "store blomster",
          "krusete kronblad"
        ],
        "omtale": "Frøblanding med store, krusete blomster i krem, hvitt og lys rosa. Satt sammen med tanke på brudebuketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/blushing-bride-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blushing Bride",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "burlesque",
        "navn": "Burlesque",
        "fullt_navn": "Burlesque",
        "farge": "hvit grunn med blå til lilla striper og flak",
        "fargegrupper": [
          "hvit",
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "Spencer",
          "duft",
          "flakete"
        ],
        "omtale": "Spencer-sort med store, bølgete blomster. Lys grunn er tett stripet og flekket i blått til lilla, så ingen blomster blir helt like. Foredlet av Dr. Keith Hammett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/burlesque-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Burlesque",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "duchy-of-cambridge",
        "navn": "Duchy of Cambridge",
        "fullt_navn": "Duchy of Cambridge",
        "farge": "åpner lilla og skifter mot turkis og ultramarin",
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "egenskaper": [
          "duft",
          "fargeskifte"
        ],
        "omtale": "Blomstene åpner i lilla toner og skifter gradvis mot turkis og ultramarinblått, også i vasen. Duftende. Introdusert fra New Zealand.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/duchy-of-cambridge-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Duchy of Cambridge",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "emily",
        "navn": "Emily",
        "fullt_navn": "Emily",
        "farge": "hvit med tette rosa årer",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "moderne grandiflora",
          "sterk duft",
          "årete"
        ],
        "omtale": "Moderne grandiflora med fine rosa årer på hvit bunn, som på avstand ser lys rosa ut. Sterk duft, rik blomstring og enklere å høste frø av enn Spencer-sorter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/emily-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Emily",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "frills-and-blushes",
        "navn": "Frills and Blushes",
        "fullt_navn": "Frills and Blushes",
        "farge": "blanding av aprikos, rosa og krem",
        "fargegrupper": [
          "oransje",
          "rosa",
          "hvit"
        ],
        "egenskaper": [
          "blanding",
          "krusete kronblad"
        ],
        "omtale": "Frøblanding med svært krusete blomster i varm aprikos, rosa og krem. Til snitt og bed. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/frills-and-blushes-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Frills and Blushes",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "geoff-hughes",
        "navn": "Geoff Hughes",
        "fullt_navn": "Geoff Hughes",
        "farge": "kremhvit med korallrosa striper",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "stripet",
          "storblomstret"
        ],
        "omtale": "Kremhvite blomster med korallrosa striper og flammer. Blomstene er store for en erteblomst, dufter godt og kommer rikelig gjennom sommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/geoff-hughes-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Geoff Hughes",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "high-society",
        "navn": "High Society",
        "fullt_navn": "High Society",
        "farge": "kremhvit med rosa picotee-kant",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "Spencer",
          "duft",
          "picotee",
          "tidlig"
        ],
        "omtale": "Kremhvite, bølgete blomster med en smal, varm rosa kant. Opptil sju blomster per stilk på lange, stive stengler, og sterk duft. Tidligblomstrende Spencer-sort foredlet av Keith Hammett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/high-society-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til High Society",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "just-jenny",
        "navn": "Just Jenny",
        "fullt_navn": "Just Jenny",
        "farge": "dyp blålilla",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "Spencer",
          "duft",
          "bølget"
        ],
        "omtale": "Store blomster med bølget kant i en dyp blålilla farge, på lange og sterke stengler. Middels sterk, søt duft. Spencer-sort fra Eagle, lansert i 2005.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/just-jenny-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Just Jenny",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "maloy",
        "navn": "Maloy",
        "fullt_navn": "Maloy",
        "farge": "aprikos og myk oransjerosa, omvendt tofarget",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 240,
        "egenskaper": [
          "duft",
          "tofarget"
        ],
        "omtale": "Omvendt tofarget sort i aprikos og myk oransjerosa, fra kremfargede knopper. Gir opptil sju blomster per stilk og mild duft. Foredlet av Keith Hammett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/maloy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Maloy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "memorial-flight",
        "navn": "Memorial Flight",
        "fullt_navn": "Memorial Flight",
        "farge": "kremhvit med grønnskjær",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 200,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "bølget",
          "storblomstret"
        ],
        "omtale": "Store, bølgete kremhvite blomster med et grønt skjær og limegrønne knopper. God duft og lange, sterke stilker som passer til brudebuketter. Foredlet av R.D. King og Kerton.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/memorial-flight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Memorial Flight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "midnight",
        "navn": "Midnight",
        "fullt_navn": "Midnight",
        "farge": "mørk rødbrun til nesten svart fiolett",
        "fargegrupper": [
          "rod",
          "lilla",
          "svart"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Mørke blomster i rødbrunt som kan se nesten svart eller purpur ut, avhengig av lyset. Lange stengler og middels til svak duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/midnight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Midnight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "milly",
        "navn": "Milly",
        "fullt_navn": "Milly",
        "farge": "magenta",
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "Spencer",
          "duft",
          "bølget",
          "storblomstret"
        ],
        "omtale": "Store, krusete blomster i sterk magenta på lange stengler. Spencer-sort med god duft, lansert av Matthewmans i 2007.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/milly-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Milly",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "miss-wilmott",
        "navn": "Miss Wilmott",
        "fullt_navn": "Miss Wilmott",
        "andre_navn": [
          "Miss Willmott"
        ],
        "farge": "korall, laks og oransjerosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "grandiflora",
          "duft",
          "gammel sort"
        ],
        "omtale": "Gammel grandiflora-sort fra 1901 med tofargede blomster i blek oransje og lakserosa, av og til med mørkere årer. Sterk duft og rik blomstring, men mindre blomster og kortere stengler enn Spencer-sortene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/miss-wilmott-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Miss Wilmott",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "misty-mountains",
        "navn": "Misty Mountains",
        "fullt_navn": "Misty Mountains",
        "farge": "blanding av hvit, dus blå, sølvlavendel og lilla",
        "fargegrupper": [
          "hvit",
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "blanding",
          "lett duft"
        ],
        "omtale": "Frøblanding i hvitt, dus blått, sølvaktig lavendel og lilla. Lett krusete blomster med svak duft på høye klatreplanter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/misty-mountains-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Misty Mountains",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "salvia-viridis",
    "latinsk_navn": "Salvia viridis",
    "navn": "Dusksalvie",
    "andre_navn": [
      "Salvia horminum",
      "painted sage",
      "annual clary sage",
      "green-topped sage"
    ],
    "slekt": {
      "handle": "salvie",
      "navn": "Salvie",
      "latinsk_navn": "Salvia",
      "andre_navn": [
        "salvia"
      ]
    },
    "familie": "Lamiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 50,
    "planteavstand_cm": 10,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Ettårig salvie som dyrkes for de fargede dekkbladene øverst på stilken, ikke for de små blomstene. Dekkbladene finnes i blått, rosa og hvitt og gir luftig fyll i buketter.",
    "dyrkerad": "Lett å direkteså om våren på solrik plass; frøene dekkes lett og overflaten holdes fuktig til spiring, som tar 5–15 dager. Kan også forkultiveres 6–8 uker før siste frost. Tynnes til omtrent 10 cm i snittrad. Klipp jevnlig, og så en ny rad et par uker senere for jevnere høsting. Høstes når dekkbladene har foldet seg ut.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "white-swan",
        "navn": "White Swan",
        "fullt_navn": "White Swan",
        "farge": "hvite dekkblad med grønne årer",
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "dekkblad"
        ],
        "omtale": "Hvite dekkblad med tydelige grønne årer sitter tett i toppen av stilken. Vokser raskt og gir jevnt med stilker til fyll i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/salvia-viridis/white-swan-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Swan",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-261-300",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
