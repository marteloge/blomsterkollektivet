import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-661-700»: 40 sorter i 4 arter, til legg-inn-blomsterhoder-661-700.ts.
// Opplysningene er hentet fra kildene i pakkens sortsoversikt og fra foredlere og sortsregistre 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-661-700.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Sortene i pakken har nummer 643–682 i sortsoversikten: 16 georginer, 12 peoner og 12 ranunkler, alle forslag til
// biblioteket. Peonene ligger under silkepeon (Paeonia lactiflora) eller under hybridene mellom arter (Paeonia x
// hybrida), etter gruppen i registeret til American Peony Society.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "dahlia-x-pinnata",
    "latinsk_navn": "Dahlia x pinnata",
    "navn": "Georgine",
    "andre_navn": [
      "dahlia",
      "dahlior"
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
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 40,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 6,
    "dyrkerad": "Knollene drives fram inne fra midten av april og plantes ut i slutten av mai når frostfaren er over. Plantene trenger sol, god jord, jevn vanning og oppbinding. Toppes når de er rundt 30 cm. Høst når blomsten er en tredel til halvt åpen. Knollene graves opp om høsten og lagres kjølig, mørkt og frostfritt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cafe-au-lait",
        "navn": "Café au Lait",
        "fullt_navn": "Café au Lait",
        "andre_navn": [
          "Cafe au Lait"
        ],
        "farge": "blek kremhvit med svakt rosa skjær",
        "nyanser": [
          "kremhvit",
          "lyserosa"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 20,
        "blomst_cm_max": 25,
        "egenskaper": [
          "knoll",
          "fylt",
          "dekorativ form"
        ],
        "omtale": "Svært store, løse dekorative blomster i en blek kremfarge med et lett rosa skjær. En av de mest ettertraktede sortene til bryllupsbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/cafe-au-lait-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Café au Lait",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cornel-bronze",
        "navn": "Cornel Bronze",
        "fullt_navn": "Cornel Bronze",
        "farge": "bronseoransje",
        "nyanser": [
          "oransje",
          "bronse"
        ],
        "fargegrupper": [
          "oransje",
          "brun"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Ballgeorgine i oransje med bronsetone på lange, sterke stilker. Blomstene tåler vær godt og holder lenge i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/cornel-bronze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cornel Bronze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "labyrinth",
        "navn": "Labyrinth",
        "fullt_navn": "Labyrinth",
        "farge": "fersken med bringebærrosa",
        "nyanser": [
          "fersken",
          "sterkrosa"
        ],
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 20,
        "blomst_cm_max": 25,
        "egenskaper": [
          "knoll",
          "fylt",
          "dekorativ form",
          "tofarget"
        ],
        "omtale": "Store, løse dekorative blomster i fersken og bringebærrosa. Kraftige planter med mørkt løv som gir mange blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/labyrinth-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Labyrinth",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "jowey-winnie",
        "navn": "Jowey Winnie",
        "fullt_navn": "Jowey Winnie",
        "farge": "støvet gammelrosa",
        "nyanser": [
          "gammelrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 9,
        "blomst_cm_max": 9,
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform",
          "sterke stilker"
        ],
        "omtale": "Ballgeorgine i støvet gammelrosa med sterke stilker. Kraftige planter som blomstrer rikt hele sesongen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/jowey-winnie-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Jowey Winnie",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "moorplace",
        "navn": "Moorplace",
        "fullt_navn": "Moorplace",
        "farge": "dyp lilla og burgunder",
        "nyanser": [
          "burgunder",
          "morklilla"
        ],
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "fylt",
          "pomponform",
          "lange stilker"
        ],
        "omtale": "Pompongeorgine med små, tett fylte blomster i dyp lilla og burgunder. Passer til detaljarbeid og som mørk kontrast i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/moorplace-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Moorplace",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "waltzing-mathilda",
        "navn": "Waltzing Mathilda",
        "fullt_navn": "Waltzing Mathilda",
        "farge": "korall og fersken",
        "nyanser": [
          "korall",
          "fersken"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "egenskaper": [
          "knoll",
          "enkel blomst"
        ],
        "omtale": "Enkle blomster i sterk korall og fersken mot mørkt løv. Blomstrer rikt hele sesongen uten nistelling og trekker til seg pollinerende insekter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/waltzing-mathilda-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Waltzing Mathilda",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "megan-dean",
        "navn": "Megan Dean",
        "fullt_navn": "Megan Dean",
        "farge": "lys lavendel",
        "nyanser": [
          "lavendel"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform",
          "tidlig"
        ],
        "omtale": "Tidlig og svært produktiv ballgeorgine i lys lavendel. Blomstene sitter høyt over planten og tåler regn godt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/megan-dean-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Megan Dean",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "hapet-pastel",
        "navn": "Hapet Pastel",
        "fullt_navn": "Hapet Pastel",
        "farge": "pastell i rosa, fersken og krem",
        "nyanser": [
          "lyserosa",
          "fersken",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "oransje",
          "hvit"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "fylt",
          "dekorativ form",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine med middelstore blomster i myke pasteller som glir fra rosa til fersken, krem og svakt aprikos. Gir mange blomster på gode stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/hapet-pastel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Hapet Pastel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lindas-baby",
        "navn": "Linda's Baby",
        "fullt_navn": "Linda's Baby",
        "farge": "fersken",
        "nyanser": [
          "fersken"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "ballform",
          "sterke stilker"
        ],
        "omtale": "Ballgeorgine i fersken på høye, sterke stilker. Planten er frisk og blomstrer villig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/lindas-baby-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Linda's Baby",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "black-satin",
        "navn": "Black Satin",
        "fullt_navn": "Black Satin",
        "farge": "sjokoladebrun til mørk rødbrun",
        "nyanser": [
          "morkrod",
          "sjokolade"
        ],
        "fargegrupper": [
          "rod",
          "brun"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 152,
        "hoyde_cm_max": 152,
        "egenskaper": [
          "knoll",
          "dekorativ form"
        ],
        "omtale": "Formell dekorativ georgine i mørk sjokoladerød, omtrent som sjokoladekosmos. Sikker og rikt blomstrende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/black-satin-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Satin",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "break-out",
        "navn": "Break Out",
        "fullt_navn": "Break Out",
        "farge": "rosa med kremgult anstrøk",
        "nyanser": [
          "rosa",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 20,
        "blomst_cm_max": 25,
        "hoyde_cm_min": 120,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Storblomstret uformell dekorativ georgine i myk rosa med strøk av smørkrem. Gir mye blomster på lange, sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/break-out-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Break Out",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "wizard-of-oz",
        "navn": "Wizard of Oz",
        "fullt_navn": "Wizard of Oz",
        "farge": "lys rosa",
        "nyanser": [
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 85,
        "egenskaper": [
          "knoll",
          "ballform"
        ],
        "omtale": "Liten ballgeorgine i lys sukkerspinnrosa på lave planter. Slipper kronbladene når blomsten er helt utviklet, så den bør høstes når den er en tredjedel åpen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/wizard-of-oz-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Wizard of Oz",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "danique",
        "navn": "Danique",
        "fullt_navn": "Danique",
        "farge": "mursteinsrød",
        "nyanser": [
          "terrakotta",
          "rod"
        ],
        "fargegrupper": [
          "oransje",
          "rod"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "dekorativ form"
        ],
        "omtale": "Dekorativ georgine i en brent mursteinsrød farge med tett pakkede kronblad og mørkt bladverk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/danique-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Danique",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "joels-favorite",
        "navn": "Joel's Favorite",
        "fullt_navn": "Joel's Favorite",
        "andre_navn": [
          "Joels Favorite"
        ],
        "farge": "rosa og gyllen som går over i krem og hvitt",
        "nyanser": [
          "rosa",
          "kremhvit",
          "gyllen"
        ],
        "fargegrupper": [
          "rosa",
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 15,
        "blomst_cm_max": 20,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine med store blomster i gyllent og blushrosa som glir over i krem og hvitt. Lav og kompakt, så stilkene kan bli korte til store buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/joels-favorite-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Joel's Favorite",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seniors-hope",
        "navn": "Seniors Hope",
        "fullt_navn": "Seniors Hope",
        "farge": "burgunder, støvrosa og grått",
        "nyanser": [
          "burgunder",
          "gammelrosa"
        ],
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine med fargespill i burgunder, støvrosa og grålige toner. Planten er lav, men blomstene sitter høyt over bladverket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/seniors-hope-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seniors Hope",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "kick-off",
        "navn": "Kick Off",
        "fullt_navn": "Kick Off",
        "farge": "gyllen gul, fersken og gammelrosa",
        "nyanser": [
          "fersken",
          "gyllen",
          "gammelrosa"
        ],
        "fargegrupper": [
          "oransje",
          "gul",
          "rosa"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "knoll",
          "dekorativ form",
          "lange stilker",
          "varierende farge"
        ],
        "omtale": "Dekorativ georgine der gyllen gul, fersken og gammelrosa glir over i hverandre. Robust og produktiv med lange stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/kick-off-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Kick Off",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "paeonia-lactiflora",
    "latinsk_navn": "Paeonia lactiflora",
    "navn": "Silkepeon",
    "andre_navn": [
      "hagepion",
      "chinese peony",
      "garden peony",
      "luktpion",
      "Paeonia albiflora",
      "Paeonia x cultorum",
      "common garden peony",
      "silkepion"
    ],
    "slekt": {
      "handle": "peon",
      "navn": "Peon",
      "latinsk_navn": "Paeonia",
      "andre_navn": [
        "pion",
        "paeonia",
        "peony"
      ]
    },
    "familie": "Paeoniaceae",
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
    "hoyde_cm_min": 70,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 80,
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 10,
    "omtale": "Silkepeon er en langlivet staude fra Øst-Asia med store, ofte duftende blomster i hvitt, rosa og rødt, enkle eller fylte. Planten visner ned om høsten og kommer igjen hver vår. Den brukes i staudebed og er en god snittblomst.",
    "dyrkerad": "Peoner kjøpes som barrot med 3 til 5 øyne eller som potteplante, ikke som frø. Plant helst om høsten, før telen. Øynene (skuddknoppene) skal ligge omtrent 5 cm under jordoverflaten, ikke dypere, ellers kan planten la være å blomstre. Potteplanter settes like dypt som de sto i potten. Dekk ikke over rothalsen med jord eller kompost. Store delinger kan gi noen små blomster første år, men ofte går det 3 til 5 år før planten blomstrer godt. Sett opp støtte tidlig på våren før plantene blir høye, særlig for sorter med tunge, fylte blomster. Til snitt skjæres knoppen når den har gått fra hard ball til myk som en marshmallow og viser farge på kronbladene. La noen blad bli igjen på stilken og ta bare noen få stilker fra hver plante. Peoner vil stå i fred i mange år og trives i dyp, næringsrik og veldrenert jord.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "sarah-bernhardt",
        "navn": "Sarah Bernhardt",
        "fullt_navn": "Sarah Bernhardt",
        "farge": "rosa med lysere, sølvaktige kanter",
        "nyanser": [
          "rosa",
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "fylt",
          "duft"
        ],
        "omtale": "Svært stor, fylt og duftende rosa blomst der de indre kronbladene er krusete med lysere kanter. Sen sort med tunge blomster som trenger støtte. Foredlet av Lemoine i Frankrike, 1906.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-lactiflora/sarah-bernhardt-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sarah Bernhardt",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bowl-of-beauty",
        "navn": "Bowl of Beauty",
        "fullt_navn": "Bowl of Beauty",
        "farge": "karminrosa ytterblad med kremgul midte",
        "nyanser": [
          "sterkrosa",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 30,
        "blomst_cm_max": 30,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "japansk form",
          "tofarget",
          "duft"
        ],
        "omtale": "Brede karminrosa ytterblad rundt en tett dusk av smale, kremgule staminodier i midten. Tidlig sort på kraftige stilker. Foredlet av Hoogendoorn i Nederland, 1949.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-lactiflora/bowl-of-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bowl of Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "duchesse-de-nemours",
        "navn": "Duchesse de Nemours",
        "fullt_navn": "Duchesse de Nemours",
        "farge": "hvit til kremhvit med lys gul midte",
        "nyanser": [
          "kremhvit",
          "hvit",
          "lysgul"
        ],
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "fylt",
          "duft"
        ],
        "omtale": "Fylt, sterkt duftende blomst i kremhvitt med gulaktig midte. Gammel fransk sort introdusert av Calot i 1856.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-lactiflora/duchesse-de-nemours-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Duchesse de Nemours",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "kansas",
        "navn": "Kansas",
        "fullt_navn": "Kansas",
        "farge": "klar rød til dyp rosarød",
        "nyanser": [
          "rod",
          "sterkrosa"
        ],
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt",
          "duft",
          "sterke stilker"
        ],
        "omtale": "Fylt, duftende blomst i klar rød farge med krusete indre kronblad på stive, opprette stilker. Fargen blekner lite. Foredlet av Bigger i Kansas, USA, 1940.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-lactiflora/kansas-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Kansas",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sorbet",
        "navn": "Sorbet",
        "fullt_navn": "Sorbet",
        "farge": "rosa ytterblad, kremhvit midtkrans og rosa topp",
        "nyanser": [
          "rosa",
          "kremhvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 15,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt",
          "bombeform",
          "tofarget",
          "duft"
        ],
        "omtale": "Fylt bombeform med lag av rosa og lyse kronblad, rosa ytterst, en lys krans i midten og en rosa topp. Duftende og blomstrer sent. Funnet av den nederlandske staudeprodusenten Luc Klinkhamer i Sør-Korea i 1987.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-lactiflora/sorbet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sorbet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "festiva-maxima",
        "navn": "Festiva Maxima",
        "fullt_navn": "Festiva Maxima",
        "farge": "hvit med karmosinrøde flekker i midten",
        "nyanser": [
          "hvit",
          "rod"
        ],
        "fargegrupper": [
          "hvit",
          "rod"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt",
          "duft"
        ],
        "omtale": "Gammel fransk sort med store, fylte, rent hvite blomster med karmosinrøde flekker på noen av de innerste kronbladene. Duftende og rikt blomstrende. Foredlet av Miellez i Frankrike i 1851.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-lactiflora/festiva-maxima-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Festiva Maxima",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "paeonia-x-hybrida",
    "latinsk_navn": "Paeonia x hybrida",
    "andre_navn": [
      "herbaceous hybrid peony",
      "hybrid peony",
      "hybridpeon"
    ],
    "slekt": {
      "handle": "peon",
      "navn": "Peon",
      "latinsk_navn": "Paeonia",
      "andre_navn": [
        "pion",
        "paeonia",
        "peony"
      ]
    },
    "familie": "Paeoniaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 90,
    "blomstring_fra": 5,
    "blomstring_til": 6,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 10,
    "omtale": "Urteaktige hybridpeoner er krysninger mellom flere peonarter, ofte silkepeon og bondepeon eller andre arter. De dyrkes på samme måte som silkepeon, men blomstrer gjerne litt tidligere og kan ha klarere rødfarger og korallfarger.",
    "dyrkerad": "Peoner kjøpes som barrot med 3 til 5 øyne eller som potteplante, ikke som frø. Plant helst om høsten, før telen. Øynene (skuddknoppene) skal ligge omtrent 5 cm under jordoverflaten, ikke dypere, ellers kan planten la være å blomstre. Potteplanter settes like dypt som de sto i potten. Dekk ikke over rothalsen med jord eller kompost. Store delinger kan gi noen små blomster første år, men ofte går det 3 til 5 år før planten blomstrer godt. Sett opp støtte tidlig på våren før plantene blir høye, særlig for sorter med tunge, fylte blomster. Til snitt skjæres knoppen når den har gått fra hard ball til myk som en marshmallow og viser farge på kronbladene. La noen blad bli igjen på stilken og ta bare noen få stilker fra hver plante.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "coral-charm",
        "navn": "Coral Charm",
        "fullt_navn": "Coral Charm",
        "farge": "korallrosa som blekner mot aprikos og sitrongult",
        "nyanser": [
          "korall",
          "aprikos",
          "lysgul"
        ],
        "fargegrupper": [
          "oransje",
          "gul"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "halvfylt",
          "varierende farge",
          "sterke stilker"
        ],
        "omtale": "Stor, skålformet og halvfylt blomst som åpner korallrosa og blekner via aprikos mot lys sitrongul, med gule støvbærere i midten. Uten duft. Foredlet av Samuel Wissing i USA, registrert 1964.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-x-hybrida/coral-charm-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Coral Charm",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "red-charm",
        "navn": "Red Charm",
        "fullt_navn": "Red Charm",
        "farge": "mørk rød",
        "nyanser": [
          "morkrod",
          "rod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "fylt",
          "bombeform",
          "sterke stilker"
        ],
        "omtale": "Mørkerød, fylt blomst med bred krage av ytre kronblad rundt en stor, tett ball i midten. Tidlig sort med kraftige stilker, mye brukt som snittblomst. Foredlet av Lyman Glasscock i USA, introdusert 1944.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-x-hybrida/red-charm-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Red Charm",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lemon-chiffon",
        "navn": "Lemon Chiffon",
        "fullt_navn": "Lemon Chiffon",
        "farge": "blek gul",
        "nyanser": [
          "lysgul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "fylt",
          "bombeform",
          "duft",
          "sterke stilker"
        ],
        "omtale": "Blek gul hybridpeon som går fra halvfylt til fylt ballform og blir fyldigere med årene. Har pollen og setter frø, sterke stilker og duft. Foredlet av David L. Reath i USA i 1981.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-x-hybrida/lemon-chiffon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lemon Chiffon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "command-performance",
        "navn": "Command Performance",
        "fullt_navn": "Command Performance",
        "farge": "fuksiarød til kardinalrød",
        "nyanser": [
          "rod",
          "sterkrosa"
        ],
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "blomst_cm_min": 20,
        "blomst_cm_max": 20,
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "fylt",
          "bombeform",
          "duft",
          "sterke stilker"
        ],
        "omtale": "Store, fylte blomster i bombeform i en rødrosa til kardinalrød tone, uten pollen og støvbærere. Én knopp per stilk og sterke stilker. Foredlet av Hollingsworth i USA, registrert 1996.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-x-hybrida/command-performance-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Command Performance",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "etched-salmon",
        "navn": "Etched Salmon",
        "fullt_navn": "Etched Salmon",
        "farge": "laksrosa til korall med lyse kanter",
        "nyanser": [
          "laks",
          "korall"
        ],
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 86,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "duft",
          "sterke stilker"
        ],
        "omtale": "Fylt lakserosa til korallfarget peon med gylne, fint tegnede kanter på de indre kronbladene. Duftende og med mange kraftige stilker. Fra Cousins og Roy G. Klehm, registrert 1981.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-x-hybrida/etched-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Etched Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "buckeye-belle",
        "navn": "Buckeye Belle",
        "fullt_navn": "Buckeye Belle",
        "farge": "mørk rød med gule støvbærere",
        "nyanser": [
          "morkrod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "egenskaper": [
          "halvfylt"
        ],
        "omtale": "Halvfylt, mørk rød hybridpeon med store ytterblad og smalere indre kronblad blandet med gule støvbærere. Blomstrer svært tidlig. Foredlet av Mains i Ohio, USA, i 1956, av bondepeon krysset med silkepeon.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/paeonia-x-hybrida/buckeye-belle-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Buckeye Belle",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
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
      "persian buttercup",
      "ranunculus"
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
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 15,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Knollplante med tette, rosettformede blomster i mange farger. Den trives best i kjølig vær og er en mye brukt snittblomst om våren.",
    "dyrkerad": "Knollene legges med klørne ned og dekkes med om lag 2,5 cm jord. Kalde netter og svale dager gir best resultat, og litt frost skader ikke etablerte planter. Jorda skal være fuktig men godt drenert. Støttenett eller støttetråd gir rette stilker. Høst når knoppen har farge og kjennes myk, men før den har åpnet seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "butterfly",
        "navn": "Butterfly",
        "omtale": "Sommerfuglranunkler fra vevskultur med blanke, voksaktige kronblad og flere blomster på hver forgreinede stilk.",
        "foredler": "AYA Engei"
      },
      {
        "handle": "amandine",
        "navn": "Amandine",
        "omtale": "Fransk serie med store blomster på høye, sterke stilker som tåler litt mer varme og blomstrer noe senere enn La Belle.",
        "foredler": "Bernard Bideau"
      },
      {
        "handle": "cloni-success",
        "navn": "Cloni Success",
        "omtale": "Klonede ranunkler med store, tettfylte blomster med mange tynne kronblad på kraftige stilker.",
        "foredler": "Biancheri Creazioni"
      },
      {
        "handle": "cloni-pon-pon",
        "navn": "Cloni Pon-Pon",
        "omtale": "Klonede ranunkler med ballformede, krusete blomster der kronbladene har grønne innslag, og som holder seg opptil tre uker i bukett.",
        "foredler": "Biancheri Creazioni"
      }
    ],
    "sorter": [
      {
        "handle": "butterfly-ariadne",
        "navn": "Ariadne",
        "fullt_navn": "Butterfly Ariadne",
        "serie": "butterfly",
        "andre_navn": [
          "Ranunculus Butterfly Ariadne"
        ],
        "farge": "myk rosa",
        "nyanser": [
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "egenskaper": [
          "knoll",
          "enkel blomst"
        ],
        "omtale": "Myk rosa sommerfuglranunkel med enkle blomster, fem til sju på hver stilk. Kronbladene har et tynt vokslag som gir glans.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/butterfly-ariadne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Butterfly Ariadne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "butterfly-helios",
        "navn": "Helios",
        "fullt_navn": "Butterfly Helios",
        "serie": "butterfly",
        "andre_navn": [
          "Ranunculus Butterfly Helios"
        ],
        "farge": "sitrongul med mørkere knopper",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "knoll"
        ],
        "omtale": "Sitrongul sommerfuglranunkel der knoppene er litt mørkere enn den åpne blomsten. Gir mange stilker og er litt lavere enn andre ranunkler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/butterfly-helios-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Butterfly Helios",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "butterfly-hades",
        "navn": "Hades",
        "fullt_navn": "Butterfly Hades",
        "serie": "butterfly",
        "andre_navn": [
          "Ranunculus Butterfly Hades"
        ],
        "farge": "klar rød",
        "nyanser": [
          "rod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Klar rød og helt fylt sommerfuglranunkel med opptil 20 blomster på sterke stilker. Fargen kan endre seg litt når blomsten åpner seg helt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/butterfly-hades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Butterfly Hades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "butterfly-thiva",
        "navn": "Thiva",
        "fullt_navn": "Butterfly Thiva",
        "serie": "butterfly",
        "andre_navn": [
          "Ranunculus Butterfly Thiva"
        ],
        "farge": "lilla, rødlilla i knopp og mørk midte",
        "nyanser": [
          "lilla",
          "lavendel"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "egenskaper": [
          "knoll",
          "halvfylt",
          "sterke stilker",
          "mørk midte"
        ],
        "omtale": "Lilla, halvfylt sommerfuglranunkel som regnes som en forbedret utgave av Butterfly Europe. Den har sterke, lange stilker og mange blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/butterfly-thiva-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Butterfly Thiva",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "amandine-cream",
        "navn": "Cream",
        "fullt_navn": "Amandine Cream",
        "serie": "amandine",
        "farge": "blek sitrongul, nesten hvit ytterst",
        "nyanser": [
          "lysgul",
          "kremhvit"
        ],
        "fargegrupper": [
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "knoll"
        ],
        "omtale": "Tross navnet er dette en lys gul ranunkel i blek sitrontone. De ytre kronbladene er nesten hvite, og midten er grønn.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/amandine-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Amandine Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "amandine-juliette",
        "navn": "Juliette",
        "fullt_navn": "Amandine Juliette",
        "serie": "amandine",
        "andre_navn": [
          "Half Clone Juliette"
        ],
        "farge": "rosa i lyse og klare toner",
        "nyanser": [
          "rosa",
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "knoll"
        ],
        "omtale": "Svært storblomstret ranunkel i rosa toner som minner om peon. Knoppene er lyse og blomsten blir middels rosa og symmetrisk når den åpner seg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/amandine-juliette-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Amandine Juliette",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cloni-success-grand-pastel",
        "navn": "Grand Pastel",
        "fullt_navn": "Cloni Success Grand Pastel",
        "serie": "cloni-success",
        "andre_navn": [
          "Abviracoch",
          "Success Champagne"
        ],
        "farge": "lys fersken til laks",
        "nyanser": [
          "laks",
          "fersken"
        ],
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Store, tettfylte blomster i lys fersken til laksetoner med mange tynne kronblad. Regnes som en av de største ranunklene i handelen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-success-grand-pastel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Success Grand Pastel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cloni-success-rio",
        "navn": "Rio",
        "fullt_navn": "Cloni Success Rio",
        "serie": "cloni-success",
        "andre_navn": [
          "Ablightpin"
        ],
        "farge": "hvit, kan få et svakt rosa skjær om våren",
        "nyanser": [
          "hvit",
          "lyserosa"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Store hvite, fylte blomster på middels høy plante. Om våren kan blomstene få et svært lyst rosa skjær.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-success-rio-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Success Rio",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cloni-pon-pon-malva",
        "navn": "Malva",
        "fullt_navn": "Cloni Pon-Pon Malva",
        "serie": "cloni-pon-pon",
        "andre_navn": [
          "Abnenili"
        ],
        "farge": "mørk rosa til mauve med grønt",
        "nyanser": [
          "mauve",
          "sterkrosa",
          "gronn"
        ],
        "fargegrupper": [
          "lilla",
          "rosa",
          "gronn"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform",
          "sterke stilker"
        ],
        "omtale": "Krusete, ballformede blomster i syklamenrosa til mauve med grønne innslag, med et antikt preg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-pon-pon-malva-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Pon-Pon Malva",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cloni-pon-pon-silente",
        "navn": "Silente",
        "fullt_navn": "Cloni Pon-Pon Silente",
        "serie": "cloni-pon-pon",
        "andre_navn": [
          "Abixchel"
        ],
        "farge": "grønnhvit",
        "nyanser": [
          "hvit",
          "gronn"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform",
          "sterke stilker"
        ],
        "omtale": "Ballformede blomster i hvitt med grønne innslag på en kompakt plante med gode blomsterstørrelser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-pon-pon-silente-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Pon-Pon Silente",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cloni-pon-pon-ariel",
        "navn": "Ariel",
        "fullt_navn": "Cloni Pon-Pon Ariel",
        "serie": "cloni-pon-pon",
        "andre_navn": [
          "Abgeshti"
        ],
        "farge": "mørk rosa med grønt",
        "nyanser": [
          "sterkrosa",
          "gronn"
        ],
        "fargegrupper": [
          "rosa",
          "gronn"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform",
          "sterke stilker"
        ],
        "omtale": "Store, ballformede blomster i mørk rosa med grønne innslag.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-pon-pon-ariel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Pon-Pon Ariel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cloni-pon-pon-merlino",
        "navn": "Merlino",
        "fullt_navn": "Cloni Pon-Pon Merlino",
        "serie": "cloni-pon-pon",
        "andre_navn": [
          "Abtriglav"
        ],
        "farge": "oransje med grønt",
        "nyanser": [
          "oransje",
          "gronn"
        ],
        "fargegrupper": [
          "oransje",
          "gronn"
        ],
        "egenskaper": [
          "knoll",
          "fylt",
          "ballform"
        ],
        "omtale": "Ballformede blomster i oransje med grønne innslag. Selges som snittblomst med stilker på rundt 55 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-pon-pon-merlino-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Pon-Pon Merlino",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-661-700",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
