import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-701-740»: 40 sorter i 3 arter, til legg-inn-blomsterhoder-701-740.ts.
// Opplysningene er hentet fra kildene i pakkens sortsoversikt og fra foredlere og sortsregistre 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-701-740.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Sortene i pakken har nummer 683–722 i sortsoversikten: 16 tulipaner, 12 narsisser og 12 anemoner, alle forslag til
// biblioteket. Tulipanene ligger under hagetulipan (Tulipa gesneriana) og narsissene under Narcissus x hybridus, slik
// biblioteket skriver hagehybrider. Gruppen (triumftulipan, storkronet …) står som egenskap på sorten.
// De Caen og St. Brigid er gamle sortsgrupper av kronsymre og ligger som serier uten foredler.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "anemone-coronaria",
    "latinsk_navn": "Anemone coronaria",
    "navn": "Kronsymre",
    "andre_navn": [
      "italian anemone",
      "poppy anemone",
      "garden anemone"
    ],
    "slekt": {
      "handle": "anemone",
      "navn": "Anemone",
      "latinsk_navn": "Anemone"
    },
    "familie": "Ranunculaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 50,
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 10,
    "omtale": "Kronsymre er en lav plante med knoll, fint delte blad og skålformede blomster. Den er en klassisk snittblomst om våren.",
    "dyrkerad": "Klipp blomstene tidlig om morgenen når stilk og krone er godt utviklet.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "mistral",
        "navn": "Mistral",
        "omtale": "Enkle anemoner i særpregede farger.",
        "foredler": "Biancheri Creazioni"
      },
      {
        "handle": "levante",
        "navn": "Levante",
        "omtale": "Den eneste anemoneserien med helt fylte blomster.",
        "foredler": "Biancheri Creazioni"
      },
      {
        "handle": "meron",
        "navn": "Meron",
        "omtale": "Hybridserie av kronsymre fra israelske Yodfat, avlet for lange stilker, langt vaseliv og høy avling.",
        "foredler": "Yodfat"
      },
      {
        "handle": "de-caen",
        "navn": "De Caen",
        "omtale": "Gammel sortsgruppe av kronsymre med enkle, skålformede blomster. Det er en sortsgruppe og ikke en foredlers serie."
      },
      {
        "handle": "st-brigid",
        "navn": "St. Brigid",
        "omtale": "Gammel sortsgruppe av kronsymre med fylte og halvfylte blomster. Det er en sortsgruppe og ikke en foredlers serie."
      }
    ],
    "sorter": [
      {
        "handle": "mistral-bianco-centro-nero",
        "navn": "Bianco Centro Nero",
        "fullt_navn": "Mistral Bianco Centro Nero",
        "serie": "mistral",
        "andre_navn": [
          "Mistral Bianco Centro Nero 'Bianco'",
          "BCN Panda"
        ],
        "farge": "hvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "egenskaper": [
          "knoll",
          "enkel blomst"
        ],
        "omtale": "Hvit, enkel anemone. Dette er et forbedret utvalg av den eldre Panda-typen, og de ytre kronbladene holder seg hvite også når lyset er svakt om vinteren, der den gamle typen kunne få et rosa skjær.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-bianco-centro-nero-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Bianco Centro Nero",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "levante-blu",
        "navn": "Blu",
        "fullt_navn": "Levante Blu",
        "serie": "levante",
        "farge": "blålilla, fylt",
        "nyanser": [
          "lavendel",
          "bla"
        ],
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "knoll",
          "fylt"
        ],
        "omtale": "Fylt anemone med mange lag av kronblad i blått til lavendel. Levante er den fylte serien fra Biancheri.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/levante-blu-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Levante Blu",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mistral-tigre",
        "navn": "Tigre",
        "fullt_navn": "Mistral Tigre",
        "serie": "mistral",
        "farge": "hvit med røde striper",
        "nyanser": [
          "hvit",
          "rod"
        ],
        "fargegrupper": [
          "hvit",
          "rod"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "knoll",
          "enkel blomst",
          "tofarget"
        ],
        "omtale": "Stor, enkel anemone med røde og hvite striper. Det røde starter ved midten og glir ut i deler av de hvite kronbladene. Stilkene er høye og kraftige.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-tigre-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Tigre",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "levante-rosa",
        "navn": "Rosa",
        "fullt_navn": "Levante Rosa",
        "serie": "levante",
        "farge": "lys rosa med hvit midte, fylt",
        "nyanser": [
          "lyserosa",
          "hvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "knoll",
          "fylt"
        ],
        "omtale": "Fylt, lys rosa anemone som er hvit innerst. Blomstene er store med svært mange kronblad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/levante-rosa-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Levante Rosa",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mistral-rarity",
        "navn": "Rarity",
        "fullt_navn": "Mistral Rarity",
        "serie": "mistral",
        "andre_navn": [
          "Mistral Plus Rarity"
        ],
        "farge": "hvit til lys rosa med skjær av mauve og lilla",
        "nyanser": [
          "lyserosa",
          "mauve",
          "lavendel"
        ],
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "knoll",
          "enkel blomst",
          "varierende farge"
        ],
        "omtale": "Enkel anemone der fargen varierer mellom hvitt, lys rosa, mauve og lilla, ofte i samme blomst. En nyere sort fra Biancheri.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/mistral-rarity-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mistral Rarity",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "levante-vinato",
        "navn": "Vinato",
        "fullt_navn": "Levante Vinato",
        "serie": "levante",
        "farge": "mørk vinrød, fylt",
        "nyanser": [
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "egenskaper": [
          "knoll",
          "fylt"
        ],
        "omtale": "Fylt anemone i mørk vinrød farge. En av de nyeste sortene i Levante-serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/levante-vinato-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Levante Vinato",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "levante-rosso",
        "navn": "Rosso",
        "fullt_navn": "Levante Rosso",
        "serie": "levante",
        "farge": "knallrød med hvit midte, fylt",
        "nyanser": [
          "rod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "knoll",
          "fylt"
        ],
        "omtale": "Fylt, knallrød anemone med store blomster og hvit innerst. Kronbladene er kruset.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/levante-rosso-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Levante Rosso",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "meron-bordeaux",
        "navn": "Bordeaux",
        "fullt_navn": "Meron Bordeaux",
        "serie": "meron",
        "farge": "fløyelsaktig sjokoladeaktig vinrød med lilla midte",
        "nyanser": [
          "burgunder",
          "morklilla"
        ],
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 46,
        "egenskaper": [
          "knoll"
        ],
        "omtale": "Fløyelsmyk blomst i mørk vinrødt med et skimrende skjær og lilla midte. Passer godt sammen med andre mørke blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/meron-bordeaux-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Meron Bordeaux",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "de-caen-hollandia",
        "navn": "Hollandia",
        "fullt_navn": "De Caen Hollandia",
        "serie": "de-caen",
        "andre_navn": [
          "His Excellency"
        ],
        "farge": "skarlagensrød med svart midte",
        "nyanser": [
          "rod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "egenskaper": [
          "knoll",
          "enkel blomst",
          "mørk midte"
        ],
        "omtale": "Store skarlagensrøde blomster med fløyelsaktig glans og svart midte. Blomstene åpner seg gradvis til en flat skål.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/de-caen-hollandia-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til De Caen Hollandia",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "de-caen-the-bride",
        "navn": "The Bride",
        "fullt_navn": "De Caen The Bride",
        "serie": "de-caen",
        "andre_navn": [
          "Die Braut"
        ],
        "farge": "hvit med grønn midte",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "egenskaper": [
          "knoll",
          "enkel blomst"
        ],
        "omtale": "Store hvite blomster med grønn midte som åpner seg til en flat skål.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/de-caen-the-bride-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til De Caen The Bride",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "de-caen-mister-fokker",
        "navn": "Mister Fokker",
        "fullt_navn": "De Caen Mister Fokker",
        "serie": "de-caen",
        "andre_navn": [
          "Mr Fokker"
        ],
        "farge": "fiolettblå med svart midte",
        "nyanser": [
          "lilla",
          "bla"
        ],
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "egenskaper": [
          "knoll",
          "enkel blomst",
          "mørk midte"
        ],
        "omtale": "Store fløyelsaktige fiolettblå blomster med svart midte. Blomstene åpner seg gradvis til en flat skål.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/de-caen-mister-fokker-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til De Caen Mister Fokker",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "st-brigid-mount-everest",
        "navn": "Mount Everest",
        "fullt_navn": "St. Brigid Mount Everest",
        "serie": "st-brigid",
        "farge": "hvit med grønn midte",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "egenskaper": [
          "knoll",
          "fylt"
        ],
        "omtale": "Fylte hvite blomster med grønn midte som kommer om våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/anemone-coronaria/st-brigid-mount-everest-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til St. Brigid Mount Everest",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "narcissus-x-hybridus",
    "latinsk_navn": "Narcissus x hybridus",
    "navn": "Narsiss",
    "andre_navn": [
      "daffodil",
      "narcissus",
      "hagenarsiss",
      "påskelilje",
      "pinselilje",
      "garden daffodil"
    ],
    "slekt": {
      "handle": "narsiss",
      "navn": "Narsiss",
      "latinsk_navn": "Narcissus",
      "andre_navn": [
        "narcissus",
        "daffodil",
        "påskelilje",
        "pinselilje"
      ]
    },
    "familie": "Amaryllidaceae",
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
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 45,
    "planteavstand_cm": 15,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Hagenarsisser er løkplanter med båndformede blad og hule stilker med én eller flere blomster. Blomsten har seks kronblad rundt en bikrone som ofte har en annen farge. Sortene deles inn i grupper etter blomsterformen, og de brukes i bed, i krukker og som snittblomst om våren.",
    "dyrkerad": "Sett løkene tidlig på høsten, helst i september, i grupper. Plant dem på dybde lik tre ganger løkens høyde, omtrent 15 til 20 cm dypt med rundt 15 cm mellom løkene. De vil ha sol og veldrenert jord og tåler halvskygge, men ikke vannsjuk jord. Klipp enkle narsisser når knoppen har full farge og bøyer seg nesten vannrett, og fylte når de er halvåpne. Saften fra stilkene skader andre snittblomster, så la narsissene stå alene i kaldt vann noen timer før de blandes med andre blomster, og ikke snitt dem på nytt etterpå. La bladene visne ned av seg selv, omtrent seks uker etter blomstring. Klumpene kan deles når de blir for tette.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "replete",
        "navn": "Replete",
        "fullt_navn": "Replete",
        "farge": "hvit med krusete lys rosaoransje midte",
        "nyanser": [
          "hvit",
          "laks"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "fylt"
        ],
        "omtale": "Fylt narsiss med hvite kronblad og en midte av krøllete, lyst rosaoransje bikronefliker blandet inn. Blomstene blir opptil 10 cm brede.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/replete-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Replete",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "actaea",
        "navn": "Actaea",
        "fullt_navn": "Actaea",
        "farge": "hvit med liten gul bikrone med rød kant",
        "nyanser": [
          "hvit",
          "gul",
          "rod"
        ],
        "fargegrupper": [
          "hvit",
          "gul",
          "rod"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "poeticusnarsiss",
          "duft",
          "enkel blomst",
          "sen"
        ],
        "omtale": "Pinseliljetype med rent hvite kronblad og en liten, flat, gul bikrone med rød kant. Blomstene dufter og kommer sent på våren. Tåler litt skygge.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/actaea-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Actaea",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tahiti",
        "navn": "Tahiti",
        "fullt_navn": "Tahiti",
        "farge": "dyp gyllen gul med oransje innerblad",
        "nyanser": [
          "gyllen",
          "oransje"
        ],
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "fylt",
          "tofarget"
        ],
        "omtale": "Fylt narsiss der dypt gyllengule ytre blad omgir mindre, dypt oransje indre blad. Blomstene er rundt 10 cm brede.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/tahiti-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tahiti",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "thalia",
        "navn": "Thalia",
        "fullt_navn": "Thalia",
        "farge": "melkehvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 35,
        "egenskaper": [
          "løk",
          "triandrusnarsiss",
          "flere blomster per stilk"
        ],
        "omtale": "Melkehvit narsiss med to blomster per stilk, små bikroner og smale, litt vridde ytre blad. Blomstrer midt på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/thalia-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Thalia",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricot-whirl",
        "navn": "Apricot Whirl",
        "fullt_navn": "Apricot Whirl",
        "farge": "grønnlig hvit med ferskenfarget splittet bikrone",
        "nyanser": [
          "kremhvit",
          "fersken"
        ],
        "fargegrupper": [
          "hvit",
          "oransje"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "løk",
          "splittkronet"
        ],
        "omtale": "Splittkronet narsiss med grønnlig hvite ytre blad og en flat, delt og frynsete ferskenfarget bikrone som legger seg over kronbladene. Én blomst per stilk, opptil 10 cm bred.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/apricot-whirl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Whirl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "martinette",
        "navn": "Martinette",
        "fullt_navn": "Martinette",
        "farge": "sitrongul med riflet oransje bikrone",
        "nyanser": [
          "lysgul",
          "oransje"
        ],
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "løk",
          "tazettanarsiss",
          "duft",
          "flere blomster per stilk",
          "tidlig",
          "tofarget"
        ],
        "omtale": "Tazettanarsiss med fire eller fem sterkt duftende blomster per stilk tidlig på våren. Kronbladene er sitrongule, lyst oransje ved basis, og bikronen er riflet og klart oransje. Gråaktig grønne blad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/martinette-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Martinette",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bridal-crown",
        "navn": "Bridal Crown",
        "fullt_navn": "Bridal Crown",
        "farge": "kremhvit med gule indre kronblad",
        "nyanser": [
          "kremhvit",
          "gul"
        ],
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "løk",
          "fylt",
          "duft"
        ],
        "omtale": "Helt fylt narsiss med små kremhvite blomster der de indre kronbladene stort sett er gule. Sterk duft. Blomstrer midt på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/bridal-crown-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bridal Crown",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-charm",
        "navn": "Pink Charm",
        "fullt_navn": "Pink Charm",
        "farge": "kremhvit med kremfarget bikrone og laksrosa kant",
        "nyanser": [
          "kremhvit",
          "laks"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 7,
        "blomst_cm_max": 7,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "løk",
          "storkronet",
          "tofarget"
        ],
        "omtale": "Storkronet narsiss med kremhvite kronblad og en kremfarget bikrone med tydelig laksrosa kant. Blomstrer midt på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/pink-charm-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Charm",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "golden-ducat",
        "navn": "Golden Ducat",
        "fullt_navn": "Golden Ducat",
        "farge": "gyllen gul",
        "nyanser": [
          "gyllen"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 11,
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 35,
        "egenskaper": [
          "løk",
          "fylt"
        ],
        "omtale": "Fylt narsiss med mange lag spisse, gullgule kronblad. Ganske lav, med gråaktig grønne blad. Blomstrer midt på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/golden-ducat-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Golden Ducat",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "fragrant-rose",
        "navn": "Fragrant Rose",
        "fullt_navn": "Fragrant Rose",
        "farge": "hvit med lang rosa bikrone",
        "nyanser": [
          "hvit",
          "rosa"
        ],
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 9,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "løk",
          "storkronet",
          "duft",
          "tofarget"
        ],
        "omtale": "Storkronet narsiss med brede hvite kronblad og en lang, rett rosa bikrone med et grønt anstrøk innerst. Blomstene dufter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/fragrant-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fragrant Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lemon-beauty",
        "navn": "Lemon Beauty",
        "fullt_navn": "Lemon Beauty",
        "farge": "hvit med sitrongule striper i den splittede bikronen",
        "nyanser": [
          "hvit",
          "lysgul"
        ],
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "splittkronet",
          "tofarget"
        ],
        "omtale": "Splittkronet narsiss med brede hvite kronblad og en oppsplittet hvit bikrone der hver flik har en sitrongul stripe langs midten. Danner tuer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/lemon-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lemon Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "petit-four",
        "navn": "Petit Four",
        "fullt_navn": "Petit Four",
        "farge": "hvit med lys fersken bikrone, gul kant og fylt midte",
        "nyanser": [
          "hvit",
          "fersken",
          "gul"
        ],
        "fargegrupper": [
          "hvit",
          "oransje",
          "gul"
        ],
        "blomst_cm_min": 11,
        "blomst_cm_max": 11,
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "løk",
          "fylt",
          "tofarget"
        ],
        "omtale": "Fylt narsiss med flate, rent hvite kronblad og en vid, lys ferskenfarget bikrone med gul kant, fylt med ferskenrosa og hvite flikete blad. Blomstrer fra midt på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/narcissus-x-hybridus/petit-four-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Petit Four",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "tulipa-gesneriana",
    "latinsk_navn": "Tulipa gesneriana",
    "navn": "Hagetulipan",
    "andre_navn": [
      "tulip",
      "garden tulip",
      "trädgårdstulpan",
      "Tulipa x gesneriana",
      "Tulipa hybrida",
      "havetulipan"
    ],
    "slekt": {
      "handle": "tulipan",
      "navn": "Tulipan",
      "latinsk_navn": "Tulipa",
      "andre_navn": [
        "tulipa",
        "tulip",
        "tulpan"
      ]
    },
    "familie": "Liliaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 10,
    "blomstring_fra": 4,
    "blomstring_til": 6,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 10,
    "omtale": "Hagetulipanene er løkplanter med opprette skål- eller klokkeformede blomster i mange farger og former, enkle, fylte og frynsete. De blir opptil 80 cm høye og deles inn i grupper etter form og blomstringstid. En av de mest brukte snittblomstene om våren.",
    "dyrkerad": "Løkene settes om høsten i full sol og jord uten stående vann. De trenger minst seks uker med kulde for å blomstre. Sett løkene omtrent tre ganger så dypt som løken er høy, og tett, nesten som egg i en eggekartong. Til snitt kan de settes i en grøft omtrent 15 cm dyp med spissen opp, tett uten at løkene rører hverandre. Vann godt og dekk med 3 til 5 cm kompost. Høst når knoppen så vidt viser farge. Mange snittdyrkere dyrker dem som ettårige og drar opp hele planten med løk, som gir lengre stilk og lar dem lagres tørt kjølig i opptil to uker. Skal løken blomstre igjen, la minst to sett blad stå igjen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "la-belle-epoque",
        "navn": "La Belle Époque",
        "fullt_navn": "La Belle Époque",
        "andre_navn": [
          "La Belle Epoque"
        ],
        "farge": "støvet rosa som blekner mot ferskenbrun karamell",
        "nyanser": [
          "gammelrosa",
          "fersken",
          "bronse"
        ],
        "fargegrupper": [
          "rosa",
          "oransje",
          "brun"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "løk",
          "fylt tidlig",
          "varierende farge"
        ],
        "omtale": "Fylt tulipan med kronblad som går fra rosa plomme til røykfarget ferskenbrun etter hvert som blomsten eldes. Lav sort som passer godt i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/la-belle-epoque-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til La Belle Époque",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "black-hero",
        "navn": "Black Hero",
        "fullt_navn": "Black Hero",
        "farge": "dyp rødlilla, nesten svart, med blank glans",
        "nyanser": [
          "morkrod",
          "morklilla"
        ],
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "løk",
          "fylt sen",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt, peonlignende tulipan i mørk rødlilla med fløyelsaktig glans. Blomstene sitter på lange, sterke stilker og holder seg lenge.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/black-hero-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Hero",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricot-beauty",
        "navn": "Apricot Beauty",
        "fullt_navn": "Apricot Beauty",
        "farge": "lys laksrosa med aprikostone og mørkere rosa årer",
        "nyanser": [
          "laks",
          "aprikos"
        ],
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "enkel tidlig"
        ],
        "omtale": "Enkel, begerformet tulipan i lys laksrosa med oransje skjær og mørkere rosa årer. Blomstrer tidlig og er en av de første på Floret.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/apricot-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flaming-spring-green",
        "navn": "Flaming Spring Green",
        "fullt_navn": "Flaming Spring Green",
        "andre_navn": [
          "Flaming Springgreen"
        ],
        "farge": "elfenbenshvit med grønne striper og tranebærrøde flammer",
        "nyanser": [
          "kremhvit",
          "gronn",
          "rod"
        ],
        "fargegrupper": [
          "hvit",
          "gronn",
          "rod"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "løk",
          "viridiflora",
          "tofarget",
          "lange stilker"
        ],
        "omtale": "Elfenbenshvite kronblad med grønne striper og et indre innslag av tranebærrødt. Spisse blomster på høye, slanke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/flaming-spring-green-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flaming Spring Green",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "angelique",
        "navn": "Angelique",
        "fullt_navn": "Angelique",
        "andre_navn": [
          "Angélique"
        ],
        "farge": "lyserosa som blekner mot blek rosa",
        "nyanser": [
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "fylt sen"
        ],
        "omtale": "Gammel, fylt tulipan med små blomster i lys rosa som blekner med tiden. Kronbladene har ofte et grønt skjær ved basis.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/angelique-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Angelique",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "copper-image",
        "navn": "Copper Image",
        "fullt_navn": "Copper Image",
        "farge": "kobberoransje med rosa og bringebærfargede strøk",
        "nyanser": [
          "aprikos",
          "rosa",
          "oransje"
        ],
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "fylt sen"
        ],
        "omtale": "Fylt, peonlignende tulipan med kobberfargede kronblad med innslag av bringebær og svake striper.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/copper-image-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Copper Image",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "queen-of-night",
        "navn": "Queen of Night",
        "fullt_navn": "Queen of Night",
        "farge": "blank, mørk purpur mot rødbrun, nesten svart",
        "nyanser": [
          "morklilla",
          "svart"
        ],
        "fargegrupper": [
          "lilla",
          "svart"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "løk",
          "enkel sen"
        ],
        "omtale": "Enkel, begerformet tulipan med blanke, mørkt purpurfargede blomster sent på våren. Blir rundt 60 cm høy.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/queen-of-night-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Queen of Night",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "white-parrot",
        "navn": "White Parrot",
        "fullt_navn": "White Parrot",
        "farge": "hvit med noen grønne striper",
        "nyanser": [
          "hvit",
          "gronn"
        ],
        "fargegrupper": [
          "hvit",
          "gronn"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "løk",
          "papegøyetulipan"
        ],
        "omtale": "Papegøyetulipan med hvite, krusete og frynsete kronblad med noen grønne striper. Blomstrer sent på våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/white-parrot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Parrot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "brown-sugar",
        "navn": "Brown Sugar",
        "fullt_navn": "Brown Sugar",
        "farge": "dempet lavendel, fersken og brun",
        "nyanser": [
          "fersken",
          "lavendel",
          "brun"
        ],
        "fargegrupper": [
          "oransje",
          "lilla",
          "brun"
        ],
        "hoyde_cm_min": 56,
        "hoyde_cm_max": 56,
        "egenskaper": [
          "løk",
          "triumftulipan"
        ],
        "omtale": "Triumftulipan med dempede blomster i lavendel, fersken og brunt på høye stilker. Blomstrer midt til sent i sesongen og er en uvanlig farge i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/brown-sugar-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Brown Sugar",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "blue-diamond",
        "navn": "Blue Diamond",
        "fullt_navn": "Blue Diamond",
        "farge": "fiolett med årer i kantene",
        "nyanser": [
          "lilla"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 36,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "løk",
          "fylt sen",
          "duft"
        ],
        "omtale": "Stor, fylt fiolett tulipan som får gråsølvaktige toner med alderen. Blomstene åpner seg og holder seg godt og viser tydelige årer i kantene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/blue-diamond-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blue Diamond",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricot-parrot",
        "navn": "Apricot Parrot",
        "fullt_navn": "Apricot Parrot",
        "farge": "aprikos, laks og korall med grønne strøk",
        "nyanser": [
          "aprikos",
          "laks",
          "korall",
          "gronn"
        ],
        "fargegrupper": [
          "oransje",
          "rosa",
          "gronn"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "løk",
          "papegøyetulipan",
          "sen"
        ],
        "omtale": "Stor papegøyetulipan i aprikos, laks og korall med et svakt grønt penselstrøk fra midten av kronbladene. Kantene er sterkt frynsete.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/apricot-parrot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Parrot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mondial",
        "navn": "Mondial",
        "fullt_navn": "Mondial",
        "farge": "hvit med gyllen midte",
        "nyanser": [
          "hvit",
          "gyllen"
        ],
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 55,
        "egenskaper": [
          "løk",
          "fylt tidlig",
          "duft"
        ],
        "omtale": "Hvit, halvfylt til fylt tulipan med gyllen midte som minner om en peon. Mye brukt i bryllupsbinderi.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/mondial-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mondial",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "salmon-impression",
        "navn": "Salmon Impression",
        "fullt_navn": "Salmon Impression",
        "farge": "laksrosa med lysere rosa kant",
        "nyanser": [
          "laks",
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 55,
        "hoyde_cm_max": 55,
        "egenskaper": [
          "løk",
          "darwinhybrid"
        ],
        "omtale": "Darwinhybrid med store laksrosa blomster og lysere rosa kanter. Blomstrer midt i våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/salmon-impression-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Salmon Impression",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "black-parrot",
        "navn": "Black Parrot",
        "fullt_navn": "Black Parrot",
        "farge": "mørk purpur, nesten svart innvendig",
        "nyanser": [
          "morklilla",
          "svart"
        ],
        "fargegrupper": [
          "lilla",
          "svart"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 51,
        "egenskaper": [
          "løk",
          "papegøyetulipan",
          "sen"
        ],
        "omtale": "Papegøyetulipan med forholdsvis små blomster i mørk rødlilla, nesten svart innvendig. Smale kronblad med dypt takkete kanter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/black-parrot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Parrot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mount-tacoma",
        "navn": "Mount Tacoma",
        "fullt_navn": "Mount Tacoma",
        "farge": "kremhvit med tranebærrød prikk på spissene",
        "nyanser": [
          "kremhvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 36,
        "hoyde_cm_max": 56,
        "egenskaper": [
          "løk",
          "fylt sen"
        ],
        "omtale": "Fylt, kremhvit tulipan med spisse ytre kronblad som kan ha en rød prikk på spissen. Mellomstore blomster med mange lag kronblad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/mount-tacoma-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mount Tacoma",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "akebono",
        "navn": "Akebono",
        "fullt_navn": "Akebono",
        "farge": "lys gul med tynn rød kant",
        "nyanser": [
          "lysgul",
          "rod"
        ],
        "fargegrupper": [
          "gul",
          "rod"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "løk",
          "fylt sen",
          "tofarget"
        ],
        "omtale": "Fylt, lys gul tulipan med en tynn rød kant på kronbladene. Blomstrer sent.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tulipa-gesneriana/akebono-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Akebono",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-701-740",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
