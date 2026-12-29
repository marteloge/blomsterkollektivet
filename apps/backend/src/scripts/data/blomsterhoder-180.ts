import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERKOLLEKTIVET-180»: 69 sorter i 47 arter, til legg-inn-blomsterhoder-180.ts.
// Det er de 25 nye motivene, de 3 reviderte, de 37 øvrige fra nummer 098–137 og 4 fra arkivet. Opplysningene er hentet
// fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per art og sort, og sortene
// som er usikre, står i docs/kilder/blomsterhoder-180.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og
// art er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "aquilegia-vulgaris",
    "latinsk_navn": "Aquilegia vulgaris",
    "navn": "Akeleie",
    "andre_navn": [
      "columbine",
      "granny's bonnet",
      "akleja"
    ],
    "slekt": {
      "handle": "akeleie",
      "navn": "Akeleie",
      "latinsk_navn": "Aquilegia",
      "andre_navn": [
        "aquilegia"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator",
      "krukke"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 6,
    "herdighet": "H8",
    "kulde": "hardfor",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 6,
    "omtale": "Hardfør staude som blomstrer tidlig på sommeren, like etter løkplantene. Mange sorter har fylte, nikkende blomster som minner om en gammeldags kyse. Bladene er pene i buketter gjennom hele sommeren, og blomstene gir et lett preg i snitt.",
    "dyrkerad": "Sås inne ved ca. 18 grader. Dekk frøet bare lett, gjerne med vermikulitt. Spiringen kan være treg og ujevn. Etter spiring kan småplantene stå kjøligere, ca. 12–15 grader. Plant ut når frostfaren er over, med ca. 25 cm avstand, i sol til halvskygge og godt drenert jord. Trenger ikke oppbinding. Høstes til snitt når de første blomstene på stengelen har åpnet seg. Klipp bort avblomstrede stengler om du ikke vil ha frøsetting.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "barlow",
        "navn": "Barlow",
        "omtale": "Kjent gruppe akeleier med tett fylte, kyseformede blomster uten tydelige sporer, sterke stengler og langt vaseliv."
      }
    ],
    "sorter": [
      {
        "handle": "green-apples",
        "navn": "Green Apples",
        "fullt_navn": "Green Apples",
        "andre_navn": [
          "Lemon Sorbet",
          "Lime Sorbet",
          "Aquilegia vulgaris var. stellata plena 'Green Apples'"
        ],
        "farge": "blek limegrønn som blekner mot kremgrønn og krem",
        "fargegrupper": [
          "gronn",
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt",
          "kraftig vekst"
        ],
        "omtale": "Fylte blomster som åpner seg blekt limegrønne og blekner via kremgrønt til krem. Høy og kraftig plante med mange små blomster per stengel, som klarer seg også på leirjord.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-vulgaris/green-apples-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Green Apples",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "heidi",
        "navn": "Heidi",
        "fullt_navn": "Heidi",
        "farge": "rosa og hvit",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "nikkende blomster"
        ],
        "omtale": "Fylte, nikkende blomster i myke rosa og hvite toner på mørke stengler. Passer i bed og til snitt, og trekker til seg humler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-vulgaris/heidi-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Heidi",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "nora-barlow",
        "navn": "Nora",
        "fullt_navn": "Nora Barlow",
        "serie": "barlow",
        "farge": "bringebærrød og hvit",
        "fargegrupper": [
          "rod",
          "hvit"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt",
          "kyseform"
        ],
        "omtale": "Gammel og velkjent akeleie med små, fylte kyseblomster i bringebærrødt og hvitt. God til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-vulgaris/nora-barlow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Nora Barlow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rose-barlow",
        "navn": "Rose",
        "fullt_navn": "Rose Barlow",
        "serie": "barlow",
        "farge": "rosenrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt",
          "kyseform",
          "uten sporer"
        ],
        "omtale": "Tett fylte, rosenrosa blomster uten sporer. Samme kyseform som de andre Barlow-akeleiene, og god til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-vulgaris/rose-barlow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rose Barlow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "black-barlow",
        "navn": "Black",
        "fullt_navn": "Black Barlow",
        "serie": "barlow",
        "andre_navn": [
          "Aquilegia vulgaris var. stellata plena 'Black Barlow'"
        ],
        "farge": "dyp burgunder, nesten svart",
        "fargegrupper": [
          "svart",
          "rod"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fylt",
          "kyseform"
        ],
        "omtale": "Fylte, kyseformede blomster i så mørk burgunder at de ser svarte ut i skygge. Blomstene er små og passer som mørk kontrast i lette buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-vulgaris/black-barlow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Barlow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "aquilegia-x-hybrida",
    "latinsk_navn": "Aquilegia x hybrida",
    "andre_navn": [
      "Aquilegia hybrida",
      "hybrid columbine"
    ],
    "slekt": {
      "handle": "akeleie",
      "navn": "Akeleie",
      "latinsk_navn": "Aquilegia",
      "andre_navn": [
        "aquilegia"
      ]
    },
    "familie": "Ranunculaceae",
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
    "hoyde_cm_max": 70,
    "blomstring_fra": 6,
    "blomstring_til": 6,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Hageakeleier fra krysninger mellom flere arter, med store blomster og lange sporer. Blomstrer første år fra frø og brukes både i bed og til snitt tidlig på sommeren.",
    "dyrkerad": "Sås inne om våren ved ca. 18 grader. Lysspirer: trykk frøet lett ned eller dekk det bare svakt med vermikulitt. Spiringen kan være treg og ujevn. Høstes når de første blomstene på stengelen åpner seg. Klipp bort avblomstrede stengler for lengre blomstring og mindre selvsåing.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "swan",
        "navn": "Swan",
        "omtale": "F1-serie med store blomster i klare farger på flerstenglede planter, høyere enn Songbird og god til snitt.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "oregon",
        "navn": "Oregon",
        "fullt_navn": "Oregon",
        "serie": "swan",
        "andre_navn": [
          "Swan Pink and Yellow",
          "Swan Pink Yellow"
        ],
        "farge": "korallrosa ytre blad med kremhvite spisser, lys gul krone",
        "fargegrupper": [
          "rosa",
          "gul"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 70,
        "egenskaper": [
          "F1-hybrid",
          "store blomster",
          "lange sporer"
        ],
        "omtale": "Store blomster med lange sporer: korallrosa begerblad som blir kremhvite ytterst, og lys gul krone. Selges også som Swan Pink and Yellow.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-x-hybrida/oregon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Oregon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "alonsoa-warscewiczii",
    "latinsk_navn": "Alonsoa warscewiczii",
    "andre_navn": [
      "mask flower",
      "alonsoa"
    ],
    "slekt": {
      "handle": "alonsoa",
      "navn": "Alonsoa",
      "latinsk_navn": "Alonsoa",
      "andre_navn": [
        "mask flower"
      ]
    },
    "familie": "Scrophulariaceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 25,
    "kulde": "halvhardfor",
    "omtale": "Halvhardfør staude med mange små, rørformede blomster gjennom sommer og høst, som dyrkes som ettårig i Norge. Luftig vekst; brukes som lett fyllblomst i buketter.",
    "dyrkerad": "Sås inne 6–8 uker før siste frost ved 18–20 grader. Lysspirer: dekk frøet bare lett med vermikulitt. Plant ut i overgangen mai–juni med 20–30 cm avstand i sol. Kan trenge litt støtte. Ca. 14 uker fra såing til høsting. Snittblomstene må rett i vann for ikke å bli slappe.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "shell-pink",
        "navn": "Shell Pink",
        "fullt_navn": "Shell Pink",
        "andre_navn": [
          "Salmon Beauty"
        ],
        "farge": "lys fersken, skjellrosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "små blomster",
          "lang blomstring"
        ],
        "omtale": "Små, skjellrosa til lyst ferskenfargede blomster på luftige planter. Gir mye blomst første året.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/alonsoa-warscewiczii/shell-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Shell Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "amaranthus-caudatus",
    "latinsk_navn": "Amaranthus caudatus",
    "navn": "Reveamarant",
    "andre_navn": [
      "revehale",
      "love-lies-bleeding",
      "tassel flower",
      "rävsvans",
      "rævehale"
    ],
    "slekt": {
      "handle": "amarant",
      "navn": "Amarant",
      "latinsk_navn": "Amaranthus",
      "andre_navn": [
        "amaranthus"
      ]
    },
    "familie": "Amaranthaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig plante med lange, hengende blomsteraks som ligner revehaler, i rødt, grønt eller rosa etter sort. Gir bevegelse i buketter og oppsatser og kan tørkes.",
    "dyrkerad": "Så inne 4–6 uker før utplanting ved 20–24 °C og dekk bare svært lett, frøet trenger lys. Kan også direktesås når jorda er varm. Plant ut når frostfaren er over, i sol og veldrenert, næringsrik jord. Tett planting gir slankere stengler til snitt; topping gir flere, mindre aks. Vann i tørre perioder. Høst når minst tre firedeler av blomstene i akset er åpne; til tørk når frøsettingen har begynt. Hengende typer tørkes stående for å beholde formen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "coral-fountain",
        "navn": "Coral Fountain",
        "fullt_navn": "Coral Fountain",
        "farge": "støvet korallrosa til gammelrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "hengende aks",
          "til tørk"
        ],
        "omtale": "Lange, hengende aks i dempet korallrosa. Brukes fersk og tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/amaranthus-caudatus/coral-fountain-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Coral Fountain",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "amaranthus-cruentus",
    "latinsk_navn": "Amaranthus cruentus",
    "navn": "Blodamarant",
    "andre_navn": [
      "amaranth",
      "prince's feather",
      "love-lies-bleeding",
      "amarant"
    ],
    "slekt": {
      "handle": "amarant",
      "navn": "Amarant",
      "latinsk_navn": "Amaranthus",
      "andre_navn": [
        "amaranthus",
        "amaranth"
      ]
    },
    "familie": "Amaranthaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 152,
    "planteavstand_cm": 25,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Kraftig ettårig plante med opprette, tette blomsteraks som skifter farge mens de modnes. Brukes til snitt og tørking, og gir høyde og struktur i buketter. Frøene er spiselige og blir spist av småfugler om høsten.",
    "dyrkerad": "Så inne 4–6 uker før utplanting, eller direkte ute når jorda er varm. Lysspirer: dekk frøene svært lett eller trykk dem mot jorda. Spiretemperatur 20–24 °C. Plant ut når frostfaren er over, i full sol og veldrenert jord. Tett planting gir slankere stilker; topping gir flere sideskudd. Hold jevnt fuktig, tørkestress gir mer bladlus. Fjern bladene ved høsting. Alle plantedeler unntatt kokte frø er giftige for hund. Johnny's anbefaler å toppe tidlig for bedre forgreining og gir 30–38 cm planteavstand, tettere (8–15 cm) for slankere stilker. Støtte kan trengs.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "autumns-touch",
        "navn": "Autumn's Touch",
        "fullt_navn": "Autumn's Touch",
        "farge": "syrlig grønn til bronse og rustbrun",
        "fargegrupper": [
          "gronn",
          "brun"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "oppreist aks",
          "fargeskifte",
          "tørkeblomst"
        ],
        "omtale": "Luftige, opprette blomsteraks som går fra syrlig grønt til rustbrunt etter hvert som de modnes, så plantene viser flere farger samtidig. Dempede farger som passer med mange andre blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/amaranthus-cruentus/autumns-touch-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Autumn's Touch",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "hot-biscuits",
        "navn": "Hot Biscuits",
        "fullt_navn": "Hot Biscuits",
        "farge": "bronse til kastanjebrun og kobber",
        "fargegrupper": [
          "oransje",
          "brun"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 106,
        "egenskaper": [
          "oppreist aks",
          "forgreinet",
          "spiselige frø"
        ],
        "omtale": "Opprette aks i varm gyllen kobberfarge, med pent bladverk. Holder seg lenge både i bedet og som snittblomst, og passer godt i høstbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/amaranthus-cruentus/hot-biscuits-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Hot Biscuits",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "anemone-coronaria",
    "latinsk_navn": "Anemone coronaria",
    "navn": "Kronsymre",
    "andre_navn": [
      "kronanemone",
      "hageanemone",
      "snittanemone",
      "poppy anemone",
      "bukettanemon"
    ],
    "slekt": {
      "handle": "anemone",
      "navn": "Anemone",
      "latinsk_navn": "Anemone",
      "andre_navn": [
        "symre",
        "anemoner"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 20,
    "hoyde_cm_max": 40,
    "planteavstand_cm": 15,
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 10,
    "omtale": "Kronsymre er en knollvekst fra Middelhavsområdet med skålformede blomster i rødt, rosa, hvitt og blått, ofte med mørk midte. Den overvintrer ikke ute i Norge og dyrkes som ettårig med nye knoller hvert år. Den er en populær snittblomst tidlig i sesongen.",
    "dyrkerad": "Legg knollene i lunkent vann over natten og skift vannet et par ganger. Sett dem samme dag i potter eller brett, akkurat dekket av jord, og la dem stå kjølig under 10 grader uten lys til spirene viser seg; i Norge rundt midten av februar. Herd plantene og plant ut tidlig, ofte i begynnelsen av april, med 15 til 20 cm avstand og fiberduk mot kulde. Knollene fryser og råtner under rundt minus 4 grader. Høst når knoppen viser farge eller så vidt åpner seg, tidlig på dagen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "mistral",
        "navn": "Mistral",
        "omtale": "Italienske snittanemoner med enkle blomster på lange stilker, foredlet for tidlig og lang blomstring.",
        "foredler": "Biancheri Creazioni"
      }
    ],
    "sorter": [
      {
        "handle": "mistral-blue",
        "navn": "Blue",
        "fullt_navn": "Mistral Blue",
        "serie": "mistral",
        "farge": "fiolblå med blåsvart midte",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "knoll",
          "enkel blomst",
          "mørk midte"
        ],
        "omtale": "Sterkt fiolblå, enkle blomster rundt en mørk, blåsvart midte. Selges som knoller.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "sanguisorba-menziesii",
    "latinsk_navn": "Sanguisorba menziesii",
    "navn": "Alaskablodtopp",
    "andre_navn": [
      "menzies' burnet"
    ],
    "slekt": {
      "handle": "blodtopp",
      "navn": "Blodtopp",
      "latinsk_navn": "Sanguisorba",
      "andre_navn": [
        "burnet",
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
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 40,
    "herdighet": "H5",
    "kulde": "hardfor",
    "omtale": "Staude fra nordvestlige Nord-Amerika med blågrønne blad og lange, smale aks i burgunderrosa til rubinrødt. Blomstrer fra sommer til høst, tidligere enn mange andre blodtopper. Brukes fersk og tørket til snitt, og blomstene trekker til seg insekter.",
    "dyrkerad": "Lyskrever ved spiring: dekk frøene bare med litt vermikulitt. Oppalet går sakte, men små planter klarer seg godt ute. Herd plantene og plant ut når frostfaren er over, med 35 til 50 cm avstand i sol til halvskygge. Kan trenge støtte. Store planter kan deles.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "sanguisorba-menziesii",
        "navn": "Alaskablodtopp",
        "fullt_navn": "Sanguisorba menziesii",
        "farge": "burgunderrosa",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "egenskaper": [
          "arten",
          "tidlig"
        ],
        "omtale": "Arten selv, med kompakt vekst og store aks i burgunderrosa. Blomstrer fra tidlig sommer til høst og har større blomster enn vanlig blodtopp.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/sanguisorba-menziesii/sanguisorba-menziesii-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sanguisorba menziesii",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "gypsophila-elegans",
    "latinsk_navn": "Gypsophila elegans",
    "navn": "Bleikslør",
    "andre_navn": [
      "sommerbrudeslør",
      "ettårig brudeslør",
      "blekslør",
      "baby's breath",
      "sommarslöja"
    ],
    "slekt": {
      "handle": "brudeslor",
      "navn": "Brudeslør",
      "latinsk_navn": "Gypsophila",
      "andre_navn": [
        "gypsophila"
      ]
    },
    "familie": "Caryophyllaceae",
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
    "hoyde_cm_max": 60,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Ettårig slektning av staudebrudesløret, med tynne, forgreinede stengler og mengder av små hvite eller rosa blomster. Brukes som luftig fyllblomst i buketter og kan tørkes.",
    "dyrkerad": "Direktesås så snart jorda kan bearbeides om våren, eller forkultiveres inne 6–8 uker før utplanting ved ca. 20 °C. Dekk frøet knapt. Spirer på 7–18 dager. Vil ha sol og veldrenert, gjerne kalkrik og mager jord; ikke gjødsle. Blomstringen per plante er kort, så så flere omganger med noen ukers mellomrom. Høst når en god del av blomstene har åpnet seg.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "covent-garden-market",
        "navn": "Covent Garden Market",
        "fullt_navn": "Covent Garden Market",
        "andre_navn": [
          "Covent Garden"
        ],
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 1,
        "blomst_cm_max": 2,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "storblomstret utvalg",
          "fyllblomst"
        ],
        "omtale": "Utvalg med relativt store, rent hvite enkeltblomster på luftige, forgreinede stilker. Klassisk fyllblomst som også kan tørkes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gypsophila-elegans/covent-garden-market-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Covent Garden Market",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "mariklokke",
      "Canterbury bells",
      "bellflower",
      "Campanula medium calycanthema"
    ],
    "slekt": {
      "handle": "campanula",
      "navn": "Campanula",
      "latinsk_navn": "Campanula",
      "andre_navn": [
        "bellflower",
        "klokke"
      ]
    },
    "familie": "Campanulaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 71,
    "hoyde_cm_max": 102,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Toårig klokke med store klokkeformede blomster på høye spir, i blått, rosa, lilla og hvitt. Snittsortene har oppovervendte klokker og stive stilker.",
    "dyrkerad": "Så inne 6 til 8 uker før utplanting, høst, vinter eller tidlig vår. Frøene er lysspirere og skal ikke dekkes. Spirer på 1 til 4 uker ved 18 til 20 °C. Plantene trenger kort dag mens de er små for å få lange stilker, og blomstrer når dagene blir lange. Sådd tidlig nok kan de blomstre første år. Plant ut etter frost med 25 til 38 cm avstand. Høst når 2 til 3 av de nederste knoppene har åpnet seg, og hold stilkene loddrett.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "champion",
        "navn": "Champion",
        "omtale": "F1-serie av mariaklokke til snitt med jevne planter og oppovervendte klokker."
      }
    ],
    "sorter": [
      {
        "handle": "champion-ii-deep-blue",
        "navn": "II Deep Blue",
        "fullt_navn": "Champion II Deep Blue",
        "serie": "champion",
        "farge": "dyp blå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid",
          "oppovervendte klokker",
          "pelletert frø"
        ],
        "omtale": "Mariaklokke med dypt blå klokker som vender oppover langs stilken.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/campanula-medium/champion-ii-deep-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Champion II Deep Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "Celosia argentea var. cristata",
      "hanekam",
      "fjærkam",
      "plume celosia",
      "Celosia spicata",
      "Celosia argentea var. spicata"
    ],
    "slekt": {
      "handle": "celosia",
      "navn": "Celosia",
      "latinsk_navn": "Celosia",
      "andre_navn": [
        "sølvamarant"
      ]
    },
    "familie": "Amaranthaceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 20,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "omtale": "Ettårig sommerblomst som i Norge dyrkes som hanekam (var. cristata) med kamformede blomsterstander og fjærkam (var. plumosa) med fjærformede. Mye brukt som snittblomst, fersk og tørket. Tåler ikke frost.",
    "dyrkerad": "Johnny's: så 6–8 uker før utplanting. Lysspirer, dekk svært lett. Spirer på 8–14 dager ved 21–27 °C; dyrk småplantene ved 17–20 °C og plant ut etter frost, 15–30 cm fra hverandre. Tåler dårlig rotforstyrrelse, så så i plugg. Til snitt dyrkes plantene gjerne tett med én stilk. Høst når blomsten er ferdig utviklet og stilken fast under blomsten; til tørking fjernes bladene og stilkene henges mørkt og luftig.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "act",
        "navn": "Act",
        "omtale": "Hanekamserie for snitt med brede kammer, lange uforgreinede stilker og jevn vekst.",
        "foredler": "Evanthia"
      }
    ],
    "sorter": [
      {
        "handle": "act-verda",
        "navn": "Verda",
        "fullt_navn": "Act Verda",
        "serie": "act",
        "andre_navn": [
          "Act Verde"
        ],
        "farge": "frisk grønn",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 121,
        "egenskaper": [
          "kamformet (cristata)",
          "uforgreinet stilk",
          "langt vaseliv"
        ],
        "omtale": "Hanekam med bred, frisk grønn kam på tykke, lange og uforgreinede stilker. Laget for snitt og holder lenge i vann.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/act-verda-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Act Verda",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flamingo-feathers",
        "navn": "Flamingo Feathers",
        "fullt_navn": "Flamingo Feathers",
        "andre_navn": [
          "Flamingo Feather"
        ],
        "farge": "lys rosa og rosa med sølvskjær",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "aksform",
          "tørkeblomst"
        ],
        "omtale": "Smale aks i lys rosa og rosa med sølvaktig glans, på høye, rette og forgreinede stengler med lite blad. Fin både fersk og tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/celosia-argentea/flamingo-feathers-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flamingo Feathers",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "clarkia-amoena",
    "latinsk_navn": "Clarkia amoena",
    "navn": "Godetia",
    "andre_navn": [
      "atlasklarkia",
      "Godetia amoena",
      "satin flower",
      "farewell-to-spring",
      "atlasblomst"
    ],
    "slekt": {
      "handle": "clarkia",
      "navn": "Clarkia",
      "latinsk_navn": "Clarkia",
      "andre_navn": [
        "godetia",
        "klarkiaslekta",
        "klarkia"
      ]
    },
    "familie": "Onagraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Ettårig sommerblomst med klaser av oppovervendte, skålformede blomster med silkeglans. Gode snittblomster på greinete stengler. Trives best i tørt og kjølig vær.",
    "dyrkerad": "Kan sås direkte om våren, ca. 0,5 cm dypt, og tynnes til 20–25 cm. Kan også forkultiveres ca. fire uker før utplanting: ett frø per celle ved ca. 18 grader, dekk lett. Sett småplantene lyst og kjølig, herd dem og plant like dypt som i brettet. Støttenett gir rettere stengler. Gjødsle forsiktig. Høst når stengelen har flere åpne blomster og godt utviklede knopper; knoppene åpner seg i vasen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "grace",
        "navn": "Grace",
        "omtale": "F1-hybrid godetia til snitt, jevn og greinete med mange stengler per plante, i sju farger.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "grace-shell-pink",
        "navn": "Shell Pink",
        "fullt_navn": "Grace Shell Pink",
        "serie": "grace",
        "andre_navn": [
          "Godetia Grace Shell Pink"
        ],
        "farge": "hvit med skjær av skjellrosa",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "skålformet blomst"
        ],
        "omtale": "Klaser av silkeglinsende, skålformede blomster, hvite med rosa skjær, på greinete snittstengler. Hos FloraMuse ble blomstene mest kremhvite med svakt rosa innerst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/clarkia-amoena/grace-shell-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Grace Shell Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "craspedia-globosa",
    "latinsk_navn": "Craspedia globosa",
    "navn": "Trommestikke",
    "andre_navn": [
      "solball",
      "gullball",
      "billy buttons",
      "drumstick flower"
    ],
    "slekt": {
      "handle": "craspedia",
      "navn": "Craspedia",
      "latinsk_navn": "Craspedia",
      "andre_navn": [
        "trommestikke"
      ]
    },
    "familie": "Asteraceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 14,
    "vaseliv_dager_max": 14,
    "omtale": "Trommestikke er en australsk, flerårig korgplante som dyrkes som ettårig hos oss. Den har en rosett av smale, sølvgrønne blader og stive, bladløse stengler med kulerunde, gule blomsterkorger på rundt 3 cm. Den holder lenge som snittblomst og beholder fargen når den tørkes.",
    "dyrkerad": "Så inne 6 til 8 uker før utplanting og dekk frøet svært lett. Spiring tar 14 til 18 dager ved 21 til 24 grader. Plant ut når faren for nattefrost er over, med 23 til 30 cm avstand, i veldrenert jord og sol. Støtte kan trengs for rette stengler. Høst når kulene er helt åpne og jevnt gule, både til vase og til tørking; heng dem opp ned for å tørke.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "sunball",
        "navn": "Sunball",
        "fullt_navn": "Sunball",
        "farge": "gullgul",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "kuleformet blomst",
          "tørkeblomst",
          "langt vaseliv"
        ],
        "omtale": "Gullgule kuler på rundt 2,5 cm på stive stengler over gressaktig, sølvgrønt bladverk. Holder lenge i vase og beholder fargen tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/craspedia-globosa/sunball-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sunball",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "luktärt"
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
      "snittblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "planteavstand_cm": 20,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 5,
    "omtale": "Ettårig klatreplante med duftende blomster på lange stilker. En klassisk snittblomst som blomstrer hele sommeren så lenge den plukkes.",
    "dyrkerad": "Så inne i dype potter, ca. 2,5 cm dypt, og hold kjølig etter spiring slik at plantene setter røtter. Spirer på 14–21 dager. Knip toppen ved 3–4 bladpar eller 10–15 cm. Tåler litt frost. Trenger solid støtte og mye vann. Høst når 1–3 blomster på stilken er åpne, og plukk et par ganger i uka så den ikke setter frø.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "matucana",
        "navn": "Matucana",
        "fullt_navn": "Matucana",
        "farge": "dyp purpur og mørk magenta",
        "fargegrupper": [
          "lilla",
          "rod"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "sterk duft",
          "tofarget",
          "gammel sort"
        ],
        "omtale": "Gammel, tofarget sort med mørk purpur og magenta blomster. Mindre blomster enn moderne sorter, men svært sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/matucana-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Matucana",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eucalyptus-cinerea",
    "latinsk_navn": "Eucalyptus cinerea",
    "andre_navn": [
      "silver dollar",
      "argyle apple",
      "eukalyptus",
      "gum",
      "euc"
    ],
    "slekt": {
      "handle": "eukalyptus",
      "navn": "Eukalyptus",
      "latinsk_navn": "Eucalyptus",
      "andre_navn": [
        "eucalyptus"
      ]
    },
    "familie": "Myrtaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 30,
    "kulde": "varmekjaer",
    "omtale": "Busk eller tre med runde, sølvblå til blågrønne blad. Bladverket brukes friskt eller tørket i buketter og dekorasjoner.",
    "dyrkerad": "Kan dyrkes som ettårig snittgrønt når den sås tidlig, 8 til 10 uker før utplanting. Kjølebehandling ved 3 til 5 °C i om lag 2 måneder før såing gir bedre spiring. Dekk frøene lett, hold høy luftfuktighet og vann nedenfra. Spirer på 7 til 10 dager ved 24 til 27 °C eller 14 til 21 dager ved 18 til 24 °C. Bruk dype celler fordi planten ikke liker at røttene forstyrres. Herd og plant ut etter siste frost i full sol, med 30 til 60 cm avstand. Høst når bladene kjennes læraktige og stilkene er blitt treaktige. Stilkene kan henges til tørk eller konserveres i glyserin.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "silver-dollar",
        "navn": "Silver Dollar",
        "fullt_navn": "Silver Dollar",
        "andre_navn": [
          "Eucalyptus cinerea"
        ],
        "farge": "sølvblå til blågrønne blad",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "bladverk",
          "kan tørkes"
        ],
        "omtale": "Eukalyptus dyrket for bladverket: store, runde, sølvblå blad som brukes friskt eller tørket i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eucalyptus-cinerea/silver-dollar-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Silver Dollar",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "xerochrysum-bracteatum",
    "latinsk_navn": "Xerochrysum bracteatum",
    "navn": "Evighetsblomst",
    "andre_navn": [
      "Helichrysum bracteatum",
      "strawflower",
      "høststråblomst",
      "paper daisy"
    ],
    "slekt": {
      "handle": "evighetsblomst",
      "navn": "Evighetsblomst",
      "latinsk_navn": "Xerochrysum",
      "andre_navn": [
        "helichrysum"
      ]
    },
    "familie": "Asteraceae",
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
    "hoyde_cm_min": 90,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig korgplante med stive, papiraktige blomsterblad som holder form og farge når de tørkes. Brukes både frisk i buketter og som tørkeblomst.",
    "dyrkerad": "Så inne 4 til 6 uker før utplanting. Frøene trenger lys for å spire og skal ikke dekkes. Spirer på 7 til 10 dager ved 21 til 24 °C. Herd og plant ut etter siste frost på solrik plass med 25 til 30 cm avstand. Toppe plantene for flere stilker, og gi støtte ved behov. Til snitt og tørking høstes blomsten når 2 til 3 lag kronblad har foldet seg ut, før midten synes.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "pomegranate",
        "navn": "Pomegranate",
        "fullt_navn": "Pomegranate",
        "farge": "granateplerød",
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "kan tørkes"
        ],
        "omtale": "Evighetsblomst med blomster i en dyp granateplefarge, til snitt, tørking og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/pomegranate-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pomegranate",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "salmon-rose",
        "navn": "Salmon Rose",
        "fullt_navn": "Salmon Rose",
        "farge": "laksrosa, aprikos og fersken",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "til tørk",
          "varierende farge"
        ],
        "omtale": "Blomster i laksrosa, aprikos og fersken, med variasjon fra plante til plante. Fin fersk og blant de beste til tørk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/salmon-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Salmon Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "phlox-drummondii",
    "latinsk_navn": "Phlox drummondii",
    "navn": "Sommerfloks",
    "andre_navn": [
      "annual phlox"
    ],
    "slekt": {
      "handle": "floks",
      "navn": "Floks",
      "latinsk_navn": "Phlox",
      "andre_navn": [
        "phlox"
      ]
    },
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
    "planteavstand_cm": 25,
    "kulde": "halvhardfor",
    "omtale": "Ettårig floks med greinete stilker og mange små, duftende blomster. Høye sorter brukes til snitt, lave som kantplanter og i krukker.",
    "dyrkerad": "Så direkte så snart jorda kan bearbeides, eller inne 4 til 6 uker før siste frost rett i potte eller store plugger, fordi den ikke liker å bli flyttet. Mørkespirer: dekk frøet med ca. 3 mm jord. Spirer på 5 til 10 dager ved 16 til 18 °C. Plant med 20 til 30 cm avstand i sol og næringsrik, godt drenert jord. Høst når halvparten av blomstene har åpnet seg.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cherry-caramel",
        "navn": "Cherry Caramel",
        "fullt_navn": "Cherry Caramel",
        "farge": "karamell med mørkt kirsebærrødt øye",
        "fargegrupper": [
          "brun",
          "rod"
        ],
        "hoyde_cm_min": 41,
        "hoyde_cm_max": 51,
        "egenskaper": [
          "duft",
          "antikk farge",
          "lange stilker"
        ],
        "omtale": "Sommerfloks i dempet karamellfarge med et mørkt kirsebærrødt øye. Duftende blomster på forholdsvis lange stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/cherry-caramel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cherry Caramel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "geum-chiloense",
    "latinsk_navn": "Geum chiloense",
    "andre_navn": [
      "Geum quellyon",
      "Chilean avens",
      "avens"
    ],
    "slekt": {
      "handle": "geum",
      "navn": "Geum",
      "latinsk_navn": "Geum",
      "andre_navn": [
        "humleblomslekta",
        "avens",
        "humleblom"
      ]
    },
    "familie": "Rosaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "snittblomst",
      "pollinator",
      "krukke"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 38,
    "blomstring_fra": 5,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Chilensk humleblom er en tueformet staude med en lav rosett av hårete, flikete blader og greinete stengler med store, ofte fylte blomster i gult, oransje og rødt. Frøsorter blomstrer gjerne første år og har lang blomstring. Den brukes i bed, krukker og til snitt.",
    "dyrkerad": "Så inne rundt 8 uker før siste frost og dekk frøet bare lett; spiring tar 21 til 28 dager ved 18 til 25 grader. Plant ut med rundt 38 cm avstand i sol eller halvskygge, i næringsrik og veldrenert jord. Fjern visne blomster for ny blomstring. Del plantene omtrent hvert tredje år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "blazing-sunset",
        "navn": "Blazing Sunset",
        "fullt_navn": "Blazing Sunset",
        "andre_navn": [
          "Double Blazing Sunset",
          "Red Dragon"
        ],
        "farge": "skarlagenrød",
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "blomstrer første år",
          "snittblomst"
        ],
        "omtale": "Fylte, skarlagenrøde blomster opptil 6 cm brede med en ring av gule pollenbærere i midten. Blomstrer fra forsommer til sensommer på stengler rundt 60 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-chiloense/blazing-sunset-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blazing Sunset",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lady-stratheden",
        "navn": "Lady Stratheden",
        "fullt_navn": "Lady Stratheden",
        "andre_navn": [
          "Stratheden",
          "Gold Ball",
          "Goldball"
        ],
        "farge": "sterk gul",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "halvfylt",
          "gammel sort",
          "snittblomst"
        ],
        "omtale": "Halvfylte, sterkt gule blomster rundt 4,5 cm brede på purpurfargede stengler over mørkegrønne, hårete blader. Blomstrer juni til august.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-chiloense/lady-stratheden-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady Stratheden",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "geum-x-hybridum",
    "latinsk_navn": "Geum x hybridum",
    "andre_navn": [
      "avens",
      "hagehumleblom"
    ],
    "slekt": {
      "handle": "geum",
      "navn": "Geum",
      "latinsk_navn": "Geum",
      "andre_navn": [
        "humleblomslekta",
        "avens",
        "humleblom"
      ]
    },
    "familie": "Rosaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "snittblomst",
      "pollinator",
      "krukke"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 45,
    "blomstring_fra": 5,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "omtale": "Hagehybrider av humleblom foredlet for kompakt vekst, rik blomstring og nye farger. De danner tuer av ru, grønne blader med blomster på stive stengler over bladverket.",
    "dyrkerad": "Plant i full sol i jord som er fuktig til middels tørr. Fjern visne blomster for ny blomstring. Formeres ved deling eller basale stiklinger rett etter blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cocktails",
        "navn": "Cocktails",
        "omtale": "Serie av humleblom med halvfylte blomster i skiftende fersken- og oransjetoner, der Mai Tai inngår.",
        "foredler": "Intrinsic Perennial Gardens"
      }
    ],
    "sorter": [
      {
        "handle": "mai-tai",
        "navn": "Mai Tai",
        "fullt_navn": "Mai Tai",
        "serie": "cocktails",
        "farge": "vermilionrød som blekner mot fersken og rosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "halvfylt",
          "røde stengler",
          "snittblomst"
        ],
        "omtale": "Kruset, halvfylte blomster som åpner seg blekt oransje med rosa skjær og blekner mot fersken. Stilkene er rødlige og bladverket mellomgrønt. Blomstrer fra sen vår til midtsommer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/geum-x-hybridum/mai-tai-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mai Tai",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "cephalaria-gigantea",
    "latinsk_navn": "Cephalaria gigantea",
    "navn": "Gullknapp",
    "andre_navn": [
      "yellow scabious",
      "giant scabious"
    ],
    "slekt": {
      "handle": "gullknapp",
      "navn": "Gullknapp",
      "latinsk_navn": "Cephalaria",
      "andre_navn": [
        "cephalaria"
      ]
    },
    "familie": "Caprifoliaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 150,
    "hoyde_cm_max": 250,
    "planteavstand_cm": 45,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "herdighet": "H5",
    "kulde": "hardfor",
    "omtale": "Høy, luftig staude med lysegule blomster som ligner skabiosa, over en tett tue av mørkegrønne blad. Knopper, blomster og frøstander brukes i buketter, og plantene passer bakerst i bedet.",
    "dyrkerad": "Så inne fra januar til mars for blomstring samme sommer, eller senere for blomstring året etter. Dekk frøet lett. Spiretiden er alt fra 2 til 3 uker ved 18 til 21 °C til 6 til 8 uker. Spirer frøene ikke, sett dem kjølig et par uker og ta dem inn igjen. Herd og plant ut etter frost med 30 til 60 cm avstand. Klipp ned etter første blomstring for ny blomstring på høsten. Store planter kan deles.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cephalaria-gigantea",
        "navn": "Gullknapp",
        "fullt_navn": "Cephalaria gigantea",
        "farge": "lys gul",
        "fargegrupper": [
          "gul"
        ],
        "egenskaper": [
          "arten"
        ],
        "omtale": "Ren art med lysegule, skabiosalignende blomster på svært høye, tynne stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cephalaria-gigantea/cephalaria-gigantea-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cephalaria gigantea",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "daucus-carota",
    "latinsk_navn": "Daucus carota",
    "navn": "Gulrotblomst",
    "andre_navn": [
      "villgulrot",
      "wild carrot",
      "Queen Anne's lace"
    ],
    "slekt": {
      "handle": "gulrotblomst",
      "navn": "Gulrotblomst",
      "latinsk_navn": "Daucus",
      "andre_navn": [
        "daucus",
        "gulrot"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 35,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Villgulrot og dens hageformer har flate, luftige skjermer på høye, slanke stengler. Gir høyde og bevegelse i buketter, og skjermene kan også tørkes eller presses. Toårig i naturen, men mange planter blomstrer første år.",
    "dyrkerad": "Forkultiver inne om våren eller så direkte, høst eller vår. Pelerot gjør at den liker dårlig å bli flyttet, så vær forsiktig med rotklumpen. Planteavstand 30–45 cm i sol og veldrenert, gjerne mager jord. Støttenett anbefales. Spiring kan ta opptil 30 dager. Høst når skjermen har åpnet seg godt, ellers henger stilkene. Jevn høsting gir nye stengler. Suttons: så direkte ca. 6 mm dypt og tynn til 20 cm; kan også sås i august–september for blomstring neste år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "dara",
        "navn": "Dara",
        "fullt_navn": "Dara",
        "farge": "kremhvit, støvet rosa, vinrød og burgunder",
        "fargegrupper": [
          "hvit",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "varierende farge"
        ],
        "omtale": "Kultivert villgulrot med skjermer som varierer fra kremhvitt via støvet rosa til mørk burgunder, både mellom planter og mens blomsten utvikler seg. Gir mange stengler per plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/daucus-carota/dara-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dara",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "bupleurum-rotundifolium",
    "latinsk_navn": "Bupleurum rotundifolium",
    "navn": "Hareøre",
    "andre_navn": [
      "thorow-wax",
      "hare's ear",
      "bupleurum"
    ],
    "slekt": {
      "handle": "hareore",
      "navn": "Hareøre",
      "latinsk_navn": "Bupleurum",
      "andre_navn": [
        "hareøreslekta",
        "bupleurum"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "omtale": "Hareøre er en ettårig skjermplante med runde blader som stengelen vokser gjennom, og små syregrønne skjermer omgitt av gulgrønne høyblad. Den brukes mest som fyll og grønt i buketter, og holder seg svært lenge i vase når den er moden.",
    "dyrkerad": "Kan direktesås eller forkultiveres inne; dekk frøet tynt. Frøet kan være tregt å spire inne, så legg det gjerne i fryseren 10 til 14 dager før såing. Direktesådde planter får ofte kraftige stengler. Skal ikke toppes. Plant med 20 til 30 cm avstand i sol. Så nye omganger med to til tre ukers mellomrom for lang høsting. Høst når blomstene er helt åpne, ellers kan de henge.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "griffithii-select",
        "navn": "Griffithii Select",
        "fullt_navn": "Griffithii Select",
        "andre_navn": [
          "Griffithii",
          "Griffithi"
        ],
        "farge": "syregrønn",
        "fargegrupper": [
          "gronn",
          "gul"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "bladverk og fyll",
          "lang høsteperiode",
          "tørkes"
        ],
        "omtale": "Høy utvalgt form med sterke stengler og lysende syregrønne skjermer. Ung er den gulgrønn og frisk, moden får den mer dempede, rustne toner med frøstander.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/bupleurum-rotundifolium/griffithii-select-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Griffithii Select",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "Chinese forget-me-not",
      "Chinese hound's tongue",
      "kinahundetunge"
    ],
    "slekt": {
      "handle": "hundetunge",
      "navn": "Hundetunge",
      "latinsk_navn": "Cynoglossum",
      "andre_navn": [
        "hundetungeslekta",
        "cynoglossum"
      ]
    },
    "familie": "Boraginaceae",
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
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 20,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 6,
    "omtale": "Kinahundetunge kommer fra Vest-Kina og har små, klart blå blomster i forgrenede klaser som minner om forglemmegei. Den dyrkes som ettårig og brukes som luftig fyll i buketter og i bed. Den kan frøså seg der den trives.",
    "dyrkerad": "Så inne 3 til 4 uker før siste frost, eller direkte så snart jorda kan bearbeides. Dekk frøet med jord, det spirer i mørke, på 5 til 8 dager ved 18 til 21 grader. Plant ut herdede planter etter siste frost med 15 til 30 cm avstand. Høst når rundt halvparten av blomstene i klasen er åpne, på en kjølig tid av dagen, og sett stilkene rett i vann. Klipp av klasene før frøet modner om du ikke vil ha selvsåing.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "firmament",
        "navn": "Firmament",
        "fullt_navn": "Firmament",
        "farge": "klar blå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "fyllblomst",
          "gammel sort",
          "bievennlig"
        ],
        "omtale": "Klart blå blomster i store, forgrenede klaser på høyere stilker enn vanlig forglemmegei. Nye blomster åpner seg etter tur i klasen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cynoglossum-amabile/firmament-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Firmament",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "moluccella-laevis",
    "latinsk_navn": "Moluccella laevis",
    "navn": "Irlandsklokke",
    "andre_navn": [
      "grønnskjell",
      "bells of Ireland",
      "Molucella laevis"
    ],
    "slekt": {
      "handle": "irlandsklokke",
      "navn": "Irlandsklokke",
      "latinsk_navn": "Moluccella",
      "andre_navn": [
        "moluccella"
      ]
    },
    "familie": "Lamiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 106,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Greinete planter med lange aks tett besatt av klokkeformede, eplegrønne begerblad rundt små hvite blomster. Brukes fersk som fyll i buketter, eller tørket som evighetsblomst.",
    "dyrkerad": "Spiringen er treg og ujevn. Kjøl frøet før såing, i kjøleskap ca. 2 uker eller i fryser 10–14 dager. Så inne 6–8 uker før siste frost, ca. 3 mm dypt ved ca. 21 grader; spirer på 2–3 uker. Prikle i 9 cm potter og dyrk videre kjølig. Plant ut på et solrikt, godt drenert sted etter siste frost, ca. 30 cm avstand. Høst når klokkene har formet seg langs stengelen, og fjern bladene på nedre halvdel.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "moluccella-laevis",
        "navn": "Irlandsklokke",
        "fullt_navn": "Moluccella laevis",
        "andre_navn": [
          "bells of Ireland"
        ],
        "farge": "eplegrønn",
        "fargegrupper": [
          "gronn"
        ],
        "egenskaper": [
          "arten"
        ],
        "omtale": "Ren art med eplegrønne, klokkeformede begerblad langs stengelen. Kan stå på planten til begerbladene blir skjelettaktige.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/moluccella-laevis/moluccella-laevis-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Moluccella laevis",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "kinaasters",
      "china aster",
      "sommaraster",
      "Sommeraster",
      "annual aster",
      "asters",
      "sommerasters"
    ],
    "slekt": {
      "handle": "kinaaster",
      "navn": "Kinaaster",
      "latinsk_navn": "Callistephus",
      "andre_navn": [
        "sommerastersslekta",
        "sommerasters"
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
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig korgplante fra Øst-Asia med store, ofte fylte blomster i mange farger og former. Den blomstrer fra juli til oktober og er en mye brukt snittblomst med lang holdbarhet i vase.",
    "dyrkerad": "Så inne 6 til 8 uker før siste frost, gjerne i pluggbrett. Dekk frøene tynt med såjord eller vermikulitt. Spirer på 1 til 2 uker ved 18 til 22 °C. Herd plantene og plant ut etter siste frost, i full sol og næringsrik, veldrenert jord. Toppe gjerne når plantene har to til tre bladpar for flere stilker. Gi støtte på vindutsatt plass. Regn gir flekker på lyse blomster, så dyrking under tak gir finest snitt. Bytt voksested fra år til år på grunn av fusarium. Høst når blomsten er omtrent halvt åpen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "lady-coral-lavender",
        "navn": "Lady Coral Lavender",
        "fullt_navn": "Lady Coral Lavender",
        "farge": "røykfylt lavendel med sølvgrått skjær",
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "fylt",
          "innbøyde kronblad",
          "sen blomstring"
        ],
        "omtale": "Store, fylte blomster med svakt innbøyde kronblad i en dempet lavendel som nesten ser sølvgrå ut. Midten er lys. Bruker litt lengre tid til blomstring enn mange andre kinaaster, så den bør sås tidlig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/lady-coral-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lady Coral Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tower-chamois",
        "navn": "Tower Chamois",
        "fullt_navn": "Tower Chamois",
        "andre_navn": [
          "Tower Chamois Apricot"
        ],
        "farge": "lys fersken",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "pionblomstret"
        ],
        "omtale": "Pionblomstret kinaaster med store, tettfylte blomster i lys fersken med rosa tone. Kraftige planter med mange stilker, mye brukt i bryllupsbinderi.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/tower-chamois-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tower Chamois",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "king-size-apricot",
        "navn": "King Size Apricot",
        "fullt_navn": "King Size Apricot",
        "farge": "lys fersken til kremaprikos med gul midte",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt",
          "høy"
        ],
        "omtale": "Store, tett fylte blomster i lys fersken med gul midte som kommer fram når blomsten åpner seg helt. Lange stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/callistephus-chinensis/king-size-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til King Size Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "trachymene-coerulea",
    "latinsk_navn": "Trachymene coerulea",
    "navn": "Kniplingsblomst",
    "andre_navn": [
      "Didiscus coeruleus",
      "Didiscus caeruleus",
      "blue lace flower",
      "Rottnest Island daisy"
    ],
    "slekt": {
      "handle": "kniplingsblomst",
      "navn": "Kniplingsblomst",
      "latinsk_navn": "Trachymene",
      "andre_navn": [
        "didiscus",
        "trachymene"
      ]
    },
    "familie": "Araliaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig sommerblomst fra Australia med avrundede skjermer av mange små stjerneformede blomster over fint delt bladverk. Brukes i bed og som lett fokusblomst eller fyll i buketter.",
    "dyrkerad": "Mørkespirer: dekk frøene lett og hold jorda jevnt fuktig. Så inne 4 til 6 uker før siste frost i egne celler eller små potter, eller direkteså etter siste frost når jorda er varm. Spiretid 2 til 3 uker ved 18 til 21 °C. Vann nedenfra. Liker ikke at røttene forstyrres, så plant ut med hel rotklump etter siste frost med om lag 30 cm avstand, i sol og veldrenert, næringsrik jord. Høst i den kjølige delen av dagen, når skjermen er godt utsprunget.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "blue-lace",
        "navn": "Blue Lace",
        "fullt_navn": "Blue Lace",
        "andre_navn": [
          "Didiscus caeruleus"
        ],
        "farge": "blekblå til lys lavendelblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Pastellblå skjermer med mild, søt duft på rette, forgrenede stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/trachymene-coerulea/blue-lace-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blue Lace",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "orlaya-grandiflora",
    "latinsk_navn": "Orlaya grandiflora",
    "navn": "Kniplingskjerm",
    "andre_navn": [
      "white laceflower",
      "white lace flower",
      "Caucalis grandiflora"
    ],
    "slekt": {
      "handle": "kniplingskjerm",
      "navn": "Kniplingskjerm",
      "latinsk_navn": "Orlaya",
      "andre_navn": [
        "orlaya"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 75,
    "planteavstand_cm": 25,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig skjermplante med fint fliket bladverk og flate, hvite skjermer der de ytterste blomstene har store kronblad og gir en blondekant. Lett fyllblomst i buketter, og besøkes av blomsterfluer.",
    "dyrkerad": "Direktesås om våren og dekkes lett, eller forkultiveres 4–6 uker før utplanting, gjerne i egne potter fordi den misliker rotforstyrrelse. Spirer på 12–16 dager ved 16–18 °C; Floret anbefaler 10–14 dager i fryseren før såing. Plant ut mens det ennå er kjølig, den tåler litt frost. Sol og veldrenert jord. Høst når de fleste blomstene i skjermen er åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "white-lace",
        "navn": "White Lace",
        "fullt_navn": "White Lace",
        "andre_navn": [
          "White Finch"
        ],
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fyllblomst"
        ],
        "omtale": "Rent hvite, flate skjermer med blondekant over fint fliket bladverk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/orlaya-grandiflora/white-lace-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Lace",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "centaurea-cyanus",
    "latinsk_navn": "Centaurea cyanus",
    "navn": "Kornblomst",
    "andre_navn": [
      "kornblom",
      "cornflower",
      "bachelor's button",
      "Cyanus segetum"
    ],
    "slekt": {
      "handle": "knoppurt",
      "navn": "Knoppurt",
      "latinsk_navn": "Centaurea",
      "andre_navn": [
        "centaurea"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed",
      "pollinator",
      "spiselig"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 97,
    "planteavstand_cm": 15,
    "kulde": "hardfor",
    "omtale": "Ettårig kurvplante med smale, grågrønne blad og frynsete blomsterhoder på tynne stilker. Den gir lette, svevende blomster til engbuketter, kan tørkes, og kronbladene kan spises.",
    "dyrkerad": "Så direkte om våren så snart jorda er lagelig, ca. 0,5 cm dypt, og dekk lett. Spirer på 7 til 14 dager ved 16 til 18 °C. Tynn til 15 til 23 cm, eller så tettere til snitt. Kan også forkultiveres 3 til 4 uker før utplanting. Liker det kjølig og trives i sol og godt drenert jord. Høst når blomstene er en fjerdedel til halvt åpne. Så gjerne to omganger.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "black-button",
        "navn": "Black Button",
        "fullt_navn": "Black Button",
        "farge": "dyp vinrød, nesten svart",
        "fargegrupper": [
          "rod",
          "svart"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 97,
        "egenskaper": [
          "fylt og halvfylt",
          "tørkes",
          "spiselig"
        ],
        "omtale": "Den mørkeste kornblomsten, med frynsete hoder i dyp vinrød som kan se nesten svarte ut. Gir fylte og halvfylte blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centaurea-cyanus/black-button-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Button",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "garden cosmos",
      "Mexican aster"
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
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 30,
    "blomstring_fra": 5,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 6,
    "omtale": "Ettårig sommerblomst med fint delt bladverk og mange luftige, vippende blomster. Gir snitt nesten daglig gjennom sesongen og er populær hos pollinerende insekter.",
    "dyrkerad": "Så enkeltvis i plugg 4 til 6 uker før utplanting; frøene spirer på ca. en uke ved ca. 20 °C. Unngå for varmt og mørkt oppal. Herd og plant ut etter frost med 25 til 35 cm avstand på sol i god jord, og gi jevnt med vann. Topp over 2 til 3 bladpar og gi støtte til høye planter. Høst når blomsten akkurat åpner seg, og høst jevnlig så planten ikke setter frø.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "velouette",
        "navn": "Velouette",
        "fullt_navn": "Velouette",
        "farge": "mørk rødrosa og hvit, stripet eller kantet",
        "fargegrupper": [
          "rod",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "tofarget",
          "varierende farge",
          "RHS AGM"
        ],
        "omtale": "Blomster i ulike varianter av hvitt og mørk rødrosa: noen har hvite striper, andre er hvite med mørk rød kant. Fargen varierer fra blomst til blomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/velouette-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Velouette",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "matthiola-incana",
    "latinsk_navn": "Matthiola incana",
    "navn": "Levkøy",
    "andre_navn": [
      "stock",
      "lövkoja",
      "levkøj",
      "gillyflower"
    ],
    "slekt": {
      "handle": "levkoy",
      "navn": "Levkøy",
      "latinsk_navn": "Matthiola",
      "andre_navn": [
        "matthiola",
        "hornlevkøy"
      ]
    },
    "familie": "Brassicaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 38,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig med tette aks av sterkt duftende enkle eller fylte blomster på kraftige stengler. Mye brukt som snittblomst og fin i krukker.",
    "dyrkerad": "Sås i brett på overflaten og dekkes lett med vermikulitt. Spirer på 7–10 dager ved 18–20 grader. Senk temperaturen til 5–8 grader når frøplantene er oppe. Lyse frøplanter gir oftest fylte blomster, mørke gir enkle, så velg de lyse om du vil ha fylte. Prikle forsiktig, dyrk videre kjølig og plant ut etter siste frost. Ikke topp søylelevkøy; de gir én stengel per plante. Floret sår 6 uker før siste frost og planter ut mens det fortsatt er kjølig. Høst når halvparten av blomstene på stengelen er åpne, og skift vannet ofte.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "stox",
        "navn": "StoX",
        "omtale": "Søylelevkøy med kraftige, treaktige stengler der fylte planter lett kan plukkes ut etter kuldebehandling, slik at alle blir fylte.",
        "foredler": "Evanthia"
      }
    ],
    "sorter": [
      {
        "handle": "vintage-brown",
        "navn": "Vintage Brown",
        "fullt_navn": "Vintage Brown",
        "farge": "rosa-gråbrun (gammelrosa) med lyst gull i midten",
        "fargegrupper": [
          "rosa",
          "brun"
        ],
        "hoyde_cm_min": 38,
        "hoyde_cm_max": 71,
        "egenskaper": [
          "duft",
          "søyletype",
          "én stengel per plante",
          "ca. 55 % fylte"
        ],
        "omtale": "Dempet gammelrosa med gråbrunt, antikt preg; nyere frø har varmere tone og lyst gull i midten. Tette blomsteraks på kraftige stengler, én stengel per plante. Ca. 55 % av plantene får fylte blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/vintage-brown-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Vintage Brown",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "stox-romance-champagne",
        "navn": "Champagne",
        "fullt_navn": "StoX Romance Champagne",
        "serie": "stox",
        "andre_navn": [
          "StoX Champagne"
        ],
        "farge": "støvrosa med aprikos i midten",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 65,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "duft",
          "søyletype"
        ],
        "omtale": "Myk ferskenrosa farge, støvrosa ytterst og varm aprikos inn mot midten. Fylte blomster på én kraftig stengel med nellikduft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/matthiola-incana/stox-romance-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til StoX Romance Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "prairie gentian"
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
    "planteavstand_cm": 15,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 15,
    "omtale": "Flerårig i opprinnelsen, men dyrkes som ettårig. Gir roseliknende enkle eller fylte blomster med langt vaseliv. Krever tålmodighet fra frø.",
    "dyrkerad": "Lysspirer: så 12–13 uker før utplanting, ett pillefrø per celle, og dekk høyst med et tynt lag vermikulitt. Spirer på 10–15 dager ved 20–22 °C og må ikke tørke ut. Dyrk videre ved 15–20 °C; småplantene vokser svært sakte. Varme over 29 °C eller tørke gir rosettdannelse. Plant ut ved 4 varige blad, 10–20 cm fra hverandre, gjerne i tunnel eller veksthus for å unngå flekker av regn. pH 6,5–7,0. Støttenett hjelper. Høst når én eller flere blomster er åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "rosanne",
        "navn": "Rosanne",
        "omtale": "Fylt serie fra Sakata med lett krusete, tykke kronblad, uvanlige farger og langt vaseliv.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "rosanne-pistachio",
        "navn": "Pistachio",
        "fullt_navn": "Rosanne Pistachio",
        "serie": "rosanne",
        "farge": "pistasjgrønn",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "fylt",
          "lett krusete",
          "langt vaseliv"
        ],
        "omtale": "Fylte, lagdelte og lett krusete blomster i ekte pistasjgrønn. Sterke stilker som bærer de store blomstene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/rosanne-pistachio-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rosanne Pistachio",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "rosanne-terracotta",
        "navn": "Terracotta",
        "fullt_navn": "Rosanne Terracotta",
        "serie": "rosanne",
        "farge": "antikk terrakotta",
        "fargegrupper": [
          "brun",
          "oransje"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "kruset"
        ],
        "omtale": "Kraftig krusede, fylte blomster på 5 til 8 cm i en antikk terrakottafarge, varmere enn Rosanne Brown. Sterke stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eustoma-grandiflorum/rosanne-terracotta-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rosanne Terracotta",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "azalealøvemunn",
      "prydløvemunn"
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
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 25,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Sommerblomst med blomsteraks som gir mange stilker over lang tid. Mye brukt både i bed og som snittblomst.",
    "dyrkerad": "Så inne 8 til 10 uker før utplanting. Frøene trenger lys for å spire og skal ikke dekkes, men et tynt lag vermikulitt holder på fukten. Vann nedenfra eller dusj forsiktig. Spirer på 7 til 14 dager ved 20 til 24 °C. Prikle når de første ekte bladene kommer. Toppe ved 4 til 6 blad for flere stilker, eller la være for én lang stilk. Plant ut i sol eller lett halvskygge, i næringsrik, veldrenert jord, med 10 til 30 cm avstand. Tåler litt frost og trives i kjølig vær. Gi støtte med nett. Høst når nederste tredjedel til halvparten av akset har åpnet seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "madame-butterfly",
        "navn": "Madame Butterfly",
        "omtale": "F1-serie med fylte, åpne blomster av azaleatype på lange, kraftige aks."
      },
      {
        "handle": "avignon",
        "navn": "Avignon",
        "omtale": "F1-løvemunn til snitt med robuste stilker og jevn vekst; flere farger het tidligere Costa."
      }
    ],
    "sorter": [
      {
        "handle": "madame-butterfly-ivory",
        "navn": "Ivory",
        "fullt_navn": "Madame Butterfly Ivory",
        "serie": "madame-butterfly",
        "farge": "kremhvit, elfenben",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleablomstret"
        ],
        "omtale": "Fylte, åpne blomster i kremhvitt med svakt elfenbenspreg på lange, kraftige aks. Passer både i bed og til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-ivory-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Ivory",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "madame-butterfly-bronze",
        "navn": "Bronze",
        "fullt_navn": "Madame Butterfly Bronze",
        "serie": "madame-butterfly",
        "farge": "bronse, aprikos, rosa og gyllent",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleatype",
          "duft"
        ],
        "omtale": "Fylte, åpne blomster i et skiftende fargespill av bronse, aprikos, rosa og gyllent. Fargen varierer fra blomst til blomst og endrer seg litt mens den åpner seg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-bronze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Bronze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "nellik",
      "Chabaud-nellik"
    ],
    "slekt": {
      "handle": "nellik",
      "navn": "Nellik",
      "latinsk_navn": "Dianthus",
      "andre_navn": [
        "dianthus",
        "nellikslekta"
      ]
    },
    "familie": "Caryophyllaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "spiselig"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 20,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Gammel prydplante i nellikfamilien med duftende, ofte fylte blomster med frynsete kronblad og blågrønt bladverk. Mye brukt som snittblomst. Den er flerårig, men frostøm og dyrkes som ettårig her.",
    "dyrkerad": "Forkultiver inne ca. 10 uker før siste frost. Trykk frøene mot fuktig såjord og dekk bare så vidt; de spirer på 7 til 14 dager ved 18 til 22 °C. Prikle og dyrk videre lyst og kjølig, rundt 10 til 13 °C, så plantene blir kompakte. Herd og plant ut etter frostfaren med 15 til 20 cm avstand på full sol i godt drenert jord. Gi lett støtte på vindutsatt plass. Høst når de første blomstene åpner seg eller nesten er helt åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "chabaud",
        "navn": "Chabaud",
        "omtale": "Gammel fransk type hagenellik fra tidlig 1900-tall, utviklet som snittblomst, med sterkt duftende, frynsete blomster."
      }
    ],
    "sorter": [
      {
        "handle": "chabaud-orange-sherbet",
        "navn": "Orange Sherbet",
        "fullt_navn": "Chabaud Orange Sherbet",
        "serie": "chabaud",
        "farge": "fersken og aprikos med korallrøde striper",
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "duft",
          "mest fylt",
          "spiselig"
        ],
        "omtale": "Frynsete blomster i lys fersken og aprikos med korallrøde striper og flekker. De fleste er fylte, men noen er enkle, og fargen varierer fra plante til plante. Søt, krydret nellikduft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dianthus-caryophyllus/chabaud-orange-sherbet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chabaud Orange Sherbet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "nigella-papillosa",
    "latinsk_navn": "Nigella papillosa",
    "navn": "Spansk svartfrø",
    "andre_navn": [
      "love-in-a-mist",
      "Nigella hispanica",
      "jomfruen i det grønne"
    ],
    "slekt": {
      "handle": "nigella",
      "navn": "Nigella",
      "latinsk_navn": "Nigella",
      "andre_navn": [
        "svartfrø"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 23,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Ettårig plante med fint delt bladverk og flate blomster med en krans av mørke støvbærere. Etter blomstringen kommer dekorative frøkapsler som brukes fersk og tørket.",
    "dyrkerad": "Direktesås om våren, ca. 0,5 cm dypt, og hold jorda jevnt fuktig. Spirer ved 16–18 °C på 10–14 dager. Kan også forkultiveres i små potter og flyttes forsiktig ut. Sol og veldrenert jord. Så gjerne en ny rad etter et par uker. Høst blomstene når de er åpne; kapslene til tørk når de er faste, men før de sprekker.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "delft-blue",
        "navn": "Delft Blue",
        "fullt_navn": "Delft Blue",
        "farge": "lys med blågrå og blålilla strøk, mørk lilla midte",
        "fargegrupper": [
          "bla",
          "hvit",
          "lilla"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "varierende mønster",
          "frøkapsler"
        ],
        "omtale": "Lyse kronblader med ujevne strøk av gråblått og blålilla rundt en mørk purpur midte. Mønsteret og andelen blått varierer fra blomst til blomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nigella-papillosa/delft-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delft Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "orientsoleie",
      "persisk smørblomst",
      "Persian buttercup",
      "bukettranunkel"
    ],
    "slekt": {
      "handle": "ranunkel",
      "navn": "Ranunkel",
      "latinsk_navn": "Ranunculus",
      "andre_navn": [
        "soleie",
        "ranunculus"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "krukke",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 15,
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 12,
    "omtale": "Ranunkel er en knollvekst fra Midtøsten med tett fylte, roseaktige blomster i mange farger. Sortene i handelen er hybrider foredlet i Frankrike og Italia. Den overvintrer ikke ute i Norge og dyrkes med nye knoller hvert år, mest som snittblomst.",
    "dyrkerad": "Bløtlegg knollene i lunkent vann et halvt til et helt døgn og skift vannet underveis. Sett dem samme dag med klørne ned, dekket av 1 til 2 cm jord, og la dem stå kjølig under 10 grader uten lys til de spirer; i Norge fra midten av februar. Herd plantene og plant ut rundt 1. april med 15 til 20 cm avstand, og ha fiberduk klar ved frost. Knollene tåler ikke under rundt minus 4 grader. Høst på marshmallowstadiet, når knoppen er myk og viser farge men ikke har åpnet seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cloni-success",
        "navn": "Cloni Success",
        "omtale": "Ranunkler med store, tett fylte blomster, formert ved vevskultur slik at alle planter av en sort er like.",
        "foredler": "Biancheri Creazioni"
      }
    ],
    "sorter": [
      {
        "handle": "cloni-success-hanoi",
        "navn": "Hanoi",
        "fullt_navn": "Cloni Success Hanoi",
        "serie": "cloni-success",
        "andre_navn": [
          "Cloni Hanoi",
          "Clooney Hanoi",
          "Success Hanoi"
        ],
        "farge": "pudderrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "knoll",
          "langt vaseliv"
        ],
        "omtale": "Store, runde og helt fylte blomster i pudderaktig lys rosa med tynne kronblad i mange lag rundt en liten grønn midte. Mye brukt i brudebuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ranunculus-asiaticus/cloni-success-hanoi-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cloni Success Hanoi",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "calendula-officinalis",
    "latinsk_navn": "Calendula officinalis",
    "navn": "Ringblomst",
    "andre_navn": [
      "calendula",
      "pot marigold",
      "marigold"
    ],
    "slekt": {
      "handle": "ringblomst",
      "navn": "Ringblomst",
      "latinsk_navn": "Calendula",
      "andre_navn": [
        "calendula"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke",
      "pollinator",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "hardfor",
    "omtale": "Rasktvoksende ettårig sommerblomst med enkle eller fylte kurver. Gir mange stilker til små buketter, og kronbladene kan brukes som pynt på mat. Åpne blomster trekker til seg insekter.",
    "dyrkerad": "Så direkte ute når jorda er lagelig, ca. 1 cm dypt, eller forkultiver inne 6–8 uker før siste frost. Spirer på 7–14 dager. Planteavstand ca. 25 cm i sol. Klipp vekk avblomstrede hoder, og klipp plantene tilbake etter første flor for et nytt flor senere. Så gjerne en ny omgang 2–3 uker etter den første. Høst når blomsten er nesten utsprunget. Dyrket i tunnel blomstret den fra juni og fikk lengre stilker. Johnny's: spirer på 7–14 dager ved 21 °C. Høst til snitt når blomsten er omtrent halvt åpen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "pink-surprise",
        "navn": "Pink Surprise",
        "fullt_navn": "Pink Surprise",
        "farge": "aprikosrosa med oransje kant og bakside",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "fylt",
          "tofarget"
        ],
        "omtale": "Fylte blomster med lys forside mellom aprikos og rosa, mens kanten og baksiden av kronbladene er oransje. Fargespillet vises best når blomsten er i ferd med å åpne seg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/pink-surprise-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Surprise",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "snow-princess",
        "navn": "Snow Princess",
        "fullt_navn": "Snow Princess",
        "andre_navn": [
          "Ivory Princess"
        ],
        "farge": "kremgul til nesten hvit med mørkt øye",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "mørkt øye",
          "fylt og halvfylt"
        ],
        "omtale": "Gule knopper som åpner seg til kremgule, nesten hvite blomster med mørkebrunt sentrum. Blomstene er fylte eller halvfylte, 5–8 cm brede, på kraftige stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/snow-princess-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snow Princess",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "coffee-cream",
        "navn": "Coffee Cream",
        "fullt_navn": "Coffee Cream",
        "farge": "krem med kaffebrun bakside",
        "fargegrupper": [
          "hvit",
          "brun"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "tofarget"
        ],
        "omtale": "Kremhvite kronblad med kaffebrun underside, så blomsten virker tofarget. Gir et dempet uttrykk når mange står samlet.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/coffee-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Coffee Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "orange-flash",
        "navn": "Orange Flash",
        "fullt_navn": "Orange Flash",
        "farge": "lys bronse og kobberrosa med mørkere bakside",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "tofarget",
          "spiselig"
        ],
        "omtale": "Kobberrosa til lyst bronsefargede blomster med bronse midte og hint av fersken og krem. Baksiden av kronbladene er mørkere. Jevne planter som passer godt til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/orange-flash-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Orange Flash",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "limonium-sinuatum",
    "latinsk_navn": "Limonium sinuatum",
    "navn": "Risp",
    "andre_navn": [
      "knerisp",
      "statice"
    ],
    "slekt": {
      "handle": "risp",
      "navn": "Risp",
      "latinsk_navn": "Limonium",
      "andre_navn": [
        "statice"
      ]
    },
    "familie": "Plumbaginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 25,
    "omtale": "Ettårig risp med forgrenede topper av små blomster med papiraktige begerblad som holder form og farge når de tørker. Brukes fersk og tørket, også i kranser og knapphullsblomster.",
    "dyrkerad": "Forkultiver 6–8 uker før utplanting. Trykk frøene mot fuktig såjord og dekk knapt, eventuelt med litt vermikulitt. Spirer etter 10–14 dager ved ca. 20 °C. Plant ut etter frost, gjerne i begynnelsen av juni, 20–30 cm fra hverandre i full sol og godt drenert jord. Høst når de fleste småblomstene har åpnet seg, og heng små bunter opp ned til tørk. Johnny's: spirer på 5–14 dager ved 21 °C; 16 °C i 1–2 uker etter spiring gir bedre rotutvikling.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "seeker",
        "navn": "Seeker",
        "omtale": "Ensartet serie av risp i flere separate farger, laget for tørking og snitt."
      }
    ],
    "sorter": [
      {
        "handle": "seeker-white",
        "navn": "White",
        "fullt_navn": "Seeker White",
        "serie": "seeker",
        "farge": "ren hvit, enkelte med rosa skjær",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "tørkeblomst"
        ],
        "omtale": "Hvite blomstertopper, noen med et svakt rosa skjær. Fin fersk og tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/seeker-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seeker White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "limonium-suworowii",
    "latinsk_navn": "Limonium suworowii",
    "navn": "Aksrisp",
    "andre_navn": [
      "statice",
      "rat tail statice",
      "Russian statice"
    ],
    "slekt": {
      "handle": "risp",
      "navn": "Risp",
      "latinsk_navn": "Limonium",
      "andre_navn": [
        "statice"
      ]
    },
    "familie": "Plumbaginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 25,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig risp med lange, slanke aks tett besatt med små blomster. Bladene sitter mest nede ved bakken, så stilkene er lette å rense. Holdbar både fersk og tørket.",
    "dyrkerad": "Så inne i plugg eller småpotter, dekk frøene lett. Spirer etter 10–20 dager ved 18–20 °C. Planteavstand 25–30 cm i full sol og lett, veldrenert jord; for næringsrik jord gir mye blad. Trenger ikke støtte eller topping. Høst når de nederste blomstene på akset åpner seg, og heng opp ned for tørking. Johnny's anbefaler å så 5–6 uker før utplanting. Lys hjelper spiringen, så dekk bare så vidt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "pink-pokers",
        "navn": "Pink Pokers",
        "fullt_navn": "Pink Pokers",
        "farge": "rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "aks",
          "tørkeblomst",
          "tidlig",
          "flere høsteomganger"
        ],
        "omtale": "Gammel sort som er plukket ut på nytt for store, rosa aks. Blomstrer tidligere enn andre risper og holder fargen godt når den tørkes. Johnny's fikk 2–3 runder med høstbare stilker i sine forsøk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-suworowii/pink-pokers-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Pokers",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "achillea-millefolium",
    "latinsk_navn": "Achillea millefolium",
    "navn": "Ryllik",
    "andre_navn": [
      "yarrow",
      "röllika"
    ],
    "slekt": {
      "handle": "ryllik",
      "navn": "Ryllik",
      "latinsk_navn": "Achillea",
      "andre_navn": [
        "achillea"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 45,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Hardfør staude med flate blomsterskjermer og fjærfine, ofte aromatiske blad. God til snitt og tørking, og lettstelt i bed.",
    "dyrkerad": "Sås helst sensommer eller høst for overvintring, eller tidlig vår. Lysspirer: så på overflaten og dekk med et tynt lag vermikulitt. Spirer på ca. 7 dager ved 15–20 grader. Bruk alle frøplantene, også de bleke, siden de kan gi de fineste fargene. Plant ut om våren med ca. 45 cm avstand når frostfaren er over. Floret sår inne 8–10 uker før siste frost og bunnvanner til frøene spirer. Høst når minst tre firedeler av småblomstene er åpne og pollenet vises; tidligere høstet visner. Ha noen dråper klor i vannet, siden ryllik gjør vannet grumsete.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "favourite-berries",
        "navn": "Favourite Berries",
        "fullt_navn": "Favourite Berries",
        "farge": "blanding av pastell: rosa, fersken, lys gul og lavendel",
        "fargegrupper": [
          "rosa",
          "oransje",
          "gul",
          "lilla"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "langt vaseliv"
        ],
        "omtale": "Fargeblanding i pastell med rosa, fersken, lys gul og lavendel; fargen varierer fra plante til plante. Store blomsterskjermer på lange stengler, med vekt på ferskenrosa toner.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-millefolium/favourite-berries-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Favourite Berries",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "achillea-ptarmica",
    "latinsk_navn": "Achillea ptarmica",
    "navn": "Nyseryllik",
    "andre_navn": [
      "sneezewort"
    ],
    "slekt": {
      "handle": "ryllik",
      "navn": "Ryllik",
      "latinsk_navn": "Achillea",
      "andre_navn": [
        "achillea",
        "yarrow"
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
    "hoyde_cm_max": 91,
    "planteavstand_cm": 45,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Flerårig ryllik med hele, tannede blad og små hvite kurver samlet i løse skjermer. Hagesortene har fylte blomster som ligner brudeslør, og brukes som fyllblomst i buketter.",
    "dyrkerad": "Så sent på sommeren eller høsten og overvintre kaldt under tak, eller så tidlig på våren. Lysspirer: strø frøet på fuktig jord og dekk bare med et tynt lag vermikulitt. Spirer på ca. 7 dager ved 15 til 20 °C. Plant ut om våren etter frost med ca. 45 cm avstand i sol og godt drenert jord; tåler ikke å stå vått. Klipp ned etter første blomstring for en ny runde stilker. Del tuene hvert tredje til femte år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "the-pearl",
        "navn": "The Pearl",
        "fullt_navn": "The Pearl",
        "andre_navn": [
          "Pearl-Group",
          "The Pearl Group"
        ],
        "farge": "snøhvit",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 1,
        "blomst_cm_max": 1,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "knappeformet"
        ],
        "omtale": "Små, fylte, snøhvite knappeblomster i løse klaser, likner brudeslør. Gir to runder med stilker hvis den klippes ned etter første blomstring.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-ptarmica/the-pearl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til The Pearl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "scabiosa-caucasica",
    "latinsk_navn": "Scabiosa caucasica",
    "navn": "Kaukasusskabiosa",
    "andre_navn": [
      "kaukasisk skabiosa",
      "pincushion flower",
      "scabious",
      "caucasian scabious"
    ],
    "slekt": {
      "handle": "skabiosa",
      "navn": "Skabiosa",
      "latinsk_navn": "Scabiosa",
      "andre_navn": [
        "scabiosa"
      ]
    },
    "familie": "Caprifoliaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "pollinator",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 50,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "herdighet": "H7",
    "kulde": "hardfor",
    "omtale": "Staude med gråaktig, delt bladverk og store, flate blomster på lange, sterke stengler. Blomstrer første år fra frø, holder godt i vann og trekker bier og sommerfugler.",
    "dyrkerad": "Så inne 2 mm dypt ved 18–21 °C; spiring tar 2–3 uker. Prikle til 8 cm potter og dyrk videre ved ca. 10 °C. Herd og plant ut etter siste frost med 50 cm avstand, i full sol og veldrenert, gjerne kalkholdig jord. Fjern visne blomster jevnlig.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "fama",
        "navn": "Fama",
        "omtale": "Serie av kaukasusskabiosa til snitt med store blomster på lange stilker."
      }
    ],
    "sorter": [
      {
        "handle": "perfection-white",
        "navn": "Perfection White",
        "fullt_navn": "Perfection White",
        "andre_navn": [
          "Perfecta White",
          "Perfecta Alba",
          "White Perfection"
        ],
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blomstrer første år"
        ],
        "omtale": "Store, hvite blomster på lange, sterke stengler. Den hvite fargen i samme frøserie som Perfection Blue.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-caucasica/perfection-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Perfection White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "fama-deep-blue",
        "navn": "Deep Blue",
        "fullt_navn": "Fama Deep Blue",
        "serie": "fama",
        "farge": "blåfiolett med lysere midte",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "lett buede stilker",
          "pene frøstander"
        ],
        "omtale": "Blåfiolette blomster med lysere midte. Unge blomster har en stram midte som etter hvert dekkes mer av kronbladene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-caucasica/fama-deep-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fama Deep Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "scabiosa-stellata",
    "latinsk_navn": "Scabiosa stellata",
    "navn": "Stjerneskabiosa",
    "andre_navn": [
      "Lomelosia stellata",
      "starflower scabious",
      "drumstick scabious",
      "starflower"
    ],
    "slekt": {
      "handle": "skabiosa",
      "navn": "Skabiosa",
      "latinsk_navn": "Scabiosa",
      "andre_navn": [
        "scabiosa"
      ]
    },
    "familie": "Caprifoliaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "omtale": "Stjerneskabiosa er en ettårig skabiosa med svakt lyseblå blomster som går over i runde frøstander av papirtynne kapsler med en mørk stjerne i hver. Den dyrkes mest for frøstandene, som brukes friske og tørket.",
    "dyrkerad": "Så inne 4 til 8 uker før utplanting og dekk frøet bare så vidt. Spiring tar 10 til 14 dager ved 18 til 20 grader. Dyrk småplantene kjølig så de ikke strekker seg, herd dem og plant ut etter siste frost med 25 til 30 cm avstand i sol og veldrenert jord. Kan trenge støtte i vind. Høst frøstandene når de er lysegrønne med bronsefargede kanter og stjernene akkurat blir svarte; høstes de senere, faller de fra hverandre.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "paper-moon",
        "navn": "Paper Moon",
        "fullt_navn": "Paper Moon",
        "farge": "lyseblå blomst, sølvgrønne til beige frøstander",
        "fargegrupper": [
          "bla",
          "gronn",
          "brun"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "dekorative frøstander",
          "tørkes",
          "bievennlig"
        ],
        "omtale": "Svakt lyseblå blomster som blir til runde frøstander av papirtynne kapsler, først sølvgrønne og senere sølvgrå til lys beige. Frøstandene holder seg i flere måneder tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-stellata/paper-moon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Paper Moon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "sunflower"
    ],
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus",
      "andre_navn": [
        "helianthus"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 15,
    "kulde": "varmekjaer",
    "omtale": "Ettårig plante med store kurvblomster, fra lave hagetyper til sorter på over to meter. Snittsorter med én stilk og uten pollen er laget for bukett og drysser ikke i vasen.",
    "dyrkerad": "Så direkte 1 til 1,5 cm dypt når frostfaren er over, eller forkultiver inne 2 til 3 uker før utplanting med ett frø per potte. Spirer på 7 til 14 dager ved 21 til 24 °C. Ikke topp sorter med én stilk. Tett planting, rundt 15 cm, gir mindre hoder som passer i bukett. Så nye omganger hver eller annenhver uke for lang høstetid. Støtt plantene der det blåser. Høst når de ytterste kronbladene løfter seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "procut",
        "navn": "ProCut",
        "omtale": "F1-solsikker til snitt med én stilk per plante og blomster uten pollen."
      }
    ],
    "sorter": [
      {
        "handle": "procut-plum",
        "navn": "Plum",
        "fullt_navn": "ProCut Plum",
        "serie": "procut",
        "farge": "burgunder innerst, lys kaffelatte ytterst, mørk midte",
        "fargegrupper": [
          "rod",
          "brun"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 152,
        "hoyde_cm_max": 183,
        "egenskaper": [
          "F1-hybrid",
          "pollenfri",
          "én stilk"
        ],
        "omtale": "Tofarget solsikke med burgunder kronblad som blir lyse mot spissen, rundt en mørk midte. Én blomst per plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/procut-plum-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til ProCut Plum",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "procut-white-lite",
        "navn": "White Lite",
        "fullt_navn": "ProCut White Lite",
        "serie": "procut",
        "andre_navn": [
          "ProCut White and Cream",
          "Pro-Cut White Lite"
        ],
        "farge": "blek kremgul med lys gyllengrønn midte",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 152,
        "hoyde_cm_max": 182,
        "egenskaper": [
          "F1-hybrid",
          "pollenfri",
          "én stilk",
          "lys midte"
        ],
        "omtale": "Kremhvit til blekgul solsikke med lys midte, mykere i uttrykket enn de mørkøyde sortene. Én blomst per plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/procut-white-lite-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til ProCut White Lite",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "consolida-ajacis",
    "latinsk_navn": "Consolida ajacis",
    "navn": "Sommerridderspore",
    "andre_navn": [
      "larkspur",
      "rocket larkspur",
      "Delphinium ajacis",
      "Delphinium consolida",
      "hyasintridderspore"
    ],
    "slekt": {
      "handle": "sommerridderspore",
      "navn": "Sommerridderspore",
      "latinsk_navn": "Consolida",
      "andre_navn": [
        "consolida",
        "småriddersporeslekta",
        "åkerriddersporeslekta",
        "småridderspore"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 15,
    "blomstring_fra": 5,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig ridderspore fra Middelhavsområdet med slanke, forgreinede aks i blått, rosa, lilla eller hvitt. Brukes til snitt og tørking. Hele planten, også frøene, er giftig.",
    "dyrkerad": "Så direkte så snart jorda kan bearbeides om våren, eller om høsten. Frøene er mørkespirere og dekkes med ca. 0,5 cm jord; de spirer best kjølig, rundt 13 °C, og bruker 2 til 3 uker. Forkjøling av frøet i en uke kan bedre spiringen. Tynn til 10 til 15 cm. Legg ut støttenett mens plantene er små. Til ferskt snitt høstes stilken når 2 til 3 blomster nederst er åpne; til tørking når flere er åpne, før kronbladene faller.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "misty-lavender",
        "navn": "Misty Lavender",
        "fullt_navn": "Misty Lavender",
        "farge": "perlegrå lavendel",
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "mest fylt",
          "tørkeblomst"
        ],
        "omtale": "Dempet, perlegrå lavendelfarge på tette aks med mest fylte blomster og noen få enkle. Johnny's opplever den som lik den gamle sorten Earl Grey.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/misty-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Misty Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eryngium-leavenworthii",
    "latinsk_navn": "Eryngium leavenworthii",
    "andre_navn": [
      "Leavenworth's eryngo",
      "purple sea holly",
      "sea holly"
    ],
    "slekt": {
      "handle": "stikle",
      "navn": "Stikle",
      "latinsk_navn": "Eryngium",
      "andre_navn": [
        "eryngium",
        "sea holly"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Stikle fra tørre områder i Texas og Kansas som blomstrer første året fra frø og dyrkes som ettårig. Blomsterhodene er purpurblå med spisse støtteblad og en rødlilla dusk på toppen. Holder godt som snitt og kan tørkes.",
    "dyrkerad": "Så inne om våren og dekk frøene lett. Kald behandling i kjøleskap ved 4 °C i 2 til 3 uker kan hjelpe spiringen, som er ujevn og kan ta fra 5 til 90 dager. Potte opp hver spire for seg, siden røttene er lange og ikke liker forstyrrelse. Herd og plant ut etter frostfaren med ca. 30 cm avstand, på full sol i lett og godt drenert jord. Bind opp på vindutsatt plass. Høst noen hoder tidlig og la andre stå til de blir mørkere lilla.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "purple-sheen",
        "navn": "Purple Sheen",
        "fullt_navn": "Purple Sheen",
        "farge": "grågrønn som mørkner til dyp lilla",
        "fargegrupper": [
          "lilla",
          "gronn"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "tørkeblomst",
          "blomstrer første år"
        ],
        "omtale": "Blomsterhodene starter grågrønne og blir gradvis dypt lilla, med en rødlilla dusk på toppen. Kan høstes i ulike stadier for ulike farger.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eryngium-leavenworthii/purple-sheen-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Purple Sheen",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eryngium-planum",
    "latinsk_navn": "Eryngium planum",
    "navn": "Hagestikle",
    "andre_navn": [
      "flat sea holly",
      "plains eryngo",
      "sea holly"
    ],
    "slekt": {
      "handle": "stikle",
      "navn": "Stikle",
      "latinsk_navn": "Eryngium",
      "andre_navn": [
        "eryngium",
        "sea holly"
      ]
    },
    "familie": "Apiaceae",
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
    "hoyde_cm_min": 76,
    "hoyde_cm_max": 117,
    "planteavstand_cm": 45,
    "kulde": "hardfor",
    "omtale": "Flerårig stikle med mange små, kuleformede blomsterhoder i sølvblått på forgreinede stengler. Brukes i staudebed og som snittblomst, fersk eller tørket. Trekker til seg bier og andre nyttige insekter.",
    "dyrkerad": "Forkultiver inne 10 til 16 uker før utplanting. Frøene er lysspirere og skal ikke dekkes; de spirer på 7 til 10 dager ved 22 til 24 °C, men spiringen kan være ujevn, og en kald periode i kjøleskap eller kald benk kan hjelpe. Prikle hver spire for seg, siden planten har lange røtter og ikke liker å bli flyttet. Dyrk videre ved 13 til 16 °C og plant ut etter siste frost på sol i tørr, sandig og godt drenert jord. Blomstrer fra andre år. Høst når hele hodet og støttebladene har blitt blå, og heng til tørk ved behov.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "blue-glitter",
        "navn": "Blue Glitter",
        "fullt_navn": "Blue Glitter",
        "farge": "klar blå til sølvblå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 117,
        "egenskaper": [
          "langt vaseliv",
          "tørkeblomst",
          "Fleuroselect-gull"
        ],
        "omtale": "Mange små, kuleformede blomsterhoder i klar blå med metallisk glans. Holder lenge i vase og kan tørkes. Trenger ikke kuldebehandling for å blomstre.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eryngium-planum/blue-glitter-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blue Glitter",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "islandsvalmue",
      "Iceland poppy",
      "Islandmohn",
      "Oreomecon nudicaulis"
    ],
    "slekt": {
      "handle": "valmue",
      "navn": "Valmue",
      "latinsk_navn": "Papaver",
      "andre_navn": [
        "papaver"
      ]
    },
    "familie": "Papaveraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 20,
    "blomstring_fra": 5,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Kortlivet staude som oftest dyrkes som ettårig, med silkeaktige blomster på bladløse stilker. Trives i kjølig vær og er en ettertraktet snittblomst tidlig på sommeren.",
    "dyrkerad": "Så inne 6–8 uker før utplanting, svært grunt; frøet er lysspirende. Spirer ujevnt ved 15–21 °C på opptil 30 dager. Hold sådden fuktig, gjerne ved å vanne nedenfra. Sett lyst og kjølig etter spiring, herd og plant ut. Tåler dårlig rotforstyrrelse. Kan også sås sent på sommeren for tidligere blomstring neste år. Høst når knoppen så vidt sprekker og viser farge, og dypp stilkendene i kokende vann i 7–10 sekunder.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "colibri",
        "navn": "Colibri",
        "omtale": "Italiensk foredlet serie med svært store blomster og sterke stengler laget for snitt."
      }
    ],
    "sorter": [
      {
        "handle": "colibri-rosa-chiaro-pastello",
        "navn": "Rosa Chiaro Pastello",
        "fullt_navn": "Colibri Rosa Chiaro Pastello",
        "serie": "colibri",
        "farge": "aprikos og fersken med innslag av krem og laks",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 63,
        "egenskaper": [
          "store blomster",
          "varierende farge"
        ],
        "omtale": "Svært store blomster i myke aprikos- og ferskentoner, med lett variasjon mot krem og laksrosa. Høstes litt senere enn vanlige islandsvalmuer, når begerbladene faller av knoppen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-nudicaule/colibri-rosa-chiaro-pastello-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colibri Rosa Chiaro Pastello",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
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
      "sinnia",
      "zinnia elegans",
      "youth-and-age",
      "common zinnia",
      "zinnior"
    ],
    "slekt": {
      "handle": "zinnia",
      "navn": "Zinnia",
      "latinsk_navn": "Zinnia",
      "andre_navn": [
        "sinnia"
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig sommerblomst som vokser raskt og blomstrer rikt fra sommer til høst. Finnes i mange farger og blomsterformer og er en av de viktigste snittblomstene i snitthagen.",
    "dyrkerad": "Så inne om lag 4 uker før utplanting, rett i pluggbrett eller små potter, siden zinnia ikke liker at røttene forstyrres. Dekk frøene. Spirer på 3 til 5 dager ved 27 til 29 °C, eller 5 til 7 dager ved 21 til 24 °C. Kan også direktesås når jorda er varm. Plant ut først når all frostfare er over, i full sol på en varm, lun plass, med 23 til 30 cm avstand. Toppe gjerne når plantene er 20 til 30 cm. Vann jevnt og gjødsle godt. Høst når blomsten er nesten helt åpen og stilken rett under blomsten kjennes fast. Jevnlig høsting gir mer blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "oklahoma",
        "navn": "Oklahoma",
        "omtale": "Serie med lavere planter og mindre, fylte og halvfylte blomster enn de store kjempezinniaene, lette å bruke i buketter.",
        "foredler": "Benary"
      },
      {
        "handle": "benarys-giant",
        "navn": "Benary's Giant",
        "omtale": "Høye zinniaer med store, fylte blomster på lange, sterke stengler, laget for snitt.",
        "foredler": "Benary"
      },
      {
        "handle": "queeny",
        "navn": "Queeny",
        "omtale": "Serie med doble og halvdoble blomster i dempede, antikke farger med limegrønt preg; het tidligere Queen.",
        "foredler": "Hugo Dittmar (Floragran)"
      },
      {
        "handle": "zinderella",
        "navn": "Zinderella",
        "omtale": "Zinniaer med skabiosalignende blomster: en pute av små kronblader i midten og en krans av større kronblader rundt.",
        "foredler": "Van Hemert & Co."
      }
    ],
    "sorter": [
      {
        "handle": "oklahoma-salmon",
        "navn": "Salmon",
        "fullt_navn": "Oklahoma Salmon",
        "serie": "oklahoma",
        "farge": "varm lakserosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "fylt og halvfylt",
          "små blomster",
          "rikblomstrende"
        ],
        "omtale": "Små, fylte og halvfylte blomster i en varm blanding av laks og fersken. Svært rikblomstrende over lang tid og lett å bruke i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/oklahoma-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Oklahoma Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "portofino-peach",
        "navn": "Portofino Peach",
        "fullt_navn": "Portofino Peach",
        "farge": "kremgul til lys fersken med rosa midte",
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "skifter farge",
          "tåler varme"
        ],
        "omtale": "Blomster med kremgule til limegrønne kronblad som gradvis mørkner til myk fersken, og en rosa midte som gir kontrast. Blomstrer hele sommeren uten nedklipping.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/portofino-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Portofino Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-wine",
        "navn": "Wine",
        "fullt_navn": "Benary's Giant Wine",
        "serie": "benarys-giant",
        "andre_navn": [
          "Benary's Giant Florist Wine",
          "Zinnia Florist Wine",
          "Benarys Riesen Wine"
        ],
        "farge": "vinrød",
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt",
          "store blomster",
          "lange stilker"
        ],
        "omtale": "Store, fylte blomster i dyp vinrød farge, bygd opp i tydelige lag. Gir lange, kraftige stilker og har godt vaseliv.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-wine-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Wine",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "queen-red-lime",
        "navn": "Red Lime",
        "fullt_navn": "Queen Red Lime",
        "serie": "queeny",
        "andre_navn": [
          "Queen Lime Red",
          "Queeny Red Lime"
        ],
        "farge": "burgunder ytterst, lysner mot kremgrønt i midten",
        "fargegrupper": [
          "rod",
          "rosa",
          "gronn"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "dobbel og halvdobbel",
          "varierende farge"
        ],
        "omtale": "Middels store blomster der de ytre kronbladene er dempet burgunder og blir lysere inn mot en kremgrønn midte. Fargen varierer mye fra blomst til blomst, fra kjølig rosa til varmere fersken.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/queen-red-lime-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Queen Red Lime",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "zinderella-peach",
        "navn": "Peach",
        "fullt_navn": "Zinderella Peach",
        "serie": "zinderella",
        "farge": "laks og fersken med krem og mørkt øye",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "skabiosaform",
          "fylt og enkel",
          "Fleuroselect Approved Novelty"
        ],
        "omtale": "Skabiosalignende blomster i laks og fersken med kremfarget midte og mørkt øye. Sesongen starter med flest fylte blomster, senere kommer flere enkle.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/zinderella-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Zinderella Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-180",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
