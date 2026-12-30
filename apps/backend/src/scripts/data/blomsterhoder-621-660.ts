import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-621-660»: 40 sorter i 7 arter, til legg-inn-blomsterhoder-621-660.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-621-660.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Seks av sortene sto med «Avklar navn» i sortsoversikten (nr. 240, 406, 427, 452, 506 og 528). Hva researchen fant om
// hver av dem, står i kildedokumentet. Ingen er slått sammen med en sort som fantes.
// De 19 georginene er knollsorter fra FloraMuse og ligger under samme art som frøsortene.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "viola-x-wittrockiana",
    "latinsk_navn": "Viola x wittrockiana",
    "navn": "Stemorsblomst",
    "slekt": {
      "handle": "fiol",
      "navn": "Fiol",
      "latinsk_navn": "Viola"
    },
    "familie": "Violaceae",
    "levetid": "ettarig",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "moulin-rouge",
        "navn": "Moulin Rouge",
        "fullt_navn": "Moulin Rouge",
        "andre_navn": [
          "Moulin Rouge Mixed"
        ],
        "farge": "blanding av lilla, blått, krem og gult med bølget kant",
        "nyanser": [
          "lilla",
          "bla",
          "kremhvit",
          "gul"
        ],
        "fargegrupper": [
          "lilla",
          "bla",
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "blanding",
          "kompakt"
        ],
        "omtale": "Frøblanding av stemorsblomst fra Italia med kraftig bølgete, frynsete kronblad og store blomster. Fargene og tegningene varierer fra plante til plante. Stilkene er lange nok til snitt når plantene står tett. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/moulin-rouge-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Moulin Rouge",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "dahlia-x-pinnata",
    "latinsk_navn": "Dahlia x pinnata",
    "navn": "Georgine",
    "andre_navn": [
      "dahlia"
    ],
    "slekt": {
      "handle": "georgine",
      "navn": "Georgine",
      "latinsk_navn": "Dahlia",
      "andre_navn": [
        "dahlia"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 40,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 6,
    "omtale": "Georginer dyrket fra knoll gir fylte blomster i mange former og farger fra sommer til frost. De brukes i bed og som snittblomst.",
    "dyrkerad": "Forkultiver knollene inne fra midten av april og plant ut i slutten av mai når frostfaren er over. Knollene kan også vekkes med lys og varme i 2 til 3 uker og plantes rett ut. Plant 40 til 60 cm fra hverandre på et solrikt og lunt sted med god jord, jevn vanning og gjødsling. Planten trenger oppbinding. Høst når blomsten er en tredjedel til halvt åpen, tidlig på dagen, og bruk rene bøtter. Knollene tåler ikke frost og må graves opp om høsten og lagres kjølig, mørkt og frostfritt.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "karma",
        "navn": "Karma",
        "omtale": "Georginer foredlet for snitt med mange kraftige stilker og lang holdbarhet i vase.",
        "foredler": "Verwer Dahlias"
      }
    ],
    "sorter": [
      {
        "handle": "alloway-cottage",
        "navn": "Alloway Cottage",
        "fullt_navn": "Alloway Cottage",
        "farge": "sart rosa med krem og lys gyllen",
        "nyanser": [
          "lyserosa",
          "kremhvit",
          "lysgul"
        ],
        "fargegrupper": [
          "rosa",
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 15,
        "blomst_cm_max": 20,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "fylt"
        ],
        "omtale": "Dekorativ georgine med store blomster og lett bølgete kronblad i sarte rosatoner, krem og lys gyllen. Mye brukt i bryllupsbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/alloway-cottage-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alloway Cottage",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "brown-sugar",
        "navn": "Brown Sugar",
        "fullt_navn": "Brown Sugar",
        "farge": "dyp rustrød med brunt og svakt lilla senter",
        "nyanser": [
          "morkrod",
          "brun"
        ],
        "fargegrupper": [
          "rod",
          "brun"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "ballform",
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Ballgeorgine med tett fylte, kuleformede blomster i dyp rustrødt med brune toner, iblant med et svakt lilla skjær i midten. Solide stengler som tåler regn.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/brown-sugar-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Brown Sugar",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "caitlins-joy",
        "navn": "Caitlin's Joy",
        "fullt_navn": "Caitlin's Joy",
        "farge": "bærtoner med hint av fersken",
        "nyanser": [
          "sterkrosa",
          "fersken"
        ],
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "ballform",
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Ballgeorgine i avrundede bærtoner med et svakt preg av fersken. Gir mange blomster på lange, sterke stengler godt over bladverket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/caitlins-joy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Caitlin's Joy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dusty-beauty",
        "navn": "Dusty Beauty",
        "fullt_navn": "Dusty Beauty",
        "farge": "støvet rosa med lys kremgul",
        "nyanser": [
          "gammelrosa",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 16,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "fylt",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine med store, fyldige blomster i støvet rosa med innslag av lys kremgul. Blir mer rosa etter hvert som blomsten åpner seg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/dusty-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dusty Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "frank-holmes",
        "navn": "Frank Holmes",
        "fullt_navn": "Frank Holmes",
        "farge": "lavendellilla til rosa",
        "nyanser": [
          "lavendel",
          "rosa"
        ],
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "pomponform",
          "fylt",
          "varierende farge"
        ],
        "omtale": "Pompongeorgine med små blomster av tett rullede kronblad i lavendellilla til rosa. Fargen er lysest på unge blomster og blir dypere med tiden. Planten blir ganske høy.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/frank-holmes-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Frank Holmes",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "hapet-coppery",
        "navn": "Hapet Coppery",
        "fullt_navn": "Hapet Coppery",
        "farge": "kobber og dempet korall med litt rosa",
        "nyanser": [
          "korall",
          "terrakotta",
          "rosa"
        ],
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "ballform",
          "fylt"
        ],
        "omtale": "Ballgeorgine med tett fylte, avrundede blomster i varme toner av kobber og dempet korall med et lite innslag av rosa. Robust sort med solide stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/hapet-coppery-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Hapet Coppery",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "isabel",
        "navn": "Isabel",
        "fullt_navn": "Isabel",
        "farge": "bringebærrosa med innslag av cerise",
        "nyanser": [
          "sterkrosa",
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "ballform",
          "fylt",
          "tofarget"
        ],
        "omtale": "Ballgeorgine i frisk bringebærrosa med innslag av cerise. Blomstene kan virke tofargede, og fargeblandingen varierer fra blomst til blomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/isabel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Isabel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "karma-prospero",
        "navn": "Prospero",
        "fullt_navn": "Karma Prospero",
        "serie": "karma",
        "farge": "kjølig lys rosa med lilla tone",
        "nyanser": [
          "rosa",
          "lavendel"
        ],
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 16,
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Dekorativ georgine i kjølig rosa med et lilla skjær. Blomstene sitter høyt over planten på lange, mørke stilker og vender delvis oppover, noe som gjør dem lette å bruke i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/karma-prospero-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Karma Prospero",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "kelsey-annie-joy",
        "navn": "Kelsey Annie Joy",
        "fullt_navn": "Kelsey Annie Joy",
        "farge": "myke gylne nyanser",
        "nyanser": [
          "gyllen"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "knoll",
          "collarette",
          "varierende farge"
        ],
        "omtale": "Collarette-georgine med en ytre krans av enkle kronblad og en indre krage av kortere blad rundt midten. Fargen er myk og gyllen og varierer i nyanse og mønster fra blomst til blomst. Den åpne formen trekker til seg pollinerende insekter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/kelsey-annie-joy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Kelsey Annie Joy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "la-belle-epoque",
        "navn": "La Belle Epoque",
        "fullt_navn": "La Belle Epoque",
        "farge": "støvet gammelrosa, fersken og brunlige toner",
        "nyanser": [
          "gammelrosa",
          "fersken",
          "brun"
        ],
        "fargegrupper": [
          "rosa",
          "oransje",
          "brun"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 16,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine i dempede, støvete farger med gammelrosa, fersken og brunlige toner. Kronbladene er lett kløyvd i tuppen, og blomsten går fra tett og ryddig til et mer løst og antikt uttrykk etter hvert som den åpner seg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/la-belle-epoque-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til La Belle Epoque",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "maaike",
        "navn": "Maaike",
        "fullt_navn": "Maaike",
        "farge": "rosa nyanser og hvitt",
        "nyanser": [
          "rosa",
          "hvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "pomponform",
          "fylt",
          "lange stilker"
        ],
        "omtale": "Pompongeorgine med små, tett fylte og runde blomster der kronbladene sitter som små ruller. Fargen er rosa i flere nyanser sammen med hvitt. Små blomster på lange stilker passer fint sammen med større georginer i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/maaike-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Maaike",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "molly-raven",
        "navn": "Molly Raven",
        "fullt_navn": "Molly Raven",
        "farge": "støvrosa, purpur og dyp burgunder med striper",
        "nyanser": [
          "gammelrosa",
          "burgunder",
          "lilla"
        ],
        "fargegrupper": [
          "rosa",
          "rod",
          "lilla"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 16,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine i støvrosa, purpur og dyp burgunder, ofte med fine striper og tegninger, så hver blomst blir litt ulik. Planten har mørke, lange stilker og mørkt løv.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/molly-raven-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Molly Raven",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "night-silence",
        "navn": "Night Silence",
        "fullt_navn": "Night Silence",
        "farge": "dyp burgunder med kaffe latte, rosa og mursteinsrødt",
        "nyanser": [
          "burgunder",
          "brun",
          "rosa",
          "terrakotta"
        ],
        "fargegrupper": [
          "rod",
          "brun",
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine i dempede, dype farger der burgunder blandes med kaffe latte, rosa og mursteinsrødt, ofte i samme blomst. Mørkt løv gir planten et dramatisk preg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/night-silence-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Night Silence",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "painted-black",
        "navn": "Painted Black",
        "fullt_navn": "Painted Black",
        "farge": "dyp mørkerød, nesten svart",
        "nyanser": [
          "morkrod",
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "sterke stilker"
        ],
        "omtale": "Dekorativ georgine i dyp mørkerød farge som går mot burgunder og nesten svart. Blomsten er litt uformell i formen og gir sterk kontrast i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/painted-black-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Painted Black",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "platinum-blonde",
        "navn": "Platinum Blonde",
        "fullt_navn": "Platinum Blonde",
        "farge": "kremhvit med kremgul pute i midten",
        "nyanser": [
          "kremhvit",
          "lysgul"
        ],
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "anemoneblomstret"
        ],
        "omtale": "Anemoneblomstret georgine med kremhvite ytre kronblad som bøyer seg bakover med alderen. Midten er en tett pute i krem med dempet gult.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/platinum-blonde-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Platinum Blonde",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rhubarb-and-custard",
        "navn": "Rhubarb & Custard",
        "fullt_navn": "Rhubarb & Custard",
        "farge": "lys bronse og krem med rubinrød midte",
        "nyanser": [
          "champagne",
          "bronse",
          "rod"
        ],
        "fargegrupper": [
          "hvit",
          "brun",
          "rod"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 13,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "knoll",
          "collarette",
          "tofarget"
        ],
        "omtale": "Collarette-georgine med ytre kronblad i kremete lys bronse og et rubinrødt midtparti. Rundt midten sitter en krans av kortere og lysere kronblad. Den åpne blomsten trekker til seg pollinerende insekter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/rhubarb-and-custard-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rhubarb & Custard",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sweet-suzanne",
        "navn": "Sweet Suzanne",
        "fullt_navn": "Sweet Suzanne",
        "farge": "rosa via fersken til lysegul",
        "nyanser": [
          "rosa",
          "fersken",
          "lysgul"
        ],
        "fargegrupper": [
          "rosa",
          "oransje",
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "ballform",
          "varierende farge",
          "lange stilker"
        ],
        "omtale": "Ballgeorgine med tett fylte, jevne blomster i glidende overganger fra varm rosa via fersken til lysegult. Blomsten er mest rosa når den åpner seg og lysner etter hvert.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/sweet-suzanne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweet Suzanne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "totally-tangerine",
        "navn": "Totally Tangerine",
        "fullt_navn": "Totally Tangerine",
        "farge": "korall, fersken, gyllen og rosa",
        "nyanser": [
          "korall",
          "fersken",
          "gyllen",
          "rosa"
        ],
        "fargegrupper": [
          "oransje",
          "gul",
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "knoll",
          "anemoneblomstret",
          "varierende farge"
        ],
        "omtale": "Anemoneblomstret georgine med åpen ytre krans og tett pute i midten, i toner som glir fra gyllent til korall, fersken og rosa. Lav nok til krukke og passer i mindre buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/totally-tangerine-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Totally Tangerine",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "veronnes-obsidian",
        "navn": "Veronne's Obsidian",
        "fullt_navn": "Veronne's Obsidian",
        "farge": "nesten svart burgunder med gyllen midte",
        "nyanser": [
          "burgunder",
          "svart"
        ],
        "fargegrupper": [
          "rod",
          "svart"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll"
        ],
        "omtale": "Georgine med smale, stjerneformede kronblad som krøller seg innover, i burgunder så mørk at den kan se svart ut. Den gylne midten gir kontrast, og blomsten er populær hos bier.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/veronnes-obsidian-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Veronne's Obsidian",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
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
    "slekt": {
      "handle": "kosmos",
      "navn": "Kosmos",
      "latinsk_navn": "Cosmos"
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "status": "godkjent",
    "serier": [
      {
        "handle": "double-click",
        "navn": "Double Click",
        "omtale": "Pyntekorg med halvfylte og fylte blomster."
      }
    ],
    "sorter": [
      {
        "handle": "bonbons",
        "navn": "Bonbons",
        "fullt_navn": "Bonbons",
        "serie": "double-click",
        "farge": "blanding av plomme, hvitt, rosa og rosa med hvitt",
        "nyanser": [
          "morklilla",
          "hvit",
          "rosa",
          "lyserosa"
        ],
        "fargegrupper": [
          "lilla",
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "blanding",
          "halvfylt",
          "fylt"
        ],
        "omtale": "Frøblanding med halvfylte og fylte blomster i fire farger: plommefarget, hvit, rosa og tofarget rosa og hvit. Plants of Distinction kaller den hele familien på fire. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/bonbons-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bonbons",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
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
    "slekt": {
      "handle": "lovemunn",
      "navn": "Løvemunn",
      "latinsk_navn": "Antirrhinum"
    },
    "familie": "Plantaginaceae",
    "levetid": "ettarig",
    "status": "godkjent",
    "serier": [
      {
        "handle": "madame-butterfly",
        "navn": "Madame Butterfly",
        "omtale": "Snittløvemunn med fylte, åpne blomster av azaleatypen.",
        "foredler": "Syngenta"
      },
      {
        "handle": "potomac",
        "navn": "Potomac",
        "omtale": "Høy snittløvemunn til veksthus og tunnel med lange, sterke stilker.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "madame-butterfly-bronze-with-white",
        "navn": "Bronze with White",
        "fullt_navn": "Madame Butterfly Bronze with White",
        "serie": "madame-butterfly",
        "andre_navn": [
          "Madame Butterfly Bronze/White"
        ],
        "farge": "laksebronse med hvitt svelg",
        "nyanser": [
          "bronse",
          "laks",
          "hvit"
        ],
        "fargegrupper": [
          "brun",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "tofarget"
        ],
        "omtale": "Fylte, åpne blomster av azaleatypen. Kronbladene er laksebronse og svelget er hvitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-bronze-with-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Bronze with White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-yellow",
        "navn": "Yellow",
        "fullt_navn": "Potomac Yellow",
        "serie": "potomac",
        "farge": "sitrongul",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 99,
        "hoyde_cm_max": 152,
        "egenskaper": [
          "F1-hybrid",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Sitrongul snittløvemunn med lange, kraftige stilker og lange blomsteraks. Passer for varme perioder med mye lys og lange dager.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-yellow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Yellow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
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
    "slekt": {
      "handle": "rudbeckia",
      "navn": "Rudbeckia",
      "latinsk_navn": "Rudbeckia"
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cherry-brandy",
        "navn": "Cherry Brandy",
        "fullt_navn": "Cherry Brandy",
        "farge": "fløyelsaktig kirsebærrød med mørk midte",
        "nyanser": [
          "rod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "mørk midte"
        ],
        "omtale": "Rudbeckia med fløyelsaktig kirsebærrøde blomster rundt en mørk midte. Blomstrer fra sommer til frost og gir stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/cherry-brandy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cherry Brandy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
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
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus"
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "status": "godkjent",
    "serier": [
      {
        "handle": "procut",
        "navn": "ProCut",
        "omtale": "Pollenfrie snittsolsikker med én blomst per stilk.",
        "foredler": "NuFlowers (SunflowerSelections.com)"
      }
    ],
    "sorter": [
      {
        "handle": "procut-white-and-black",
        "navn": "White and Black",
        "fullt_navn": "ProCut White and Black",
        "serie": "procut",
        "andre_navn": [
          "ProCut White Nite"
        ],
        "farge": "kremhvit med mørkebrun skive",
        "nyanser": [
          "kremhvit",
          "brun"
        ],
        "fargegrupper": [
          "hvit",
          "brun"
        ],
        "hoyde_cm_min": 170,
        "hoyde_cm_max": 170,
        "egenskaper": [
          "pollenfri",
          "enstilket",
          "mørk midte"
        ],
        "omtale": "Snittsolsikke med kremhvite kronblad og mørkebrun skive. Gir én blomst per stilk og har ikke pollen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/procut-white-and-black-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til ProCut White and Black",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "zinnia-elegans",
    "latinsk_navn": "Zinnia elegans",
    "navn": "Zinnia",
    "andre_navn": [
      "youth-and-age"
    ],
    "slekt": {
      "handle": "zinnia",
      "navn": "Zinnia",
      "latinsk_navn": "Zinnia"
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 70,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "omtale": "Ettårig sommerblomst med store, fargesterke blomster på lange stilker. Mye brukt til snitt, i bed og i krukker, og besøkes av insekter.",
    "dyrkerad": "Så innendørs fra mars til mai direkte i potter eller pluggbrett, fordi planten ikke liker å bli forstyrret ved røttene. Dekk frøet lett med vermikulitt og hold 18 til 20 grader. Spiring tar 5 til 14 dager. Plant ut i full sol og lunt først når faren for frost er over, med rundt 25 cm avstand. Høst når stilken rett under blomsten er stiv.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "queeny",
        "navn": "Queeny",
        "omtale": "Zinnia med tofargede blomster i lime kombinert med rødt, oransje eller rosa."
      },
      {
        "handle": "zinderella",
        "navn": "Zinderella",
        "omtale": "Mellomstore zinnia med en fyldig, børsteaktig pute av småblomster i midten, med både fylte og enkle blomster i samme bestand."
      }
    ],
    "sorter": [
      {
        "handle": "florist-summer-bouquet-mixed",
        "navn": "Florist Summer Bouquet Mixed",
        "fullt_navn": "Florist Summer Bouquet Mixed",
        "farge": "blanding i sterke farger",
        "nyanser": [
          "oransje",
          "sterkrosa",
          "morkrod",
          "gyllen",
          "lavendel",
          "lime",
          "laks",
          "hvit"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod",
          "gul",
          "lilla",
          "gronn",
          "hvit"
        ],
        "hoyde_cm_min": 106,
        "hoyde_cm_max": 106,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med store, runde blomster på lange stilker i sterke farger. Butikken oppgir ikke hvilke farger blandingen inneholder. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/florist-summer-bouquet-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Florist Summer Bouquet Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "forecast",
        "navn": "Forecast",
        "fullt_navn": "Forecast",
        "farge": "enkle blomster i lilla, rosa, gult og oransje",
        "nyanser": [
          "lilla",
          "rosa",
          "gul",
          "oransje"
        ],
        "fargegrupper": [
          "lilla",
          "rosa",
          "gul",
          "oransje"
        ],
        "hoyde_cm_min": 51,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "enkel blomst"
        ],
        "omtale": "Blanding med enkle blomster i lilla, rosa, gult og oransje. Blomstrer fra midtsommer til frost og passer i bed og til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/forecast-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Forecast",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "jim-baggetts-choice",
        "navn": "Jim Baggett's Choice",
        "fullt_navn": "Jim Baggett's Choice",
        "andre_navn": [
          "Jim Baggett's Choice Cutting Mix",
          "Jim Baggets Choice"
        ],
        "farge": "gul, aprikos, oransje, fersken, rød, rosa og magenta",
        "nyanser": [
          "rosa",
          "oransje",
          "gul",
          "aprikos",
          "fersken",
          "rod",
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa",
          "oransje",
          "gul",
          "rod"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "blanding",
          "fylt",
          "halvfylt",
          "tofarget",
          "lange stilker"
        ],
        "omtale": "Frøblanding med store blomster i dahlia- og kaktusform, både fylte og halvfylte. Fargene spenner fra gult og aprikos til rødt, rosa og magenta, og noen blomster er tofarget. Foredlet av Jim Baggett ved Oregon State. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/jim-baggetts-choice-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Jim Baggett's Choice",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "parisian-jewels",
        "navn": "Parisian Jewels",
        "fullt_navn": "Parisian Jewels",
        "farge": "hvit, grønn, rosa og granatrød",
        "nyanser": [
          "hvit",
          "lime",
          "rosa",
          "morkrod"
        ],
        "fargegrupper": [
          "hvit",
          "gronn",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Blanding satt sammen av Plants of Distinction med blomster i hvitt, grønt, rosa og granatrødt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/parisian-jewels-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Parisian Jewels",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "peaches-and-cream",
        "navn": "Peaches and Cream",
        "fullt_navn": "Peaches and Cream",
        "andre_navn": [
          "Peaches & Cream"
        ],
        "farge": "fersken, rosa, krem og lysegul",
        "nyanser": [
          "fersken",
          "rosa",
          "kremhvit",
          "lysgul"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "hvit",
          "gul"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "blanding",
          "varierende farge",
          "sterke stilker"
        ],
        "omtale": "Blanding i myke farger fra ferskenrosa og rosa til krem og lysegult. Plants of Distinction beskriver den som skabiosablomstret med opphøyd midte, mens FloraMuse fremhever en høy andel fylte blomster. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/peaches-and-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Peaches and Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pear-blossom",
        "navn": "Pear Blossom",
        "fullt_navn": "Pear Blossom",
        "farge": "limegrønn og hvit",
        "nyanser": [
          "hvit",
          "lime"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 107,
        "egenskaper": [
          "blanding",
          "lange stilker"
        ],
        "omtale": "Blanding av limegrønne og rent hvite blomster på lange stilker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/pear-blossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pear Blossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "queen-lime-mixed",
        "navn": "Lime Mixed",
        "fullt_navn": "Queen Lime Mixed",
        "serie": "queeny",
        "farge": "rød, oransje og limegrønn i tofargede blomster",
        "nyanser": [
          "lime",
          "rod",
          "oransje"
        ],
        "fargegrupper": [
          "gronn",
          "rod",
          "oransje"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "blanding",
          "tofarget"
        ],
        "omtale": "Blanding av de tofargede Queeny-sortene med rødt, oransje og limegrønt. Tåler gjentatt klipping. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/queen-lime-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Queen Lime Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sunset-mixed",
        "navn": "Sunset Mixed",
        "fullt_navn": "Sunset Mixed",
        "farge": "korall, oransje, laksrosa, karminrosa og sterk rosa",
        "nyanser": [
          "korall",
          "oransje",
          "laks",
          "sterkrosa"
        ],
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 107,
        "egenskaper": [
          "blanding",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Blanding i korall, oransje, laksrosa, karminrosa og sterk rosa, satt sammen av Plants of Distinction. Lange, sterke stilker og god holdbarhet i vase. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/sunset-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sunset Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sweeties-mixed",
        "navn": "Sweeties Mixed",
        "fullt_navn": "Sweeties Mixed",
        "farge": "blanding av lys rosa, lilla, fersken og krem",
        "nyanser": [
          "lyserosa",
          "lavendel",
          "fersken",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "lilla",
          "oransje",
          "hvit"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "halvfylt",
          "fylt"
        ],
        "omtale": "Frøblanding i myke farger: lys rosa, lilla, fersken og krem. Omtrent fire av fem blomster får en fyldig pute i midten, resten blir enkle. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/sweeties-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweeties Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "talk-of-the-town",
        "navn": "Talk of the Town",
        "fullt_navn": "Talk of the Town",
        "farge": "blanding av laksrosa, rosa, lilla og vinrød",
        "nyanser": [
          "laks",
          "rosa",
          "lilla",
          "burgunder"
        ],
        "fargegrupper": [
          "rosa",
          "lilla",
          "rod"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 107,
        "egenskaper": [
          "blanding",
          "lange stilker"
        ],
        "omtale": "Frøblanding i laksrosa, rosa, lilla og vinrødt med lange stilker til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/talk-of-the-town-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Talk of the Town",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tutti-frutti",
        "navn": "Tutti Frutti",
        "fullt_navn": "Tutti Frutti",
        "farge": "blanding av fersken, aprikos, kirsebær, bringebær og granat",
        "nyanser": [
          "fersken",
          "aprikos",
          "laks",
          "rod",
          "sterkrosa",
          "morkrod"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "fylt",
          "halvfylt",
          "forgreinet",
          "lange stilker"
        ],
        "omtale": "Frøblanding med både små og store, fylte og halvfylte blomster i fersken, aprikos, sorbet, kirsebær, bringebær og granatrødt. Kraftige, forgreinede planter med lange, rette stilker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/tutti-frutti-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tutti Frutti",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "white-wedding",
        "navn": "White Wedding",
        "fullt_navn": "White Wedding",
        "farge": "hvit med grønt skjær i midten",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Ren hvit zinnia med store, fylte blomster formet som georginer og et svakt grønt øye. Lavere enn de fleste snittzinniaer og passer også i krukker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/white-wedding-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Wedding",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "zinderella-fizz",
        "navn": "Fizz",
        "fullt_navn": "Zinderella Fizz",
        "serie": "zinderella",
        "farge": "jordbærrød og rosa, tofarget med mørk midte",
        "nyanser": [
          "rod",
          "rosa"
        ],
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "hoyde_cm_min": 64,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tofarget",
          "mørk midte"
        ],
        "omtale": "Krusete blomster med pute i midten, tofarget i jordbærrødt og rosa rundt et mørkt øye. Fikk Fleuroselect Novelty Award 2024.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/zinderella-fizz-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Zinderella Fizz",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "zinderella-lilac",
        "navn": "Lilac",
        "fullt_navn": "Zinderella Lilac",
        "serie": "zinderella",
        "farge": "lilla rosa med mørk midte",
        "nyanser": [
          "lavendel",
          "rosa"
        ],
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "mørk midte"
        ],
        "omtale": "Dempet lillarosa blomst med fyldig pute i midten og et mørkt øye.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/zinderella-lilac-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Zinderella Lilac",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "zinderella-white",
        "navn": "White",
        "fullt_navn": "Zinderella White",
        "serie": "zinderella",
        "farge": "varm kremhvit med gul midte",
        "nyanser": [
          "kremhvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "omtale": "Varm kremhvit i elfenbenstoner med gule griffler i midten. Først kommer mest fylte blomster, senere i sesongen flere enkle.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/zinderella-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Zinderella White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-621-660",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
