import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-501-540»: 40 sorter i 9 arter, til legg-inn-blomsterhoder-501-540.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-501-540.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// «Double Bonbon» er Plants of Distinctions navn på serien Double Click fra HM.Clause, så de tre Double Bonbon-sortene
// ligger i serien double-click med navnet Marte bruker.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "cosmos-bipinnatus",
    "latinsk_navn": "Cosmos bipinnatus",
    "navn": "Pyntekorg",
    "andre_navn": [
      "cosmos",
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
      "pollinator",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 6,
    "omtale": "Ettårig sommerblomst med fint oppdelt, fjærlett bladverk og kurvblomster på lange stilker. Den gir mange stilker gjennom hele sommeren og brukes mye både i bed og til snitt.",
    "dyrkerad": "Så inne 4–6 uker før siste frost, ved ca. 18–20 °C. Planter ut når frostfaren er over, eller så direkte når jorda er varm. Topp når plantene er 20–30 cm. Høye sorter trenger støtte. Høst når knoppene akkurat åpner seg, fylte sorter når de er halvåpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "double-click",
        "navn": "Double Click",
        "omtale": "Den første serien med fylte og halvfylte pyntekorg, i flere farger og som blanding.",
        "foredler": "HM.Clause"
      },
      {
        "handle": "sonata",
        "navn": "Sonata",
        "omtale": "Lav serie på rundt 60 cm med gulløyde blomster, laget for bed og krukker.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "versailles",
        "navn": "Versailles",
        "omtale": "Høy serie foredlet for snitt, med sterke og rette stengler."
      },
      {
        "handle": "sensation",
        "navn": "Sensation",
        "omtale": "Høy klassisk serie med enkle blomster opptil 9 cm i rosa, rødt og hvitt."
      }
    ],
    "sorter": [
      {
        "handle": "double-bonbon-cranberries",
        "navn": "Cranberries",
        "fullt_navn": "Double Bonbon Cranberries",
        "serie": "double-click",
        "andre_navn": [
          "Double Click Cranberries"
        ],
        "farge": "tranebærrød, mørk rosa mot magenta",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte blomster i mørk tranebærrosa. Hos foredleren HM.Clause og i Nord-Amerika selges den som Double Click Cranberries, og Plants of Distinction skriver at den tidligere het det.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/double-bonbon-cranberries-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Bonbon Cranberries",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-bonbon-pink-bicolour",
        "navn": "Pink Bicolour",
        "fullt_navn": "Double Bonbon Pink Bicolour",
        "serie": "double-click",
        "andre_navn": [
          "Double Bonbon Rose Bicolour",
          "Double Click Rose Bicolor",
          "Double Click Pink Bicolor"
        ],
        "farge": "hvit med rosa kronbladspisser",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 7,
        "blomst_cm_max": 7,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "halvfylt til fylt",
          "tofarget"
        ],
        "omtale": "Hvite kronblad med rosa spisser, halvfylte og fylte blomster. Hos Plants of Distinction het den tidligere Double Bonbon Rose Bicolour. Hos foredleren HM.Clause heter den Double Click Rose Bicolor, og Ball selger den som Double Click Pink Bicolor.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/double-bonbon-pink-bicolour-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Bonbon Pink Bicolour",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-bonbon-rose",
        "navn": "Rose",
        "fullt_navn": "Double Bonbon Rose",
        "serie": "double-click",
        "andre_navn": [
          "Double Click Rose Bonbon",
          "Rose Bon Bon"
        ],
        "farge": "rosenrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "pomponform"
        ],
        "omtale": "Helt fylte, pomponaktige blomster i rosenrosa på stive stilker. Den selges ellers som Double Click Rose Bonbon.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/double-bonbon-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Bonbon Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-click-bicolor-violet",
        "navn": "Bicolor Violet",
        "fullt_navn": "Double Click Bicolor Violet",
        "serie": "double-click",
        "andre_navn": [
          "Double Bonbon Violet Bicolour",
          "Double Click Violet Bicolor",
          "Double Click Bicolore"
        ],
        "farge": "hvit med purpurfiolett tegning, fra nesten hvit til purpur",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "halvfylt til fylt",
          "tofarget",
          "varierende farge"
        ],
        "omtale": "Halvfylte og fylte blomster der fargen varierer fra plante til plante, fra hvit med lavendelanstrøk til nesten helt aubergine. En bunt fra samme rad kan se ut som en blanding.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/double-click-bicolor-violet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Click Bicolor Violet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "fandango",
        "navn": "Fandango",
        "fullt_navn": "Fandango",
        "farge": "mørk purpurrød med rødere midte",
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 78,
        "egenskaper": [
          "halvfylt",
          "tidlig",
          "lav"
        ],
        "omtale": "Halvfylte, fløyelsaktige blomster i mørk purpurrød med en krans av korte kronblad i midten. Tidlig og lavere enn de fleste pyntekorg, så den passer også i krukke.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/fandango-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fandango",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lucinda",
        "navn": "Lucinda",
        "fullt_navn": "Lucinda",
        "farge": "ren hvit med gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "enkel blomst",
          "tidlig",
          "stor blomst",
          "lange stilker"
        ],
        "omtale": "Høy hvit pyntekorg med store, runde, enkle blomster på lange stilker. Blomstrer tidligere enn andre høye hvite sorter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/lucinda-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lucinda",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "seashells-mixed",
        "navn": "Seashells Mixed",
        "fullt_navn": "Seashells Mixed",
        "andre_navn": [
          "Sea Shells Mixed",
          "Seashells Mix"
        ],
        "farge": "blanding av lyserosa, karmin og hvit, noen tofarget",
        "fargegrupper": [
          "rosa",
          "rod",
          "hvit"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "blanding",
          "rørformede kronblad",
          "gammel sort"
        ],
        "omtale": "Frøblanding av en gammel sort fra 1800-tallet der hvert kronblad er rullet til en liten trakt. Blandingen gir blomster i lyserosa, rosa, karmin og hvitt, og noen tofargede. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/seashells-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Seashells Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sensation-purity",
        "navn": "Purity",
        "fullt_navn": "Sensation Purity",
        "serie": "sensation",
        "farge": "rent hvit med gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 9,
        "blomst_cm_max": 9,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 106,
        "egenskaper": [
          "enkel blomst",
          "stor blomst"
        ],
        "omtale": "Store, rent hvite skålformede blomster med gul midte på greinete stengler. En høy og klassisk hvit pyntekorg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/sensation-purity-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sensation Purity",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "soda-pop-mix",
        "navn": "Soda Pop Mix",
        "fullt_navn": "Soda Pop Mix",
        "farge": "aprikos, gammelrosa, rosa og burgunder",
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med varm aprikos, støvet gammelrosa, lys rosa og mørk burgunder. Passer både i bed og i vase. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/soda-pop-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soda Pop Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sonata-improved-mixed",
        "navn": "Improved Mixed",
        "fullt_navn": "Sonata Improved Mixed",
        "serie": "sonata",
        "farge": "hvit, rosa, lyserosa, karminrød, rød og lilla",
        "fargegrupper": [
          "hvit",
          "rosa",
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "lav"
        ],
        "omtale": "Frøblanding av den lave Sonata-serien, der en klar rød og en lilla farge er lagt til den gamle blandingen. Gulløyde, margerittlignende blomster på kompakte planter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/sonata-improved-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sonata Improved Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sonata-purple-shades",
        "navn": "Purple Shades",
        "fullt_navn": "Sonata Purple Shades",
        "serie": "sonata",
        "farge": "ulike nyanser av lilla",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "lav"
        ],
        "omtale": "Gir blomster i flere sterke lilla nyanser med gult øye, så plantene blir ikke helt like. Lav og kompakt som resten av Sonata-serien. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/sonata-purple-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sonata Purple Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sonata-white",
        "navn": "White",
        "fullt_navn": "Sonata White",
        "serie": "sonata",
        "farge": "skinnende ren hvit med gult øye",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "lav",
          "Fleuroselect-gull"
        ],
        "omtale": "Ren hvit pyntekorg med gult øye, rundt 45 cm lavere enn vanlige sorter. Fin i grupper og i krukker på terrassen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/sonata-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sonata White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "versailles-blush",
        "navn": "Blush",
        "fullt_navn": "Versailles Blush",
        "serie": "versailles",
        "farge": "lys rosa med rosa skjær",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "stor blomst",
          "sterke stilker"
        ],
        "omtale": "Høy snittsort med store blomster i lys, rosaskjær farge på sterke, rette stengler. Gir mange blomster når den høstes jevnt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/versailles-blush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Versailles Blush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "versailles-burgundy-red",
        "navn": "Burgundy Red",
        "fullt_navn": "Versailles Burgundy Red",
        "serie": "versailles",
        "farge": "mørk burgunderrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "sterke stilker"
        ],
        "omtale": "Mørk burgunderrød pyntekorg foredlet for snitt, med sterke og rette stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/versailles-burgundy-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Versailles Burgundy Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "chenopodium-quinoa",
    "latinsk_navn": "Chenopodium quinoa",
    "navn": "Quinoa",
    "slekt": {
      "handle": "quinoa",
      "navn": "Quinoa",
      "latinsk_navn": "Chenopodium",
      "andre_navn": [
        "chenopodium",
        "goosefoot",
        "ugressmelde"
      ]
    },
    "familie": "Amaranthaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "spiselig"
    ],
    "hoyde_cm_min": 120,
    "hoyde_cm_max": 180,
    "planteavstand_cm": 25,
    "kulde": "halvhardfor",
    "omtale": "Ettårig kornplante fra Andes som dyrkes for de næringsrike frøene. Frøstandene er tette, kornete klaser som får sterke farger når frøene modner, og brukes som snittmateriale og bakerst i bedet. Unge blader kan spises i salat.",
    "dyrkerad": "Sås direkte på friland etter siste frost, ca. 0,5 cm dypt. Spirer innen to uker. Sett plantene ca. 25 cm fra hverandre til snitt, tettere om du vil høste unge blader. Vil ha veldrenert, moldrik jord og tåler tørke. Planten liker kjølige netter og tørt vær mot slutten; i for varme somre kan frøsettingen svikte. Høst frøstandene mens fargene ennå er klare.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "brightest-brilliant",
        "navn": "Brightest Brilliant",
        "fullt_navn": "Brightest Brilliant",
        "andre_navn": [
          "Brightest Brilliant Rainbow"
        ],
        "farge": "blanding av oransje, rosa, burgunder, hvitt og gult",
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod",
          "hvit",
          "gul",
          "gronn"
        ],
        "hoyde_cm_min": 120,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "blanding",
          "åpenpollinert"
        ],
        "omtale": "Frøblanding som gir planter med frøstander i mange farger: oransje, rosa, burgunder, rødt, hvitt, gult og grønt. Store, forgreinede planter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/chenopodium-quinoa/brightest-brilliant-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Brightest Brilliant",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cherry-vanilla",
        "navn": "Cherry Vanilla",
        "fullt_navn": "Cherry Vanilla",
        "farge": "rosa og kremhvit",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 120,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "åpenpollinert",
          "tidlig",
          "hvite frø"
        ],
        "omtale": "Lange, hengende frøstander i rosa og krem. Gir svært hvite frø og modner tidlig. Unge blader kan brukes i salat og frøene kokes som korn.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/chenopodium-quinoa/cherry-vanilla-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cherry Vanilla",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "digitalis-purpurea",
    "latinsk_navn": "Digitalis purpurea",
    "navn": "Revebjelle",
    "andre_navn": [
      "foxglove",
      "fingerbøl"
    ],
    "slekt": {
      "handle": "revebjelle",
      "navn": "Revebjelle",
      "latinsk_navn": "Digitalis",
      "andre_navn": [
        "digitalis",
        "foxglove"
      ]
    },
    "familie": "Plantaginaceae",
    "levetid": "toarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "planteavstand_cm": 30,
    "kulde": "hardfor",
    "omtale": "Toårig plante som lager bladrosett første år og høye aks med prikkete klokker andre år. Hele planten er giftig.",
    "dyrkerad": "Lysspirer: trykk frøet lett ned uten å dekke det. Spirer på 2–4 uker ved rundt 20 grader. Sås inne 10–12 uker før siste frost, prikles og plantes ut 30 cm fra hverandre når frostfaren er over. Kan også direktesås i mai–juni eller september–oktober. Klipp ned blomsterstilken før frøsetting for ny blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "camelot",
        "navn": "Camelot",
        "omtale": "F1-revebjeller laget for snitt som blomstrer første år uten kuldebehandling, med tette aks og blomster hele veien rundt stilken.",
        "foredler": "Syngenta Flowers"
      }
    ],
    "sorter": [
      {
        "handle": "camelot-lavender",
        "navn": "Lavender",
        "fullt_navn": "Camelot Lavender",
        "serie": "camelot",
        "andre_navn": [
          "F1 Camelot Lavender"
        ],
        "farge": "mild lavendel med vinrøde prikker i svelget",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "F1-hybrid",
          "blomstrer første år",
          "prikket svelg"
        ],
        "omtale": "Revebjelle med store lavendelfargede klokker med prikker i svelget, satt rundt hele stilken. Blomstrer første år, og etter at hovedstilken er høstet kommer 6–8 kortere sideskudd som passer i buketter. Kan leve som kortlivet staude i opptil tre år.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/digitalis-purpurea/camelot-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Camelot Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "delphinium-elatum",
    "latinsk_navn": "Delphinium elatum",
    "navn": "Ridderspore",
    "andre_navn": [
      "delphinium",
      "candle larkspur",
      "Delphinium x cultorum",
      "larkspur",
      "candle delphinium",
      "bee delphinium"
    ],
    "slekt": {
      "handle": "ridderspore",
      "navn": "Ridderspore",
      "latinsk_navn": "Delphinium",
      "andre_navn": [
        "delphinium"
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
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 75,
    "hoyde_cm_max": 180,
    "planteavstand_cm": 40,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "herdighet": "H5",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Flerårig ridderspore med tette spir av blå, lilla, rosa eller hvite blomster, ofte med en kontrastfarget «bie» i midten. Brukes i bed, krukke og som snittblomst, og trekker til seg bier og sommerfugler.",
    "dyrkerad": "Sås på overflaten av såjord og dekkes med et tynt lag vermikulitt. Spirer på rundt 14 dager ved 15–18 °C; Fleuroselect anbefaler 18 °C og høy luftfuktighet. Prikles i små potter og dyrkes kjølig, 10–15 °C. Plantes ut i mai med rundt 40 cm avstand. Skjerm skuddene mot snegler om våren og gi høye sorter støtte. Til snitt fylles den hule stilken med vann før den settes i vasen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "delphina",
        "navn": "Delphina",
        "omtale": "Genetisk kompakt, frøekte serie av Delphinium elatum, rundt 50 cm, med fylte blomster og kontrastfarget bie, som blomstrer første år uten kuldebehandling.",
        "foredler": "Syngenta Flowers"
      },
      {
        "handle": "guardian",
        "navn": "Guardian",
        "omtale": "F1-serie av Delphinium elatum med halvfylte blomster på høye spir, jevn og tidlig blomstring, laget for snitt og bed.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "pacific-giant",
        "navn": "Pacific Giant",
        "omtale": "Høye riddersporer med store, fylte blomster i kraftige aks."
      },
      {
        "handle": "magic-fountains",
        "navn": "Magic Fountains",
        "omtale": "Lave riddersporer på 75–90 cm med kraftige stengler som vanligvis klarer seg uten oppbinding, og som kan blomstre første år ved tidlig såing."
      }
    ],
    "sorter": [
      {
        "handle": "delphina-dark-blue",
        "navn": "Dark Blue",
        "fullt_navn": "Delphina Dark Blue",
        "serie": "delphina",
        "andre_navn": [
          "Delphina Dark Blue Black Bee"
        ],
        "farge": "mørkeblå med svart bie",
        "fargegrupper": [
          "bla"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "blomstrer første år",
          "kompakt",
          "frøekte"
        ],
        "omtale": "Fylte blomster i mørkeblå med svart bie i midten, på en lav og forgreinet plante som ikke trenger toppes. Passer i krukke og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/delphina-dark-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delphina Dark Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "delphina-light-blue",
        "navn": "Light Blue",
        "fullt_navn": "Delphina Light Blue",
        "serie": "delphina",
        "andre_navn": [
          "Delphina Light Blue White Bee"
        ],
        "farge": "lyseblå med hvit bie",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "blomstrer første år",
          "kompakt",
          "frøekte"
        ],
        "omtale": "Fylte blomster i lyseblå med hvit bie i midten, på en lav og forgreinet plante som ikke trenger toppes. Passer i krukke og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/delphina-light-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delphina Light Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "delphina-rose",
        "navn": "Rose",
        "fullt_navn": "Delphina Rose",
        "serie": "delphina",
        "andre_navn": [
          "Delphina Rose White Bee"
        ],
        "farge": "rosenrosa med hvit bie",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "blomstrer første år",
          "kompakt",
          "frøekte"
        ],
        "omtale": "Fylte blomster i rosenrosa med hvit bie i midten, på en lav og forgreinet plante som ikke trenger toppes. Passer i krukke og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/delphina-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delphina Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "delphina-violet-blue",
        "navn": "Violet Blue",
        "fullt_navn": "Delphina Violet Blue",
        "serie": "delphina",
        "farge": "fiolettblå med hvit bie",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "blomstrer første år",
          "kompakt",
          "frøekte"
        ],
        "omtale": "Fylte blomster i fiolettblå med hvit bie i midten, på en lav og forgreinet plante som ikke trenger toppes. Passer i krukke og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/delphina-violet-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delphina Violet Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "delphina-white",
        "navn": "White",
        "fullt_navn": "Delphina White",
        "serie": "delphina",
        "andre_navn": [
          "Delphina White Black Bee"
        ],
        "farge": "hvit med svart bie",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "fylt",
          "blomstrer første år",
          "kompakt",
          "frøekte"
        ],
        "omtale": "Fylte blomster i hvit med svart bie i midten, på en lav og forgreinet plante som ikke trenger toppes. Passer i krukke og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/delphina-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Delphina White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "guardian-blue",
        "navn": "Blue",
        "fullt_navn": "Guardian Blue",
        "serie": "guardian",
        "farge": "klar blå med hvit bie",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 101,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "F1-hybrid",
          "halvfylt",
          "tidlig",
          "blomstrer første år"
        ],
        "omtale": "Høye, tette spir med halvfylte, klart blå blomster med hvit bie. Blomstrer tidlig, fra sen vår til forsommer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/guardian-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Guardian Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "guardian-lavender",
        "navn": "Lavender",
        "fullt_navn": "Guardian Lavender",
        "serie": "guardian",
        "farge": "lys lavendelblå med hvit bie",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "F1-hybrid",
          "halvfylt",
          "tidlig",
          "blomstrer første år"
        ],
        "omtale": "Høye spir med halvfylte, myke lavendelblå blomster med hvit bie, tett plassert på sterke, slanke stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/guardian-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Guardian Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "guardian-white",
        "navn": "White",
        "fullt_navn": "Guardian White",
        "serie": "guardian",
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "F1-hybrid",
          "halvfylt",
          "tidlig",
          "blomstrer første år"
        ],
        "omtale": "Rene hvite spir med tettsittende halvfylte blomster på sterke stengler. Johnny's beskriver fargen som litt mer elfenben og grønn mens knoppene åpner seg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/guardian-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Guardian White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "astolat",
        "navn": "Astolat",
        "fullt_navn": "Astolat",
        "serie": "pacific-giant",
        "andre_navn": [
          "Pacific Giant Astolat",
          "Pacific Giants Astolat"
        ],
        "farge": "dempet rosalilla med mørk midte",
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "halvfylt"
        ],
        "omtale": "Høy ridderspore med store blomster i dempet rosalilla og mørk bie. Gir stor avling av lange, kraftige stengler og trenger oppbinding. Dyrket som ettårig blir den lavere, rundt en meter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/astolat-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Astolat",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cherry-blossom-white-bee",
        "navn": "Cherry Blossom White Bee",
        "fullt_navn": "Cherry Blossom White Bee",
        "serie": "magic-fountains",
        "andre_navn": [
          "Magic Fountains Cherry Blossom",
          "Magic Fountains Cherry Blossom White Bee"
        ],
        "farge": "lys, dempet rosa med hvit bie",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "halvfylt",
          "hvit bie",
          "lav"
        ],
        "omtale": "Lav ridderspore med tette aks av store, halvfylte blomster i lys kirsebærblomstrosa med hvit midte. Kraftige stengler gjør den lett å håndtere i bed og buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/cherry-blossom-white-bee-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cherry Blossom White Bee",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "mini-stars-mixed",
        "navn": "Mini Stars Mixed",
        "fullt_navn": "Mini Stars Mixed",
        "andre_navn": [
          "New Zealand Mini Stars",
          "Mini Stars"
        ],
        "farge": "blanding av blått, lilla, mauve, rosa og krem",
        "fargegrupper": [
          "bla",
          "lilla",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "blanding",
          "lav",
          "kompakt"
        ],
        "omtale": "Frøblanding av lave, kompakte riddersporer i blått, lilla, mauve, rosa og krem, noen med kontrastfarget bie og noen ensfargede. Kraftige stengler som passer i små hager, krukker og til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/mini-stars-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mini Stars Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "delphinium-grandiflorum",
    "latinsk_navn": "Delphinium grandiflorum",
    "andre_navn": [
      "kinesisk ridderspore",
      "Chinese delphinium",
      "dwarf delphinium",
      "Delphinium grandiflorum f. compactum"
    ],
    "slekt": {
      "handle": "ridderspore",
      "navn": "Ridderspore",
      "latinsk_navn": "Delphinium",
      "andre_navn": [
        "delphinium",
        "larkspur"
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
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 50,
    "planteavstand_cm": 40,
    "herdighet": "H5",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Lav, kortlivet ridderspore med slanke, forgreinede stengler og åpne, enkle blomster spredt langs stilken. Passer foran i bed, i krukker og som luftig svever i buketter.",
    "dyrkerad": "Sås inne tidlig på våren for blomstring første år. Så på overflaten og dekk lett; FloraMuse oppgir spiring på 14–28 dager ved 22 grader eller mer, SeedScape 10–20 dager ved 18–21 grader og dårligere spiring over 25 grader. Planteavstand 40–50 cm i sol og næringsrik, veldrenert jord. Trenger vanligvis ikke oppbinding. Fjern avblomstrede stengler for ny blomstring. Beskytt mot snegler om våren.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "rose-butterfly",
        "navn": "Rose Butterfly",
        "fullt_navn": "Rose Butterfly",
        "farge": "lys blushrosa med lyst øye",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "enkel blomst",
          "lav",
          "forgreinet"
        ],
        "omtale": "Lav og luftig ridderspore med åpne, enkle blomster i myk lyserosa med lyst øye på forgreinede stilker. Fungerer som svever i buketter og passer i krukker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-grandiflorum/rose-butterfly-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rose Butterfly",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "delphinium-x-belladonna",
    "latinsk_navn": "Delphinium x belladonna",
    "andre_navn": [
      "Belladonna-ridderspore",
      "belladonna delphinium",
      "Delphinium Belladonna Group"
    ],
    "slekt": {
      "handle": "ridderspore",
      "navn": "Ridderspore",
      "latinsk_navn": "Delphinium",
      "andre_navn": [
        "delphinium",
        "larkspur"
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
    "hoyde_cm_min": 100,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 30,
    "blomstring_fra": 5,
    "blomstring_til": 7,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Godt forgreinet ridderspore med lange, slanke stengler og luftige, åpne blomsterklaser i stedet for tette aks. Blomstrer første år fra frø og brukes mye til snitt og i staudebed. Hele planten er giftig.",
    "dyrkerad": "Sås inne 10–16 uker før utplanting; dekk frøet lett. Spirer på 10–20 dager ved 18–21 grader. Flytt over i større potter 6–8 uker etter spiring, herd og plant ut etter siste frost, om lag 30 cm fra hverandre. Trenger støtte. Veldrenert, næringsrik og gjerne litt kalkrik jord. Høst når en fjerdedel til en tredjedel av blomstene på stilken er åpne, og sett rett i vann. Skjæres den ned etter første blomstring, kommer ny blomstring sent på sommeren. Kortlivet staude, ofte dyrket som ettårig.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "clivedon-beauty",
        "navn": "Clivedon Beauty",
        "fullt_navn": "Clivedon Beauty",
        "andre_navn": [
          "Cliveden Beauty"
        ],
        "farge": "himmelblå",
        "fargegrupper": [
          "bla"
        ],
        "egenskaper": [
          "blomstrer første år"
        ],
        "omtale": "Belladonna-ridderspore med luftige, himmelblå blomster på lange, slanke og forgreinede stengler. Gir et lett uttrykk i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-x-belladonna/clivedon-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Clivedon Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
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
      "sol"
    ],
    "planteavstand_cm": 30,
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Lettdyrket ettårig kurvplante med gule, oransje eller kremfargede blomster. Kronbladene er spiselige, og planten brukes i bed, krukker og som snittblomst.",
    "dyrkerad": "Kan direktesås om våren eller høsten, eller forsås inne 4–5 uker før utplanting. Spirer på 7–14 dager ved 15–20 grader; frøet dekkes. Tynn til ca. 30 cm. Plukk visne blomster for lengre blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "alpha",
        "navn": "Alpha",
        "fullt_navn": "Alpha",
        "farge": "klar, lys oransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "omtale": "Klart lysende oransje blomster. Fylt eller enkel er ikke oppgitt i kilden.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/alpha-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alpha",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ],
        "egenskaper": []
      },
      {
        "handle": "cantaloupe",
        "navn": "Cantaloupe",
        "fullt_navn": "Cantaloupe",
        "farge": "kremhvit og aprikosrosa",
        "fargegrupper": [
          "hvit",
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "blanding",
          "opprett vekst"
        ],
        "omtale": "Frøblanding med kremhvite og aprikosrosa blomster på opprette planter som egner seg til snitt og krukker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/cantaloupe-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cantaloupe",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "fruit-burst-mixed",
        "navn": "Fruit Burst Mixed",
        "fullt_navn": "Fruit Burst Mixed",
        "farge": "mørk oransje, krem og aprikos",
        "fargegrupper": [
          "oransje",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "fylt"
        ],
        "omtale": "Frøblanding med fylte blomster i mørk oransje, krem og aprikos. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/fruit-burst-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fruit Burst Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "neon",
        "navn": "Neon",
        "fullt_navn": "Neon",
        "farge": "dyp oransje med burgunder kant",
        "fargegrupper": [
          "oransje",
          "rod"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Svært fylte blomster med tettsittende dyporansje kronblad som har burgunderrøde kanter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/neon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Neon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pygme-buff",
        "navn": "Pygme Buff",
        "fullt_navn": "Pygme Buff",
        "andre_navn": [
          "Pygmy Buff",
          "Buff Pygmy"
        ],
        "farge": "aprikos- og bronsebeige, kobberrød bakside",
        "fargegrupper": [
          "oransje",
          "brun"
        ],
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 35,
        "egenskaper": [
          "halvfylt",
          "fylt",
          "kompakt",
          "rødlig bakside"
        ],
        "omtale": "Lav, tett ringblomst med halvfylte til fylte blomster i dempede bronse- og aprikostoner. Baksiden av kronbladene er mørkere og mer rødlig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/pygme-buff-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pygme Buff",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sherbet-fizz",
        "navn": "Sherbet Fizz",
        "fullt_navn": "Sherbet Fizz",
        "farge": "beige (buff) med mørkerød bakside",
        "fargegrupper": [
          "oransje",
          "brun"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "rødlig bakside"
        ],
        "omtale": "Uvanlige beige kronblad med mørkerød bakside. Kilden sier ikke om blomsten er enkel eller fylt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/calendula-officinalis/sherbet-fizz-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sherbet Fizz",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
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
      "brown-eyed susan",
      "black-eyed susan"
    ],
    "slekt": {
      "handle": "rudbeckia",
      "navn": "Rudbeckia",
      "latinsk_navn": "Rudbeckia"
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 122,
    "hoyde_cm_max": 152,
    "blomstring_fra": 7,
    "blomstring_til": 11,
    "omtale": "Staude med mange små gule kurvblomster med mørk midte på greinete stengler med lite blad. Brukes som fyllblomst i buketter.",
    "dyrkerad": "Forsås inne februar–april, dekkes med et tynt lag vermikulitt. Spirer på 10–14 dager ved ca. 20 grader. Spirer de ikke etter 3–4 uker, sett brettet 4 uker i kjøleskap og deretter tilbake i varmen. Prikles i 9 cm potter og plantes ut etter siste frost, i sol og godt drenert jord.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "golden-delight",
        "navn": "Golden Delight",
        "fullt_navn": "Golden Delight",
        "andre_navn": [
          "Rudbeckia triloba Golden Delight"
        ],
        "farge": "klar gul med liten svart midte",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 106,
        "hoyde_cm_max": 152,
        "egenskaper": [
          "mørk midte",
          "forgreinet"
        ],
        "omtale": "Klar gule blomster på 4–6 cm med en liten svart midte, på greinete stengler med få blad.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-triloba/golden-delight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Golden Delight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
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
      "bakkeryllik",
      "milfoil"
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
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Staude med flate skjermer av små blomster over fint delte, fjærlignende blader. Nøysom og tørketålende, god til snitt og tørking, og mye besøkt av insekter.",
    "dyrkerad": "Lysspirer: så på overflaten uten å dekke, eller med et tynt lag vermikulitt. Spirer på ca. 7 dager ved 15-20 grader. Så innendørs, prikle og plant ut etter 4-5 uker når frostfaren er over, etter herding. Planteavstand ca. 25 cm (Plants of Distinction sier 45 cm). Krever ingen kuldebehandling. Høst når skjermen er helt utsprunget og pollen synes; høstet i knopp faller den sammen. Del plantene hvert 3.-4. år.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "flowerburst",
        "navn": "Flowerburst",
        "omtale": "Ryllikserie fra frø som blomstrer første år, solgt i fargeblandinger som Red Shades og Fruitbowl.",
        "foredler": "Takii"
      }
    ],
    "sorter": [
      {
        "handle": "cassis",
        "navn": "Cassis",
        "fullt_navn": "Cassis",
        "farge": "kirsebærrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blomstrer første år"
        ],
        "omtale": "Kirsebærrøde skjermer over grågrønne, fjærlignende blader. Gir god blomstring allerede første året fra frø.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-millefolium/cassis-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cassis",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "colorado",
        "navn": "Colorado",
        "fullt_navn": "Colorado",
        "andre_navn": [
          "Colorado Mixed"
        ],
        "farge": "blanding av rosa, gult, aprikos, terrakotta, rødt og hvitt",
        "fargegrupper": [
          "rosa",
          "gul",
          "oransje",
          "rod",
          "brun",
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "blomstrer første år"
        ],
        "omtale": "Frøblanding med lys og mørk rosa, gult, aprikos og terrakotta, og ifølge britisk forhandler også rødt, rust, beige og hvitt. Fin som fyll i buketter og til tørking. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-millefolium/colorado-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colorado",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "flowerburst-red",
        "navn": "Red",
        "fullt_navn": "Flowerburst Red",
        "serie": "flowerburst",
        "andre_navn": [
          "Flowerburst Red Shades"
        ],
        "farge": "blanding av ceriserosa, rødt, karmosin, mørk rosa og lilla",
        "fargegrupper": [
          "rosa",
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "blomstrer første år",
          "F2",
          "duft"
        ],
        "omtale": "Frøblanding i ceriserosa, rødt, karmosin og mørk rosa med innslag av pastell og lilla. Blomstrer første år fra frø. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-millefolium/flowerburst-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Flowerburst Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-501-540",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
