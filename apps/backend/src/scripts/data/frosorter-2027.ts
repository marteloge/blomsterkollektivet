import type { ArtInn } from "../../workflows/plantebibliotek/skjema"
import type { KULDE } from "../../modules/plantebibliotek/models/felles"

// FRØSORTENE MARTE KJØPTE TIL 2027: 97 sorter i 35 arter, til legg-inn-frosorter-2027.ts.
// Opplysningene er hentet fra frøfirma og foredlere 2026-12-29, og hver sort er kontrollert mot minst én side som er
// lest. Kildene per art og sort, og sortene som er usikre, står i docs/kilder/frosorter-2027.md. Tomt felt betyr at
// ingen kilde oppga det. Navnene på slekt og art er ordene Marte bruker i sortslisten. Andre norske navn står i
// andre_navn, så søket finner dem. Hodene er KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export type Frosort = ArtInn & {
  kulde?: (typeof KULDE)[number]
  vaseliv_dager_min?: number
  vaseliv_dager_max?: number
}

export const ARTER: Frosort[] = [
  {
    "handle": "aquilegia-caerulea",
    "latinsk_navn": "Aquilegia caerulea",
    "andre_navn": [
      "columbine",
      "Rocky Mountain columbine"
    ],
    "slekt": {
      "handle": "akeleie",
      "navn": "Akeleie",
      "latinsk_navn": "Aquilegia",
      "andre_navn": [
        "aquilegia",
        "columbine"
      ]
    },
    "familie": "Ranunculaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 81,
    "hoyde_cm_max": 81,
    "planteavstand_cm": 41,
    "blomstring_fra": 5,
    "blomstring_til": 6,
    "kulde": "hardfor",
    "omtale": "Flerårig akeleie med store, langsporede blomster og blågrønt, fliket løv. Blomstrer om våren og forsommeren og trekker til seg sommerfugler.",
    "dyrkerad": "Lysspirer: trykk frøet ned i jorden uten å dekke det, og hold det fuktig. Spirer på 14 til 21 dager ved 18 til 21 °C. Frøet kan kjøles i 5 dager før såing. Så 8 til 10 uker før siste frost, og plant ut etter siste frost. Til snitt høstes stilken når halvparten av blomstene er åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "blue-star",
        "navn": "Blue Star",
        "fullt_navn": "Blue Star",
        "farge": "blå med hvit krone",
        "fargegrupper": [
          "bla",
          "hvit"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 81,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "langsporet"
        ],
        "omtale": "Store blå blomster med hvit krone i midten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/aquilegia-caerulea/blue-star-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blue Star",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "tropaeolum-majus",
    "latinsk_navn": "Tropaeolum majus",
    "navn": "Blomkarse",
    "andre_navn": [
      "nasturtium",
      "garden nasturtium",
      "Indian cress"
    ],
    "slekt": {
      "handle": "blomkarse",
      "navn": "Blomkarse",
      "latinsk_navn": "Tropaeolum",
      "andre_navn": [
        "tropaeolum",
        "nasturtium"
      ]
    },
    "familie": "Tropaeolaceae",
    "levetid": "ettarig",
    "bruk": [
      "bed",
      "krukke",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 40,
    "planteavstand_cm": 45,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "omtale": "Ettårig, saftig plante fra Sør-Amerika som kryper, klatrer eller henger. Hele planten er spiselig: unge blad smaker som vannkarse og blomstene er søte og litt sterke.",
    "dyrkerad": "Mørkespirer: dekk frøet 1 til 2,5 cm. Så inne i potter (5 til 6 frø per 15 cm potte) i februar og mars, eller direkte ute fra mars/april til tidlig juli. Spirer på 7 til 21 dager. Plant ut i mai med ca. 45 cm avstand. Ikke gjødsle for mye, da blir det mer blad enn blomst. Klatrende typer trenger noe å klatre i.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "antique-salmon",
        "navn": "Antique Salmon",
        "fullt_navn": "Antique Salmon",
        "farge": "lys laksefersken med aprikos tone og rødlig svelg",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 30,
        "egenskaper": [
          "halvfylt",
          "klatrende"
        ],
        "omtale": "Bløt laksefersken, halvfylte blomster med bølgete kronblad, ofte med lysere aprikos tone og rødlig svelg. Kan klatre eller dekke bakken.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tropaeolum-majus/antique-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Antique Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "blomsterert"
    ],
    "slekt": {
      "handle": "erteblomst",
      "navn": "Erteblomst",
      "latinsk_navn": "Lathyrus",
      "andre_navn": [
        "flatbelg",
        "lathyrus",
        "sweet pea"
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
    "planteavstand_cm": 15,
    "blomstring_fra": 5,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 6,
    "omtale": "Ettårig klatreplante som klatrer med slyngtråder. Gir duftende blomster på lange stilker og er en klassiker til snitt. Frøene er giftige.",
    "dyrkerad": "Kan bløtlegges i 24 timer. Mørkespirer: så 1 til 2,5 cm dypt, to frø per potte, og dekk til mot lys. Spirer på 14 til 21 dager ved 13 til 18 °C. Kan sås fra høst til mars. Planter som overvintrer kaldt blir sterkere. Hold småplantene kjølig. Topp når planten har 3 til 4 bladpar (15 til 20 cm). Trenger nett eller stativ. Avstand 10 til 20 cm. Høst når halvparten av blomstene på stilken er åpne, og plukk ofte, ellers stopper blomstringen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "spring-sunshine",
        "navn": "Spring Sunshine"
      }
    ],
    "sorter": [
      {
        "handle": "apricot-queen",
        "navn": "Apricot Queen",
        "fullt_navn": "Apricot Queen",
        "farge": "fersken og laks som lysner mot kanten",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "duft",
          "krusete"
        ],
        "omtale": "Krusete blomster i myk fersken og laks som lysner mot kanten. Lange stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/apricot-queen-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Queen",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bix",
        "navn": "Bix",
        "fullt_navn": "Bix",
        "farge": "krem med rosa kant",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 183,
        "hoyde_cm_max": 244,
        "egenskaper": [
          "tidlig",
          "spencer",
          "krusete"
        ],
        "omtale": "Store, krusete blomster i krem med rosa kant på lange, rette stilker. Tidlig Spencer-type foredlet av Keith Hammett.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/bix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "castlewellan",
        "navn": "Castlewellan",
        "fullt_navn": "Castlewellan",
        "farge": "blek pastellfersken på kremgrunn",
        "fargegrupper": [
          "oransje",
          "hvit"
        ],
        "egenskaper": [
          "duft",
          "krusete"
        ],
        "omtale": "Krusete blomster i blek pastellfersken på kremhvit bunn. Kraftig og langstilket, blomstrer lenge.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/castlewellan-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Castlewellan",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "charlies-angel",
        "navn": "Charlie's Angel",
        "fullt_navn": "Charlie's Angel",
        "farge": "lys blå",
        "fargegrupper": [
          "bla"
        ],
        "egenskaper": [
          "duft",
          "krusete"
        ],
        "omtale": "Lyseblå, krusete blomster på lange stilker, med god duft. Foredlet av Charlie Hanmer, lansert i 1990.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/charlies-angel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Charlie's Angel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "juliet",
        "navn": "Juliet",
        "fullt_navn": "Juliet",
        "farge": "krem med aprikos skjær",
        "fargegrupper": [
          "hvit",
          "oransje"
        ],
        "egenskaper": [
          "duft"
        ],
        "omtale": "Kremhvite blomster med et skjær av aprikos og sterk duft. Fin til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/juliet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Juliet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "kings-ransom",
        "navn": "King's Ransom",
        "fullt_navn": "King's Ransom",
        "farge": "dus aprikos og mauve, skifter med alderen",
        "fargegrupper": [
          "oransje",
          "rosa",
          "lilla"
        ],
        "egenskaper": [
          "duft",
          "fargeskift"
        ],
        "omtale": "Uvanlig farge beskrevet som dus aprikos-mauve, brent oransje eller dus laks, og blomstene skifter farge når de eldes. Foredlet av Andy Beane, lansert av Kings Seeds.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/kings-ransom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til King's Ransom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "spring-sunshine-champagne",
        "navn": "Champagne",
        "fullt_navn": "Spring Sunshine Champagne",
        "serie": "spring-sunshine",
        "farge": "lyserosa og krem",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "egenskaper": [
          "duft"
        ],
        "omtale": "Blomster i en blanding av lys rosa og krem med god duft og lange snittstilker. Mye brukt til bryllup.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/spring-sunshine-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Spring Sunshine Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "bracted strawflower",
      "høststråblom"
    ],
    "slekt": {
      "handle": "evighetsblomst",
      "navn": "Evighetsblomst",
      "latinsk_navn": "Xerochrysum",
      "andre_navn": [
        "helichrysum",
        "strawflower",
        "xerochrysum"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 91,
    "hoyde_cm_max": 102,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig korgplante med tørre, papiraktige blomster i sterke farger. Brukes fersk og tørket.",
    "dyrkerad": "Lysspirer: ikke dekk frøet, vann nedenfra eller dusj. Spirer på 7 til 10 dager ved 21 til 24 °C. Så inne 4 til 6 uker før utplanting, herd og plant ut etter frostfare. Topp for jevn forgreining, kan trenge støtte. Avstand 25 til 30 cm. Høst når 2 til 3 lag kronblad har åpnet seg, men før midten vises, både til fersk bruk og tørking.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "silvery-rose",
        "navn": "Silvery Rose",
        "fullt_navn": "Silvery Rose",
        "farge": "hvit til kremhvit med rosa tupper",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte blomster i hvitt til kremhvitt med rosa på kronbladtuppene. Det rosa er svakt på unge blomster og blir mørkere etter hvert.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/silvery-rose-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Silvery Rose",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "viola-cornuta",
    "latinsk_navn": "Viola cornuta",
    "navn": "Hornfiol",
    "andre_navn": [
      "horned violet",
      "viola",
      "stemorsblomst"
    ],
    "slekt": {
      "handle": "fiol",
      "navn": "Fiol",
      "latinsk_navn": "Viola",
      "andre_navn": [
        "stemorsblomst",
        "viola",
        "pansy",
        "violet"
      ]
    },
    "familie": "Violaceae",
    "levetid": "ettarig",
    "bruk": [
      "bed",
      "krukke",
      "snittblomst",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 15,
    "hoyde_cm_max": 25,
    "planteavstand_cm": 15,
    "blomstring_fra": 5,
    "kulde": "hardfor",
    "omtale": "Småblomstret fiol som blomstrer i kjølig vær og kan blomstre gjennom milde vintre. Brukes i bed og krukker, og planter som overvintrer i kaldt veksthus gir lange stilker til små buketter. Blomstene er spiselige.",
    "dyrkerad": "Oppbevar frøet kjølig og unngå å så i varme. Mørkespirer: dekk frøet helt. Så januar til april eller i september. Spirer på 10 til 21 dager ved 18 til 21 °C. Klar til omplanting etter 4 til 6 uker, blomstrer etter 12 til 16 uker. Herd gradvis og plant med 15 til 20 cm avstand. Til snitt høstes lange stilker med minst én åpen blomst. Nyplukking forlenger blomstringen.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "floral-power",
        "navn": "Floral Power",
        "omtale": "Stor F1-serie av hornfiol laget for tidlig vårsalg og høstsalg.",
        "foredler": "Takii"
      },
      {
        "handle": "penny",
        "navn": "Penny"
      }
    ],
    "sorter": [
      {
        "handle": "caramel-lilac-bronze",
        "navn": "Caramel Lilac Bronze",
        "fullt_navn": "Caramel Lilac Bronze",
        "farge": "bronse med lys lilla kant",
        "fargegrupper": [
          "brun",
          "lilla"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "omtale": "Bronsefarget fiol med lys lilla kant. Tett planting og lett topping gir lange, tynne stilker til små buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-cornuta/caramel-lilac-bronze-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Caramel Lilac Bronze",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "floral-power-antique-plum",
        "navn": "Antique Plum",
        "fullt_navn": "Floral Power Antique Plum",
        "serie": "floral-power",
        "andre_navn": [
          "Floral Power Plum Antique"
        ],
        "farge": "blanding av plomme, rosa, mauve og gull",
        "fargegrupper": [
          "lilla",
          "rosa",
          "gul"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 4,
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "duft",
          "varierende farge"
        ],
        "omtale": "Små, svakt duftende blomster i plomme, rosa, mauve og gull. Overvintret i kaldt veksthus gir den 30 til 50 cm lange stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-cornuta/floral-power-antique-plum-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Floral Power Antique Plum",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "penny-marina",
        "navn": "Marina",
        "fullt_navn": "Penny Marina",
        "serie": "penny",
        "farge": "lyseblå med mørk indigo flekk",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 10,
        "hoyde_cm_max": 15,
        "egenskaper": [
          "F1-hybrid",
          "spiselig"
        ],
        "omtale": "Lyseblå blomster med mørk indigo flekk i midten. Kompakt, og overvintrede planter gir 30 til 50 cm lange stilker om våren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-cornuta/penny-marina-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Penny Marina",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "viola-x-wittrockiana",
    "latinsk_navn": "Viola x wittrockiana",
    "navn": "Stemorsblomst",
    "andre_navn": [
      "pansy",
      "hagestemorsblomst",
      "Viola wittrockiana",
      "hagestemorsblom"
    ],
    "slekt": {
      "handle": "fiol",
      "navn": "Fiol",
      "latinsk_navn": "Viola",
      "andre_navn": [
        "stemorsblomst",
        "viola",
        "pansy",
        "violet"
      ]
    },
    "familie": "Violaceae",
    "levetid": "ettarig",
    "bruk": [
      "bed",
      "krukke",
      "snittblomst",
      "spiselig"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 20,
    "hoyde_cm_max": 25,
    "planteavstand_cm": 15,
    "kulde": "hardfor",
    "vaseliv_dager_min": 2,
    "vaseliv_dager_max": 4,
    "omtale": "Stemorsblomst med store blomster i mange farger, brukt i bed, kasser og krukker vår og høst. Enkelte sorter gir lange stilker til snitt når de overvintrer.",
    "dyrkerad": "For vårblomstring sås mai til tidlig juli og plantes ut i september. Strø tynt, dekk lett med vermikulitt og hold 15 til 18 °C. Spirer på 10 til 14 dager. Høy temperatur og ujevn fuktighet er vanligste årsak til dårlig spiring. Prikle når småplantene kan håndteres. For sommerblomstring sås i mars. Avstand 15 til 23 cm. Til snitt høstes lange stilker med minst én åpen blomst.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "frizzle-sizzle",
        "navn": "Frizzle Sizzle",
        "omtale": "Stemorsblomster med dypt krusete kanter."
      },
      {
        "handle": "inspire",
        "navn": "Inspire"
      },
      {
        "handle": "matrix",
        "navn": "Matrix"
      },
      {
        "handle": "nature",
        "navn": "Nature"
      }
    ],
    "sorter": [
      {
        "handle": "chianti-mixed",
        "navn": "Chianti Mixed",
        "fullt_navn": "Chianti Mixed",
        "farge": "terrakotta, laks, bringebær og vinrød",
        "fargegrupper": [
          "oransje",
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 20,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "blanding",
          "halvkrusete"
        ],
        "omtale": "Blanding av halvkrusete blomster i terrakotta, laks, bringebær og vinrødt med stripete og årete ansikt. Italiensk blanding med gammeldags preg. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/chianti-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chianti Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "frizzle-sizzle-yellow-blue-swirl",
        "navn": "Yellow & Blue Swirl",
        "fullt_navn": "Frizzle Sizzle Yellow & Blue Swirl",
        "serie": "frizzle-sizzle",
        "farge": "gul og blå",
        "fargegrupper": [
          "gul",
          "bla"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "krusete",
          "duft"
        ],
        "omtale": "Dypt krusete blomster med kanter i gult og blått og svak duft. Overvintret gir den stilker til vårbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/frizzle-sizzle-yellow-blue-swirl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Frizzle Sizzle Yellow & Blue Swirl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "inspire-peach",
        "navn": "Peach",
        "fullt_navn": "Inspire Peach",
        "serie": "inspire",
        "andre_navn": [
          "Inspire Peach Shades"
        ],
        "farge": "varm, myk fersken",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Kompakt sort med varme, myke ferskenfargede blomster, for både høst- og vårblomstring.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/inspire-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Inspire Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "matrix-sunrise",
        "navn": "Sunrise",
        "fullt_navn": "Matrix Sunrise",
        "serie": "matrix",
        "farge": "fersken, korall, rosa og gull med mørk midte",
        "fargegrupper": [
          "oransje",
          "rosa",
          "gul"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "varierende farge"
        ],
        "omtale": "Store blomster i fersken, korall, rosa og gull med mørk midte. Holder farge og form godt i ustabilt vårvær.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/matrix-sunrise-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Matrix Sunrise",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "nature-antique-shades",
        "navn": "Antique Shades",
        "fullt_navn": "Nature Antique Shades",
        "serie": "nature",
        "farge": "krem, karamell, mauve, lys rosa og gull",
        "fargegrupper": [
          "hvit",
          "brun",
          "lilla",
          "rosa",
          "gul"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "F1-hybrid",
          "blanding",
          "duft"
        ],
        "omtale": "Blanding av krem, karamell, mauve, lys rosa og gull med svak duft. Overvintret eller tidlig sådd gir den 30 til 40 cm lange stilker til snitt. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/nature-antique-shades-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Nature Antique Shades",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "strawberry-orchid",
        "navn": "Strawberry Orchid",
        "fullt_navn": "Strawberry Orchid",
        "farge": "bærrosa, magenta og rosaskjær på hvitt",
        "fargegrupper": [
          "rosa",
          "lilla",
          "hvit"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "varierende farge"
        ],
        "omtale": "Nyanser av bærrosa, magenta og hvitt med rosa skjær. Lave, tette planter for vårfarge i krukker og kanter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/strawberry-orchid-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Strawberry Orchid",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "lejongap",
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
    "hoyde_cm_min": 20,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 22,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Løvemunn kommer fra Sør-Europa og er egentlig flerårig, men dyrkes som ettårig sommerplante i Norge. Blomstene sitter tett i aks og finnes i svært mange farger. Sortene deles i blomstringsgrupper 1–4 etter krav til lys og varme. Gruppe 1–2 er for kjølig vær og kort dag, 3–4 for lange, lyse og varme dager.",
    "dyrkerad": "Sås inne januar til april, 8–10 uker før utplanting. Lysspirer: strø frøene på overflaten og dekk høyst med litt vermikulitt. Spirer på 7–14 dager ved 18–24 °C. Topp plantene hvis du vil ha flere stilker. Plantes ut etter siste frost med 10–30 cm avstand, tettest for snitt. Høstes når de nederste 1/3 til 1/2 av blomstene på akset er åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "avignon",
        "navn": "Avignon",
        "omtale": "Snittserie i gruppe 2 for middels lys og kjølig til mild temperatur, plantes fra sensommer til tidlig vår i drivhus eller ute.",
        "foredler": "Evanthia"
      },
      {
        "handle": "chantilly",
        "navn": "Chantilly",
        "omtale": "Store, åpne blomster med svak duft, for kort dag og lav temperatur.",
        "foredler": "Takii"
      },
      {
        "handle": "double-frappe",
        "navn": "Double Frappe",
        "omtale": "Fylte, azalealignende blomster på godt forgreinede planter, gruppe 2."
      },
      {
        "handle": "madame-butterfly",
        "navn": "Madame Butterfly",
        "omtale": "Fylte, azalealignende blomster. Serien vant AAS i 1970.",
        "foredler": "Goldsmith Seeds"
      },
      {
        "handle": "potomac",
        "navn": "Potomac",
        "omtale": "Høy snittserie i gruppe 3–4 for lange dager, sterkt lys og varme.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "snapstar",
        "navn": "Snapstar",
        "omtale": "Ny serie med fylte, kruset blomster og lange stilker i fire farger, gruppe 2.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "avignon-apricot",
        "navn": "Apricot",
        "fullt_navn": "Avignon Apricot",
        "serie": "avignon",
        "andre_navn": [
          "Avignon Apricot II"
        ],
        "farge": "aprikos, rosa overleppe og oransje underleppe",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2"
        ],
        "omtale": "Aprikosfarget løvemunn der overleppen drar mot rosa og underleppen mot oransje. Sterke, rette stilker laget for snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/avignon-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Avignon Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "avignon-silver",
        "navn": "Silver",
        "fullt_navn": "Avignon Silver",
        "serie": "avignon",
        "andre_navn": [
          "Avignon Silver II",
          "Costa Silver II"
        ],
        "farge": "sølv, blek rosa med blålig skjær",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 2"
        ],
        "omtale": "Blek rosa løvemunn med et sølvaktig, blålig skjær. Sterke stilker for snitt og bed.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/avignon-silver-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Avignon Silver",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-light-pink",
        "navn": "Light Pink",
        "fullt_navn": "Chantilly Light Pink",
        "serie": "chantilly",
        "farge": "lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "åpen blomst",
          "duft",
          "tidlig",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Lys rosa løvemunn med åpne blomster, tidlig i blomst. Gir tynne stilker under lange dager.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-light-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Light Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-light-salmon",
        "navn": "Light Salmon",
        "fullt_navn": "Chantilly Light Salmon",
        "serie": "chantilly",
        "farge": "lys laks til fersken",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "åpen blomst",
          "duft",
          "tidlig",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Åpne, tidlige blomster i lys laks med ferskentone.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-light-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Light Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "chantilly-peach",
        "navn": "Peach",
        "fullt_navn": "Chantilly Peach",
        "serie": "chantilly",
        "farge": "blek fersken med aprikosskjær",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 1–2"
        ],
        "omtale": "Svært lys fersken med et aprikosskjær, på høye stilker. Holder seg godt i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/chantilly-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chantilly Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-frappe-apricot",
        "navn": "Apricot",
        "fullt_navn": "Double Frappe Apricot",
        "serie": "double-frappe",
        "farge": "aprikos og fersken",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte, azalealignende blomster i en blanding av aprikos og fersken, på greinete planter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/double-frappe-apricot-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Frappe Apricot",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-frappe-light-pink",
        "navn": "Light Pink",
        "fullt_navn": "Double Frappe Light Pink",
        "serie": "double-frappe",
        "andre_navn": [
          "Double Frappe Light Pink 2"
        ],
        "farge": "lys skjellrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "tidlig",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte blomster i lys skjellrosa, mykere enn andre fylte rosa løvemunner. Tidligere og jevnere enn Madame Butterfly.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/double-frappe-light-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Frappe Light Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-frappe-salmon",
        "navn": "Salmon",
        "fullt_navn": "Double Frappe Salmon",
        "serie": "double-frappe",
        "farge": "myk laks",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 101,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte blomster i myk laks på sterke snittstilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/double-frappe-salmon-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Frappe Salmon",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "lavender-grey",
        "navn": "Lavender Grey",
        "fullt_navn": "Lavender Grey",
        "farge": "lavendelgrå",
        "fargegrupper": [
          "lilla"
        ],
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Store blomster i lavendelgrått på svært sterke snittstilker. Blomstrer tidlig på sommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/lavender-grey-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lavender Grey",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "madame-butterfly-pink",
        "navn": "Pink",
        "fullt_navn": "Madame Butterfly Pink",
        "serie": "madame-butterfly",
        "farge": "myk rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "F1-hybrid",
          "fylt"
        ],
        "omtale": "Myk rosa løvemunn med store, fylte azaleablomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/madame-butterfly-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Madame Butterfly Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "potomac-soft-pink",
        "navn": "Soft Pink",
        "fullt_navn": "Potomac Soft Pink",
        "serie": "potomac",
        "farge": "lys babyrosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid",
          "blomstringsgruppe 3–4"
        ],
        "omtale": "Lys rosa blomster på sterke, ranke stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/potomac-soft-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Potomac Soft Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "snapstar-champagne",
        "navn": "Champagne",
        "fullt_navn": "Snapstar Champagne",
        "serie": "snapstar",
        "farge": "blek aprikos",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "duft",
          "tidlig",
          "blomstringsgruppe 2"
        ],
        "omtale": "Fylte blomster i blek aprikos på jevne, tidlige planter. Ligner Double Frappe Apricot.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/snapstar-champagne-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snapstar Champagne",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sweet-cantaloupe",
        "navn": "Sweet Cantaloupe",
        "fullt_navn": "Sweet Cantaloupe",
        "farge": "kantalupp med innslag av fersken og rosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 76,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Snittsort med melonfargede blomster og innslag av fersken og rosa.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/antirrhinum-majus/sweet-cantaloupe-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sweet Cantaloupe",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "fingerborgsblomma",
      "common foxglove"
    ],
    "slekt": {
      "handle": "revebjelle",
      "navn": "Revebjelle",
      "latinsk_navn": "Digitalis",
      "andre_navn": [
        "digitalis",
        "revebjelleslekta"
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
    "hoyde_cm_min": 100,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 8,
    "herdighet": "H8",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 8,
    "omtale": "Revebjelle er en kortlivet, toårig plante med bladrosett og høye aks av klokker, ofte med flekker i svelget. Den vokser vilt langs kysten i Sør- og Vest-Norge og besøkes av humler. Hele planten er svært giftig. Nye F1-serier blomstrer samme år som de sås.",
    "dyrkerad": "Sås inne 10–12 uker før utplanting. Lysspirer: frøene skal ikke dekkes. Spirer på 14–21 dager ved 18–21 °C. Toårige sorter kan sås høst eller vår og blomstrer sent på våren året etter. Plant 23–30 cm fra hverandre for snitt, 30–46 cm i bed. Høstes når nederste tredjedel av blomstene er åpne. Fjern visne aks for ny blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "dalmatian",
        "navn": "Dalmatian",
        "omtale": "Lav F1-serie som blomstrer første år fra frø.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "dottie",
        "navn": "Dottie",
        "omtale": "Kompakt, godt forgreinet F1-serie med store blomster, tidlig og jevn i blomstring.",
        "foredler": "Syngenta Flowers"
      }
    ],
    "sorter": [
      {
        "handle": "dalmatian-peach",
        "navn": "Peach",
        "fullt_navn": "Dalmatian Peach",
        "serie": "dalmatian",
        "farge": "kremet fersken til blek skjellrosa",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 41,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "førsteårsblomstrende"
        ],
        "omtale": "Fersken til blek skjellrosa klokker, sterkest farge i det lett prikkete svelget. Blomstrer første år. Overvintrer dårlig og dyrkes best som ettårig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/digitalis-purpurea/dalmatian-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dalmatian Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dottie-peach",
        "navn": "Peach",
        "fullt_navn": "Dottie Peach",
        "serie": "dottie",
        "farge": "fersken med prikker inni",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 60,
        "egenskaper": [
          "F1-hybrid",
          "førsteårsblomstrende"
        ],
        "omtale": "Ferskenfarget revebjelle med åpne blomster og prikker inni. Blomstrer 20–24 uker etter såing.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/digitalis-purpurea/dottie-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dottie Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-gin",
        "navn": "Pink Gin",
        "fullt_navn": "Pink Gin",
        "farge": "skjellrosa med lett prikkete svelg",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "toårig"
        ],
        "omtale": "Skjellrosa klokker på én side av stilken, med lett prikkete svelg. Gir 4–7 høye stilker per plante og blomstrer året etter såing.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/digitalis-purpurea/pink-gin-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Gin",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "penstemon-hartwegii",
    "latinsk_navn": "Penstemon hartwegii",
    "andre_navn": [
      "beard-tongue",
      "beardtongue",
      "penstemon"
    ],
    "slekt": {
      "handle": "skjeggror",
      "navn": "Skjeggrør",
      "latinsk_navn": "Penstemon",
      "andre_navn": [
        "penstemon",
        "rørblomstslekta",
        "rørblomst"
      ]
    },
    "familie": "Plantaginaceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 75,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Staude med rørformede, klokkeformede blomster i aks som trekker pollinatorer. F1-sorter fra frø blomstrer første år og passer i bed, krukker og til snitt. Vil ha lun plass og veldrenert jord.",
    "dyrkerad": "F1-frø sås inne og dekkes lett. Spirer på rundt 7 dager ved 20–23 °C. Småplantene er klare etter 5–6 uker. Topping er ikke nødvendig, men gir flere blomster og 2–3 uker senere blomstring. Plant i sol i veldrenert jord, gi vintertildekking mot væte, fjern visne blomster og skjær ned om vinteren.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "arabesque",
        "navn": "Arabesque",
        "omtale": "Opprett, godt forgreinet F1-serie fra frø for krukker og bed.",
        "foredler": "Syngenta Flowers"
      }
    ],
    "sorter": [
      {
        "handle": "arabesque-appleblossom",
        "navn": "Appleblossom",
        "fullt_navn": "Arabesque Appleblossom",
        "serie": "arabesque",
        "farge": "kremhvit med rosa skjær",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "førsteårsblomstrende"
        ],
        "omtale": "Rørformede, klokkeformede blomster i kremhvitt med rosa skjær. Kompakt og blomstrer lenge, i sol eller lett skygge.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/penstemon-hartwegii/arabesque-appleblossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Arabesque Appleblossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "petchoa",
    "latinsk_navn": "Petchoa",
    "navn": "Petchoa",
    "andre_navn": [
      "× Petchoa",
      "Petunia × Calibrachoa"
    ],
    "slekt": {
      "handle": "petchoa",
      "navn": "Petchoa",
      "latinsk_navn": "Petchoa",
      "andre_navn": [
        "× Petchoa"
      ]
    },
    "familie": "Solanaceae",
    "levetid": "ettarig",
    "bruk": [
      "krukke",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 15,
    "hoyde_cm_max": 25,
    "planteavstand_cm": 25,
    "kulde": "varmekjaer",
    "omtale": "Krysning mellom petunia og calibrachoa. Har fargene til calibrachoa og blomsterstørrelsen og veksten til petunia: lav, tuet og litt hengende, med 50 til 70 cm bredde. Passer i ampler, kasser og krukker.",
    "dyrkerad": "Sås innendørs 7 til 8 uker før utplanting, som skjer 7 til 10 dager etter siste frost. Frøet dekkes ikke. Spiretemperatur 20 til 25 °C, spiring på 7 til 12 dager, og frøet trenger en til to dager mer enn petunia. Dyrk videre ved 16 til 18 °C. Bruk lett, godt drenert såjord og unngå overvanning. Regn med 11 til 14 uker fra såing til blomstring. Planteavstand 25 til 40 cm.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "caliburst",
        "navn": "Caliburst",
        "omtale": "Den første petchoaen fra frø, med fargene til calibrachoa og veksten og blomsterstørrelsen til petunia.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "caliburst-nectarine",
        "navn": "Nectarine",
        "fullt_navn": "Caliburst Nectarine",
        "serie": "caliburst",
        "farge": "glødende oransje med gult skjær, får rosa slør ute",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "F1-hybrid",
          "fargeskifte"
        ],
        "omtale": "Åpner seg glødende oransje med gule undertoner og får et mykt rosa slør når den står ute.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petchoa/caliburst-nectarine-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Caliburst Nectarine",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "petunia-x-hybrida",
    "latinsk_navn": "Petunia x hybrida",
    "navn": "Petunia",
    "andre_navn": [
      "garden petunia",
      "Petunia hybrida",
      "Petunia × hybrida",
      "praktpetunia"
    ],
    "slekt": {
      "handle": "petunia",
      "navn": "Petunia",
      "latinsk_navn": "Petunia"
    },
    "familie": "Solanaceae",
    "levetid": "ettarig",
    "bruk": [
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 10,
    "hoyde_cm_max": 56,
    "planteavstand_cm": 30,
    "blomstring_fra": 5,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "omtale": "Petunia er en krysning mellom Petunia axillaris og Petunia violacea, med store traktformede blomster. Den dyrkes som ettårig sommerblomst i mange typer: kompakte multiflora, storblomstrede grandiflora og krypende eller hengende sorter til ampler, kasser og bed.",
    "dyrkerad": "Sås innendørs i februar til april. Frøet er lysspirende: trykk det lett ned i fuktig såjord uten å dekke det, og dekk brettet med plast eller glass. Spiretemperatur 20 til 25 °C, spiring på 7 til 21 dager. Prikles etter rundt fire uker og dyrkes videre lyst og svalere. Topp for buskigere planter. Herdes og plantes ut når frostfaren er over, med rundt 30 cm avstand, i sol og lett, godt drenert jord. Fra såing til blomstring tar det rundt 12 uker.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "shake",
        "navn": "Shake",
        "omtale": "Genetisk kompakte petuniaer med uvanlige fargekombinasjoner og mønstre, og blomster mellom multiflora og grandiflora i størrelse.",
        "foredler": "HEM Genetics"
      },
      {
        "handle": "dreams",
        "navn": "Dreams",
        "omtale": "Grandiflora med opprett, tuet vekst og jevn blomstring på tvers av fargene.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "easy-wave",
        "navn": "Easy Wave",
        "omtale": "Spredende petunia som er mer tuet og brer seg mindre enn den opprinnelige Wave.",
        "foredler": "PanAmerican Seed"
      },
      {
        "handle": "limbo-gp",
        "navn": "Limbo GP",
        "omtale": "Naturlig lav grandiflora som ikke strekker seg og klarer seg uten vekstregulering.",
        "foredler": "HEM Genetics"
      },
      {
        "handle": "opera-supreme",
        "navn": "Opera Supreme",
        "omtale": "Hengende petunia med tidlig og rik blomstring som brer seg opptil en meter.",
        "foredler": "Takii"
      },
      {
        "handle": "tidal-wave",
        "navn": "Tidal Wave",
        "omtale": "Den største og kraftigste i Wave-familien. Planteavstanden styrer om den blir hekk, slyngplante eller bunndekke.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "alenka",
        "navn": "Alenka",
        "fullt_navn": "Alenka",
        "farge": "lys rosa med gult svelg",
        "fargegrupper": [
          "rosa",
          "gul"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 35,
        "egenskaper": [
          "F1-hybrid",
          "multiflora"
        ],
        "omtale": "Multiflora med lyserosa blomster på 5 til 6 cm og gult svelg som følger årene utover. Godt forgreinet og kompakt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/alenka-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Alenka",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "dreams-appleblossom",
        "navn": "Appleblossom",
        "fullt_navn": "Dreams Appleblossom",
        "serie": "dreams",
        "farge": "myk rosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 25,
        "hoyde_cm_max": 38,
        "egenskaper": [
          "F1-hybrid",
          "grandiflora"
        ],
        "omtale": "Grandiflora med mange myke rosa blomster på 5 til 8 cm. Oppretter og mer tuet enn Easy Wave.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/dreams-appleblossom-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Dreams Appleblossom",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "easy-wave-coral-reef",
        "navn": "Coral Reef",
        "fullt_navn": "Easy Wave Coral Reef",
        "serie": "easy-wave",
        "farge": "lys korallrosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 30,
        "egenskaper": [
          "F1-hybrid",
          "spredende"
        ],
        "omtale": "Lys korallrosa blomster på rundt 7,5 cm. Lav og spredende, fin i krukker og ampler.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/easy-wave-coral-reef-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Easy Wave Coral Reef",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "ingrid",
        "navn": "Ingrid",
        "fullt_navn": "Ingrid",
        "farge": "kremgul med brungule årer",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 35,
        "egenskaper": [
          "F1-hybrid",
          "multiflora",
          "årete"
        ],
        "omtale": "Multiflora med kremgule blomster på 5,5 til 6 cm og tydelige brungule årer fra svelget. Godt forgreinet og kompakt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/ingrid-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ingrid",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "limbo-gp-peach",
        "navn": "Peach",
        "fullt_navn": "Limbo GP Peach",
        "serie": "limbo-gp",
        "farge": "fersken (lys laks)",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "grandiflora",
          "kompakt"
        ],
        "omtale": "Lav grandiflora i fersken til lys laks. Strekker seg ikke og blir ikke ranglete i bedet.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/limbo-gp-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Limbo GP Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "opera-supreme-white",
        "navn": "White",
        "fullt_navn": "Opera Supreme White",
        "serie": "opera-supreme",
        "farge": "hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 10,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "hengende"
        ],
        "omtale": "Hvit, hengende petunia som blomstrer tidlig og rikt og brer seg opptil en meter. Passer i store ampler og kasser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/opera-supreme-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Opera Supreme White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "shake-blueberry",
        "navn": "Blueberry",
        "fullt_navn": "Shake Blueberry",
        "serie": "shake",
        "andre_navn": [
          "Blueberry Shake"
        ],
        "farge": "blåfiolett virvlet med krem til kremgult",
        "fargegrupper": [
          "lilla",
          "bla",
          "hvit"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "kompakt",
          "varierende farge"
        ],
        "omtale": "Tofargede blomster der blåbærfiolett er virvlet inn i krem eller kremgult, og hver blomst blir litt ulik. Kompakt og buskete.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/shake-blueberry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Shake Blueberry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "shake-raspberry",
        "navn": "Raspberry",
        "fullt_navn": "Shake Raspberry",
        "serie": "shake",
        "andre_navn": [
          "Raspberry Shake"
        ],
        "farge": "bringebærrosa virvlet med vanilje til sitrongrønt",
        "fargegrupper": [
          "rosa",
          "rod",
          "gul"
        ],
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "kompakt",
          "varierende farge"
        ],
        "omtale": "Blomster der bringebærrosa er virvlet sammen med lyst vaniljegult til limegrønt, i varierende mønster. Kompakt og tidlig.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/shake-raspberry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Shake Raspberry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "shake-strawberry",
        "navn": "Strawberry",
        "fullt_navn": "Shake Strawberry",
        "serie": "shake",
        "andre_navn": [
          "Strawberry Shake"
        ],
        "farge": "tyggegummirosa, krem og sitrongult",
        "fargegrupper": [
          "rosa",
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 20,
        "hoyde_cm_max": 20,
        "egenskaper": [
          "F1-hybrid",
          "kompakt",
          "varierende farge"
        ],
        "omtale": "Svært kompakt petunia med lekent varierende farger i tyggegummirosa, krem og sitrongult. Tidlig og rikt blomstrende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/shake-strawberry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Shake Strawberry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "strawberry-sundae",
        "navn": "Strawberry Sundae",
        "fullt_navn": "Strawberry Sundae",
        "farge": "rosa med jordbærrøde årer i stjerne",
        "fargegrupper": [
          "rosa",
          "rod"
        ],
        "hoyde_cm_min": 23,
        "hoyde_cm_max": 30,
        "egenskaper": [
          "F1-hybrid",
          "årete"
        ],
        "omtale": "Rosa blomster med jordbærrøde årer som stråler ut fra midten som en stjerne. Buskete og jevn.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/strawberry-sundae-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Strawberry Sundae",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tidal-wave-silver",
        "navn": "Silver",
        "fullt_navn": "Tidal Wave Silver",
        "serie": "tidal-wave",
        "farge": "svært blek lilla med mørkere lilla årer",
        "fargegrupper": [
          "lilla",
          "hvit"
        ],
        "hoyde_cm_min": 41,
        "hoyde_cm_max": 56,
        "egenskaper": [
          "F1-hybrid",
          "spredende",
          "AAS-vinner"
        ],
        "omtale": "Svært blek lilla, nesten sølvhvit, med mørkere lilla årer. Med 30 cm avstand blir den en tett hekk på 41 til 56 cm. Med 60 cm avstand blir den bunndekke opptil 1,5 m bred.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/petunia-x-hybrida/tidal-wave-silver-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tidal Wave Silver",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "sommarflox",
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
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 50,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "omtale": "Ettårig floks med mange små, duftende blomster samlet i skjerm, i mange farger. Brukes i bed, krukker og kasser og som fyllblomst i buketter, og trekker til seg bier.",
    "dyrkerad": "Forkultiveres innendørs i mars og april, 6 til 8 uker før utplanting. Sås 2 mm dypt og holdes mørkt til spiring. Spirer på 10 til 21 dager ved rundt 18 °C. Liker dårlig å bli forstyrret ved røttene. Så gjerne rett i små potter. Topp når plantene er rundt 8 cm, eller etter to til tre bladpar, ellers legger de seg. Herdes og plantes ut med 25 cm avstand når nattefrosten er over. Til snitt høstes stilkene når de første blomstene eller omtrent halvparten av klasen har åpnet seg. Fjern visne blomster for lengre blomstring.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "beauty",
        "navn": "Beauty",
        "omtale": "Kompakt serie av sommerfloks som selges i blandinger som Coral Reef og Phlox of Sheep."
      }
    ],
    "sorter": [
      {
        "handle": "beauty-coral-reef",
        "navn": "Coral Reef",
        "fullt_navn": "Beauty Coral Reef",
        "serie": "beauty",
        "farge": "pastellblanding i laks, korall, rosa, gult, krem og hvitt",
        "fargegrupper": [
          "rosa",
          "oransje",
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "blanding",
          "duft"
        ],
        "omtale": "Pastellblanding i lakserosa, korall, rosa, krem, gult og hvitt, noen med sitrongult eller hvitt øye. Lave, buskete planter. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/beauty-coral-reef-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Beauty Coral Reef",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "beauty-phlox-of-sheep",
        "navn": "Phlox of Sheep",
        "fullt_navn": "Beauty Phlox of Sheep",
        "serie": "beauty",
        "farge": "pastellblanding i krem, oransje, gult, rosa og hvitt",
        "fargegrupper": [
          "rosa",
          "oransje",
          "gul",
          "hvit"
        ],
        "hoyde_cm_min": 35,
        "hoyde_cm_max": 35,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Pastellblanding i krem, oransje, gult, rosa og hvitt, både ensfargede og tofargede. Mer kompakt enn grandiflora-typene. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/beauty-phlox-of-sheep-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Beauty Phlox of Sheep",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "blushing-bride",
        "navn": "Blushing Bride",
        "fullt_navn": "Blushing Bride",
        "farge": "hvit med rosa skjær, blir lys rød",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "duft",
          "fargeskifte"
        ],
        "omtale": "Hvite blomster med rosa skjær som blir lys røde etter hvert som de åpner seg. Stor variasjon mellom klasene, fra nesten hvite til mer rosa.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/blushing-bride-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blushing Bride",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "creme-brulee",
        "navn": "Crème Brûlée",
        "fullt_navn": "Crème Brûlée",
        "farge": "dempet rosa og ferskenkrem",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "duft",
          "varierende farge"
        ],
        "omtale": "Små blomster i dempet rosa og ferskenkrem med stjerneformet mønster i midten. Fargene skifter når blomstene modnes. Lange, forgreinede stilker som egner seg til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/creme-brulee-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Crème Brûlée",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "leopoldii",
        "navn": "Leopoldii",
        "fullt_navn": "Leopoldii",
        "andre_navn": [
          "Phlox drummondii grandiflora 'Leopoldii'"
        ],
        "farge": "rosa i ulike nyanser med lyst kremøye",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "gammel sort"
        ],
        "omtale": "Gammel sort av storblomstret sommerfloks med blomster i varierende rosa og et lysere kremfarget øye.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/leopoldii-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Leopoldii",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sugar-stars",
        "navn": "Sugar Stars",
        "fullt_navn": "Sugar Stars",
        "farge": "blåfiolett med hvit stjerne",
        "fargegrupper": [
          "lilla",
          "bla",
          "hvit"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 50,
        "egenskaper": [
          "duft",
          "Fleuroselect-vinner"
        ],
        "omtale": "Duftende blåfiolette blomster med hvit stjernetegning i midten. Blomstrer fra midten av juli til oktober og egner seg til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phlox-drummondii/sugar-stars-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sugar Stars",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinacea-purpurea",
    "latinsk_navn": "Echinacea purpurea",
    "navn": "Purpursolhatt",
    "andre_navn": [
      "rød solhatt",
      "purple coneflower",
      "röd solhatt"
    ],
    "slekt": {
      "handle": "purpursolhatt",
      "navn": "Purpursolhatt",
      "latinsk_navn": "Echinacea",
      "andre_navn": [
        "solhatt",
        "echinacea",
        "coneflower"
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
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 80,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 50,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "herdighet": "H5",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Flerårig plante med stive stengler og rosa til lilla kurvblomster rundt en hevet midt. Blomstrer på sensommeren, er en god insektsplante og egner seg som snittblomst.",
    "dyrkerad": "Så inne 8 til 10 uker før utplanting. Spirer på 10 til 15 dager ved 18 til 21 grader. Prikles når de første ekte bladene kommer, etter 30 til 40 dager, og plantes ut sent på våren med 45 til 60 cm avstand. Kan også sås direkte når jorda er minst 18 grader, eller om høsten. Høstes til snitt når kronbladene folder seg ut.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "powwow",
        "navn": "PowWow",
        "omtale": "Frøserie med tette, godt forgrenede planter som blomstrer første år.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "indianer",
        "navn": "Indianer",
        "fullt_navn": "Indianer",
        "andre_navn": [
          "Doubledecker",
          "Doppeldecker",
          "Indiaca"
        ],
        "farge": "dyp rosa med oransjebrun midt",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 150,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Sort med todelte blomster: lange, nedbøyde rosa kronblad rundt en oransjebrun kjegle, med en liten dusk korte kronblad oppå. Blir rundt 1 meter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/indianer-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Indianer",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "powwow-wild-berry",
        "navn": "Wild Berry",
        "fullt_navn": "PowWow Wild Berry",
        "serie": "powwow",
        "farge": "intens rosa med mørk rosa midt",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "blomstrer første år",
          "kompakt"
        ],
        "omtale": "Kompakt sort med intenst rosa blomster rundt en mørk rosa midt. Blomstrer første år.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-purpurea/powwow-wild-berry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til PowWow Wild Berry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "echinacea-x-hybrida",
    "latinsk_navn": "Echinacea x hybrida",
    "andre_navn": [
      "coneflower",
      "hagehybrid av purpursolhatt"
    ],
    "slekt": {
      "handle": "purpursolhatt",
      "navn": "Purpursolhatt",
      "latinsk_navn": "Echinacea",
      "andre_navn": [
        "solhatt",
        "echinacea",
        "coneflower"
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
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 86,
    "planteavstand_cm": 50,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Hagehybrider av purpursolhatt som finnes i andre farger enn rosa, blant annet oransje og gult. Brukes i bed og som snittblomst.",
    "dyrkerad": "Så inne 8 til 10 uker før utplanting. Spirer på 10 til 15 dager ved 18 til 21 grader. Plantes ut sent på våren med 38 til 64 cm avstand. Høstes til snitt når kronbladene folder seg ut.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "artisan",
        "navn": "Artisan",
        "omtale": "Den første F1-serien av purpursolhatt fra frø i enkeltfarger, med jevn og sterkt forgrenet vekst.",
        "foredler": "PanAmerican Seed"
      }
    ],
    "sorter": [
      {
        "handle": "artisan-soft-orange",
        "navn": "Soft Orange",
        "fullt_navn": "Artisan Soft Orange",
        "serie": "artisan",
        "farge": "dyp oransje som blekner til mykere oransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 86,
        "egenskaper": [
          "F1-hybrid",
          "blomstrer første år"
        ],
        "omtale": "F1-sort med blomster som åpner seg dyp oransje og blir mykere i fargen etter hvert. Gir god blomstring første år.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/echinacea-x-hybrida/artisan-soft-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Artisan Soft Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "pyntekosmos",
      "pyntekurv",
      "rosenskära",
      "garden cosmos",
      "cosmea"
    ],
    "slekt": {
      "handle": "kosmos",
      "navn": "Kosmos",
      "latinsk_navn": "Cosmos",
      "andre_navn": [
        "pyntekurv",
        "pyntekosmos",
        "cosmos",
        "pyntekorg"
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
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 6,
    "omtale": "Ettårig sommerblomst med stivt opprett vekst, trådfint løv og store, runde blomster på lange stilker. Fargene går fra hvitt og rosa til mørk lilla. God i bed og som snittblomst, og trekker til seg nyttige insekter.",
    "dyrkerad": "Så inne på varmt og lyst sted 5 til 7 uker før siste frost, dekk frøet lett (ca. 5 mm). Spirer på 7 til 21 dager ved 15 til 22 grader. Prikles i egne potter, herdes og plantes ut etter siste frost med 23 til 30 cm avstand. Kan også sås direkte når jorda er over 16 grader. Toppes for flere sideskudd. Høye sorter trenger støtte. Høstes når de første kronbladene åpner seg, men før de er flate. Fjern visne blomster.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "double-click",
        "navn": "Double Click",
        "omtale": "Fransk serie med fylte og halvfylte blomster."
      },
      {
        "handle": "cupcakes",
        "navn": "Cupcakes",
        "omtale": "Serie med beger- eller skålformede blomster der kronbladene er vokst sammen."
      },
      {
        "handle": "popsocks",
        "navn": "Popsocks",
        "omtale": "Kompakte planter med en blanding av enkle, halvfylte og anemoneformede blomster."
      }
    ],
    "sorter": [
      {
        "handle": "apricot-lemonade",
        "navn": "Apricot Lemonade",
        "fullt_navn": "Apricot Lemonade",
        "farge": "myk aprikos med lys lavendel bakside og rosa ring",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 50,
        "hoyde_cm_max": 70,
        "omtale": "Myke aprikosfargede blomster med lys lavendelfarget bakside og en lilla-rosa ring rundt midten. Blekner mot kremgult. Lavere enn de fleste pyntekorg.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/apricot-lemonade-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Lemonade",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "apricotta",
        "navn": "Apricotta",
        "fullt_navn": "Apricotta",
        "farge": "aprikos og fersken med rosa midt",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "Fleuroselect-vinner"
        ],
        "omtale": "Store blomster i aprikos og fersken med en myk rosa ring rundt det gule øyet. Høye planter med lange stilker til snitt. Fleuroselect Novelty 2021.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/apricotta-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricotta",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "colletta-pink-white",
        "navn": "Colletta Pink-White",
        "fullt_navn": "Colletta Pink-White",
        "farge": "hvit med rosa striper",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_max": 120,
        "egenskaper": [
          "halvfylt"
        ],
        "omtale": "Halvfylte hvite blomster med varierende mengde rosa striper. Høy sort.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/colletta-pink-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Colletta Pink-White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "cupcakes-blush",
        "navn": "Blush",
        "fullt_navn": "Cupcakes Blush",
        "serie": "cupcakes",
        "farge": "lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_max": 101,
        "omtale": "Begerformede, lys rosa blomster med sammenvokste kronblad og gule pollenbærere. Fin til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/cupcakes-blush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Cupcakes Blush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-bonbon-snow-puff",
        "navn": "Double Bonbon Snow Puff",
        "fullt_navn": "Double Bonbon Snow Puff",
        "andre_navn": [
          "Snow Puff"
        ],
        "farge": "snøhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Helt fylte, pomponglignende snøhvite blomster. Stilkene holder blomsten oppreist, og den holder seg godt i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/double-bonbon-snow-puff-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Bonbon Snow Puff",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "double-click-mixed",
        "navn": "Mixed",
        "fullt_navn": "Double Click Mixed",
        "serie": "double-click",
        "farge": "karminrød, rosa og hvit",
        "fargegrupper": [
          "rod",
          "rosa",
          "hvit"
        ],
        "hoyde_cm_max": 122,
        "egenskaper": [
          "fylt",
          "blanding"
        ],
        "omtale": "Fargeblanding med fylte og halvfylte blomster i karmin, rosa og hvitt. Høye planter til snitt. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/double-click-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Double Click Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-popsocks",
        "navn": "Pink",
        "fullt_navn": "Pink Popsocks",
        "serie": "popsocks",
        "farge": "rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_max": 70,
        "egenskaper": [
          "kompakt"
        ],
        "omtale": "Rosa blomster i flere former: enkle, halvfylte og anemoneformede. Relativt kompakt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/pink-popsocks-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Popsocks",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "xanthos",
        "navn": "Xanthos",
        "fullt_navn": "Xanthos",
        "farge": "myk smørgul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 66,
        "egenskaper": [
          "kompakt",
          "tidlig",
          "Fleuroselect-vinner"
        ],
        "omtale": "Lav og tidlig sort med myke gule blomster på kompakte planter. Passer i krukke. Fleuroselect gullmedalje 2016.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/xanthos-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Xanthos",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "xsenia",
        "navn": "Xsenia",
        "fullt_navn": "Xsenia",
        "farge": "klar rosa med oransje toner i svakt lys",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 75,
        "omtale": "Fargen skifter med lyset: klar rosa i full sol, mens oransje toner kommer fram om kvelden og på overskyede dager. Bør støttes der det blåser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-bipinnatus/xsenia-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Xsenia",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "cosmos-atrosanguineus",
    "latinsk_navn": "Cosmos atrosanguineus",
    "navn": "Sjokoladekosmos",
    "andre_navn": [
      "chocolate cosmos",
      "black cosmos",
      "Bidens atrosanguinea"
    ],
    "slekt": {
      "handle": "kosmos",
      "navn": "Kosmos",
      "latinsk_navn": "Cosmos",
      "andre_navn": [
        "pyntekurv",
        "pyntekosmos",
        "cosmos",
        "pyntekorg"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "herdighet": "H1",
    "kulde": "halvhardfor",
    "omtale": "Knollstaude med fjærdelt løv og mørke, burgunderrøde blomster som dufter sjokolade. Ikke vinterherdig i Norge, men knollene kan overvintres frostfritt. Fin i bed og krukker.",
    "dyrkerad": "Så inne i mars og april, dekk frøet tynt. Spirer på 7 til 21 dager ved 21 til 25 grader, ofte ujevnt. Prikles i egne potter og plantes ut etter siste frost. Fjern visne blomster. Grav opp knollene før frosten og oppbevar dem frostfritt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "black-magic",
        "navn": "Black Magic",
        "fullt_navn": "Black Magic",
        "farge": "fløyelsaktig burgunder til nesten svart",
        "fargegrupper": [
          "rod",
          "svart"
        ],
        "hoyde_cm_max": 60,
        "egenskaper": [
          "duft"
        ],
        "omtale": "Den første sjokoladekosmosen fra frø. Blomstene er fløyelsaktige burgunder til nesten svarte og dufter sjokolade, noen er fylte. Fargen varierer litt fra plante til plante.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/cosmos-atrosanguineus/black-magic-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Black Magic",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
    "andre_navn": [
      "black-eyed susan",
      "gloriosa daisy",
      "sommarrudbeckia",
      "lodnesolhatt"
    ],
    "slekt": {
      "handle": "rudbeckia",
      "navn": "Rudbeckia",
      "latinsk_navn": "Rudbeckia",
      "andre_navn": [
        "black-eyed susan",
        "solhatt"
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
    "hoyde_cm_max": 80,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Dyrkes som ettårig. Store kurvblomster med gule til rødbrune kronblad og en mørk eller grønn midt, på lange stilker. God snittblomst og trekker til seg bier og sommerfugler.",
    "dyrkerad": "Lysspirer: så inne februar til april og dekk frøet bare svært lett. Spirer på 8 til 21 dager ved 15 til 22 grader. Prikles til egne potter ved 5 til 8 cm høyde og dyrkes videre kjølig. Herdes og plantes ut sent i mai eller tidlig i juni med ca. 30 cm avstand. Trenger ikke toppes. Høstes til snitt før blomstene er helt åpne. Fjern visne blomster.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "chim-chiminee",
        "navn": "Chim Chiminee",
        "fullt_navn": "Chim Chiminee",
        "farge": "gul, gull, mahogni og bronse",
        "fargegrupper": [
          "gul",
          "brun",
          "oransje"
        ],
        "blomst_cm_max": 15,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "halvfylt"
        ],
        "omtale": "Fargeblanding med lange, rørformede kronblad som ruller seg sammen. Halvfylte og enkle blomster i gult, gull, mahogni og bronse. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/chim-chiminee-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Chim Chiminee",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "orchard-sunset",
        "navn": "Orchard Sunset",
        "fullt_navn": "Orchard Sunset",
        "farge": "bærrød, aprikos, rav og dempet rosa",
        "fargegrupper": [
          "rod",
          "oransje",
          "rosa"
        ],
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Fargeblanding i dempede toner: bærrødt, varm aprikos, honninggult rav og røykfarget rosa. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/orchard-sunset-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Orchard Sunset",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "prairie-sun",
        "navn": "Prairie Sun",
        "fullt_navn": "Prairie Sun",
        "farge": "gullgul med lysere tupper og grønn midt",
        "fargegrupper": [
          "gul",
          "gronn"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 15,
        "hoyde_cm_min": 75,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "grønt øye",
          "Fleuroselect-vinner"
        ],
        "omtale": "Store gullgule blomster med lyse tupper rundt en grønn midt, på kraftige stengler. Fleuroselect gullmedalje.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/prairie-sun-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Prairie Sun",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sahara",
        "navn": "Sahara",
        "fullt_navn": "Sahara",
        "andre_navn": [
          "Sahara Mix"
        ],
        "farge": "karamell, gammelrosa, brent sienna og sandgul",
        "fargegrupper": [
          "oransje",
          "rosa",
          "gul",
          "brun"
        ],
        "blomst_cm_max": 10,
        "hoyde_cm_min": 51,
        "hoyde_cm_max": 61,
        "egenskaper": [
          "blanding",
          "halvfylt"
        ],
        "omtale": "Fargeblanding med halvfylte til fylte blomster i dempede toner og stor sjokoladebrun midt. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/sahara-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sahara",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "sherry-brandy",
        "navn": "Sherry Brandy",
        "fullt_navn": "Sherry Brandy",
        "farge": "mørk rød, rosa karamell, gull og kobber",
        "fargegrupper": [
          "rod",
          "rosa",
          "gul",
          "oransje"
        ],
        "blomst_cm_min": 13,
        "blomst_cm_max": 18,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Blanding av enkle, halvfylte og fylte blomster. Fargene ligger mellom Cherry Brandy og Sahara. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-hirta/sherry-brandy-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Sherry Brandy",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "branched coneflower",
      "three-leaved coneflower"
    ],
    "slekt": {
      "handle": "rudbeckia",
      "navn": "Rudbeckia",
      "latinsk_navn": "Rudbeckia",
      "andre_navn": [
        "black-eyed susan",
        "solhatt"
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
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 152,
    "planteavstand_cm": 50,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "vaseliv_dager_min": 10,
    "vaseliv_dager_max": 14,
    "omtale": "Toårig eller kortlivet staude med tett forgrenede planter og mange små gule blomster med brunlilla midt. Sår seg lett selv.",
    "dyrkerad": "Så inne 5 til 7 uker før utplanting, dekk frøet lett. Spirer på 7 til 10 dager ved 21 til 24 grader, best etter 30 dager kaldbehandling. Kan også sås direkte tidlig vår eller høst. Trenger ikke toppes. Høstes når blomstene er helt åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "rudbeckia-triloba",
        "navn": "Rudbeckia triloba",
        "fullt_navn": "Rudbeckia triloba",
        "farge": "gul med brunlilla midt",
        "fargegrupper": [
          "gul"
        ],
        "blomst_cm_max": 4,
        "egenskaper": [
          "arten"
        ],
        "omtale": "Selve arten, med mange små gule blomster på forgrenede planter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rudbeckia-triloba/rudbeckia-triloba-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Rudbeckia triloba",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "vanlig solsikke",
      "sunflower",
      "solros"
    ],
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus",
      "andre_navn": [
        "sunflower",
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
    "planteavstand_cm": 50,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Ettårig med store kurvblomster med gule randkroner og brune skivekroner. Forgrenede sorter gir mange stengler til snitt.",
    "dyrkerad": "Forkultur i april til mai eller direkte såing i mai til juni, 1 til 2 cm dypt. Spirer på 7 til 14 dager ved 21 til 24 grader, minst 15 grader. Liker ikke å bli flyttet. Forgrenede sorter toppes for flere og lengre stengler. Plantes i full sol med god næring, 45 til 60 cm avstand. Høstes når fargen viser seg eller når blomsten er nesten åpen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "hella",
        "navn": "Hella",
        "fullt_navn": "Hella",
        "farge": "solgul",
        "fargegrupper": [
          "gul"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "forgrenet"
        ],
        "omtale": "Lav, småblomstret og forgrenet solsikke med solgule blomster. Godt egnet til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-annuus/hella-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Hella",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "cucumberleaf sunflower",
      "Helianthus debilis ssp. cucumerifolius"
    ],
    "slekt": {
      "handle": "solsikke",
      "navn": "Solsikke",
      "latinsk_navn": "Helianthus",
      "andre_navn": [
        "sunflower",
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
    "hoyde_cm_min": 100,
    "hoyde_cm_max": 120,
    "planteavstand_cm": 45,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "hardfor",
    "omtale": "Ettårig solsikke med mindre blomster og rikt forgrenet vekst. Gir mange stengler til små buketter gjennom sommeren.",
    "dyrkerad": "Så direkte 1,5 cm dypt, to frø per 45 cm, og tynn til én plante. Spirer på 14 til 21 dager. Kan forkultiveres i potter og plantes ut etter siste frost. Toppes ved ca. 20 cm for flere stengler. Trenger støtte.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "soluna",
        "navn": "Soluna",
        "omtale": "Serie av Helianthus debilis med godt forgrenede planter og små blomster til buketter."
      }
    ],
    "sorter": [
      {
        "handle": "soluna-cream",
        "navn": "Cream",
        "fullt_navn": "Soluna Cream",
        "serie": "soluna",
        "farge": "kremgul med mørk midt",
        "fargegrupper": [
          "gul",
          "hvit"
        ],
        "blomst_cm_min": 8,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 100,
        "hoyde_cm_max": 120,
        "egenskaper": [
          "forgrenet"
        ],
        "omtale": "Kremgule, nesten hvite blomster rundt 8 cm med mørk midt, på godt forgrenede planter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/helianthus-debilis/soluna-cream-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Soluna Cream",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lavatera-trimestris",
    "latinsk_navn": "Lavatera trimestris",
    "navn": "Hagepoppelrose",
    "andre_navn": [
      "Malva trimestris",
      "månedslavatera",
      "sommerstokkrose",
      "annual mallow",
      "rose mallow"
    ],
    "slekt": {
      "handle": "poppelrose",
      "navn": "Poppelrose",
      "latinsk_navn": "Lavatera",
      "andre_navn": [
        "lavatera",
        "mallow"
      ]
    },
    "familie": "Malvaceae",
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
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 122,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "omtale": "Hurtigvoksende sommerblomst med store, grunne, traktformede blomster i hvitt og rosa, ofte med mørke årer og mørkere midte. Brukes i bed, krukker og til snitt, og trekker til bier og sommerfugler.",
    "dyrkerad": "Tåler dårlig omplanting, så den sås ofte rett på voksestedet tidlig om våren. Vil du forkultivere, så i torvpotter 4 til 6 uker før utplanting og plant ut når faren for frost er over. Bløtlegg frøet et døgn og rip opp frøskallet, dekk med 0,5 til 1 cm jord. Plant med 30 cm avstand i full sol. Vann, gjødsle og knip av visne blomster. Høye planter kan trenge støtte.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "pink-blush",
        "navn": "Pink Blush",
        "fullt_navn": "Pink Blush",
        "andre_navn": [
          "Dwarf Pink Blush"
        ],
        "farge": "lys rosa til hvit med rosa midte",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "lav"
        ],
        "omtale": "Lav, busket sort med lys rosa til hvite blomster og en rosa midte. Selges også som Dwarf Pink Blush.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lavatera-trimestris/pink-blush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Blush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "lagurus-ovatus",
    "latinsk_navn": "Lagurus ovatus",
    "navn": "Kaninhale",
    "andre_navn": [
      "harehale",
      "bunny tails",
      "hare's tail grass",
      "rabbit tail grass",
      "haresvans"
    ],
    "slekt": {
      "handle": "kaninhale",
      "navn": "Kaninhale",
      "latinsk_navn": "Lagurus",
      "andre_navn": [
        "lagurus",
        "haresvans"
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
    "hoyde_cm_max": 71,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Ettårig prydgress med myke, eggformede aks som først er lysegrønne og blir kremhvite. Brukes fersk og tørket i buketter, kranser og i bed og krukker.",
    "dyrkerad": "Så direkte i mars til mai, ca. 0,5 cm dypt med 30 cm avstand, og hold jorden fuktig. Spirer på omtrent 2 uker. Kan også forkultiveres 5 til 7 uker før siste frost, spirer på 10 til 14 dager ved 18 til 21 °C. Vil ha varmt, solrikt sted og lett, sandig jord. Høst før aksene feller pollen, mens de ennå er lysegrønne. Senere høstede aks drysser. Heng til tørk varmt og mørkt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "lagurus-ovatus",
        "navn": "Kaninhale",
        "fullt_navn": "Lagurus ovatus",
        "farge": "kremhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "egenskaper": [
          "arten"
        ],
        "omtale": "Arten selv, med myke, kremhvite aks på korte strå. Fin i små buketter og kranser.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lagurus-ovatus/lagurus-ovatus-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Lagurus ovatus",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "gaillardia-pulchella",
    "latinsk_navn": "Gaillardia pulchella",
    "navn": "Kokardeblomst",
    "andre_navn": [
      "blanket flower",
      "Indian blanket",
      "firewheel",
      "sommerkokarde"
    ],
    "slekt": {
      "handle": "kokardeblomst",
      "navn": "Kokardeblomst",
      "latinsk_navn": "Gaillardia",
      "andre_navn": [
        "gaillardia",
        "blanket flower"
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
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 61,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig kurvplante med store, ofte tofargede kurver i rødt, oransje og gult med mørk midte. Blomstrer lenge og rikt, holder godt som snittblomst og trekker til sommerfugler.",
    "dyrkerad": "Forkultiveres i veksthus eller inne fra midten av mars til midten av april. Spirer på 1 til 2 uker i romtemperatur. Plantes ut i mai til juni på solrikt sted i løs, godt drenert jord som ikke tørker for fort ut.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "simple-simon-peach",
        "navn": "Simple Simon Peach",
        "fullt_navn": "Simple Simon Peach",
        "farge": "aprikosgul med klar rød ring",
        "fargegrupper": [
          "oransje",
          "gul",
          "rod"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 40,
        "omtale": "Tofarget sort med aprikosgule blomster og en klar rød ring rundt midten. Lav, blomstrer lenge og rikt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/gaillardia-pulchella/simple-simon-peach-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Simple Simon Peach",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "coreopsis-tinctoria",
    "latinsk_navn": "Coreopsis tinctoria",
    "navn": "Koreopsis",
    "andre_navn": [
      "plains coreopsis",
      "calliopsis",
      "dyer's tickseed",
      "purpurøye"
    ],
    "slekt": {
      "handle": "koreopsis",
      "navn": "Koreopsis",
      "latinsk_navn": "Coreopsis",
      "andre_navn": [
        "coreopsis",
        "kransøye"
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
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 122,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Ettårig med mange små kurver på tynne, forgrenede stengler, vanligvis gule med rødbrun midte. Blomstrer lenge, er god til snitt og trekker til bier og sommerfugler.",
    "dyrkerad": "Så ute 1 til 2 uker før siste frost, eller forkultiver inne 6 til 8 uker før siste frost. Trykk frøet ned i overflaten. Spiretemperatur 20 °C. Tynn til én plante per 30 til 60 cm. Blomstrer 80 til 90 dager etter såing. Klipping til buketter gir flere blomster.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "incredible-swirl",
        "navn": "Incredible Swirl",
        "fullt_navn": "Incredible! Swirl",
        "andre_navn": [
          "Incredible! Swirl"
        ],
        "farge": "krem til hvit med vinrød midte",
        "fargegrupper": [
          "hvit",
          "rod"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 122,
        "egenskaper": [
          "Fleuroselect-vinner",
          "enkel blomst"
        ],
        "omtale": "Enkle blomster, omtrent 3 cm, med kremhvite kronblad og vinrød til rødbrun midte. Ny fargetype hos koreopsis, premiert av Fleuroselect.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/coreopsis-tinctoria/incredible-swirl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Incredible! Swirl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "tanacetum-parthenium",
    "latinsk_navn": "Tanacetum parthenium",
    "navn": "Matrem",
    "andre_navn": [
      "feverfew",
      "matricaria",
      "Chrysanthemum parthenium",
      "mattram"
    ],
    "slekt": {
      "handle": "matrem",
      "navn": "Matrem",
      "latinsk_navn": "Tanacetum",
      "andre_navn": [
        "tanacetum",
        "reinfann"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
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
    "hoyde_cm_min": 30,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 25,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Kortlivet staude med sterkt duftende, finnete blader og mange små kurver med hvite tungekroner og gul midte, enkle eller fylte. Mye brukt som fyllblomst i buketter og kan tørkes.",
    "dyrkerad": "Så inne 5 til 7 uker før utplanting. Trykk frøet lett ned uten å dekke, det spirer i lys. Spirer på 5 til 21 dager ved 18 til 21 °C. Prikle til 8 cm potter og plant ut etter siste frost med 25 cm avstand. Kan sås direkte fra april. Knip toppene i mai for buskere planter. Høst til snitt når kvasten er tre kvart åpen, til tørk når den er nesten helt åpen. Avblomstring og høsting forlenger blomstringen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "magic-single",
        "navn": "Magic Single",
        "fullt_navn": "Magic Single",
        "farge": "hvit med gul midte",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 1,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "enkel blomst"
        ],
        "omtale": "Enkle, hvite blomster på 1 til 2,5 cm med gul midte, i kvaster på lange, sterke stengler. God fyllblomst.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tanacetum-parthenium/magic-single-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Magic Single",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "selma-star",
        "navn": "Selma Star",
        "fullt_navn": "Selma Star",
        "andre_navn": [
          "ex Selma Star"
        ],
        "farge": "kremhvit med stor, hvelvet midte",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "omtale": "Gammel hagesort med kremhvite, hjulformede blomster med korte kronblad, stor midte og en lav kuppel av krusete småblomster. Frøet er tatt fra Selma Star, så avkommet kan variere og ikke alle planter blir like morsorten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tanacetum-parthenium/selma-star-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Selma Star",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "snowball",
        "navn": "Snowball",
        "fullt_navn": "Snowball",
        "farge": "snøhvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 30,
        "hoyde_cm_max": 30,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Snøhvite, pomponglignende blomster. God til snitt og tørk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tanacetum-parthenium/snowball-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Snowball",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tetra-white",
        "navn": "Tetra White",
        "fullt_navn": "Tetra White",
        "farge": "ren hvit med sitrongul til limegrønn midte",
        "fargegrupper": [
          "hvit"
        ],
        "blomst_cm_min": 2,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fullt fylte, ren hvite blomster på 2 til 2,5 cm med sitrongul til limegrønn midte, på lange, sterke stengler. Avlet for snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tanacetum-parthenium/tetra-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tetra White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "verbascum-x-hybridum",
    "latinsk_navn": "Verbascum x hybridum",
    "andre_navn": [
      "Verbascum hybrida",
      "ornamental mullein",
      "purpurkongslys",
      "kungsljus"
    ],
    "slekt": {
      "handle": "kongslys",
      "navn": "Kongslys",
      "latinsk_navn": "Verbascum",
      "andre_navn": [
        "verbascum",
        "mullein"
      ]
    },
    "familie": "Scrophulariaceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 46,
    "omtale": "Hagehybrid med lange aks av små, runde blomster over lodne blader. Blomstrer første år fra frø, tåler tørke, kan gå i dvale i sterk varme og blomstre igjen på ettersommeren.",
    "dyrkerad": "Så i pluggbrett, trykk frøet ned uten å dekke, det spirer i lys. Spirer på 14 til 30 dager ved 18 til 21 °C. Plant ut med ca. 45 cm avstand i full sol. Blomstrer første år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "southern-charm",
        "navn": "Southern Charm",
        "fullt_navn": "Southern Charm",
        "farge": "pastellblanding av kremgult, lys lavendel og fersken",
        "fargegrupper": [
          "gul",
          "lilla",
          "rosa"
        ],
        "blomst_cm_min": 2,
        "blomst_cm_max": 3,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Fargeblanding i varme pasteller av kremgult, lys lavendel og ferskenrosa. Mange runde blomster på 2 til 3 cm på høye aks. Blomstene sitter parvis, så akset holder lenger. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/verbascum-x-hybridum/southern-charm-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Southern Charm",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "larkspur",
      "candle larkspur",
      "New Zealand hybrid delphinium",
      "hageridderspore"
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
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 50,
    "hoyde_cm_max": 150,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Høy staude med håndlappede blader og lange, tette aks av blomster med spore. Brukes i bed og som snittblomst. Riddersporer er giftige.",
    "dyrkerad": "Kan sås om høsten for overvintring eller tidlig vår og sommer. Så på overflaten, dekk med et tynt lag vermikulitt og hold fuktig. Spirer på ca. 14 dager ved 15 til 18 °C. Sett i 8 cm potter og dyrk kjølig. Høstsådde planter overvintres tørt og frostfritt og plantes ut i mai. Avstand 30 til 45 cm. Støtte anbefales sterkt. Høst når en fjerdedel til en tredjedel av blomstene på akset er åpne, og fyll den hule stengelen med vann. Klippes de ned etter første blomstring, blomstrer de igjen på ettersommeren.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "candle",
        "navn": "Candle",
        "omtale": "F1-riddersporer for snitt med jevn blomstringstid, som også blomstrer ved kort dag."
      },
      {
        "handle": "new-millennium",
        "navn": "New Millennium",
        "omtale": "Frøformerte riddersporer fra foredlere på New Zealand."
      }
    ],
    "sorter": [
      {
        "handle": "candle-light-blue",
        "navn": "Light Blue",
        "fullt_navn": "Candle Light Blue",
        "serie": "candle",
        "andre_navn": [
          "Candle Light Blue Shades"
        ],
        "farge": "lys blå med hvitt øye",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 183,
        "egenskaper": [
          "F1-hybrid"
        ],
        "omtale": "Høye aks med myke lyseblå blomster, hver med et klart hvitt øye. Candle-riddersporene er avlet for jevn blomstring og blomstrer også ved kort dag.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/candle-light-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Candle Light Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "new-millennium-pink-blush",
        "navn": "Pink Blush",
        "fullt_navn": "New Millennium Pink Blush",
        "serie": "new-millennium",
        "andre_navn": [
          "Pink Blush"
        ],
        "farge": "svært lys rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 120,
        "hoyde_cm_max": 150,
        "omtale": "Svært lys rosa blomster på sterke, flerstilkede planter. Den første så lyse rosa frøformerte riddersporen fra New Zealand-foredlerne. Egnet både i bed og til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/new-millennium-pink-blush-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til New Millennium Pink Blush",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-princess",
        "navn": "Pink Princess",
        "fullt_navn": "Pink Princess",
        "farge": "lys rosa med hvitt øye",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "lav"
        ],
        "omtale": "Lys rosa blomster med hvitt øye. Lav sort, første ensfargede fra New Zealand-samlingen av mini-riddersporer, egnet foran i bedet og i krukke.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/delphinium-elatum/pink-princess-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Princess",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "statice",
      "annual statice",
      "wavyleaf sea lavender",
      "hagerisp"
    ],
    "slekt": {
      "handle": "risp",
      "navn": "Risp",
      "latinsk_navn": "Limonium",
      "andre_navn": [
        "limonium",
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
    "hoyde_cm_max": 76,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 14,
    "vaseliv_dager_max": 28,
    "omtale": "Ettårig med vingede stengler og klaser av papiraktige blomster som holder fargen godt når de tørkes. Brukes fersk og tørket.",
    "dyrkerad": "Så inne februar til april, 5 til 6 uker før utplanting. Dekk bare så vidt, lys hjelper spiringen. Spirer på 5 til 14 dager ved 16 til 21 °C. Gi 16 °C en til to uker etter spiring for god rotdannelse. Plant ut i mai eller juni etter frost, 20 til 30 cm fra hverandre i sandig, godt drenert jord. Høst når de fleste småblomstene er åpne og viser farge, heng opp ned kjølig, luftig og skyggefullt til tørk.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "apricot-desire",
        "navn": "Apricot Desire",
        "fullt_navn": "Apricot Desire",
        "farge": "aprikos og korall",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 102,
        "omtale": "Blomsterklaser på 4 til 8 cm i aprikos og korall på sterke snittstengler. Svært god til tørking.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-sinuatum/apricot-desire-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Desire",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "røllik",
      "röllika",
      "milfoil"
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
    "hoyde_cm_min": 46,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 12,
    "omtale": "Hardfør staude med fjærfine, duftende blader og flate skjermer. Tåler tørke og varme, er god til snitt fersk og tørket og trekker til nyttige insekter.",
    "dyrkerad": "Så inne 8 til 10 uker før utplanting, eller sent på sommeren for overvintring. Frøet trenger lys, dekk bare med et tynt lag vermikulitt og vann nedenfra. Spirer på 7 til 14 dager ved 15 til 22 °C. Dyrk småplantene ved 13 til 18 °C i godt lys, herd dem og plant ut med 30 til 60 cm avstand. Kan trenge støtte. Høst når pollen er synlig, heng til tørk. Del plantene hvert tredje eller fjerde år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "summer-pastels",
        "navn": "Summer Pastels",
        "fullt_navn": "Summer Pastels",
        "farge": "pastellblanding av elfenben, gult, aprikos, rosa og rødt",
        "fargegrupper": [
          "hvit",
          "gul",
          "oransje",
          "rosa",
          "rod"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 76,
        "egenskaper": [
          "blanding",
          "F2",
          "AAS-vinner"
        ],
        "omtale": "Fargeblanding i myke pasteller med flate skjermer på 5 til 10 cm på ca. 60 cm lange stengler. Blomstrer første år fra frø, har lang vaseliv og holder fargen når den tørkes. F2-populasjon, AAS-vinner. Bildet viser ett av flere mulige fargeuttrykk.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-millefolium/summer-pastels-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Summer Pastels",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "achillea-sibirica",
    "latinsk_navn": "Achillea sibirica",
    "andre_navn": [
      "Achillea alpina ssp. camtschatica",
      "Achillea sibirica var. camtschatica",
      "Siberian yarrow",
      "Kamchatka yarrow"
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
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Tuedannende staude fra Sibir og Kamtsjatka med blanke, mørkegrønne, sagtannede blader, svært ulike vanlig ryllik. Tette, flate skjermer med tydeligere enkeltblomster. Tåler ned mot minus 40 °C.",
    "dyrkerad": "Så februar til juni eller september til oktober. Så på overflaten og dekk bare så vidt, lys hjelper spiringen. Vann nedenfra, 15 til 20 °C, spirer på 5 til 10 dager. Prikle til 7,5 cm potter, herd i 10 til 15 dager og plant ut etter frost med 30 til 60 cm avstand i full sol og lett, godt drenert jord. Rik jord gir slappe stengler. Klipp hardt ned etter første blomstring. Blomstrer første år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "love-parade",
        "navn": "Love Parade",
        "fullt_navn": "Love Parade",
        "farge": "myk rosa med blekgule pollenbærere",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 10,
        "blomst_cm_max": 10,
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "omtale": "Flate skjermer på ca. 10 cm med store, myke rosa blomster og blekgule pollenbærere. Blomstrer første år fra frø.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/achillea-sibirica/love-parade-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Love Parade",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "tagetes-tenuifolia",
    "latinsk_navn": "Tagetes tenuifolia",
    "navn": "Signettfløyelsblomst",
    "andre_navn": [
      "signetfløyelsblomst",
      "fløyelsblomst signet",
      "signet marigold",
      "lemon marigold"
    ],
    "slekt": {
      "handle": "floyelsblomst",
      "navn": "Fløyelsblomst",
      "latinsk_navn": "Tagetes",
      "andre_navn": [
        "tagetes",
        "marigold"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "ettarig",
    "bruk": [
      "bed",
      "krukke",
      "spiselig",
      "pollinator"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 20,
    "hoyde_cm_max": 30,
    "blomstring_fra": 6,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "omtale": "Lav, tett sommerblomst med fint delte, duftende blader og mengder av små, enkle blomster. Blomstene er spiselige. Fin i bed, kanter og krukker, og trekker til bier og sommerfugler.",
    "dyrkerad": "Så inne februar til mars på overflaten og dekk med et tynt lag vermikulitt. Ikke steng ute lyset. Spirer på 7 til 21 dager ved 15 til 24 °C, for høy temperatur kan hindre spiring. Dyrk videre ved 18 til 20 °C, herd plantene ved 10 til 13 °C og plant ut etter frost. Tåler ikke frost. Avblomstring forlenger blomstringen.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "tangerine-gem",
        "navn": "Tangerine Gem",
        "fullt_navn": "Tangerine Gem",
        "farge": "dyp mandarinoransje",
        "fargegrupper": [
          "oransje"
        ],
        "omtale": "Mengder av små, stjerneformede blomster i dyp mandarinoransje over myke, bregnelignende blader. Kraftig og rikt blomstrende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tagetes-tenuifolia/tangerine-gem-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tangerine Gem",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
      "skabiosa",
      "sweet scabious",
      "pincushion flower",
      "mourning bride",
      "Sixalix atropurpurea"
    ],
    "slekt": {
      "handle": "skabiosa",
      "navn": "Skabiosa",
      "latinsk_navn": "Scabiosa",
      "andre_navn": [
        "scabiosa",
        "bakkeknapp",
        "pincushion flower"
      ]
    },
    "familie": "Caprifoliaceae",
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
    "hoyde_cm_min": 61,
    "hoyde_cm_max": 91,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 8,
    "omtale": "Ettårig skabiosa med kuppelformede blomsterhoder på lange, tynne og sterke stengler. En gammel, holdbar snittblomst som bier og sommerfugler elsker.",
    "dyrkerad": "Forkultiveres i mars og plantes ut i mai. Så 4 til 6 uker før utplanting og dekk bare så vidt, lys hjelper spiringen. Spirer på 7 til 21 dager ved 18 til 21 °C. Dyrk småplantene kjølig, 10 til 13 °C, så de ikke strekker seg. Herd og plant ut etter siste frost med 25 cm avstand. Plantene trenger støtte, for eksempel nett. To eller tre sådatoer med 3 til 4 ukers mellomrom gir jevn høsting. Høst når blomstene er nesten helt åpne.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "morgana-yellow",
        "navn": "Morgana Yellow",
        "fullt_navn": "Morgana Yellow",
        "andre_navn": [
          "Fata Morgana"
        ],
        "farge": "kremet aprikosgul",
        "fargegrupper": [
          "gul",
          "oransje"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "omtale": "Sjelden fargetone med kremet aprikosgule blomster på lange stengler. God til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/morgana-yellow-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Morgana Yellow",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "oxford-blue",
        "navn": "Oxford Blue",
        "fullt_navn": "Oxford Blue",
        "farge": "dyp blå til lavendelblå",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 91,
        "omtale": "Gjenutvalgt sort med dypt blå, middels store blomster på 4 til 6 cm på sterke, slanke stengler. Dyrket mest til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/oxford-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Oxford Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "salmon-queen",
        "navn": "Salmon Queen",
        "fullt_navn": "Salmon Queen",
        "farge": "laksrosa",
        "fargegrupper": [
          "rosa",
          "oransje"
        ],
        "hoyde_cm_min": 90,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Laksrosa, fullt fylte, store blomster på lange, sterke stengler. Lettdyrket og svært produktiv til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-atropurpurea/salmon-queen-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Salmon Queen",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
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
    "andre_navn": [
      "Lomelosia caucasica",
      "Caucasian scabious",
      "Caucasian pincushion flower"
    ],
    "slekt": {
      "handle": "skabiosa",
      "navn": "Skabiosa",
      "latinsk_navn": "Scabiosa",
      "andre_navn": [
        "scabiosa",
        "bakkeknapp"
      ]
    },
    "familie": "Caprifoliaceae",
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
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 76,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Flerårig skabiosa med store, frynsete blomsterhoder på lange, stive stengler over grågrønne blader. Svært god snittblomst og mye besøkt av bier og sommerfugler.",
    "dyrkerad": "Så februar til juni, 6 til 8 uker før utplanting. Dekk frøet bare så vidt, lys trengs for spiring. Spirer på 10 til 28 dager ved 15 til 21 °C. Dyrk småplantene ved 16 til 21 °C, kaldere gir tidlig blomstring og svake planter. Plant ut etter siste frost med 30 til 45 cm avstand i full sol og godt drenert, nøytral til kalkrik jord uten vintervæte. Høst i knopp eller halvt åpen. Plantene lever vanligvis rundt tre år.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "perfection-blue",
        "navn": "Perfection Blue",
        "fullt_navn": "Perfection Blue",
        "farge": "lavendelblå",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_max": 90,
        "omtale": "Lavendelblå blomster i rikt monn med lang blomstring fra juli til september.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/scabiosa-caucasica/perfection-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Perfection Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "erigeron-karvinskianus",
    "latinsk_navn": "Erigeron karvinskianus",
    "navn": "Sommerbakkestjerne",
    "andre_navn": [
      "Mexican fleabane",
      "Santa Barbara daisy",
      "Erigeron mucronatus"
    ],
    "slekt": {
      "handle": "bakkestjerne",
      "navn": "Bakkestjerne",
      "latinsk_navn": "Erigeron",
      "andre_navn": [
        "erigeron",
        "fleabane"
      ]
    },
    "familie": "Asteraceae",
    "levetid": "flerarig",
    "bruk": [
      "bed",
      "krukke",
      "pollinator"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_max": 30,
    "blomstring_fra": 5,
    "blomstring_til": 10,
    "kulde": "halvhardfor",
    "omtale": "Lav, busket plante med små kurver som åpner hvite og blir dypt rosa, så hver plante har alle nyanser samtidig. Fin i murer, hellefuger, kanter og ampler, og tåler tørke.",
    "dyrkerad": "Så fra sent i februar til juli, eller inne om høsten. Sådd tidlig blomstrer den første år, omtrent tre måneder etter såing. Kan sås inne eller direkte. Vil ha godt drenert jord i sol eller halvskygge. Kan overleve vinteren med frostfri beskyttelse.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "profusion",
        "navn": "Profusion",
        "fullt_navn": "Profusion",
        "farge": "hvit som blir dypt rosa",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_max": 30,
        "egenskaper": [
          "fargeskift"
        ],
        "omtale": "Små kurver som åpner hvite og skifter til dypt rosa, så planten har begge farger samtidig. Blomstrer mai til oktober.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/erigeron-karvinskianus/profusion-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Profusion",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "astrantia-maxima",
    "latinsk_navn": "Astrantia maxima",
    "andre_navn": [
      "largest masterwort",
      "masterwort"
    ],
    "slekt": {
      "handle": "stjerneskjerm",
      "navn": "Stjerneskjerm",
      "latinsk_navn": "Astrantia",
      "andre_navn": [
        "astrantia",
        "masterwort"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "lys": [
      "sol",
      "halvskygge",
      "skygge"
    ],
    "hoyde_cm_max": 60,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "hardfor",
    "omtale": "Staude med trelappede blader og blomsterhoder på 3 til 6 cm der brede, rosa høyblad omgir små rosa blomster. Tåler tørke og passer til snitt.",
    "dyrkerad": "Trenger kuldebehandling. Så i fuktig, godt drenert såjord ved 18 til 22 °C i 2 til 4 uker, sett så kaldt (-4 til 4 °C) i 4 til 6 uker og deretter tilbake til 18 °C. Gjenta om ingenting spirer, det kan ta mange måneder. Kan også sås i potter sent om høsten og stå ute over vinteren. Prikle til 8 cm potter, dyrk ved 7 °C, herd i 10 til 15 dager og plant ut. Klipp bort avblomstrede blomster for ny blomstring og før frøet modnes.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "astrantia-maxima",
        "navn": "Astrantia maxima",
        "fullt_navn": "Astrantia maxima",
        "farge": "klar rosa",
        "fargegrupper": [
          "rosa"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 6,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "arten"
        ],
        "omtale": "Arten selv, der både blomstene og høybladene er klart rosa.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/astrantia-maxima/astrantia-maxima-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Astrantia maxima",
            "kilde": "KI-illustrasjon fra Marte, Blomsterkollektivet-Frosorter-2027",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
