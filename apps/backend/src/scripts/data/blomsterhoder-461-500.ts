import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-461-500»: 40 sorter i 10 arter, til legg-inn-blomsterhoder-461-500.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-461-500.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "cosmos-bipinnatus",
    "latinsk_navn": "Cosmos bipinnatus",
    "navn": "Pyntekorg",
    "andre_navn": [
      "cosmos",
      "garden cosmos",
      "Mexican aster",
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
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 25,
    "kulde": "varmekjaer",
    "omtale": "Ettårig sommerblomst med fint fliket bladverk og skålformede blomster på lange stilker. Mye brukt i bed og til snitt.",
    "dyrkerad": "Forkultiver tidlig på våren i brett eller pluggbrett, dekk med ca. 5 mm jord. Spirer på 14 til 21 dager ved 15 til 20 °C, lyst og varmt. Prikles i potter ved ca. 10 cm høyde og plantes ut i full sol etter siste frost. Høye sorter trenger støtte; nedvisne blomster fjernes for lang blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "cupcakes",
        "navn": "Cupcakes"
      },
      {
        "handle": "collarette",
        "navn": "Collarette",
        "omtale": "Pyntekorg med en krage av små kronblad rundt midten, solgt som blanding og i hvitt."
      }
    ],
    "sorter": [
      {
        "handle": "afternoon-white",
        "navn": "Afternoon White",
        "fullt_navn": "Afternoon White",
        "farge": "ren hvit med gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "enkel blomst",
          "tetraploid",
          "tidlig",
          "stor blomst"
        ],
        "omtale": "Enkel, ren hvit blomst med klar gul midte, 5 til 10 cm bred. Tetraploid sort foredlet for snitt, med kraftige, rette stilker. Gir færre blomster enn vanlig pyntekorg, men bedre stilk- og blomsterkvalitet.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/afternoon-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Afternoon White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "antiquity",
        "navn": "Antiquity",
        "fullt_navn": "Antiquity",
        "farge": "burgunder som blekner til laks og bronse",
        "fargegrupper": [
          "rod",
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "enkel blomst",
          "fargeskifte",
          "lav",
          "tidlig"
        ],
        "omtale": "Enkel blomst som åpner seg burgunderrød og går over i lakserosa og bronse etter hvert, så planten har flere fargetoner samtidig. Lav, buskete sort som blomstrer tidlig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/antiquity-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Antiquity",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "collarette-improved-mix",
        "navn": "Improved Mix",
        "fullt_navn": "Collarette Improved Mix",
        "serie": "collarette",
        "farge": "rosa og hvite toner med krage",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "krage",
          "halvfylt"
        ],
        "omtale": "Frøblanding i rosa og hvite toner. Midten har en dusk av små kronblad som gir et halvfylt kragepreg. God både i bed og til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/collarette-improved-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Collarette Improved Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "collarette-white",
        "navn": "White",
        "fullt_navn": "Collarette White",
        "serie": "collarette",
        "farge": "ren hvit med krage",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 107,
        "egenskaper": [
          "krage",
          "halvfylt",
          "fylt"
        ],
        "omtale": "Hvit fargevariant av Collarette, som ifølge forhandleren gir flere fylte og halvfylte blomster enn de andre fargene. Fin alene i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/collarette-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Collarette White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cotton-candy-mixed",
        "navn": "Cotton Candy Mixed",
        "fullt_navn": "Cotton Candy Mixed",
        "andre_navn": [
          "Cotton Candy Mix"
        ],
        "farge": "lys gul, aprikos med rosa ring og terrakotta",
        "fargegrupper": [
          "gul",
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "blanding",
          "enkel blomst"
        ],
        "omtale": "Frøblanding av tre sorter: Apricotta, Xanthos og Xsenia. Fargene går fra blek gul via aprikos og fersken med rosa midtring til terrakottaoransje. Lange stilker til buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/cotton-candy-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cotton Candy Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cupcakes-mixed",
        "navn": "Mixed",
        "fullt_navn": "Cupcakes Mixed",
        "serie": "cupcakes",
        "farge": "hvit, blekrosa og rosenrosa",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "blanding",
          "skålform",
          "sammenvokste kronblad"
        ],
        "omtale": "Frøblanding i hvitt, blekrosa og rosenrosa. Kronbladene er vokst sammen til en riflet, begerformet skål. Høye, luftige planter som blomstrer hele sommeren. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/cupcakes-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cupcakes Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dolly-daydream-mix",
        "navn": "Dolly Daydream Mix",
        "fullt_navn": "Dolly Daydream Mix",
        "farge": "rosa, hvit og blekrosa",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "blanding",
          "fylt",
          "halvfylt",
          "enkel blomst"
        ],
        "omtale": "Frøblanding med fylte, halvfylte og enkle blomster i rosa, hvitt og blekrosa. Kraftige stilker til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/dolly-daydream-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dolly Daydream Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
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
      "pollinator",
      "spiselig"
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
    "omtale": "Ettårig snittblomst med tette blomsteraks på stive stilker. Finnes med klassiske lukkede blomster og med fylte, åpne azaleablomster. Sortene deles i blomstringsgrupper 1–4 etter hvor mye lys og varme de trenger.",
    "dyrkerad": "Så innendørs 6–10 uker før utplanting på overflaten av fuktig såjord; frøet er lysspirende og dekkes ikke, men et tynt lag vermikulitt holder på fuktigheten. Spirer på 1–2 uker ved om lag 20 °C. Prikles når spirene kan håndteres, herdes og plantes ut med 25–30 cm avstand; tåler et lett frostblaff. Toppes for flere, kortere stilker eller la hovedskuddet stå for én lang stilk. Kan trenge støtte. Høstes når en tredjedel av blomstene på akset er åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "madame-butterfly",
        "navn": "Madame Butterfly"
      },
      {
        "handle": "potomac",
        "navn": "Potomac",
        "omtale": "Høy snittserie med sterke stengler for varm midtsommer, blomstringsgruppe 3–4.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "opus",
        "navn": "Opus",
        "omtale": "Høy snittløvemunn i gruppe 3–4 for sommerblomstring under lange, varme dager.",
        "foredler": "Syngenta Flowers (Goldsmith Seeds)"
      },
      {
        "handle": "overture",
        "navn": "Overture",
        "omtale": "Høy snittløvemunn i gruppe 2 som blomstrer under korte, kjølige dager, til vår og høst.",
        "foredler": "Syngenta Flowers (Goldsmith Seeds)"
      },
      {
        "handle": "orleans",
        "navn": "Orleans",
        "omtale": "Snittløvemunn i gruppe 3–4 for mye lys og lange dager, med jevn blomstring om sommeren.",
        "foredler": "Evanthia"
      },
      {
        "handle": "snapstar",
        "navn": "Snapstar"
      },
      {
        "handle": "toulon",
        "navn": "Toulon",
        "omtale": "Snittserie i gruppe IV–V for høye temperaturer og sterkt lys, med blomstring gjennom sommeren.",
        "foredler": "Evanthia"
      }
    ],
    "sorter": [
      {
        "handle": "madame-butterfly-cherry-bronze",
        "navn": "Cherry Bronze",
        "fullt_navn": "Madame Butterfly Cherry Bronze",
        "serie": "madame-butterfly",
        "farge": "rosa korall og aprikos med varme bronsetoner",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleablomstret",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Fylte, åpne blomster av azaleatypen i rosa korall og aprikos, med mer rosa i seg enn Madame Butterfly Bronze. Gir fyldige, myke aks til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-cherry-bronze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Cherry Bronze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "madame-butterfly-miks",
        "navn": "miks",
        "fullt_navn": "Madame Butterfly miks",
        "serie": "madame-butterfly",
        "andre_navn": [
          "Madame Butterfly F1 Mixed",
          "Double Madame Butterfly Mixed",
          "Madame Butterfly Mixed"
        ],
        "farge": "blanding av sitrongul, hvit, rosa og kobber",
        "fargegrupper": [
          "gul",
          "hvit",
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleablomstret",
          "blanding",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Frøblanding av hele Madame Butterfly-serien, med fylte azaleablomster i sitrongult, hvitt, rosa og kobber. Plants of Distinction sier blandingen er fargebalansert; FloraMuse nevner også krem og bronse. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-miks-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly miks",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "madame-butterfly-red",
        "navn": "Red",
        "fullt_navn": "Madame Butterfly Red",
        "serie": "madame-butterfly",
        "farge": "dyp karmosinrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleablomstret",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Fylte, åpne blomster i dyp, mettet rødt på lange, kraftige aks. Fin sammen med andre mørke og varme farger.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "opus-polar-ice",
        "navn": "Polar Ice",
        "fullt_navn": "Opus Polar Ice",
        "serie": "opus",
        "farge": "rent hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "sterke stilker",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Rent hvite, enkle løvemunnblomster uten flekker på svært sterke stilker. En sort for snitt og binderi.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/opus-polar-ice-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Opus Polar Ice",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "opus-red-beauty",
        "navn": "Red Beauty",
        "fullt_navn": "Opus Red Beauty",
        "serie": "opus",
        "farge": "klar, skinnende rød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "svak duft",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Klart røde, tettsittende blomster med vide «munner». Butikken nevner en svak duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/opus-red-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Opus Red Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "orleans-orange",
        "navn": "Orange",
        "fullt_navn": "Orleans Orange",
        "serie": "orleans",
        "farge": "sevillaoransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Sterkt oransje blomster på kraftige snittstilker. Tidligere solgt i Costa-serien.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/orleans-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Orleans Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "overture-deep-orange",
        "navn": "Deep Orange",
        "fullt_navn": "Overture Deep Orange",
        "serie": "overture",
        "farge": "dyp sevillaoransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2",
          "kjølig dyrking"
        ],
        "omtale": "Dypt oransje løvemunn som trives i kjølig vær, til tidlig vår eller, i ly, utover høsten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/overture-deep-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Overture Deep Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-cherry-rose",
        "navn": "Cherry Rose",
        "fullt_navn": "Potomac Cherry Rose",
        "serie": "potomac",
        "farge": "mettet bringebærrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Klassiske løvemunnblomster i kraftig bringebær- til godterirosa, tett samlet i aks på lange, sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-cherry-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Cherry Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-crimson",
        "navn": "Crimson",
        "fullt_navn": "Potomac Crimson",
        "serie": "potomac",
        "farge": "mørk, fløyelsaktig karmosinrød",
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Mørke, fløyelsaktige karmosinrøde blomster på sterke snittstilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-crimson-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Crimson",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-dark-orange",
        "navn": "Dark Orange",
        "fullt_navn": "Potomac Dark Orange",
        "serie": "potomac",
        "farge": "dyp, dempet oransje med rusttoner",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "sommersort"
        ],
        "omtale": "Klassiske løvemunnblomster i dyp, dempet oransje med varme rusttoner. Særlig fin fra sensommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-dark-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Dark Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-dark-pink",
        "navn": "Dark Pink",
        "fullt_navn": "Potomac Dark Pink",
        "serie": "potomac",
        "farge": "mørk rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Mørk rosa løvemunn på lange, sterke stengler. Laget for snitt, men passer også i bedet.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-dark-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Dark Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-early-sunrise-mix",
        "navn": "Early Sunrise Mix",
        "fullt_navn": "Potomac Early Sunrise Mix",
        "serie": "potomac",
        "andre_navn": [
          "Early Sunrise Mix",
          "Johnny's Early Sunrise Mix"
        ],
        "farge": "fersken, aprikos, mykt gult, oransje og varmt rosa",
        "fargegrupper": [
          "oransje",
          "rosa",
          "gul"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "tidlig",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Frøblanding i varme soloppgangsfarger: fersken, aprikos, mykt gult, oransje og varmt rosa. Noen blomster har flere nyanser i samme blomst. Blomstrer litt tidligere enn mange andre snittløvemunn. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-early-sunrise-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Early Sunrise Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-forest-berries",
        "navn": "Forest Berries",
        "fullt_navn": "Potomac Forest Berries",
        "serie": "potomac",
        "farge": "kirsebærrosa, karmosinrødt, klar rosa og lyserosa",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Frøblanding i bærtoner: kirsebærrosa, karmosinrødt og klar rosa, lettet opp med lyserosa. Lange, rette aks til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-forest-berries-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Forest Berries",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-ivory",
        "navn": "Ivory",
        "fullt_navn": "Potomac Ivory",
        "serie": "potomac",
        "andre_navn": [
          "Potomac Ivory White"
        ],
        "farge": "elfenbenshvit med svakt sitrongult svelg",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Krem- til elfenbenshvit løvemunn med et svakt sitrongult svelg. Kraftig vekst, sterke stengler og godt vaseliv; en nøytral farge som er lett å bruke i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-ivory-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Ivory",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-lavender",
        "navn": "Lavender",
        "fullt_navn": "Potomac Lavender",
        "serie": "potomac",
        "farge": "kjølig rosafiolett, lys rødlilla",
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Kjølig rosa med blått i, nærmere lys rødlilla enn lavendel. Tette aks på lange, sterke stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-lavender-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Lavender",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-orange",
        "navn": "Orange",
        "fullt_navn": "Potomac Orange",
        "serie": "potomac",
        "farge": "klar koralloransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Klar koralloransje løvemunn til snitt og binderi.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-royal",
        "navn": "Royal",
        "fullt_navn": "Potomac Royal",
        "serie": "potomac",
        "farge": "dyp rødlilla mot burgunder",
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Dyp rødlilla til burgunder løvemunn med tette aks på lange, sterke stengler. God snittsort med langt vaseliv.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-royal-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Royal",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "snapstar-pink",
        "navn": "Pink",
        "fullt_navn": "Snapstar Pink",
        "serie": "snapstar",
        "farge": "fondantrosa med varme kremtoner",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 107,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleablomstret"
        ],
        "omtale": "Fylte, asaleablomstrede blomster i fondantrosa med varme kremtoner, på svært sterke stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/snapstar-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snapstar Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "snapstar-white",
        "navn": "White",
        "fullt_navn": "Snapstar White",
        "serie": "snapstar",
        "farge": "ren hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 107,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "azaleablomstret"
        ],
        "omtale": "Fylte, asaleablomstrede blomster i ren hvit på svært sterke stengler. Lange aks til buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/snapstar-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snapstar White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "toulon-velvet",
        "navn": "Velvet",
        "fullt_navn": "Toulon Velvet",
        "serie": "toulon",
        "andre_navn": [
          "Costa Summer Velvet",
          "Toulon Velvet IV"
        ],
        "farge": "mørk burgunderrød, fløyelsaktig rødlilla",
        "fargegrupper": [
          "rod",
          "lilla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 4–5",
          "tåler varme"
        ],
        "omtale": "Mørk burgunderrød til rødlilla løvemunn med fløyelspreg og stive stengler. Tåler høye temperaturer og sterkt lys, og blomstrer gjennom sommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/toulon-velvet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Toulon Velvet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "atriplex-hortensis",
    "latinsk_navn": "Atriplex hortensis",
    "navn": "Hagemelde",
    "andre_navn": [
      "garden orache",
      "orach",
      "atriplex",
      "melde",
      "mountain spinach"
    ],
    "slekt": {
      "handle": "melde",
      "navn": "Melde",
      "latinsk_navn": "Atriplex",
      "andre_navn": [
        "atriplex",
        "orache",
        "tangmelde"
      ]
    },
    "familie": "Amaranthaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "spiselig"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 150,
    "hoyde_cm_max": 250,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "omtale": "Høy, opprett ettårig plante med hjerteformede blad som ofte er rødfarget. Bladene kan brukes som spinat. Til snitt dyrkes den for de lange stilkene med tette rekker av små, papirtynne frøskall, som gir luftig fyll i buketter.",
    "dyrkerad": "Så direkte ute i mars til mai, rett på overflaten med bare et tynt drys jord over. Spirer på to til tre uker ved 15–18 °C. Tynn til 30 cm avstand. Gi en solrik plass i veldrenert jord, gjerne i le for kald vind, og vann i tørkeperioder så den ikke går for tidlig i frø. Høye planter kan trenge støtte. Frøser seg lett, så fjern frøstandene om høsten hvis du ikke vil ha nye planter neste år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "green-plumes",
        "navn": "Green Plumes",
        "fullt_navn": "Green Plumes",
        "farge": "smaragdgrønne frøstander",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "frøstander",
          "fyllgrønt"
        ],
        "omtale": "Smaragdgrønne, fjærlignende frøstander på lange og kraftige stilker, med små og papirtynne frøskall. Gir et grønt fyll i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/atriplex-hortensis/green-plumes-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Green Plumes",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ruby-gold",
        "navn": "Ruby Gold",
        "fullt_navn": "Ruby Gold",
        "farge": "rubinrøde og gylne frøstander på tranebærrøde stilker",
        "fargegrupper": [
          "rod",
          "gul"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 210,
        "egenskaper": [
          "frøstander",
          "farget stilk"
        ],
        "omtale": "Syregrønt bladverk på tranebærrøde stilker, og frøstander i rubinrødt og gull når de er modne. Unge stilker kan brukes i buketter tidlig i sesongen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/atriplex-hortensis/ruby-gold-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ruby Gold",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "potentilla-nepalensis",
    "latinsk_navn": "Potentilla nepalensis",
    "navn": "Nepalmure",
    "andre_navn": [
      "nepal cinquefoil",
      "cinquefoil",
      "potentilla",
      "mure"
    ],
    "slekt": {
      "handle": "mure",
      "navn": "Mure",
      "latinsk_navn": "Potentilla",
      "andre_navn": [
        "potentilla",
        "cinquefoil"
      ]
    },
    "familie": "Rosaceae",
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
    "hoyde_cm_max": 50,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "herdighet": "H5",
    "kulde": "hardfor",
    "omtale": "Staude som danner brede tuer med små, åpne og femdelte blomster på luftige, forgrenede stilker. Blomstene minner om jordbærblomster. Brukes som lett fyll i naturlige buketter og besøkes av bier og andre insekter.",
    "dyrkerad": "Så inne tidlig om våren for blomstring samme år. Frøene er lysspirere og dekkes bare med et svært tynt lag vermikulitt eller finsiktet jord; hold fuktig under plast til spirene viser seg. Spiringen kan være langsom og ujevn, så gi brettet tid. Prikle i egne potter, herd og plant ut etter frostfaren med ca. 30 cm avstand, i sol til halvskygge og veldrenert jord. Trenger vanligvis ikke oppbinding og skal ikke toppes. Høst mens blomstene er unge og har sterkest farge.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "miss-willmott",
        "navn": "Miss Willmott",
        "fullt_navn": "Miss Willmott",
        "andre_navn": [
          "Miss Wilmott"
        ],
        "farge": "rosa med mørk midte, nesten røde knopper",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "åpen blomst"
        ],
        "omtale": "Små rosa blomster med mørk midte på luftige stilker. Knoppene er nesten røde og blomstene lysner med alderen, så samme stilk viser flere nyanser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/potentilla-nepalensis/miss-willmott-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Miss Willmott",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "roxana",
        "navn": "Roxana",
        "fullt_navn": "Roxana",
        "farge": "korallrød, mursteinsrød og rosa med mørk midte",
        "fargegrupper": [
          "rod",
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "åpen blomst"
        ],
        "omtale": "Åpne blomster i varme korall- og mursteinsrøde toner med mørkere midte. Fargen varierer mellom blomstene og blir lysere og mer rosa når de eldes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/potentilla-nepalensis/roxana-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Roxana",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "nigella-damascena",
    "latinsk_navn": "Nigella damascena",
    "navn": "Jomfruen i det grønne",
    "andre_navn": [
      "love-in-a-mist",
      "nigella"
    ],
    "slekt": {
      "handle": "nigella",
      "navn": "Nigella",
      "latinsk_navn": "Nigella"
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "dyrkerad": "Så direkte der den skal stå, i sol og veldrenert jord; den liker dårlig at røttene forstyrres. Dekk frøene lett og hold jorda fuktig til de spirer. Tynn tidlig. Så gjerne en ny rad noen uker senere. Klipp blomster når de første har åpnet seg, og kapsler til tørking når de er faste og før de sprekker.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "miss-jekyll-rose",
        "navn": "Miss Jekyll Rose",
        "fullt_navn": "Miss Jekyll Rose",
        "farge": "kjølig rosa og nesten hvit",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "dekorative frøkapsler"
        ],
        "omtale": "Kjølig rosa og nesten hvite blomster over fint flikete blad, fulgt av oppblåste frøkapsler som kan tørkes.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nigella-damascena/miss-jekyll-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Miss Jekyll Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "thlaspi-arvense",
    "latinsk_navn": "Thlaspi arvense",
    "navn": "Vanlig pengeurt",
    "andre_navn": [
      "pengeurt",
      "field pennycress",
      "penny cress",
      "Thlaspi arvensis"
    ],
    "slekt": {
      "handle": "pengeurt",
      "navn": "Pengeurt",
      "latinsk_navn": "Thlaspi",
      "andre_navn": [
        "thlaspi",
        "pennycress"
      ]
    },
    "familie": "Brassicaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 100,
    "blomstring_fra": 5,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Ettårig plante i korsblomstfamilien med små hvite blomster og runde, flate skulper med brede vingekanter. Er vanlig som ugress i Norge. Til snitt brukes de forgrenede stilkene med grønne, myntlignende skulper som fyll, ferske eller tørket.",
    "dyrkerad": "Så direkte ute om høsten for kraftige planter: de danner en bladrosett som overvintrer og blomstrer og setter skulper sent på våren. Sådd om våren blir plantene mindre, uten rosett, men får likevel skulpene. Trives i sol eller halvskygge og næringsrik, veldrenert jord. Frøser seg lett, så luk bort uønskede småplanter.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "green-dragon",
        "navn": "Green Dragon",
        "fullt_navn": "Green Dragon",
        "farge": "eplegrønne skulper",
        "fargegrupper": [
          "gronn"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "frøstander",
          "tørking"
        ],
        "omtale": "Små eplegrønne, skiveformede skulper på lange, kraftige og forgrenede stilker. Brukes som fyll i buketter og kranser, ferske eller tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/thlaspi-arvense/green-dragon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Green Dragon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "leucanthemum-x-superbum",
    "latinsk_navn": "Leucanthemum x superbum",
    "navn": "Kjempekrage",
    "andre_navn": [
      "shasta daisy",
      "jätteprästkrage",
      "Leucanthemum superbum",
      "Chrysanthemum maximum",
      "kjempeprestekrage"
    ],
    "slekt": {
      "handle": "prestekrage",
      "navn": "Prestekrage",
      "latinsk_navn": "Leucanthemum",
      "andre_navn": [
        "leucanthemum",
        "prestekrageslekta"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 25,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 35,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "herdighet": "H7",
    "kulde": "hardfor",
    "omtale": "Opprett staude med mørkegrønne, sagtakkete blad og store hvite kurver med gul midte, opptil 10 cm brede. Det finnes sorter med enkle, halvfylte og fylte blomster. Brukes i staudebed og som holdbar snittblomst.",
    "dyrkerad": "Så inne om våren i fuktig, godt drenert jord og dekk frøene bare så vidt; de trenger lys for å spire. Spirer på 3–4 uker ved 13–16 grader; kommer de ikke, sett brettet kaldt (rundt 4 grader) i 2–4 uker og så varmt igjen. Prikle til 8 cm potter, herd og plant ut etter frostfaren, 30–40 cm fra hverandre, i sol og godt drenert jord som ikke blir våt om vinteren. Topping gir buskigere planter, og avskjæring forlenger blomstringen. Høst mens midten fortsatt er knudrete. Del plantene med noen års mellomrom.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "alaska",
        "navn": "Alaska",
        "fullt_navn": "Alaska",
        "farge": "hvit med gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "enkel blomst",
          "lange stilker"
        ],
        "omtale": "Storblomstret kjempekrage med enkle, hvite blomster med gul midte på lange stilker. Blomstene holder godt i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/leucanthemum-x-superbum/alaska-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alaska",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "brightside",
        "navn": "Brightside",
        "fullt_navn": "Brightside",
        "farge": "hvit med gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Store, hvite prestekrageblomster med gul midte på 60–80 cm lange stilker. En klassisk sort til staudebed og snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/leucanthemum-x-superbum/brightside-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Brightside",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "crazy-daisy",
        "navn": "Crazy Daisy",
        "fullt_navn": "Crazy Daisy",
        "farge": "snøhvit med lys gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt",
          "krusete kronblad"
        ],
        "omtale": "Fylt kjempekrage med smale, krusete hvite kronblad rundt en mykt gul midte, rundt 6 cm bred. Søkt av bier og sommerfugler og fin til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/leucanthemum-x-superbum/crazy-daisy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Crazy Daisy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "nicotiana-alata",
    "latinsk_navn": "Nicotiana alata",
    "navn": "Vingetobakk",
    "andre_navn": [
      "prydtobakk",
      "flowering tobacco",
      "tobacco plant",
      "jasmine tobacco"
    ],
    "slekt": {
      "handle": "prydtobakk",
      "navn": "Prydtobakk",
      "latinsk_navn": "Nicotiana",
      "andre_navn": [
        "nicotiana",
        "tobakkslekta",
        "tobakk"
      ]
    },
    "familie": "Solanaceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig prydtobakk med trompetformede blomster som åpner seg i en stjerne eller klokke i enden. Mange sorter dufter, særlig om kvelden, og trekker til seg nattsvermere. Gir et luftig preg i bed, krukker og buketter, og tåler noe skygge.",
    "dyrkerad": "Så inne 6–8 uker før siste frost. Frøene er svært små og lysspirende, så strø dem på overflaten og dekk høyst med et tynt lag vermikulitt. Spirer på 10–21 dager ved 18–22 grader. Prikle når småplantene kan håndteres, herd dem og plant ut når frostfaren er over, med 25–45 cm avstand. Gi jevn vanning; høye sorter kan trenge støtte. Høst til snitt når omtrent halvparten av blomstene på stilken har åpnet seg.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "marshmallow",
        "navn": "Marshmallow",
        "fullt_navn": "Marshmallow",
        "farge": "kremhvit, elfenben og pudderrosa",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Trompetblomster i kremhvitt, elfenben og pudret rosa, med rundere kronblad og mykere form enn Whisper. Litt lavere enn Whisper Mixed og derfor fin også i krukker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nicotiana-alata/marshmallow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Marshmallow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "peach-screamer",
        "navn": "Peach Screamer",
        "fullt_navn": "Peach Screamer",
        "farge": "fersken til laks",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "klokkeformet blomst"
        ],
        "omtale": "Fersken- til laksefargede, klokkeformede blomster med vid åpning på luftige stengler over store grågrønne blad. Blomstrer til frost og står rundt en uke i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nicotiana-alata/peach-screamer-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Peach Screamer",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "nicotiana-x-sanderae",
    "latinsk_navn": "Nicotiana x sanderae",
    "navn": "Prydtobakk",
    "andre_navn": [
      "Nicotiana x hybrida",
      "Nicotiana sanderae",
      "flowering tobacco",
      "tobacco plant"
    ],
    "slekt": {
      "handle": "prydtobakk",
      "navn": "Prydtobakk",
      "latinsk_navn": "Nicotiana",
      "andre_navn": [
        "nicotiana",
        "tobakkslekta",
        "tobakk"
      ]
    },
    "familie": "Solanaceae",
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
    "hoyde_cm_min": 70,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Hagehybrid av prydtobakk som dyrkes som ettårig sommerblomst. Gir mange duftende, trompetformede blomster i hvitt, rosa og lilla toner over en bladrosett. Brukes i bed, krukker og som lett snittblomst.",
    "dyrkerad": "Så inne 6–8 uker før siste frost. Frøene er svært små og lysspirende, så strø dem på overflaten og dekk høyst med et tynt lag vermikulitt. Spirer på 10–21 dager ved 18–22 grader. Prikle når småplantene kan håndteres, herd dem og plant ut når frostfaren er over, med 25–45 cm avstand. Gi jevn vanning; høye sorter kan trenge støtte. Høst til snitt når omtrent halvparten av blomstene på stilken har åpnet seg. Kutt jevnlig for å holde blomstringen i gang.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "whisper-mixed",
        "navn": "Whisper Mixed",
        "fullt_navn": "Whisper Mixed",
        "andre_navn": [
          "Whispers Mixed"
        ],
        "farge": "rosa som blekner til hvitt, med nyanser imellom",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "duft",
          "sølvgrønt bladverk"
        ],
        "omtale": "Høy frøblanding med blomster i flere rosa toner og hvitt; blomstene blekner fra rosa mot hvitt, så samme plante viser mange nyanser. Sølvgrønt bladverk og rik blomstring hele sommeren. Fin bakerst i bedet og til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/nicotiana-x-sanderae/whisper-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Whisper Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "ptilotus-exaltatus",
    "latinsk_navn": "Ptilotus exaltatus",
    "andre_navn": [
      "mulla mulla",
      "pink mulla mulla"
    ],
    "slekt": {
      "handle": "ptilotus",
      "navn": "Ptilotus",
      "latinsk_navn": "Ptilotus"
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
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 20,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 14,
    "vaseliv_dager_max": 14,
    "omtale": "Australsk plante fra halvørken med fjærlette, avlange blomsterstander på stive stilker. Varme- og solelskende, og brukes som snittblomst og tørkeblomst.",
    "dyrkerad": "Så inne omtrent to måneder før siste frost, ett frø per celle i porøs, godt drenert jord, og dekk bare svært lett med vermikulitt. Hold 24–27 grader og ikke under 18 grader om natta; spirer på rundt to uker. Hold jorda moderat fuktig, aldri våt. Ikke la røttene snurre seg i pluggen; plant tidlig ut i dypt løsnet, godt drenert jord og ikke dypere enn pluggen sto. Plant ut når jorda holder over 18 grader, med 15–20 cm avstand. Til tørking: skjær friske stilker og heng dem opp ned tørt i to uker.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "matilda",
        "navn": "Matilda",
        "fullt_navn": "Matilda",
        "andre_navn": [
          "Ptilotus exaltatus Matilda"
        ],
        "farge": "rosalilla fjærdusker",
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 65,
        "egenskaper": [
          "langt vaseliv",
          "kan tørkes"
        ],
        "omtale": "Rosalilla, fjærlette blomsterdusker på 8–10 cm på lange, stive stilker. Holder seg over to uker i vase og kan også tørkes. Søstersort til Joey fra Benary.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/ptilotus-exaltatus/matilda-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Matilda",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-461-500",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
