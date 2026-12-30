import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-541-580»: 40 sorter i 17 arter, til legg-inn-blomsterhoder-541-580.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-30. Kildene per
// art og sort står i docs/kilder/blomsterhoder-541-580.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// QIS-serien til sommerridderspore heter qis-sommerridderspore, fordi seriens handle er entydig i hele biblioteket og
// «qis» er QIS-serien til risp.
// Sortene har nyanser (models/felles.ts). Fargegruppene i filen er regnet ut av dem og settes uansett av medFarger.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "viola-x-wittrockiana",
    "latinsk_navn": "Viola x wittrockiana",
    "navn": "Stemorsblomst",
    "andre_navn": [
      "pansy"
    ],
    "slekt": {
      "handle": "fiol",
      "navn": "Fiol",
      "latinsk_navn": "Viola",
      "andre_navn": [
        "viola"
      ]
    },
    "familie": "Violaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "planteavstand_cm": 20,
    "kulde": "hardfor",
    "omtale": "Stemorsblomst er utviklet fra villstemorsblom og fjellfiol og brukes i bed, krukker og ampler. Nyere snittsorter gir lengre stilker til små buketter.",
    "dyrkerad": "Så tynt i brett, dekk lett med vermikulitt og hold 15–18 °C. Spiring tar 10–14 dager. Høy temperatur og ujevn fuktighet er vanligste grunn til dårlig spiring. Prikle ut i egne potter. For sommerblomstring sås i mars og dyrkes som andre sommerblomster. Tett planting og lett toppig gir lengre stilker til snitt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "sweet-pea-mixed",
        "navn": "Sweet Pea Mixed",
        "fullt_navn": "Sweet Pea Mixed",
        "andre_navn": [
          "Sweet Pea Mix",
          "Sweetpea Mix"
        ],
        "farge": "pastellblanding: aprikos, lavendel, rosa, krem, laks, hvit",
        "nyanser": [
          "aprikos",
          "lavendel",
          "lyserosa",
          "kremhvit",
          "laks",
          "rosa",
          "lilla",
          "hvit"
        ],
        "fargegrupper": [
          "oransje",
          "lilla",
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 20,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "blanding",
          "fylt",
          "kruset",
          "duft",
          "F1-hybrid"
        ],
        "omtale": "Frøblanding av italiensk snittstemorsblomst med fylte, krusete blomster som skal minne om erteblomst, i pastelltoner og med svak søt duft. Blandingen gir flere farger, og én stilk kan ha flere farger. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/sweet-pea-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweet Pea Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
      "annual phlox",
      "Drummond's phlox",
      "ettårig floks"
    ],
    "slekt": {
      "handle": "floks",
      "navn": "Floks",
      "latinsk_navn": "Phlox",
      "andre_navn": [
        "phlox"
      ]
    },
    "familie": "Polemoniaceae",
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
    "hoyde_cm_max": 75,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig floks med tette klaser av små, duftende blomster på forgreinede stilker. Brukes som fyllblomst i buketter og i bed og krukker, og trekker til seg bier og sommerfugler.",
    "dyrkerad": "Sås inne 5 til 8 uker før utplanting, rett i plugger eller små potter fordi planten ikke liker at røttene forstyrres. FloraMuse lar frøene spire i mørke ved rundt 18 °C. Spiring tar 10 til 21 dager. Plantes ut når frostfaren er over, med 20 til 30 cm avstand, i full sol og veldrenert, næringsrik jord. Kan toppes for flere stilker. Høstes når omtrent halvparten av blomstene i klasen er åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "art-shades",
        "navn": "Art Shades",
        "fullt_navn": "Art Shades",
        "andre_navn": [
          "Art Shades Mix"
        ],
        "farge": "blanding av rosa, laks og eplerosa toner",
        "nyanser": [
          "rosa",
          "lyserosa",
          "laks"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 66,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding der det er plukket ut de høyeste plantene og de mest ettertraktede fargene. Gir lange stilker til mellomstikk i buketter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/art-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Art Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "isabellina",
        "navn": "Isabellina",
        "fullt_navn": "Isabellina",
        "andre_navn": [
          "Phlox drummondii grandiflora 'Isabellina'"
        ],
        "farge": "kremgul, lin- og smørgul",
        "nyanser": [
          "lysgul",
          "kremhvit"
        ],
        "fargegrupper": [
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Klaser av kremgule blomster med lang stilk og mild melonduft. Brukes mye i brudebuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/isabellina-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Isabellina",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tapestry",
        "navn": "Tapestry",
        "fullt_navn": "Tapestry",
        "andre_navn": [
          "Tapestry Mix",
          "Tapestry Mixed"
        ],
        "farge": "blanding av hvitt, rosa, lilla, fiolett og tofarget",
        "nyanser": [
          "rosa",
          "lilla",
          "hvit",
          "lyserosa",
          "morklilla"
        ],
        "fargegrupper": [
          "rosa",
          "lilla",
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "blanding",
          "duft"
        ],
        "omtale": "Frøblanding i kjølige farger og pasteller, fra hvitt og sart rosa til lilla, fiolett og dypere rosa, også tofargede blomster. Har mild duft og gir lange stilker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/tapestry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tapestry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "whipped-cream",
        "navn": "Whipped Cream",
        "fullt_navn": "Whipped Cream",
        "andre_navn": [
          "Tall White Grandiflora"
        ],
        "farge": "melkehvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Melkehvite, sterkt duftende blomsterhoder på høye stilker. Klasene kan minne om hortensia, og sorten brukes mye til bryllup.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/whipped-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Whipped Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
      "bakkeryllik",
      "yarrow"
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
      "sol"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "herdighet": "H6",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 7,
    "omtale": "Flerårig staude med flate blomsterskjermer av mange små blomster. Brukes i bed, i engbuketter og til tørking, og blomstene trekker til seg insekter.",
    "dyrkerad": "Trenger ikke kuldebehandling. Så inne ved ca. 20 °C og trykk frøene lett ned uten å dekke dem, fordi de små frøene skal ha lys. Hold jorda jevnt fuktig, sett småplantene kjøligere etter spiring og herd dem før utplanting med ca. 25–40 cm avstand i sol og godt drenert jord. Høst i full blomst når pollenet synes. Tuene kan deles når de blir store.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "proa",
        "navn": "Proa",
        "fullt_navn": "Proa",
        "andre_navn": [
          "Bakkeryllik Proa"
        ],
        "farge": "renhvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "omtale": "Ryllik med renhvite, flate blomsterskjermer og jevn vekst. Minner om den viltvoksende rylliken og gir et lett, hvitt innslag i buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-millefolium/proa-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Proa",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
      "annual clary",
      "clary"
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
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig salvie der det er de fargede høybladene i toppen av stilkene som gir fargen. Brukes i bed og som snittblomst, fersk og tørket.",
    "dyrkerad": "Så februar–mai på overflaten av fuktig såjord og dekk svært lett, frøene spirer best med lys. Hold 18–25 °C. Prikle når småplantene kan håndteres, herd dem og plant ut med ca. 30 cm avstand når frostfaren er over. Kan også sås rett ut fra mai. Sol og godt drenert jord.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "monarch-mixed",
        "navn": "Monarch Mixed",
        "fullt_navn": "Horminum Monarch Mixed",
        "andre_navn": [
          "Salvia horminum Monarch Mixed",
          "Clary Monarch Mixed"
        ],
        "farge": "blanding av rosa, hvite og blå til mørklilla høyblad",
        "nyanser": [
          "rosa",
          "hvit",
          "bla",
          "morklilla"
        ],
        "fargegrupper": [
          "rosa",
          "hvit",
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 38,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding som gir planter med mange stilker og fargede høyblad i rosa, hvitt og blått. Fin i bed og som snittblomst, både fersk og tørket. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/salvia-viridis/monarch-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Horminum Monarch Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "asclepias-incarnata",
    "latinsk_navn": "Asclepias incarnata",
    "andre_navn": [
      "swamp milkweed",
      "rose milkweed",
      "pink milkweed",
      "marsh milkweed"
    ],
    "slekt": {
      "handle": "silkeurt",
      "navn": "Silkeurt",
      "latinsk_navn": "Asclepias",
      "andre_navn": [
        "asclepias",
        "milkweed"
      ]
    },
    "familie": "Apocynaceae",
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
    "hoyde_cm_min": 81,
    "hoyde_cm_max": 122,
    "planteavstand_cm": 40,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Opprett, tuedannende staude fra Nord-Amerika med smale, lansettformede blader og tette skjermer av små, voksaktige og duftende blomster. Etterpå kommer frøkapsler som sprekker og slipper ut silkehårete frø. Brukes i bed og som snittblomst, og blomstene trekker sommerfugler. Melkesaften kan irritere huden.",
    "dyrkerad": "Så inne 7–10 uker før siste frost, ca. 0,5 cm dypt. Spirer på 14–21 dager ved 18–21 °C. Planten lager pælerot tidlig, så flytt til større potter 3–5 uker etter såing og la den aldri bli rotbundet. Herd og plant ut etter siste frost med ca. 40 cm avstand i full sol og fuktig, gjerne leirholdig jord. Kan også sås rett ut høst eller vår. Klipp av visne blomster om du vil unngå selvsåing.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "soulmate",
        "navn": "Soulmate",
        "fullt_navn": "Soulmate",
        "farge": "dyp rosa med hvit midte",
        "nyanser": [
          "sterkrosa",
          "hvit"
        ],
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Dyprosa blomster med hvit midte i tette skjermer, med svak vaniljeduft. Sterke stilker som egner seg til snitt, fersk og tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/asclepias-incarnata/soulmate-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soulmate",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
    "familie": "Caprifoliaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "omtale": "Skabiosa fra Middelhavsområdet med runde blomsterhoder på lange stilker. Mye brukt i buketter og i hagebed, og blomstene trekker bier og sommerfugler.",
    "dyrkerad": "Så januar–mars for blomst fra juni. Dekk frøene svært lett, hold dem fuktige ved 18–24 °C med litt lys, men ikke direkte sol. Spirer innen ca. 21 dager. Prikle til egne potter og herd før utplanting etter siste frost. Så gjerne to–tre ganger med tre–fire ukers mellomrom for jevn blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "beaujolais-bonnets",
        "navn": "Beaujolais Bonnets",
        "fullt_navn": "Beaujolais Bonnets",
        "farge": "dyp vinrød midte med rosa, krusete randblomster",
        "nyanser": [
          "burgunder",
          "rosa"
        ],
        "fargegrupper": [
          "rod",
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Blomster på ca. 5 cm med dyp vinrød midte, hvite støvbærere og rosa, krusete ytre kronblad. Blomstrer fra sommer til tidlig høst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/beaujolais-bonnets-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Beaujolais Bonnets",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "penstemon-digitalis",
    "latinsk_navn": "Penstemon digitalis",
    "andre_navn": [
      "foxglove beardtongue",
      "rørblomst",
      "fingerbølrørblomst",
      "fingerborgshatt",
      "Fingerhutförmiger Bartfaden"
    ],
    "slekt": {
      "handle": "skjeggror",
      "navn": "Skjeggrør",
      "latinsk_navn": "Penstemon",
      "andre_navn": [
        "penstemon",
        "beardtongue"
      ]
    },
    "familie": "Plantaginaceae",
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
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Flerårig staude fra Nord-Amerika med bladrosett og opprette stilker med rørformede blomster. Brukes i staudebed og som snittblomst, og trekker humler og sommerfugler.",
    "dyrkerad": "Så inne januar–mars, eller ute i potter mai–september. Dekk frøene lett med jord eller vermikulitt og hold dem fuktige ved 18–22 °C. Spiring tar 10–30 dager. Sett plantene lyst og svalt etter spiring, ikke overvann, og plant ut etter herding når frosten er over. Planten trenger en kuldeperiode for å sette blomst, så den blomstrer for alvor fra andre år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "mystica",
        "navn": "Mystica",
        "fullt_navn": "Mystica",
        "andre_navn": [
          "Digitalis Mystica",
          "Rørblomst 'Mystica'"
        ],
        "farge": "lys lavendelrosa til nesten hvit",
        "nyanser": [
          "lavendel",
          "lyserosa",
          "hvit"
        ],
        "fargegrupper": [
          "lilla",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 75,
        "egenskaper": [
          "bronsefarget bladverk",
          "rødt høstløv"
        ],
        "omtale": "Bronsefargede bladrosetter om våren, så mange stilker med store, lyst lavendelrosa blomster. Bladverket blir vinrødt om høsten. Holder lenge i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/penstemon-digitalis/mystica-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mystica",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "persicaria-orientalis",
    "latinsk_navn": "Persicaria orientalis",
    "andre_navn": [
      "kiss-me-over-the-garden-gate",
      "prince's feather",
      "princess feather",
      "Polygonum orientale"
    ],
    "slekt": {
      "handle": "slirekne",
      "navn": "Slirekne",
      "latinsk_navn": "Persicaria",
      "andre_navn": [
        "persicaria",
        "hønsegras"
      ]
    },
    "familie": "Polygonaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 91,
    "hoyde_cm_max": 150,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "hardfor",
    "omtale": "Høy ettårig plante med hjerteformede blad og lange, buede og ofte hengende aks av små rosa blomster. Den var populær i viktoriansk tid og brukes i dag både i bed og som snittblomst.",
    "dyrkerad": "Så innendørs på overflaten av fuktig såjord, med bare et tynt lag jord over, ved 18–22 °C. Spiringen tar 21–60 dager. Spirer den ikke, sett brettet kaldt (ca. 4 °C) i fire uker og flytt det tilbake i varmen. Prikle ut i 9 cm potter og plant ut når faren for frost er over. Frøene kan også sås ute om høsten. Blomstrer best i full sol og sår seg lett selv.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "cerise-pearls",
        "navn": "Cerise Pearls",
        "fullt_navn": "Cerise Pearls",
        "farge": "ceriserosa",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 122,
        "omtale": "Ceriserosa, fløyelsaktige blomsteraks på grasiøse, buede stengler over hjerteformede blad. Lettdyrket i bed og nyttig til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/persicaria-orientalis/cerise-pearls-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cerise Pearls",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
      "common sunflower"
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
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 200,
    "planteavstand_cm": 35,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 14,
    "omtale": "Ettårig solsikke med store blomsterhoder rundt en skive som ofte er mørk. Forgrenede sorter gir mange blomster til snitt, mens enstilkede sorter gir ett hode per plante.",
    "dyrkerad": "Så ett frø per plugg eller potte 1–2 cm dypt to til tre uker før utplanting, eller direkte når jorda er varm og frosten over. Forgrenede sorter kan toppes når de er rundt 20–40 cm høye. ProCut- og Sun-Fill-seriene skal ikke toppes. Plant i sol i næringsrik, godt drenert jord og bind opp på vindutsatte steder. Høst når de ytterste kronbladene begynner å løfte seg.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "procut",
        "navn": "ProCut"
      },
      {
        "handle": "vincents",
        "navn": "Vincent's",
        "omtale": "Snittsolsikker med en ekstra krans runde kronblad og oppadvendte hoder, mindre følsomme for daglengde.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "darjeeling",
        "navn": "Darjeeling",
        "fullt_navn": "Darjeeling",
        "farge": "bronse, rustbrun og gyllen",
        "nyanser": [
          "bronse",
          "brun",
          "gyllen"
        ],
        "fargegrupper": [
          "brun",
          "gul"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "fylt",
          "forgreinet",
          "lite pollen"
        ],
        "omtale": "Fylt, forgrenet solsikke med tette blomster i dyp bronse, rustbrunt og gull. Blomstrer fra midtsommer til høst og drysser lite pollen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/darjeeling-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Darjeeling",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "desert-sun",
        "navn": "Desert Sun",
        "fullt_navn": "Desert Sun",
        "farge": "rød med sitrongule og gylne kanter",
        "nyanser": [
          "rod",
          "gul",
          "gyllen"
        ],
        "fargegrupper": [
          "rod",
          "gul"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 18,
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "pollenfri",
          "forgreinet",
          "tofarget"
        ],
        "omtale": "Forgrenet solsikke med rike røde kronblad som får sitrongule og gylne kanter etter hvert som blomsten eldes. Pollenfri, med lange stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/desert-sun-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Desert Sun",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-sun-king",
        "navn": "Double Sun King",
        "fullt_navn": "Double Sun King",
        "farge": "gyllengul",
        "nyanser": [
          "gyllen"
        ],
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "fylt",
          "forgreinet"
        ],
        "omtale": "Høy, forgrenet solsikke med helt fylte, gyllengule blomster som minner om pomponger. Holder seg lenge i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/double-sun-king-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Sun King",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "earthwalker",
        "navn": "Earthwalker",
        "fullt_navn": "Earthwalker",
        "farge": "terrakotta, teglrød, rustbrun og kobber",
        "nyanser": [
          "terrakotta",
          "rod",
          "brun",
          "bronse"
        ],
        "fargegrupper": [
          "oransje",
          "rod",
          "brun"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 244,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Høy solsikke der fargen varierer fra plante til plante: terrakotta, teglrødt, brent sienna og av og til kobberbronse. Ikke en fast farge, men en sort med stor fargevariasjon. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/earthwalker-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Earthwalker",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "garden-statement",
        "navn": "Garden Statement",
        "fullt_navn": "Garden Statement",
        "farge": "sitrongul med mørk midte",
        "nyanser": [
          "lysgul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "halvfylt",
          "forgreinet"
        ],
        "omtale": "Forgrenet solsikke med halvfylte, sitrongule blomster i flere rekker rundt en mørk midte. Gir mange sidegreiner til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/garden-statement-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Garden Statement",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "procut-red",
        "navn": "Red",
        "fullt_navn": "ProCut Red",
        "serie": "procut",
        "andre_navn": [
          "ProCut® Red",
          "Pro-Cut Red"
        ],
        "farge": "dyp burgunder med mørk midte",
        "nyanser": [
          "burgunder"
        ],
        "fargegrupper": [
          "rod"
        ],
        "hoyde_cm_min": 120,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "pollenfri",
          "enstilket"
        ],
        "omtale": "Enstilket solsikke med dype burgunderfargede kronblad rundt en mørk midte. Pollenfri og laget for lange snittstilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/procut-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til ProCut Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summertime-mixture",
        "navn": "Summertime mixture",
        "fullt_navn": "Summertime mixture",
        "farge": "krem, gul og mørke toner, med lys eller mørk midte",
        "nyanser": [
          "gul",
          "kremhvit",
          "burgunder"
        ],
        "fargegrupper": [
          "gul",
          "hvit",
          "rod"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med lyse, gule og mørkere solsikker, med både lys og mørk midte. Blandingen kan ha både enstammede og forgreinede planter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/summertime-mixture-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summertime mixture",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "terracotta",
        "navn": "Terracotta",
        "fullt_navn": "Terracotta",
        "farge": "rustrød terrakotta med mørk skive",
        "nyanser": [
          "terrakotta",
          "oransje"
        ],
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 122,
        "hoyde_cm_max": 182,
        "egenskaper": [
          "F1-hybrid",
          "pollenfri",
          "mørk midte",
          "forgreinet"
        ],
        "omtale": "Leirfarget solsikke mellom oransje og rød, i rust, kobber og teglrødt rundt en nesten svart skive. Sterke stilker og god holdbarhet i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/terracotta-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Terracotta",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "vincents-pomelo",
        "navn": "Pomelo",
        "fullt_navn": "Vincent's Pomelo",
        "serie": "vincents",
        "farge": "klar, myk gul med mørk skive",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "pollenfri",
          "enstilket",
          "oppadvendt blomst",
          "mørk midte"
        ],
        "omtale": "Klart gule, runde kronblad rundt mørk skive, med hodet vendt oppover. Én stilk med én blomst per plant, så den bør sås i flere omganger.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/vincents-pomelo-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Vincent's Pomelo",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "helianthus-debilis",
    "latinsk_navn": "Helianthus debilis",
    "andre_navn": [
      "sunflower"
    ],
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus",
      "andre_navn": [
        "helianthus",
        "sunflower"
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
    "hoyde_cm_min": 102,
    "hoyde_cm_max": 114,
    "kulde": "halvhardfor",
    "omtale": "Solsikkeart med mindre blomster enn vanlig solsikke, rundt 8 cm, på korte sidestilker. Plantene blir godt forgreinet og blomstrer hele sommeren. Passer i små buketter og bakerst i bedet.",
    "dyrkerad": "Sås i februar til mai, spiretid opptil 21 dager. Forkultiver i pluggbrett, prikle til potter og plant ut på et varmt og solrikt sted når faren for frost er over. Toppes når plantene er rundt 20 cm for flere stilker.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "soluna",
        "navn": "Soluna",
        "omtale": "Småblomstret, godt forgreinet solsikke med runde blomster og mørk midte, laget for små buketter.",
        "foredler": "Van Hemert & Co"
      }
    ],
    "sorter": [
      {
        "handle": "soluna-bronze",
        "navn": "Bronze",
        "fullt_navn": "Soluna Bronze",
        "serie": "soluna",
        "farge": "bronse med mørk midte",
        "nyanser": [
          "bronse"
        ],
        "fargegrupper": [
          "brun"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 102,
        "hoyde_cm_max": 114,
        "egenskaper": [
          "forgreinet",
          "mørk midte"
        ],
        "omtale": "Små blomster i brent bronse med mørk midte. Godt forgreinet plante som gir mange korte stilker gjennom sommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-debilis/soluna-bronze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soluna Bronze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "soluna-gold",
        "navn": "Gold",
        "fullt_navn": "Soluna Gold",
        "serie": "soluna",
        "farge": "gullgul med mørk midte",
        "nyanser": [
          "gyllen"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 102,
        "hoyde_cm_max": 114,
        "egenskaper": [
          "forgreinet",
          "mørk midte"
        ],
        "omtale": "Små, gylne blomster med mørk midte på en godt forgreinet plante. Gir mange stilker til små buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-debilis/soluna-gold-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soluna Gold",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "soluna-mixed",
        "navn": "Mixed",
        "fullt_navn": "Soluna Mixed",
        "serie": "soluna",
        "andre_navn": [
          "Soluna Mix"
        ],
        "farge": "gull, sitrongul, bronse og krem med mørk midte",
        "nyanser": [
          "gyllen",
          "lysgul",
          "bronse",
          "kremhvit"
        ],
        "fargegrupper": [
          "gul",
          "brun",
          "hvit"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 102,
        "hoyde_cm_max": 114,
        "egenskaper": [
          "blanding",
          "forgreinet",
          "mørk midte"
        ],
        "omtale": "Frøblanding av Soluna-fargene: gull, myk sitrongul, bronse og krem, alle med mørk midte. Små blomster på forgreinede planter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-debilis/soluna-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soluna Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "helianthus-maximiliani",
    "latinsk_navn": "Helianthus maximiliani",
    "andre_navn": [
      "Maximilian sunflower",
      "Maximilian's sunflower",
      "perennial sunflower"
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
    "hoyde_cm_max": 244,
    "planteavstand_cm": 45,
    "blomstring_fra": 8,
    "blomstring_til": 10,
    "kulde": "hardfor",
    "omtale": "Høy, flerårig solsikke fra præriene i Nord-Amerika. Mange gule blomster på 5–8 cm sitter langs øvre del av stengelen, og bladene er smale, grågrønne og ofte brettet på langs. Blomstrer sent og passer bakerst i bed og til snitt.",
    "dyrkerad": "Så inne 8–10 uker før siste frost, spiretid rundt 14 dager ved 21 °C, eller direkte når jorda holder 21 °C. Prikle når de første ekte bladene kommer, herd og plant ut etter siste frost med 45–60 cm avstand i sol. Sprer seg raskt og bør deles hvert tredje år. Høst når en firedel til en tredel av blomstene på stilken er åpne. Høye planter kan trenge støtte.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "helianthus-maximiliani",
        "navn": "Helianthus maximiliani",
        "fullt_navn": "Helianthus maximiliani",
        "farge": "gul med gul midte",
        "nyanser": [
          "gul"
        ],
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "egenskaper": [
          "arten"
        ],
        "omtale": "Den rene arten med enkle, gule blomster og lys gul skive, mange blomster langs stengelen. Blomstrer sent på sommeren og om høsten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-maximiliani/helianthus-maximiliani-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Helianthus maximiliani",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "heliopsis-helianthoides",
    "latinsk_navn": "Heliopsis helianthoides",
    "navn": "Rusoløye",
    "andre_navn": [
      "glattsoløye",
      "Heliopsis scabra",
      "Heliopsis helianthoides var. scabra",
      "false sunflower",
      "ox-eye sunflower",
      "dagöga"
    ],
    "slekt": {
      "handle": "soloye",
      "navn": "Soløye",
      "latinsk_navn": "Heliopsis",
      "andre_navn": [
        "heliopsis"
      ]
    },
    "familie": "Asteraceae",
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
    "hoyde_cm_min": 90,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 45,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "herdighet": "H4",
    "kulde": "hardfor",
    "omtale": "Opprett staude med stive stengler, ru blad og solsikkelignende korgblomster, 5 til 10 cm brede. Blomstrer lenge fra sommer til høst, er en holdbar snittblomst og trekker til seg sommerfugler.",
    "dyrkerad": "Sås tynt inne fra februar til mai med et tynt dekke av vermikulitt, lyst og fuktig ved 18 til 25 °C. Spiring tar opptil 30 dager. Prikles i små potter, herdes i et par uker og plantes ut når frostfaren er over, 45 cm fra hverandre i full sol og næringsrik, jevnt fuktig og veldrenert jord. Høye planter kan trenge støtte.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "bleeding-hearts",
        "navn": "Bleeding Hearts",
        "fullt_navn": "Bleeding Hearts",
        "andre_navn": [
          "Heliopsis helianthoides var. scabra 'Bleeding Hearts'"
        ],
        "farge": "ildrød som blir oransjerød og så bronse",
        "nyanser": [
          "rod",
          "oransje",
          "bronse"
        ],
        "fargegrupper": [
          "rod",
          "oransje",
          "brun"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "mørkt løv",
          "enkel blomst"
        ],
        "omtale": "Ildrøde, enkle blomster som går over i oransjerødt og bronse når de eldes, over mørkt purpurfarget løv og svarte stengler. Blomstrer første år fra frø.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/heliopsis-helianthoides/bleeding-hearts-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bleeding Hearts",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "gaura-lindheimeri",
    "latinsk_navn": "Gaura lindheimeri",
    "navn": "Sommerlys",
    "andre_navn": [
      "Oenothera lindheimeri",
      "gaura"
    ],
    "slekt": {
      "handle": "sommerlys",
      "navn": "Sommerlys",
      "latinsk_navn": "Gaura",
      "andre_navn": [
        "gaura"
      ]
    },
    "familie": "Onagraceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 60,
    "blomstring_fra": 5,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Staude med lange, tynne og luftige stilker der små stjerneformede blomster åpner seg etter hvert fra spisse knopper. Gir et lett slør i bed og buketter, og tåler tørke godt når den er etablert. Blomstrer første år fra frø og dyrkes ofte som sommerblomst i Norge.",
    "dyrkerad": "Sås inne fra januar til mai, oppå eller svært grunt, ved 18 til 25 °C. Spiringen er ujevn og kan ta fra to uker til to måneder. Prikles i 8 til 9 cm potter, herdes og plantes ut når frostfaren er over, med god plass (60 til 90 cm for fullvoksne planter). Vil ha sol, ly og veldrenert jord uten stående vann om vinteren. Klippes ned ved bakken sent på vinteren.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "emmeline",
        "navn": "Emmeline",
        "omtale": "Kompakt, godt forgreinet frøserie av gaura som blomstrer fra vår til høst og finnes i hvit, Pink Bouquet og blanding.",
        "foredler": "Floranova"
      }
    ],
    "sorter": [
      {
        "handle": "emmeline-pink-bouquet",
        "navn": "Pink Bouquet",
        "fullt_navn": "Emmeline Pink Bouquet",
        "serie": "emmeline",
        "farge": "sterk rosa, sart rosa og eplerosa toner",
        "nyanser": [
          "rosa",
          "lyserosa",
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "kompakt",
          "varierende farge",
          "mørkt løv"
        ],
        "omtale": "Kompakt sort der fargen varierer fra sterk rosa til nesten hvit med rosa skjær. Har mørkere løv enn Emmeline White og passer i krukker og forkant av bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gaura-lindheimeri/emmeline-pink-bouquet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Emmeline Pink Bouquet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summerbreeze",
        "navn": "Summerbreeze",
        "fullt_navn": "Summerbreeze",
        "andre_navn": [
          "Summer Breeze"
        ],
        "farge": "hvit med mørkrosa knopper",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 100,
        "omtale": "Hvite blomster og mørkrosa knopper på de samme lange, tynne stilkene. Blomstene åpner seg gradvis, så planten holder et luftig uttrykk lenge.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gaura-lindheimeri/summerbreeze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summerbreeze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
      "Delphinium consolida",
      "larkspur",
      "ettårig ridderspore"
    ],
    "slekt": {
      "handle": "sommerridderspore",
      "navn": "Sommerridderspore",
      "latinsk_navn": "Consolida",
      "andre_navn": [
        "larkspur"
      ]
    },
    "familie": "Ranunculaceae",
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
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 15,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig slektning av ridderspore med slanke, forgrenede spir tett besatt med enkle eller fylte blomster i blått, lilla, rosa og hvitt. Lettere i uttrykket enn stauderidderspore, og mye brukt til snitt og tørking. Hele planten, også frøene, er giftig.",
    "dyrkerad": "Så direkte på voksestedet så snart jorda kan bearbeides om våren, eller om høsten. Planten har pælerot og tåler dårlig omplanting. Frøene er mørkespirere: dekk med ca. 0,5 cm jord. De spirer best kjølig, ca. 12–15 °C, og Johnny's oppgir at de ikke spirer over 13 °C jordtemperatur. Spiretid 14–21 dager. Kjøl frøene en uke i kjøleskap (ca. 2 °C) før såing. Plantene trenger en kjølig periode på rundt seks uker for å sette blomst. Tynn til 10–20 cm, sett opp nett eller støtte, og høst når 2–3 blomster nederst på spiret er åpne. Til tørking venter du til de fleste blomstene er åpne. Hold unna moden frukt (etylen).",
    "status": "godkjent",
    "serier": [
      {
        "handle": "qis-sommerridderspore",
        "navn": "QIS",
        "omtale": "Serie for planlagt snittproduksjon med jevn blomstring, gode stilker og sju farger pluss formelblanding."
      },
      {
        "handle": "fancy",
        "navn": "Fancy",
        "omtale": "Serie med fylte blomster i fargene Belladonna, Purple Picotee og Smokey Eyes."
      }
    ],
    "sorter": [
      {
        "handle": "carmine-rose",
        "navn": "Carmine Rose",
        "fullt_navn": "Carmine Rose",
        "farge": "karminrosa",
        "nyanser": [
          "sterkrosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Høye spir med fylte blomster i karminrosa. Passer i snittbedet og i høye buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/carmine-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Carmine Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dark-blue",
        "navn": "Dark Blue",
        "fullt_navn": "Dark Blue",
        "farge": "indigoblå",
        "nyanser": [
          "morkbla"
        ],
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Høye spir tett besatt med fylte blomster i dyp indigoblått.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/dark-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dark Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "fancy-smokey-eyes",
        "navn": "Smokey Eyes",
        "fullt_navn": "Fancy Smokey Eyes",
        "serie": "fancy",
        "andre_navn": [
          "Smokey Eyes"
        ],
        "farge": "sølvhvit med lavendel midte og svak lavendeltone",
        "nyanser": [
          "hvit",
          "lavendel"
        ],
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte, sølvhvite blomster med lavendelfarget midte og et svakt lavendelskjær. Fargen går fra nesten hvitt til lys lilla, og spirene er lette og forgrenede.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/fancy-smokey-eyes-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Fancy Smokey Eyes",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "frosted-skies",
        "navn": "Frosted Skies",
        "fullt_navn": "Frosted Skies",
        "farge": "hvit med lavendelblå og lilla toner",
        "nyanser": [
          "hvit",
          "lysebla",
          "lavendel"
        ],
        "fargegrupper": [
          "hvit",
          "bla",
          "lilla"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "tofarget"
        ],
        "omtale": "Tofargede blomster i hvitt med kjølig blå og lavendelblå farge, som om de er penslet. Blomstene er omtrent 4 cm.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/frosted-skies-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Frosted Skies",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lilac-lass",
        "navn": "Lilac Lass",
        "fullt_navn": "Lilac Lass",
        "farge": "lillablå",
        "nyanser": [
          "lavendel"
        ],
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte blomster i lilla med blått skjær, på høye stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/lilac-lass-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lilac Lass",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "little-boy-blue",
        "navn": "Little Boy Blue",
        "fullt_navn": "Little Boy Blue",
        "farge": "sølvaktig lavendelblå",
        "nyanser": [
          "lysebla",
          "lavendel"
        ],
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Høye spir med fylte blomster i sølvaktig lavendelblått.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/little-boy-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Little Boy Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pretty-pink",
        "navn": "Pretty Pink",
        "fullt_navn": "Pretty Pink",
        "farge": "lyserosa med et anstrøk av lysegrønt",
        "nyanser": [
          "lyserosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte, lyserosa blomster med et svakt grønt anstrøk, tett samlet i høye spir.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/pretty-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pretty Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "qis-mix",
        "navn": "Mix",
        "fullt_navn": "QIS mix",
        "serie": "qis-sommerridderspore",
        "andre_navn": [
          "QIS Formula Mix"
        ],
        "farge": "blanding av blått, rosa, lilla og hvitt",
        "nyanser": [
          "morkbla",
          "lysebla",
          "sterkrosa",
          "lyserosa",
          "rosa",
          "lavendel",
          "hvit"
        ],
        "fargegrupper": [
          "bla",
          "rosa",
          "lilla",
          "hvit"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "blanding",
          "fylt"
        ],
        "omtale": "Formelblanding av QIS-fargene: karmin, mørkeblå, lyseblå, lyserosa, lilla, rosa og hvit. Mest fylte blomster med noen enkle innimellom. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/qis-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til QIS mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "summer-bouquet-mixed",
        "navn": "Summer Bouquet Mixed",
        "fullt_navn": "Summer Bouquet Mixed",
        "farge": "blanding av lilla, hvitt, blått og rosa",
        "nyanser": [
          "lavendel",
          "hvit",
          "morkbla",
          "lysebla",
          "lyserosa",
          "sterkrosa"
        ],
        "fargegrupper": [
          "lilla",
          "hvit",
          "bla",
          "rosa"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "blanding",
          "fylt"
        ],
        "omtale": "Formelblanding av fylte blomster i lilla, hvitt, mørkeblått, lavendelblått, lyserosa og karminrosa. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/summer-bouquet-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Bouquet Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "white-lady",
        "navn": "White Lady",
        "fullt_navn": "White Lady",
        "farge": "snøhvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 90,
        "omtale": "Snøhvite blomster på sterke stilker. Holder seg godt tørket. Frøene spirer ujevnt over omtrent seks uker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/consolida-ajacis/white-lady-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Lady",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "centranthus-ruber",
    "latinsk_navn": "Centranthus ruber",
    "navn": "Rød sporeblom",
    "andre_navn": [
      "red valerian",
      "Jupiter's beard",
      "rød sporebaldrian",
      "Valeriana rubra",
      "Kentranthus ruber",
      "raud sporeblom"
    ],
    "slekt": {
      "handle": "sporeblom",
      "navn": "Sporeblom",
      "latinsk_navn": "Centranthus",
      "andre_navn": [
        "centranthus"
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
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 35,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "herdighet": "H6",
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Kortlivet staude fra Middelhavet med grågrønne blad og tette, luftige skjermer av små blomster med spore, i rødt, rosa eller hvitt. Tåler tørke godt, trives i grusbed og på murer, og er populær hos bier og sommerfugler. Fin som luftig fyll i buketter.",
    "dyrkerad": "Kan forsås inne eller sås direkte når jorda er varm. Frøene er lysspirere og skal ikke dekkes. Plant i full sol i godt drenert, ikke for næringsrik jord. Mye gjødsel gir mye blad og færre blomster. Trenger ikke toppes eller bindes opp. Klipp lett tilbake etter første blomstring for ny blomstring, eller klipp hardt ned i juli om selvsåing blir et problem. Planten er kortlivet, men holder seg ved selvsåing.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "rosenrot",
        "navn": "Rosenrot",
        "fullt_navn": "Rosenrot",
        "farge": "bringebærrosa, litt dempet",
        "nyanser": [
          "rosa"
        ],
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "omtale": "Små stjerneformede blomster i luftige skjermer i varme, litt dempede bringebærrosa toner over grågrønt løv. Lang blomstring og tørketålende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/centranthus-ruber/rosenrot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rosenrot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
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
      "sea holly",
      "blue eryngo"
    ],
    "slekt": {
      "handle": "stikle",
      "navn": "Stikle",
      "latinsk_navn": "Eryngium",
      "andre_navn": [
        "eryngium"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 95,
    "hoyde_cm_max": 95,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Staude med små, piggete kuleformede blomsterhoder omgitt av spisse høyblad. Mye brukt i buketter og i tørre, solrike bed.",
    "dyrkerad": "Kan sås hele året. Dekk frøet lett. Frøet kan trenge en kuldeperiode (ca. 4 °C i et par uker) for å spire, og spiringen er ujevn, 5–90 dager. Prikle hver spire i egen nedbrytbar potte, siden planten har lang pælerot. Plant i sol i mager, godt drenert jord. På fuktig, tung jord blir den slapp. Glitter-serien blomstrer første år uten kuldebehandling når den sås desember–mars.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "silver-glitter",
        "navn": "Silver Glitter",
        "fullt_navn": "Silver Glitter",
        "farge": "sølvhvit",
        "nyanser": [
          "hvit"
        ],
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blomstrer første år"
        ],
        "omtale": "Sølvhvite blomsterhoder som ligner nåleputer. Butikken selger den som søstersorten til Blue Glitter. Blomstrer første år og passer både i bed og buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eryngium-planum/silver-glitter-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Silver Glitter",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "astrantia-major",
    "latinsk_navn": "Astrantia major",
    "navn": "Stjerneskjerm",
    "andre_navn": [
      "storstjerneskjerm",
      "stor stjerneskjerm",
      "great masterwort",
      "masterwort",
      "stärnflocka"
    ],
    "slekt": {
      "handle": "stjerneskjerm",
      "navn": "Stjerneskjerm",
      "latinsk_navn": "Astrantia",
      "andre_navn": [
        "astrantia"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 35,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "herdighet": "H8",
    "kulde": "hardfor",
    "vaseliv_dager_min": 14,
    "vaseliv_dager_max": 14,
    "omtale": "Tuedannende staude fra fjellområder i Sør- og Mellom-Europa, med håndflikete blad og små blomsterskjermer omgitt av en krage av spisse, papiraktige svøpblad. God rabattplante og snittblomst som også kan tørkes.",
    "dyrkerad": "Frøet trenger fukt og kulde: legg det på fuktig såjord i en lukket pose i kjøleskap (ca. 4 °C) i 3–5 uker. Dekk bare svært lett etterpå, siden lys hjelper spiringen, og hold 18–21 °C. Spiring tar 21–30 dager. Prikle ut i egne potter og dyrk videre kjølig (7–10 °C), og herd i 10–15 dager før utplanting om våren. Vil ha næringsrik, jevnt fuktig, men godt drenert jord i sol eller halvskygge. Høst når knoppene akkurat åpner seg, og fjern visne blomster for lengre blomstring. Til tørking: høst før frøsetting og heng opp ned.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "major-mixed-colours",
        "navn": "Major Mixed Colours",
        "fullt_navn": "Major Mixed Colours",
        "andre_navn": [
          "Astrantia Species Mixed"
        ],
        "farge": "blanding: hvit, rosa, rubinrød, lilla, grønne spisser",
        "nyanser": [
          "hvit",
          "rosa",
          "morkrod",
          "lilla",
          "gronn"
        ],
        "fargegrupper": [
          "hvit",
          "rosa",
          "rod",
          "lilla",
          "gronn"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding av stjerneskjerm i hvitt, rosa, dyp rubinrødt og lilla, med mørke stengler. Blandingen inneholder også 'Shaggy', som har stor krage med grønne spisser. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-major/major-mixed-colours-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Major Mixed Colours",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-541-580",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
