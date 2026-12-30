import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-581-620»: 37 sorter i 9 arter, til legg-inn-blomsterhoder-581-620.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-581-620.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// De tre opiumsvalmuene i pakken (nr. 577, 582 og 584) er holdt utenfor: forskrift om såvarer § 28 forbyr å innføre og
// omsette frø som stammer fra plante som inneholder narkotiske stoffer (Marte 2026-12-30).
// Zinniaserien Cupcakes heter cupcakes-zinnia, fordi seriens handle er entydig i hele biblioteket og «cupcakes» er
// serien til kosmos.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "setaria-italica",
    "latinsk_navn": "Setaria italica",
    "navn": "Storbusthirse",
    "andre_navn": [
      "stor busthirse",
      "kolbehirse",
      "foxtail millet",
      "italian millet",
      "Panicum italicum"
    ],
    "slekt": {
      "handle": "busthirse",
      "navn": "Busthirse",
      "latinsk_navn": "Setaria",
      "andre_navn": [
        "setaria",
        "busthirseslekta"
      ]
    },
    "familie": "Poaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "blomstring_fra": 8,
    "blomstring_til": 9,
    "omtale": "Ettårig gress med tette, bustete og nikkende aks som kan bli opptil 30 cm lange. Arten er en gammel kornplante og brukes mest som fuglefrø, men sortene med fargede aks er fine i buketter, både friske og tørket.",
    "dyrkerad": "Forså inne om våren eller så direkte ute etter siste frost. Frøene dekkes bare så vidt med jord. Spiretemperatur 15 til 20 grader, spiring tar to til fire uker. Plant ut i små klynger når frostfaren er over, i næringsrik og godt drenert jord i full sol. Trenger ikke toppes eller bindes opp. Høst aksene friske til bukett når de er fullt utviklet, og litt senere til tørk. Heng dem luftig og mørkt. Sår seg lett selv.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "lowlander",
        "navn": "Lowlander",
        "fullt_navn": "Lowlander",
        "farge": "bronse til rødbrun",
        "nyanser": [
          "bronse",
          "brun"
        ],
        "fargegrupper": [
          "brun"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "kompakt"
        ],
        "omtale": "Kompakt utvalg av Hylander fra Takii med lange, myke aks i bronse og rødbrunt. Lavere enn mange andre sorter av arten og passer i bed, krukke og bukett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/setaria-italica/lowlander-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lowlander",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "red-jewel",
        "navn": "Red Jewel",
        "fullt_navn": "Red Jewel",
        "farge": "mørk rød til vinrød",
        "nyanser": [
          "morkrod",
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "omtale": "Tette, bustete aks i dyp rød og burgunder som går fra grønnlig rød til mørk vinrød utover sesongen. Gir mørk kontrast i buketter og holder fargen godt når den tørkes luftig og mørkt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/setaria-italica/red-jewel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Red Jewel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "alchemilla-mollis",
    "latinsk_navn": "Alchemilla mollis",
    "navn": "Stormarikåpe",
    "andre_navn": [
      "lady's mantle",
      "praktmarikåpe"
    ],
    "slekt": {
      "handle": "marikape",
      "navn": "Marikåpe",
      "latinsk_navn": "Alchemilla",
      "andre_navn": [
        "alchemilla",
        "marikåpeslekta"
      ]
    },
    "familie": "Rosaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 50,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Flerårig urt som danner tette tuer av myke, runde og bølgekantede blad. Over bladene kommer luftige skyer av små limegule blomster om sommeren. Mye brukt som kantplante og som fyllblomst i buketter. Arten er fremmed i Norge og har svært høy risiko i Artsdatabankens fremmedartsliste (2023), fordi den sprer seg fra hager til enger og veikanter.",
    "dyrkerad": "Lysspirer: trykk frøene lett ned og dekk med høyst 3 mm fin jord eller vermikulitt. Så i potter seint på sommeren eller neste vår, og hold dem kjølig og lyst ute på et skjermet sted eller i kaldbenk. Prikl til små potter og plant ut med om lag 30 cm avstand. Klipp ned etter blomstring for nye friske blad. Arten sår seg svært lett. Klipp av blomsterstandene før frøene modner så den ikke sprer seg ut i naturen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "alchemilla-mollis",
        "navn": "Stormarikåpe",
        "fullt_navn": "Alchemilla mollis",
        "andre_navn": [
          "lady's mantle",
          "praktmarikåpe"
        ],
        "farge": "limegul",
        "nyanser": [
          "lime"
        ],
        "fargegrupper": [
          "gronn"
        ],
        "egenskaper": [
          "arten"
        ],
        "omtale": "Den rene arten fra frø, med lette skyer av små limegule blomster over myke, bølgekantede blad. Fin som fyll i buketter. Arten har svært høy risiko i fremmedartslista, og Miljødirektoratet foreslo i 2026 å forby omsetning. Klipp av blomstene før de setter frø.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/alchemilla-mollis/alchemilla-mollis-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alchemilla mollis",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "scabiosa-atropurpurea",
    "latinsk_navn": "Scabiosa atropurpurea",
    "navn": "Sørgeskabiosa",
    "andre_navn": [
      "pincushion flower",
      "star flower"
    ],
    "slekt": {
      "handle": "skabiosa",
      "navn": "Skabiosa",
      "latinsk_navn": "Scabiosa",
      "andre_navn": [
        "scabiosa"
      ]
    },
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 70,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 25,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig skabiosa med runde blomsterhoder på lange, slanke stilker. Brukes til snitt, og knopper og frøstander kan også brukes. Blomstene trekker til seg bier.",
    "dyrkerad": "Forkultiver inne i andre halvdel av april. Legg frøene lett på fuktig jord og dekk tynt med jord eller vermikulitt. Spiring tar 10 til 12 dager ved 18 til 21 grader, sett deretter plantene lyst og kjølig ved 12 til 14 grader. Herd og plant ut med 25 cm avstand når frosten er over. Sett opp støttenett tidlig. Ikke topp, men klipp hovedstilken over friske sideskudd.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "black-beauty",
        "navn": "Black Beauty",
        "fullt_navn": "Black Beauty",
        "farge": "nesten svart",
        "nyanser": [
          "svart",
          "morkrod"
        ],
        "fargegrupper": [
          "svart",
          "rod"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "sterke stilker"
        ],
        "omtale": "Nesten svarte blomster på slanke, sterke stilker. Butikken oppgir 4 til 6 cm store blomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/black-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "black-knight",
        "navn": "Black Knight",
        "fullt_navn": "Black Knight",
        "farge": "nesten svart med dyp burgundertone",
        "nyanser": [
          "svart",
          "burgunder"
        ],
        "fargegrupper": [
          "svart",
          "rod"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "lange stilker"
        ],
        "omtale": "Så mørk at blomstene ser svarte ut på avstand, med dyp burgunder i lyset og lyse støvbærere. Knopper og runde frøstander kan også brukes i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/black-knight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Knight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "fondant-fancies",
        "navn": "Fondant Fancies",
        "fullt_navn": "Fondant Fancies",
        "farge": "pastellblanding av laksrosa, sitron, aprikos og hvitt",
        "nyanser": [
          "laks",
          "lysgul",
          "aprikos",
          "hvit"
        ],
        "fargegrupper": [
          "rosa",
          "gul",
          "oransje",
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "lange stilker"
        ],
        "omtale": "Frøblanding i myke pastellfarger: laksrosa, sitrongult, aprikos og hvitt. Lange stilker til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/fondant-fancies-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fondant Fancies",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "merlot-red",
        "navn": "Merlot Red",
        "fullt_navn": "Merlot Red",
        "farge": "mørk vinrød",
        "nyanser": [
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "sterke stilker"
        ],
        "omtale": "Mørke, vinrøde blomster på slanke, sterke stilker. Passer i bed og til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/merlot-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Merlot Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "snowmaiden",
        "navn": "Snowmaiden",
        "fullt_navn": "Snowmaiden",
        "andre_navn": [
          "Snow Maiden"
        ],
        "farge": "hvit med grønne knopper",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "duft",
          "lange stilker"
        ],
        "omtale": "Rent hvite, runde blomsterhoder på lange stilker, med grønne knopper. Plants of Distinction nevner en svak duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/snowmaiden-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snowmaiden",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-bouquet-mixed",
        "navn": "Summer Bouquet Mixed",
        "fullt_navn": "Summer Bouquet Mixed",
        "farge": "blanding av svart, blått, kremgult, rosa, rødt og hvitt",
        "nyanser": [
          "svart",
          "bla",
          "morkbla",
          "lysgul",
          "rosa",
          "rod",
          "hvit"
        ],
        "fargegrupper": [
          "svart",
          "bla",
          "gul",
          "rosa",
          "rod",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "sterke stilker"
        ],
        "omtale": "Frøblanding med mange farger: svart, blått, mørkeblått, kremgult, rosa, klar rød, rosé og rent hvitt. Slanke, sterke stilker til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/summer-bouquet-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Bouquet Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "triple-berry-mix",
        "navn": "Triple Berry Mix",
        "fullt_navn": "Triple Berry Mix",
        "farge": "rosa, bringebærrødt og nesten svart",
        "nyanser": [
          "rosa",
          "sterkrosa",
          "svart"
        ],
        "fargegrupper": [
          "rosa",
          "svart"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "blanding",
          "lange stilker"
        ],
        "omtale": "Frøblanding fra lys rosa via bringebærrødt til nesten svart Black Knight. Hver plante har sin egen fargetone. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/triple-berry-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Triple Berry Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "talinum-paniculatum",
    "latinsk_navn": "Talinum paniculatum",
    "andre_navn": [
      "jewels of opar",
      "fameflower",
      "pink baby's-breath"
    ],
    "slekt": {
      "handle": "talinum",
      "navn": "Talinum",
      "latinsk_navn": "Talinum"
    },
    "familie": "Talinaceae",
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
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 25,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Saftig plante med lysegrønne til limegrønne blader og luftige, forgreinede stengler med små rosa stjerneblomster. Etter blomstringen kommer blanke, runde frøkapsler som skifter fra grønt og rosa til kobber, burgunder og brunt. Dyrkes mest for frøkapslene som struktur i buketter.",
    "dyrkerad": "Varmekjær. Så inne 5 til 8 uker før utplanting og dekk frøene svært lett eller trykk dem mot jorden, de spirer best med lys. Spirer på 1 til 3 uker ved 20 til 23 grader. Prikle, herd og plant ut i sol og veldrenert jord når frostfaren er over. Toppes ikke og trenger ikke støtte. Tåler tørke når den er etablert. Høst når frøkapslene har fått ønsket farge.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "talinum-paniculatum",
        "navn": "Talinum paniculatum",
        "fullt_navn": "Jewels of Opar",
        "farge": "små rosa blomster, frøkapsler i kobber og burgunder",
        "nyanser": [
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "arten",
          "forgreinet"
        ],
        "omtale": "Arten selges under det engelske navnet Jewels of Opar. Små rosa blomster etterfølges av blanke frøkapsler i kobber, rosa, burgunder og brunt på luftige, forgreinede stengler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/talinum-paniculatum/talinum-paniculatum-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Jewels of Opar",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "trachelium-caeruleum",
    "latinsk_navn": "Trachelium caeruleum",
    "navn": "Sommerhalsurt",
    "andre_navn": [
      "blue throatwort",
      "throatwort",
      "trachelium"
    ],
    "slekt": {
      "handle": "trachelium",
      "navn": "Trachelium",
      "latinsk_navn": "Trachelium",
      "andre_navn": [
        "halsurt"
      ]
    },
    "familie": "Campanulaceae",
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
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 11,
    "vaseliv_dager_max": 11,
    "omtale": "Frostøm staude i klokkefamilien fra Middelhavsområdet som dyrkes som ettårig. Gir tette, kuppelformede skjermer av hundrevis av små stjerneblomster på opprette stilker. Mye brukt som fyllblomst i buketter og populær blant bier og sommerfugler.",
    "dyrkerad": "Så inne februar til april. Frøene er lysspirer og legges på overflaten av fuktig såjord uten å dekkes, eventuelt med et tynt lag vermikulitt. Spirer på 1 til 3 uker ved rundt 20 grader. Prikle til egne potter og plant ut i full sol i veldrenert jord når frostfaren er over. Det er en langdagsplante. Toppes ikke nødvendigvis, men topping gir jevnere stilker. Ett eller to lag nett holder stilkene rette. Høst når halvparten eller mer av småblomstene i skjermen er åpne. Klipp ned etter blomstring for ny blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "black-knight",
        "navn": "Black Knight",
        "fullt_navn": "Black Knight",
        "farge": "dyp fiolblå til mørk fiolett",
        "nyanser": [
          "morklilla",
          "morkbla"
        ],
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "lange stilker"
        ],
        "omtale": "Mørk sort med tette skjermer av små stjerneblomster i dyp fiolblå, mørke stilker og bladverk med fiolette årer. Takii har valgt den ut for jevne, dypt fiolblå skjermer til snittproduksjon.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/trachelium-caeruleum/black-knight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Knight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "white-knight",
        "navn": "White Knight",
        "fullt_navn": "White Knight",
        "farge": "hvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "duft",
          "lange stilker"
        ],
        "omtale": "Hvite, kuppelformede skjermer med svak duft på lange stilker. Blomstrer omtrent en uke senere enn Black Knight.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/trachelium-caeruleum/white-knight-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Knight",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "salpiglossis-sinuata",
    "latinsk_navn": "Salpiglossis sinuata",
    "navn": "Prakttrompet",
    "andre_navn": [
      "trompetblomst",
      "painted tongue",
      "velvet trumpet flower",
      "salpiglossis"
    ],
    "slekt": {
      "handle": "trompetblomst",
      "navn": "Trompetblomst",
      "latinsk_navn": "Salpiglossis",
      "andre_navn": [
        "salpiglossis"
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
      "sol"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig sommerblomst fra Sør-Amerika i søtvierfamilien, i slekt med petunia. Planten er klebrig og håret og får store, traktformede blomster med fløyelsaktig overflate og tydelige mørkere årer. Brukes i bed, krukker og som snittblomst.",
    "dyrkerad": "Frøene er svært små. Så inne 4 til 10 uker før siste frost og trykk frøene lett ned i såjorden uten å dekke dem. Spirer på 1 til 3 uker ved 18 til 20 grader. Prikle til egne potter, herd plantene og plant ut i full sol når frostfaren er over. Vann jevnt og fjern visne blomster. Toppes ikke. Klipp når en eller to blomster på stilken er åpne, gjerne tidlig på dagen, og bruk hansker fordi bladene er klebrige.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "tora",
        "navn": "Tora",
        "omtale": "Frøformert serie for snitt og bed med kraftig årede blomster, introdusert i 2025.",
        "foredler": "Takii"
      }
    ],
    "sorter": [
      {
        "handle": "cafe-au-lait",
        "navn": "Café au Lait",
        "fullt_navn": "Café au Lait",
        "andre_navn": [
          "Cafe au Lait"
        ],
        "farge": "kaffebrun med rosa eller ferskenfarget skjær",
        "nyanser": [
          "brun",
          "fersken"
        ],
        "fargegrupper": [
          "brun",
          "oransje"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "kompakt"
        ],
        "omtale": "Uvanlig brun sort med kaffetonede blomster, ofte med et svakt rosa eller ferskenfarget skjær og mørkere årer. Vaseliv på 4 til 6 dager.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/salpiglossis-sinuata/cafe-au-lait-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Café au Lait",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "kew-blue",
        "navn": "Kew Blue",
        "fullt_navn": "Kew Blue",
        "farge": "dyp blåfiolett til indigoblå med mørkere årer",
        "nyanser": [
          "morkbla",
          "lilla"
        ],
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "forgreinet"
        ],
        "omtale": "Store, fløyelsaktige blomster i dyp blåfiolett til indigo med tydelige mørkere årer. Forgreiner seg slik at blomstene samles i toppen av stilkene, noe som gjør den god til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/salpiglossis-sinuata/kew-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Kew Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tora-staring-eyes-mixed",
        "navn": "Staring Eyes Mixed",
        "fullt_navn": "Tora Staring Eyes Mixed",
        "serie": "tora",
        "andre_navn": [
          "Tora Staring Eyes"
        ],
        "farge": "blanding av rødt, blått, fiolett og gull med årer",
        "nyanser": [
          "rod",
          "bla",
          "lilla",
          "gyllen"
        ],
        "fargegrupper": [
          "rod",
          "bla",
          "lilla",
          "gul"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding i Tora-serien med fløyelsaktige trompeter i røde, blå, fiolette og gylne farger, alle med tydelige årer. Blomstrer jevnt fra midtsommer til høsten. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/salpiglossis-sinuata/tora-staring-eyes-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tora Staring Eyes Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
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
      "Iceland poppy",
      "islandsvalmue"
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
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 63,
    "planteavstand_cm": 30,
    "kulde": "hardfor",
    "omtale": "Sibirvalmue har store, silkeaktige blomster på bladløse stilker over en lav bladrosett. Den dyrkes som ettårig snittblomst og trives best i kjølig vær.",
    "dyrkerad": "Så inne 10 til 12 uker før siste frost og dekk frøet bare med et tynt lag vermikulitt. Hold 15 til 20 grader til spiring, som tar 7 til 21 dager, og dyrk deretter kjølig. Plant forsiktig ut tidlig på våren med 30 cm avstand i sol og godt drenert jord. Klipp til vase når knoppene sprekker og viser farge, og dypp stilkenden i kokende vann i omtrent 20 sekunder.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "colibri",
        "navn": "Colibri"
      }
    ],
    "sorter": [
      {
        "handle": "colibri-complete-italian-mix",
        "navn": "Complete Italian Mix",
        "fullt_navn": "Colibri Complete Italian Mix",
        "serie": "colibri",
        "andre_navn": [
          "Rosa Colibri Complete Italian Mix"
        ],
        "farge": "blanding av gult, oransje, laksrosa, aprikos og hvitt",
        "nyanser": [
          "gul",
          "oransje",
          "laks",
          "aprikos",
          "hvit"
        ],
        "fargegrupper": [
          "gul",
          "oransje",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 63,
        "hoyde_cm_max": 63,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med alle fargene i Colibri-serien: gul, oransje, laksrosa, aprikos og hvit. Italiensk foredlet for snitt med store blomster. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-nudicaule/colibri-complete-italian-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colibri Complete Italian Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "colibri-dolce-vita-mixed",
        "navn": "Dolce Vita Mixed",
        "fullt_navn": "Colibri Dolce Vita Mixed",
        "serie": "colibri",
        "andre_navn": [
          "Colibri Dolce Vita Mix"
        ],
        "farge": "pastellblanding av hvitt, aprikos, fersken, rosa og krem",
        "nyanser": [
          "hvit",
          "aprikos",
          "fersken",
          "rosa",
          "kremhvit"
        ],
        "fargegrupper": [
          "hvit",
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 63,
        "hoyde_cm_max": 63,
        "egenskaper": [
          "blanding",
          "F1-hybrid"
        ],
        "omtale": "Frøblanding i pastell med hvitt, aprikos, fersken, rosa og krem. Kronbladene er krusete og blomstene store. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/papaver-nudicaule/colibri-dolce-vita-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colibri Dolce Vita Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "veronica-longifolia",
    "latinsk_navn": "Veronica longifolia",
    "navn": "Storveronika",
    "andre_navn": [
      "longleaf speedwell",
      "strandveronika",
      "Pseudolysimachion longifolium"
    ],
    "slekt": {
      "handle": "veronika",
      "navn": "Veronika",
      "latinsk_navn": "Veronica",
      "andre_navn": [
        "veronica",
        "speedwell"
      ]
    },
    "familie": "Scrophulariaceae",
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
    "hoyde_cm_min": 90,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Storveronika er en norsk viltvoksende staude med oppreiste stilker og lange, smale blomsteraks av små rørformede blomster som åpner seg nedenfra. Den brukes i staudebed og som snittblomst og er populær hos bier og sommerfugler.",
    "dyrkerad": "Så inne fra februar til juni eller i september og oktober. Strø frøet på overflaten, trykk det lett ned uten å dekke, og hold 13 til 16 grader. Spiring tar 30 til 40 dager. Prikle til små potter, herd i 10 til 15 dager og plant ut etter siste frost med 30 til 60 cm avstand. Klipp av avblomstrede aks for ny blomstring. Klipp til vase når blomstene begynner å åpne seg.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "pink-shades",
        "navn": "Pink Shades",
        "fullt_navn": "Pink Shades",
        "andre_navn": [
          "Veronica longifolia Pink Shades"
        ],
        "farge": "rosa i varierende nyanser",
        "nyanser": [
          "rosa",
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "varierende farge"
        ],
        "omtale": "Oppreiste, avsmalnende blomsteraks i ulike nyanser av rosa. Frøsorten gir planter med varierende farge, men ikke en blanding av flere farger.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/veronica-longifolia/pink-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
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
      "prydzinnia"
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
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "omtale": "Ettårig sommerblomst med fylte, halvfylte eller enkle blomster på lange stilker. Mye brukt til snitt og elsket av bier og sommerfugler.",
    "dyrkerad": "Så inne tre til fire uker før utplanting, ett frø i hver plugg eller potte fordi planten ikke liker å bli flyttet. Dekk frøet lett med vermikulitt. Spirer på 5 til 14 dager ved 18 til 20 grader. Plant ut i varm jord når frostfaren er over, i full sol og le. Gi jevn vanning og næring, men ikke for mye nitrogen. Høst når blomsten er nesten helt åpen og stilken rett under hodet er fast.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "benarys-giant",
        "navn": "Benary's Giant",
        "omtale": "Høy zinniaserie med store, helt fylte blomster på lange, sterke stilker, laget for snitt.",
        "foredler": "Benary"
      },
      {
        "handle": "cresto",
        "navn": "Cresto",
        "omtale": "Serie med høy andel kammblomster (skabiosablomstret type) på sterke stilker til snitt.",
        "foredler": "Takii"
      },
      {
        "handle": "cupcakes-zinnia",
        "navn": "Cupcakes",
        "omtale": "Serie med puteformede, fylte blomster over én krans av kronblad, i flere fargeblandinger."
      }
    ],
    "sorter": [
      {
        "handle": "benarys-giant-bright-pink",
        "navn": "Bright Pink",
        "fullt_navn": "Benary's Giant Bright Pink",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Bright Pink"
        ],
        "farge": "sterkt rosa",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i klar, sterk rosa.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-bright-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Bright Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-carmine-rose",
        "navn": "Carmine Rose",
        "fullt_navn": "Benary's Giant Carmine Rose",
        "serie": "benarys-giant",
        "andre_navn": [
          "Benary's Giant Carmine",
          "Zinnia Florist Carmine Rose"
        ],
        "farge": "glødende bringebærrosa",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i glødende bringebærrosa på lange, sterke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-carmine-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Carmine Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-deep-red",
        "navn": "Deep Red",
        "fullt_navn": "Benary's Giant Deep Red",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Deep Red"
        ],
        "farge": "dyp rød",
        "nyanser": [
          "morkrod"
        ],
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i dyp, mettet rød.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-deep-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Deep Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-golden-yellow",
        "navn": "Golden Yellow",
        "fullt_navn": "Benary's Giant Golden Yellow",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Golden Yellow"
        ],
        "farge": "gyllengul",
        "nyanser": [
          "gyllen"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i varm gyllengul.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-golden-yellow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Golden Yellow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-lilac",
        "navn": "Lilac",
        "fullt_navn": "Benary's Giant Lilac",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Lilac"
        ],
        "farge": "lilla",
        "nyanser": [
          "lavendel"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i lys lilla. Blomstrer på nytt når den høstes jevnlig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-lilac-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Lilac",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-lime",
        "navn": "Lime",
        "fullt_navn": "Benary's Giant Lime",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Lime"
        ],
        "farge": "limegrønn",
        "nyanser": [
          "lime"
        ],
        "fargegrupper": [
          "gronn"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i lyse gulgrønne toner med mange lag kronblad. Gir mye grønt i en bukett uten ekstra bladverk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-lime-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Lime",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-orange",
        "navn": "Orange",
        "fullt_navn": "Benary's Giant Orange",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Orange"
        ],
        "farge": "klar oransje",
        "nyanser": [
          "oransje"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "blomst_cm_min": 12,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 110,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i klar pomeransoransje.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-purple",
        "navn": "Purple",
        "fullt_navn": "Benary's Giant Purple",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Purple"
        ],
        "farge": "intens purpur",
        "nyanser": [
          "sterkrosa",
          "lilla"
        ],
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i intens purpur med brede lag av kronblad. Fargen ligger mellom sterk rosa og lilla.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-purple-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Purple",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-salmon-rose",
        "navn": "Salmon Rose",
        "fullt_navn": "Benary's Giant Salmon Rose",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist Salmon Rose"
        ],
        "farge": "varm lakserosa",
        "nyanser": [
          "laks"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia i varm, mild lakserosa. Lett å kombinere i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-salmon-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant Salmon Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "benarys-giant-white",
        "navn": "White",
        "fullt_navn": "Benary's Giant White",
        "serie": "benarys-giant",
        "andre_navn": [
          "Zinnia Florist White"
        ],
        "farge": "ren hvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 12,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt",
          "lange stilker",
          "sterke stilker"
        ],
        "omtale": "Fylt zinnia med tette, rent hvite blomsterhoder.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/benarys-giant-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Benary's Giant White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "art-deco",
        "navn": "Art Deco",
        "fullt_navn": "Art Deco",
        "farge": "lilla, lyserosa og lavendel",
        "nyanser": [
          "lilla",
          "lyserosa",
          "lavendel"
        ],
        "fargegrupper": [
          "lilla",
          "rosa"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "halvfylt",
          "fylt"
        ],
        "omtale": "Frøblanding med lilla, lyserosa og lavendelfargede blomster på lange stilker. Blomstene er halvfylte til fylte. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/art-deco-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Art Deco",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "berries-n-lime",
        "navn": "Berries 'n' Lime",
        "fullt_navn": "Berries 'n' Lime",
        "farge": "limegrønn og bærfarger",
        "nyanser": [
          "lime",
          "sterkrosa"
        ],
        "fargegrupper": [
          "gronn",
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 101,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding som kombinerer limegrønne blomster med bærfargede toner. Egner seg både i bed og i buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/berries-n-lime-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Berries 'n' Lime",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cresto-cream",
        "navn": "Cream",
        "fullt_navn": "Cresto Cream",
        "serie": "cresto",
        "farge": "kremhvit",
        "nyanser": [
          "kremhvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "sterke stilker"
        ],
        "omtale": "Kremhvite, hvelvede blomster av kammtypen (skabiosablomstret) på sterke stilker. Blomstrer hele sommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/cresto-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cresto Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cresto-peachy-pink",
        "navn": "Peachy Pink",
        "fullt_navn": "Cresto Peachy Pink",
        "serie": "cresto",
        "farge": "ferskenrosa med innslag av aprikos og pudderrosa",
        "nyanser": [
          "fersken",
          "rosa",
          "aprikos",
          "lyserosa"
        ],
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "varierende farge"
        ],
        "omtale": "Myke ferskenrosa blomster med hvelvet midte. Fargen varierer fra klar rosa til aprikos og blek pudderrosa, og både fylte og enkle blomster forekommer.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/cresto-peachy-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cresto Peachy Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cresto-violet",
        "navn": "Violet",
        "fullt_navn": "Cresto Violet",
        "serie": "cresto",
        "farge": "klar fiolett",
        "nyanser": [
          "lilla"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "sterke stilker"
        ],
        "omtale": "Klart fiolette blomster av kammtypen på sterke stilker, godt egnet til sommerbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/cresto-violet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cresto Violet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cupcakes-pink-shades",
        "navn": "Pink Shades",
        "fullt_navn": "Cupcakes Pink Shades",
        "serie": "cupcakes-zinnia",
        "farge": "rosa toner med oransje skjær på spissene",
        "nyanser": [
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "fylt",
          "varierende farge"
        ],
        "omtale": "Rosa toner som varierer fra plante til plante, med fylte, puteformede midter over én krans av kronblad, svakt farget oransje i spissene. Noen blomster blir halvfylte eller enkle.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/cupcakes-pink-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cupcakes Pink Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dreamboats",
        "navn": "Dreamboats",
        "fullt_navn": "Dreamboats",
        "farge": "pastellblanding av lilla, laks, rosa, aprikos, lime og hvit",
        "nyanser": [
          "lavendel",
          "laks",
          "rosa",
          "aprikos",
          "lime",
          "hvit"
        ],
        "fargegrupper": [
          "lilla",
          "rosa",
          "oransje",
          "gronn",
          "hvit"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding i myke pastellfarger: lilla, laks, rosa, aprikos, limegrønn og hvit. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/dreamboats-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dreamboats",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "elegant-soft-mixture",
        "navn": "Elegant Soft Mixture",
        "fullt_navn": "Elegant Soft Mixture",
        "farge": "hvit, lyserosa og rosa",
        "nyanser": [
          "lyserosa",
          "hvit",
          "rosa"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 41,
        "hoyde_cm_max": 56,
        "egenskaper": [
          "blanding",
          "fylt"
        ],
        "omtale": "Lav blanding av hvite, lyserosa og rosa fylte blomster. Passer i bed og krukker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/zinnia-elegans/elegant-soft-mixture-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Elegant Soft Mixture",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-581-620",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
