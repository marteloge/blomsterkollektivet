import type { ArtMedFakta } from "../../lib/plantebibliotek-legg-inn"

// BLOMSTERHODENE FRA PAKKEN «BLOMSTERHODER-301-340»: 40 sorter i 16 arter, til legg-inn-blomsterhoder-301-340.ts.
// Opplysningene er hentet fra frøbutikkene i pakkens sortsoversikt og fra foredlere og frøfirma 2026-12-29. Kildene per
// art og sort står i docs/kilder/blomsterhoder-301-340.md. Tomt felt betyr at ingen kilde oppga det. Navnene på slekt og art
// er ordene Marte bruker i sortsoversikten. Andre norske navn står i andre_navn, så søket finner dem. Hodene er
// KI-illustrasjoner og er merket slik.
// Filen er laget av researchen og rettes for hånd herfra.

export const ARTER: ArtMedFakta[] = [
  {
    "handle": "campanula-persicifolia",
    "latinsk_navn": "Campanula persicifolia",
    "navn": "Fagerklokke",
    "andre_navn": [
      "peach-leaved bellflower",
      "stor blåklocka",
      "smalbladet klokke"
    ],
    "slekt": {
      "handle": "campanula",
      "navn": "Campanula",
      "latinsk_navn": "Campanula",
      "andre_navn": [
        "klokke",
        "bellflower"
      ]
    },
    "familie": "Campanulaceae",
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
    "hoyde_cm_min": 75,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 7,
    "herdighet": "H7",
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Hardfør staude med slanke, opprette stilker og store, åpne klokker i blått eller hvitt. Gir høyde og luft i staudebed og er fin til snitt.",
    "dyrkerad": "Sås inne tidlig på våren eller ute når jorda er varm. Frøene er lysspirere og skal bare trykkes lett mot overflaten. Spirer på 14–28 dager ved 16–20 °C; hold jevnt fuktig. Prikles i 8 cm potter og plantes ut etter frostfare med 25–40 cm avstand i næringsrik, veldrenert jord. Trenger sjelden oppbinding, men kan trenge støtte der det blåser. Høstes når de nederste blomstene har åpnet seg. Klipp ned etter blomstring for ny blomstring og for å hindre selvsåing; tuer kan deles om våren.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "blue",
        "navn": "Blue",
        "fullt_navn": "Blue",
        "andre_navn": [
          "Fagerklokke Blue"
        ],
        "farge": "klar, kjølig blå",
        "fargegrupper": [
          "bla"
        ],
        "hoyde_cm_min": 80,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "lysspirer"
        ],
        "omtale": "Blåblomstrende fagerklokke med klokker i ren, litt gjennomskinnelig blå på slanke stilker. Fungerer både som fyll og som hovedblomst i enkle buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/campanula-persicifolia/blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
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
      "Godetia grandiflora",
      "farewell to spring"
    ],
    "slekt": {
      "handle": "clarkia",
      "navn": "Clarkia",
      "latinsk_navn": "Clarkia"
    },
    "familie": "Onagraceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed"
    ],
    "planteavstand_cm": 20,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "dyrkerad": "Sås direkte på voksestedet i mars–mai, 0,5 cm dypt i fin, veldrenert jord. Spirer på 14–28 dager. Tynnes til 20 cm. Et nytt såsett senere gir lengre sesong.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "grace",
        "navn": "Grace",
        "omtale": "F1-serie av godetia til snitt, med sju separate farger og kraftig forgreining.",
        "foredler": "Sakata"
      }
    ],
    "sorter": [
      {
        "handle": "grace-mixed",
        "navn": "Mixed",
        "fullt_navn": "Grace Mixed",
        "serie": "grace",
        "farge": "lavendel, rosa, magenta, laks, lys rosa og hvit",
        "fargegrupper": [
          "lilla",
          "rosa",
          "oransje",
          "hvit"
        ],
        "blomst_cm_min": 4,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "F1-hybrid",
          "blanding"
        ],
        "omtale": "Frøblanding av Grace-serien med skålformede, silkeglinsende blomster i klaser, i lavendel, rosa, magenta, laks, lys rosa og hvitt. Blomstene vender oppover på stive, oppreiste stilker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/clarkia-amoena/grace-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Grace Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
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
      "snittblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 180,
    "hoyde_cm_max": 200,
    "planteavstand_cm": 20,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "kulde": "halvhardfor",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 5,
    "omtale": "Ettårig klatreplante med duftende ertelignende blomster på lange stilker. Dyrkes mest til snitt og trenger høy støtte.",
    "dyrkerad": "Så innendørs i dype potter og hold småplantene kjølig. Knip toppen når plantene er 10 til 15 cm. Herd før utplanting, sett 15 til 25 cm fra hverandre ved et nett på rundt to meter, bind opp tidlig og vann jevnlig. Plukk ofte og høst når 1 til 3 blomster på stilken er åpne.",
    "status": "godkjent",
    "serier": [
      {
        "handle": "spring-sunshine",
        "navn": "Spring Sunshine",
        "omtale": "Tidlig snittserie som blomstrer etter Winter Sunshine, med lange, tunge stilker og vanlig erteblomstduft.",
        "foredler": "Laughing Owl (Mark Rowland)"
      },
      {
        "handle": "winter-sunshine",
        "navn": "Winter Sunshine",
        "omtale": "Vinterblomstrende snittserie for tidlig produksjon, med lange stilker og god motstand mot knoppfall.",
        "foredler": "Laughing Owl (Mark Rowland)"
      }
    ],
    "sorter": [
      {
        "handle": "mother-of-pearl",
        "navn": "Mother of Pearl",
        "fullt_navn": "Mother of Pearl",
        "farge": "blanding av kremhvit, skjellrosa, lys lilla og blekblå",
        "fargegrupper": [
          "hvit",
          "rosa",
          "lilla",
          "bla"
        ],
        "egenskaper": [
          "blanding",
          "duft"
        ],
        "omtale": "Frøblanding i dempede, gammeldagse toner: kremhvit, skjellrosa, lys lilla og svært lys blå. Velformede blomster med klassisk erteblomstduft, egnet til snitt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/mother-of-pearl-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Mother of Pearl",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "night-sky",
        "navn": "Night Sky",
        "fullt_navn": "Night Sky",
        "andre_navn": [
          "Multiflora Navy"
        ],
        "farge": "hvit med mørk blålilla flekker og striper",
        "fargegrupper": [
          "hvit",
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "flekket (flaked)",
          "duft",
          "Spencer"
        ],
        "omtale": "Hvit grunn med strøk og flekker i mørk blåfiolett, slik at hver blomst blir litt ulik. Store blomster med bølget kant og god stilklengde, middels sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/night-sky-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Night Sky",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "old-times",
        "navn": "Old Times",
        "fullt_navn": "Old Times",
        "farge": "kremhvit med lilla til blålig kant",
        "fargegrupper": [
          "hvit",
          "lilla"
        ],
        "egenskaper": [
          "duft",
          "Spencer",
          "krusete"
        ],
        "omtale": "Krusete, kremhvite blomster med en fin lilla tone langs kanten av kronbladene. Duftende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/old-times-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Old Times",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "our-harry",
        "navn": "Our Harry",
        "fullt_navn": "Our Harry",
        "farge": "lavendelblå",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "egenskaper": [
          "duft",
          "Spencer",
          "bølget kant"
        ],
        "omtale": "Lavendelblå til mellomblå blomster med bølgete kronblad på lange, kraftige stilker. Lett duft, god til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/our-harry-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Our Harry",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "piggy-sue",
        "navn": "Piggy Sue",
        "fullt_navn": "Piggy Sue",
        "farge": "krem med lys aprikosrosa kant",
        "fargegrupper": [
          "hvit",
          "rosa",
          "oransje"
        ],
        "egenskaper": [
          "duft",
          "lange stilker"
        ],
        "omtale": "Kremfarget grunn med kant i blek rosa til lys aprikos. Sterk duft, store blomster på lange, rette stilker, blomstrer fra forsommeren.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/piggy-sue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Piggy Sue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pink-nines",
        "navn": "Pink Nines",
        "fullt_navn": "Pink Nines",
        "farge": "varm mellomrosa",
        "fargegrupper": [
          "rosa"
        ],
        "egenskaper": [
          "duft",
          "tidlig",
          "multiflora",
          "mange blomster per stilk"
        ],
        "omtale": "Varm rosa erteblomst som kan gi opptil ni blomster per stilk når den vokser godt. Lange, rette stilker og mild duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/pink-nines-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pink Nines",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "polar-star",
        "navn": "Polar Star",
        "fullt_navn": "Polar Star",
        "farge": "ren hvit",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "duft",
          "Spencer",
          "lange stilker"
        ],
        "omtale": "Store, rent hvite blomster med bølget kant på lange, sterke stilker. Middels duft, en sikker hvit til buketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/polar-star-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Polar Star",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "raspberry-flaked",
        "navn": "Raspberry Flaked",
        "fullt_navn": "Raspberry Flaked",
        "andre_navn": [
          "Raspberry Flake"
        ],
        "farge": "hvit med bringebærrosa flekker og striper",
        "fargegrupper": [
          "hvit",
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "flekket (flaked)",
          "duft"
        ],
        "omtale": "Hvit grunn med uregelmessige strøk i kjølig bringebærrosa, så hver blomst blir ulik. Store blomster på lange stilker, duftende.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/raspberry-flaked-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Raspberry Flaked",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "restormel",
        "navn": "Restormel",
        "fullt_navn": "Restormel",
        "farge": "korallrød (oransjecerise)",
        "fargegrupper": [
          "rod",
          "oransje"
        ],
        "hoyde_cm_min": 150,
        "hoyde_cm_max": 250,
        "egenskaper": [
          "Spencer",
          "svak til middels duft"
        ],
        "omtale": "Klar rød med korallskjær og store Spencer-blomster på gode snittstilker. Duften er lett til middels.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/restormel-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Restormel",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "royal-wedding",
        "navn": "Royal Wedding",
        "fullt_navn": "Royal Wedding",
        "farge": "ren hvit med et svakt kremskjær",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "Spencer",
          "duft",
          "lange stilker"
        ],
        "omtale": "Spencertype med svakt kruste, rent hvite blomster med et lite kremskjær, på lange stilker til snitt. Blomstrer litt seinere enn de tidlige snittypene fordi den trenger lang dag.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/royal-wedding-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Royal Wedding",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "scented-bouquet",
        "navn": "Scented Bouquet",
        "fullt_navn": "Scented Bouquet",
        "farge": "blanding av flere farger",
        "fargegrupper": [
          "rosa"
        ],
        "egenskaper": [
          "blanding",
          "duft"
        ],
        "omtale": "Frøblanding av håndplukkede sorter valgt for sterk duft, satt sammen i jevne mengder til snitt. Gir blomster i flere farger; butikken oppgir ikke hvilke. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/scented-bouquet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Scented Bouquet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "skarnesmiks-bla-og-lilla",
        "navn": "Skarnesmiks blå og lilla",
        "fullt_navn": "Skarnesmiks blå og lilla",
        "andre_navn": [
          "Skarnesmiks blå"
        ],
        "farge": "blå og lilla nyanser",
        "fargegrupper": [
          "bla",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "blanding",
          "duft",
          "norskdyrket frø"
        ],
        "omtale": "Frøblanding av blå og lilla erteblomster dyrket fram på friland på Skarnes. Foreldrene er Winter Sunshine Light Blue, Noel Sutton, Leamington og Turquoise Lagoon, og siden erteblomster sjelden krysser seg, ligner plantene stort sett foreldrene. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/skarnesmiks-bla-og-lilla-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Skarnesmiks blå og lilla",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "spring-sunshine-light-blue",
        "navn": "Light Blue",
        "fullt_navn": "Spring Sunshine Light Blue",
        "serie": "spring-sunshine",
        "andre_navn": [
          "Sunshine Light Blue"
        ],
        "farge": "klar lyseblå",
        "fargegrupper": [
          "bla"
        ],
        "egenskaper": [
          "tidligblomstrende",
          "lange stilker",
          "duft"
        ],
        "omtale": "Tidligblomstrende snittype med store, klart lyseblå blomster på lange, kraftige stilker. Populær farge til bryllup.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/spring-sunshine-light-blue-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Spring Sunshine Light Blue",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "suzy-z",
        "navn": "Suzy Z",
        "fullt_navn": "Suzy Z",
        "farge": "metallisk grå med vinrøde til burgunder tegninger",
        "fargegrupper": [
          "lilla",
          "rod"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "Spencer",
          "flammet",
          "duft"
        ],
        "omtale": "Spencertype med grå, nesten metallisk grunnfarge og flammer og årer i vinrødt til burgunder. Ligner Nimbus, men er mer sjokolade- og vinrød i tegningen. Lange stilker og store blomster til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/suzy-z-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Suzy Z",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "tara",
        "navn": "Tara",
        "fullt_navn": "Tara",
        "farge": "varm korallrosa til rosa på hvit bunn",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "Spencer",
          "kruset",
          "duft"
        ],
        "omtale": "Spencertype med store, sterkt kruste blomster i varm rosa på lange, sterke stilker. Gir mye blomst og har middels sterk duft.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/tara-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tara",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "wiltshire-ripple",
        "navn": "Wiltshire Ripple",
        "fullt_navn": "Wiltshire Ripple",
        "farge": "hvit med vinrøde striper som blir sjokoladebrune",
        "fargegrupper": [
          "hvit",
          "rod",
          "brun"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 180,
        "egenskaper": [
          "kruset",
          "stripet",
          "duft"
        ],
        "omtale": "Kruste hvite blomster med vinrøde striper og bølger som blir sjokoladebrune etter hvert som blomsten eldes. God til snitt og lett å dyrke.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/wiltshire-ripple-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Wiltshire Ripple",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "winter-sunshine-opal",
        "navn": "Opal",
        "fullt_navn": "Winter Sunshine Opal",
        "serie": "winter-sunshine",
        "farge": "opaliserende lys lavendelrosa",
        "fargegrupper": [
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 180,
        "hoyde_cm_max": 200,
        "egenskaper": [
          "tidligblomstrende",
          "lange stilker",
          "duft"
        ],
        "omtale": "Vinterblomstrende snittype med store, bølgete blomster i lys, kjølig lavendelrosa på lange, tunge stilker. Fargen er uvanlig blant snitterteblomster.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/lathyrus-odoratus/winter-sunshine-opal-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Winter Sunshine Opal",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "monarda-punctata",
    "latinsk_navn": "Monarda punctata",
    "navn": "Etasjeblomst",
    "andre_navn": [
      "spotted bee balm",
      "horse mint",
      "dotted mint",
      "prikkhestemynte"
    ],
    "slekt": {
      "handle": "etasjeblomst",
      "navn": "Etasjeblomst",
      "latinsk_navn": "Monarda",
      "andre_navn": [
        "monarda",
        "bee balm",
        "hestemynte"
      ]
    },
    "familie": "Lamiaceae",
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
    "hoyde_cm_min": 60,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "herdighet": "H4-H5",
    "kulde": "hardfor",
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "omtale": "Kortlivet staude fra Nord-Amerika med kranser av små, prikkete blomster i flere etasjer oppover stilken. Rundt hver krans sitter høyblad i støvete rosa, lime og krem. Brukes som luftig strukturplante i buketter og trekker bier og sommerfugler.",
    "dyrkerad": "Forkultiveres inne 6–8 uker før utplanting. Dekk frøene lett og hold rundt 20 °C; spiringen kan ta fra 10 dager til over en måned. Toppes for mer forgrening. Plantes ut etter frostfare, 30–40 cm fra hverandre, på et varmt og solrikt sted med god drenering og moderat næring. Tåler tørke, men bør ikke stå vått om vinteren. Høstes når flere etasjer av høybladene har fått farge, før de nederste blir brune. Blomstrer første år fra frø.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "monarda-punctata",
        "navn": "Etasjeblomst",
        "fullt_navn": "Monarda punctata",
        "andre_navn": [
          "Etasjeblomst Monarda punctata"
        ],
        "farge": "støvete rosa og limegrønne høyblad, prikkete gule blomster",
        "fargegrupper": [
          "rosa",
          "gronn",
          "gul"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 100,
        "egenskaper": [
          "arten",
          "høyblad",
          "blomstrer første år"
        ],
        "omtale": "Den rene arten, uten sortsnavn. Små gule blomster med lilla prikker sitter i kranser omgitt av høyblad i rosa, lime og krem, lag på lag oppover stilken.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/monarda-punctata/monarda-punctata-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Monarda punctata",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "eucalyptus-pulverulenta",
    "latinsk_navn": "Eucalyptus pulverulenta",
    "andre_navn": [
      "silver-leaved mountain gum",
      "silverleaf mountain gum",
      "baby blue eucalyptus",
      "eukalyptus"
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
    "hoyde_cm_min": 91,
    "hoyde_cm_max": 125,
    "planteavstand_cm": 30,
    "kulde": "halvhardfor",
    "omtale": "Eukalyptus fra Australia som dyrkes for de runde, sølvblå bladene som sitter tett på stive stilker. Bladverket dufter og brukes ferskt, tørket eller konservert i buketter.",
    "dyrkerad": "Gi gjerne frøene en kald periode på 3–5 °C i omtrent to måneder før såing. Sås inne 8–10 uker før utplanting i dype brett eller potter, siden røttene ikke liker å bli forstyrret. Dekk lett og hold fuktig; spirer på 7–10 dager ved 24–27 °C eller 14–21 dager ved 18–24 °C. Plantes ut etter frostfare med 30–60 cm avstand i full sol. Høstes når bladene kjennes læraktige og stilkene er blitt treaktige; kan henges til tørk eller legges i glyserinløsning.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "baby-blue-bouquet",
        "navn": "Baby Blue Bouquet",
        "fullt_navn": "Baby Blue Bouquet",
        "farge": "sølvblått til sølvgrått bladverk",
        "fargegrupper": [
          "bla",
          "gronn"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 125,
        "egenskaper": [
          "bladverk",
          "duft",
          "korte internodier",
          "tørkes"
        ],
        "omtale": "Snittype fra Benary med jevne skudd, korte internodier og små, runde, sølvgrå til sølvblå blad. Bladverket dufter og holder fargen godt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/eucalyptus-pulverulenta/baby-blue-bouquet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Baby Blue Bouquet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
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
      "strawflower"
    ],
    "slekt": {
      "handle": "evighetsblomst",
      "navn": "Evighetsblomst",
      "latinsk_navn": "Xerochrysum"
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
    "kulde": "varmekjaer",
    "dyrkerad": "Sås inne i mars–mai på fuktig, veldrenert jord, bare lett dekket, ved ca. 24 °C; spirer på omtrent 14 dager. Prikles i potter og dyrkes videre kjøligere. Plantes ut på solrik plass etter siste frost. Til buketter klippes blomstene en dag eller to før knoppen åpner seg helt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "apricot-peach-mixed",
        "navn": "Apricot Peach Mixed",
        "fullt_navn": "Apricot Peach Mixed",
        "farge": "aprikos, fersken og laks",
        "fargegrupper": [
          "oransje",
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "fylt"
        ],
        "omtale": "Frøblanding med fylte blomster i aprikos, fersken og laks. Brukes fersk i buketter og tørker godt. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/apricot-peach-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Apricot Peach Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "bright-red",
        "navn": "Bright Red",
        "fullt_navn": "Bright Red",
        "farge": "karminrød",
        "fargegrupper": [
          "rod"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "fylt"
        ],
        "omtale": "Fylte, karminrøde blomster på høye, godt forgreinede planter. Fin til tørkede vinterbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/bright-red-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bright Red",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "candy-pink",
        "navn": "Candy Pink",
        "fullt_navn": "Candy Pink",
        "farge": "sterk rosa",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "omtale": "Klare, sterkt rosa blomster som kan brukes ferske eller tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/candy-pink-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Candy Pink",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "creamy-white",
        "navn": "Creamy White",
        "fullt_navn": "Creamy White",
        "farge": "kremhvit med sitrongult skjær",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 6,
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "omtale": "Blomster i kremhvitt og sitrongult. Tørket blir de mer sitrongule.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/xerochrysum-bracteatum/creamy-white-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Creamy White",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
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
      "pansy"
    ],
    "slekt": {
      "handle": "fiol",
      "navn": "Fiol",
      "latinsk_navn": "Viola"
    },
    "familie": "Violaceae",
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
    "planteavstand_cm": 15,
    "vaseliv_dager_min": 5,
    "vaseliv_dager_max": 7,
    "dyrkerad": "Sås inne 6–8 uker før siste frost. Lysspirer: frøet skal ikke dekkes, eventuelt bare et tynt lag vermikulitt. Spirer best ved 15–18 °C på 10–14 dager. Til snitt plantes de tett, slik at stilkene blir lengre.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "ballerina-mix",
        "navn": "Ballerina Mix",
        "fullt_navn": "Ballerina Mix",
        "farge": "krem, sitrongul, pudderrosa, lavendel, mauve og lilla",
        "fargegrupper": [
          "hvit",
          "gul",
          "rosa",
          "lilla"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 7,
        "hoyde_cm_min": 15,
        "hoyde_cm_max": 25,
        "egenskaper": [
          "blanding",
          "kruset"
        ],
        "omtale": "Frøblanding med kraftig bølgete, nesten doble blomster i krem, lys sitrongul, pudderrosa, lavendel og dempet lilla, ofte med tegning og striper i midten. Kompakte, oppreiste planter som gir lengre stilker når de står tett. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/viola-x-wittrockiana/ballerina-mix-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Ballerina Mix",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "tagetes-erecta",
    "latinsk_navn": "Tagetes erecta",
    "navn": "Sprikefløyelsblom",
    "andre_navn": [
      "storfløyelsblomst",
      "edelfløyelsblomst",
      "Tagetes patula",
      "African marigold",
      "French marigold",
      "marigold",
      "stor tagetes"
    ],
    "slekt": {
      "handle": "floyelsblomst",
      "navn": "Fløyelsblomst",
      "latinsk_navn": "Tagetes",
      "andre_navn": [
        "tagetes"
      ]
    },
    "familie": "Asteraceae",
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
    "hoyde_cm_min": 25,
    "hoyde_cm_max": 75,
    "planteavstand_cm": 35,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 6,
    "vaseliv_dager_max": 10,
    "omtale": "Ettårig sommerblomst med stiv, opprett vekst, mørkegrønne og dypt flikete blad med sterk lukt, og store fylte eller enkle kurver i gult, oransje, kremhvitt og rødbrunt. Artsdatabanken fører fransk fløyelsblomst (Tagetes patula) som synonym for denne arten. Brukes i bed og krukker, og de høye snittsortene gir lange stilker til bukett.",
    "dyrkerad": "Sås inne i februar til april, dekkes tynt og spirer mørkt på 1–2 uker ved omtrent 18 °C. Prikles når frøplantene har to par varige blad, og plantes ut først når frostfaren er over, da planten ikke tåler frost. Sterkt lys i pluggfasen kan gi for tidlig blomstring. Toppes for flere sidestengler. Høstes til snitt når blomstene er omtrent halvåpne eller helt åpne med fast midte; fjern det meste av bladverket. Klipp av visne blomster for lengre blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "elevate-orange",
        "navn": "Elevate Orange",
        "fullt_navn": "Elevate Orange",
        "farge": "lysende oransje",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "fylt",
          "høy",
          "tåler regn og tørke"
        ],
        "omtale": "Høy fløyelsblomst med helt fylte, runde og klart oransje blomster. Passer bakerst i bedet og gir stive stilker til snitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tagetes-erecta/elevate-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Elevate Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "harlequin",
        "navn": "Harlequin",
        "fullt_navn": "Harlequin",
        "andre_navn": [
          "Court Jester"
        ],
        "farge": "rødbrun med gule striper",
        "fargegrupper": [
          "rod",
          "gul",
          "brun"
        ],
        "hoyde_cm_min": 61,
        "hoyde_cm_max": 152,
        "egenskaper": [
          "enkel blomst",
          "stripete kronblad",
          "gammel sort",
          "duft"
        ],
        "omtale": "Gammel sort fra 1870-tallet med enkle blomster der hvert mørkt rødbrune kronblad har en tydelig gul stripe. Luftig, høy plante med lange, forgreinete stilker som passer til sensommerbuketter.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tagetes-erecta/harlequin-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Harlequin",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "nosento-lime-green",
        "navn": "Nosento Lime Green",
        "fullt_navn": "Nosento Lime Green",
        "andre_navn": [
          "Nosento Limegreen"
        ],
        "farge": "limegrønn til sitrongul",
        "fargegrupper": [
          "gronn",
          "gul"
        ],
        "blomst_cm_min": 5,
        "blomst_cm_max": 8,
        "hoyde_cm_min": 66,
        "hoyde_cm_max": 81,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "nesten uten lukt",
          "langt vaseliv"
        ],
        "omtale": "Helt fylte blomster som er limegrønne til sitrongule med mørkere grønn midte, og blir gulere etter hvert som de åpner seg. Nesten uten den vanlige tageteslukten, og holder seg nær tre uker i vase.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tagetes-erecta/nosento-lime-green-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Nosento Lime Green",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "white-swan",
        "navn": "White Swan",
        "fullt_navn": "White Swan",
        "farge": "krem til lysegul",
        "fargegrupper": [
          "hvit",
          "gul"
        ],
        "blomst_cm_min": 6,
        "blomst_cm_max": 7,
        "hoyde_cm_min": 71,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "F1-hybrid",
          "fylt",
          "mild duft",
          "snittsort"
        ],
        "omtale": "Høy F1-fløyelsblomst foredlet for snitt, med faste, kuleformede og helt fylte blomster i krem til blekgult. Har en mild, søtlig duft i stedet for den sterke tageteslukten.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/tagetes-erecta/white-swan-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til White Swan",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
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
      "hagegeorgine",
      "sommergeorgine",
      "frøgeorgine",
      "Dahlia x hortensis",
      "Dahlia hybrida",
      "Dahlia variabilis",
      "Dahlia pinnata",
      "Dahlia x cultorum",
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
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 35,
    "hoyde_cm_max": 100,
    "planteavstand_cm": 30,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "kulde": "varmekjaer",
    "vaseliv_dager_min": 4,
    "vaseliv_dager_max": 10,
    "omtale": "Hagegeorgine er en samlebetegnelse for tusenvis av krysningssorter med rotknoller, hule stengler og blomster i alle farger unntatt blått, enkle, halvfylte eller fylte. Frøsorter blomstrer første sommer og dyrkes oftest som ettårige i bed, krukker og til snitt. Blomstrer fra juli til frosten og trekker til seg bier.",
    "dyrkerad": "Sås inne i februar til april ved 18–20 °C med frøene enkeltvis i pluggbrett eller små potter; spirer på 1–2 uker. Settes deretter kjøligere, rundt 10–18 °C, så plantene ikke strekker seg. Herdes av og plantes ut med 30 cm avstand når frostfaren er over. Topp unge planter for flere sideskudd, bind opp høye sorter og fjern visne blomster. Vil man beholde planten, graves knollene opp etter første frost og lagres tørt og frostfritt.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "collarette-dandy-improved",
        "navn": "Collarette Dandy Improved",
        "fullt_navn": "Collarette Dandy Improved",
        "andre_navn": [
          "Collarette Dandy Mix",
          "Dandy"
        ],
        "farge": "blanding av rødt, gult, oransje og hvitt",
        "fargegrupper": [
          "rod",
          "gul",
          "oransje",
          "hvit"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "kragegeorgine",
          "lav"
        ],
        "omtale": "Frøblanding av kragegeorginer, der hver blomst har en krage av korte, krusete kronblad rundt midten i en kontrastfarge. Gir planter i rødt, gult, oransje og hvitt. Lav og busket, egnet i bed og krukker. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/collarette-dandy-improved-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Collarette Dandy Improved",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "pompon-mixed",
        "navn": "Pompon Mixed",
        "fullt_navn": "Pompon Mixed",
        "farge": "blanding av seks farger",
        "fargegrupper": [
          "rosa"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "blanding",
          "pompong",
          "fylt",
          "snittsort"
        ],
        "omtale": "Frøblanding i seks fargenyanser med små, tette og kuleformede helt fylte blomster på lange, sterke stilker. Laget for snitt, og ikke alle planter blir helt typeriktige. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/pompon-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Pompon Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      },
      {
        "handle": "reggae-orange",
        "navn": "Reggae Orange",
        "fullt_navn": "Reggae Orange",
        "farge": "oransje, korall og mango",
        "fargegrupper": [
          "oransje"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 45,
        "egenskaper": [
          "kragegeorgine",
          "halvfylt",
          "pollinator",
          "lav"
        ],
        "omtale": "Kragegeorgine i varme oransje toner fra mango til korall og mandarin, med en lysere krage rundt midten. Busket og kompakt, passer foran i bed og i krukker, og blomstrer sent på sesongen.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/dahlia-x-pinnata/reggae-orange-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Reggae Orange",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "bupleurum-longifolium",
    "latinsk_navn": "Bupleurum longifolium",
    "andre_navn": [
      "long-leaved hare's ear",
      "hare's ear bronze"
    ],
    "slekt": {
      "handle": "hareore",
      "navn": "Hareøre",
      "latinsk_navn": "Bupleurum",
      "andre_navn": [
        "bupleurum"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "flerarig",
    "bruk": [
      "snittblomst",
      "torkeblomst"
    ],
    "lys": [
      "sol",
      "halvskygge"
    ],
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 60,
    "planteavstand_cm": 75,
    "blomstring_fra": 6,
    "blomstring_til": 9,
    "kulde": "hardfor",
    "omtale": "Staude med slanke, opprette stilker og små skjermer av gule blomster omgitt av stjerneformede høyblad. Høybladene får koppertoner utover sesongen. Brukes fersk og tørket i buketter.",
    "dyrkerad": "Overflatesås uten å dekke frøene; lys hjelper spiringen. Frøene trenger en varm periode (18–22 °C i 2–4 uker), så kulde (−4 til +4 °C i 4–6 uker) og deretter 5–12 °C for å spire, og naturlig overvintring ute fungerer ofte. Spiringen kan være ujevn og vanskelig. Tynnes til 75 cm. Liker veldrenert jord i sol; ikke overgjødsle. Klipp av visne blomster for å hindre selvsåing.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "bronze-beauty",
        "navn": "Bronze Beauty",
        "fullt_navn": "Bronze Beauty",
        "farge": "små gule blomster med kobberbronse høyblad",
        "fargegrupper": [
          "gul",
          "brun",
          "oransje"
        ],
        "hoyde_cm_min": 45,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "høyblad",
          "tørkes"
        ],
        "omtale": "Små gule blomster i stjerneformede kranser av høyblad som blir kobberbronse utover sesongen. Brukes som fyll og bladverk, både fersk og tørket.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/bupleurum-longifolium/bronze-beauty-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Bronze Beauty",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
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
      "Bupleurum rotundifolia"
    ],
    "slekt": {
      "handle": "hareore",
      "navn": "Hareøre",
      "latinsk_navn": "Bupleurum",
      "andre_navn": [
        "bupleurum"
      ]
    },
    "familie": "Apiaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst"
    ],
    "lys": [
      "sol"
    ],
    "kulde": "hardfor",
    "omtale": "Ettårig fyllplante med runde, blågrønne blad som stilken vokser gjennom, og små gulgrønne blomster omgitt av høyblad. Holder seg svært lenge i vann.",
    "dyrkerad": "Overflatesås om våren eller høsten; lys hjelper spiringen. Kan sås ute i mars–mai eller august–oktober. Spirer ved 13–16 °C på omtrent 30 dager. Høstsådde planter blir mye høyere. Dyrk gjerne gjennom støttenett, og beskytt høstsådde planter mot hard vinter med fiberduk.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "garibaldi",
        "navn": "Garibaldi",
        "fullt_navn": "Garibaldi",
        "farge": "gulgrønne blomster og grønne høyblad",
        "fargegrupper": [
          "gronn",
          "gul"
        ],
        "hoyde_cm_min": 91,
        "hoyde_cm_max": 91,
        "egenskaper": [
          "bladverk",
          "fyll",
          "langt vaseliv"
        ],
        "omtale": "Foredlet først og fremst for bladverket og som fyll i buketter. Blomstene minner om vortemelk og bladene om eukalyptus, og stilkene holder seg svært lenge i vann.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/bupleurum-rotundifolium/garibaldi-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Garibaldi",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "rhodanthe-chlorocephala",
    "latinsk_navn": "Rhodanthe chlorocephala",
    "andre_navn": [
      "Helipterum roseum",
      "Acroclinium roseum",
      "pink and white everlasting"
    ],
    "slekt": {
      "handle": "helipterum",
      "navn": "Helipterum",
      "latinsk_navn": "Rhodanthe"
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
    "dyrkerad": "Sås inne i mars–mai ved 18–24 °C; spiring tar 2–3 uker. Prikles i små potter og dyrkes videre kjølig. Plantes ut på solrik plass i mai, eller sås direkte ute i april.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "masquerade-mixed",
        "navn": "Masquerade Mixed",
        "fullt_navn": "Masquerade Mixed",
        "farge": "rosa og hvit med gyllen midte",
        "fargegrupper": [
          "rosa",
          "hvit"
        ],
        "blomst_cm_min": 3,
        "blomst_cm_max": 5,
        "hoyde_cm_min": 46,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding"
        ],
        "omtale": "Frøblanding med papiraktige, prestekragelignende blomster i rosa og hvitt rundt en gyllen midte. Holder lenge i vase og egner seg godt til tørking. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/rhodanthe-chlorocephala/masquerade-mixed-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Masquerade Mixed",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "panicum-miliaceum",
    "latinsk_navn": "Panicum miliaceum",
    "navn": "Hirse",
    "andre_navn": [
      "millet",
      "proso millet",
      "broomcorn millet",
      "Panicum violaceum",
      "hirs"
    ],
    "slekt": {
      "handle": "hirse",
      "navn": "Hirse",
      "latinsk_navn": "Panicum",
      "andre_navn": [
        "panicum",
        "panic grass"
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
    "hoyde_cm_min": 70,
    "hoyde_cm_max": 90,
    "planteavstand_cm": 25,
    "blomstring_fra": 7,
    "blomstring_til": 10,
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 14,
    "omtale": "Ettårig gress med buede, forgrenede aks som henger. Aksene brukes som luftig fyll og linje i buketter og kan tørkes.",
    "dyrkerad": "Sås direkte når jorda er varm og frostfaren er over, eller forkultiveres inne om våren. Så grunt og dekk bare lett; spirer på omtrent en uke ved 15 °C. Plantes i små klumper med 20–30 cm avstand i full sol. Trenger normalt ikke oppbinding; ikke overgjødsle. Aksene kan høstes grønne eller senere når fargen er mørkere. Heng til tørk opp ned på et mørkt, tørt og luftig sted i 1–3 uker.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "violaceum",
        "navn": "Violaceum",
        "fullt_navn": "Violaceum",
        "andre_navn": [
          "Hirse Violaceum",
          "Panicum miliaceum violaceum"
        ],
        "farge": "syregrønne aks som blir burgunder og bronse",
        "fargegrupper": [
          "gronn",
          "rod",
          "brun",
          "lilla"
        ],
        "hoyde_cm_min": 70,
        "hoyde_cm_max": 90,
        "egenskaper": [
          "prydgress",
          "hengende aks",
          "tørkes"
        ],
        "omtale": "Prydhirse med myke, hengende aks som går fra friskt grønt til burgunder og bronse utover sesongen. Kan høstes i ulike stadier og gir mange stilker.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/panicum-miliaceum/violaceum-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Violaceum",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "phacelia-tanacetifolia",
    "latinsk_navn": "Phacelia tanacetifolia",
    "navn": "Honningurt",
    "andre_navn": [
      "phacelia",
      "lacy phacelia",
      "purple tansy",
      "bee's friend",
      "honungsört"
    ],
    "slekt": {
      "handle": "honningurt",
      "navn": "Honningurt",
      "latinsk_navn": "Phacelia",
      "andre_navn": [
        "phacelia"
      ]
    },
    "familie": "Boraginaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "pollinator",
      "bed"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 76,
    "hoyde_cm_max": 102,
    "planteavstand_cm": 30,
    "kulde": "hardfor",
    "omtale": "Ettårig, lettdyrket plante med lavendelblå blomster i krøllede stander. Gir mye nektar og trekker bier og nyttedyr. Brukes også som grønngjødsel og gir et vilt preg i buketter.",
    "dyrkerad": "Sås helst direkte så snart jorda kan bearbeides, 3–6 mm dypt; den spirer best i kjølig jord, på 7–14 dager ved 13–20 °C. Tynnes til omtrent 30 cm. Så 2–3 ganger med to ukers mellomrom for lengre blomstring. Blomstrer 6–8 uker etter såing. Høstes når blomstene så vidt begynner å åpne seg. Klipp av visne blomster for å unngå selvsåing. Som grønngjødsel graves den ned før blomstring.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "tanacetifolia-lavender-bouquet",
        "navn": "Tanacetifolia Lavender Bouquet",
        "fullt_navn": "Tanacetifolia Lavender Bouquet",
        "andre_navn": [
          "Lavender Bouquet",
          "Phacelia tanacetifolia Lavender Bouquet"
        ],
        "farge": "lavendel",
        "fargegrupper": [
          "lilla",
          "bla"
        ],
        "hoyde_cm_min": 76,
        "hoyde_cm_max": 102,
        "egenskaper": [
          "pollinatorvennlig",
          "grønngjødsel"
        ],
        "omtale": "Honningurt med lavendelfargede blomster på høye, kraftige stilker, valgt for snitt. Gir et uformelt preg i buketter og er rik på nektar.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/phacelia-tanacetifolia/tanacetifolia-lavender-bouquet-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Tanacetifolia Lavender Bouquet",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "limonium-tataricum",
    "latinsk_navn": "Limonium tataricum",
    "navn": "Hvitrisp",
    "andre_navn": [
      "Goniolimon tataricum",
      "Limonium dumosum",
      "German statice",
      "Tatarian statice",
      "perennial statice"
    ],
    "slekt": {
      "handle": "risp",
      "navn": "Risp",
      "latinsk_navn": "Limonium",
      "andre_navn": [
        "statice",
        "limonium",
        "sea lavender"
      ]
    },
    "familie": "Plumbaginaceae",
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
    "hoyde_cm_min": 45,
    "hoyde_cm_max": 80,
    "planteavstand_cm": 30,
    "blomstring_fra": 6,
    "blomstring_til": 8,
    "herdighet": "H4",
    "kulde": "hardfor",
    "vaseliv_dager_min": 7,
    "vaseliv_dager_max": 10,
    "omtale": "Staude med en rosett av brede blad og stive, forgrenede stilker med skyer av små, papiraktige hvite blomster. Brukes som fyll i friske og tørkede buketter og holder form og farge lenge.",
    "dyrkerad": "Sås inne tidlig vår eller direkte ute når jorda er varm; kan også sås om høsten. Dekk frøene lett. Spirer på 10–21 dager ved 18–22 °C. Plantene får en kraftig pælerot og liker ikke omplanting. Plantes ut etter frostfare med 30–40 cm avstand i full sol og veldrenert, gjerne mager jord. Tåler tørke når den er etablert, men ikke vinterfukt. Høstes når de fleste blomstene er åpne, og henges opp ned luftig og mørkt for tørking. Tåler ikke kjølerom.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "woodcreek",
        "navn": "Woodcreek",
        "fullt_navn": "Woodcreek",
        "andre_navn": [
          "Hvitrisp Woodcreek"
        ],
        "farge": "rent hvit, svakt rosa innerst når fersk",
        "fargegrupper": [
          "hvit"
        ],
        "hoyde_cm_min": 60,
        "hoyde_cm_max": 80,
        "egenskaper": [
          "tørkes",
          "blomstrer første år"
        ],
        "omtale": "Luftige, sterkt forgrenede blomsterstander med små hvite blomster på stive stilker. Ferske blomster har et svakt rosa skjær innerst og tørker til rent hvitt.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/limonium-tataricum/woodcreek-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Woodcreek",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  },
  {
    "handle": "schizanthus-x-wisetonensis",
    "latinsk_navn": "Schizanthus x wisetonensis",
    "navn": "Hagesplittblom",
    "andre_navn": [
      "butterfly flower",
      "poor man's orchid",
      "fattigmannsorkidé",
      "Schizanthus × wisetonensis"
    ],
    "slekt": {
      "handle": "splittblom",
      "navn": "Splittblom",
      "latinsk_navn": "Schizanthus",
      "andre_navn": [
        "schizanthus"
      ]
    },
    "familie": "Solanaceae",
    "levetid": "ettarig",
    "bruk": [
      "snittblomst",
      "bed",
      "krukke"
    ],
    "lys": [
      "sol"
    ],
    "hoyde_cm_min": 40,
    "hoyde_cm_max": 60,
    "blomstring_fra": 7,
    "blomstring_til": 9,
    "kulde": "varmekjaer",
    "omtale": "Ettårig sommerblomst med mange små, orkidéaktige blomster med dypt delte kronblad på forgrenede stilker. Fin i bed, krukker og små buketter som skal ses på nært hold.",
    "dyrkerad": "Sås inne om våren, rundt 12 uker før siste frost. Strø frøene på overflaten uten å dekke dem og hold dem mørkt til de spirer; 15–22 °C, spiretid 1–3 uker. Prikles i egne potter og plantes ut først etter frostfare på et lunt, solrikt sted med veldrenert jord. Gi plass til sidegrenene. I krukke må den vannes jevnt, og en romslig beholder er lettest. Høst en hel sidegren med flere åpne blomster.",
    "status": "godkjent",
    "serier": [],
    "sorter": [
      {
        "handle": "angel-wings",
        "navn": "Angel Wings",
        "fullt_navn": "Angel Wings",
        "andre_navn": [
          "Angel Wings Mixed",
          "Angel Wings Mix"
        ],
        "farge": "blanding av krem, lysegult, lys rosa og fiolett",
        "fargegrupper": [
          "hvit",
          "gul",
          "rosa",
          "lilla"
        ],
        "hoyde_cm_min": 40,
        "hoyde_cm_max": 60,
        "egenskaper": [
          "blanding",
          "kompakt"
        ],
        "omtale": "Frøblanding med mange farger. FloraMuse fikk krem, lysegult, lys rosa og fiolett, og fargen varierer fra plante til plante. Kompakte, kuleformede og godt forgrenede planter. Bildet viser én av fargene.",
        "status": "godkjent",
        "bilder": [
          {
            "url": "/bibliotek/schizanthus-x-wisetonensis/angel-wings-portrett.webp",
            "rolle": "portrett",
            "alt": "Blomsten til Angel Wings",
            "kilde": "KI-illustrasjon fra Marte, Blomsterhoder-301-340",
            "rettighet": "uavklart",
            "ki_generert": true
          }
        ]
      }
    ]
  }
]
