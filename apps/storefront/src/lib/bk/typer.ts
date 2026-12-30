// Svarene fra Blomsterkollektivets egne ruter i Medusa (apps/backend/src/api/store).
// Beløp er i kroner, med merverdiavgift.

export type Bilde = {
  url: string
  alt: string | null
  kreditering: string | null
  rettighet: "eget" | "tillatelse" | "uavklart"
  ki_generert: boolean
}

export type Bonde = {
  handle: string
  merke: string
  navn: string
  sted: string
  omtale: string | null
  bilde: string | null
  bilde_fokus: string | null
  bilde_zoom: number | null
  // Brukernavnet på Instagram, uten @. Facebook og nettside er hele adresser.
  instagram: string | null
  facebook: string | null
  nettside: string | null
}

// Hvem kunden handler av, og hvordan hun når bonden. Bonden fyller det ut selv på profilen.
export type Selger = {
  firmanavn: string | null
  orgnr: string | null
  poststed: string | null
  epost: string | null
  // Med landkode: «+4791234567».
  telefon: string | null
}

export type Droppstatus = "planlagt" | "kommer" | "apent" | "pakkes" | "sendt"

// Fasen i et åpent dropp (apps/backend/src/lib/fase.ts). ordinaer: før bestillingsfristen, kan avbestilles gratis.
// sluttsalg: etter fristen og fram til droppet lukker for pakking (stenger_at). Det som er igjen selges, og
// bestillingen er bindende. null: droppet tar ikke imot bestillinger.
export type Fase = "ordinaer" | "sluttsalg"

// GET /store/bonder/:handle: bondens side i butikken, med droppene som forsiden også viser.
export type Bondeside = Bonde & Selger & { dropp: Droppkort[] }

// GET /store/bonde/meg: bonden den innloggede kontoen hører til. Gateadressen ser bare hun og administrator.
export type MinBonde = Bonde & Selger & {
  // Foretaket er registrert i Merverdiavgiftsregisteret: merverdiavgiften står på kvitteringene.
  mva_registrert: boolean
  adresse: string | null
  postnummer: string | null
  status: "soknad" | "godkjent" | "avvist"
  dropp: {
    handle: string
    navn: string
    status: Droppstatus
    apner_at: string | null
    frist_at: string | null
    stenger_at: string | null
    fase: Fase | null
    sendes: string
  }[]
}

type Dropphode = {
  handle: string
  navn: string
  ingress: string
  status: Droppstatus
  apner_at: string | null
  // Bestillingsfristen. Fram til den kan kunden avbestille gratis.
  frist_at: string | null
  // «Lukker for pakking»: siste tidspunkt det går an å bestille. Null: droppet stenger på fristen.
  stenger_at: string | null
  fase: Fase | null
  sendes: string
  // Frakten per bestilling, i kroner.
  frakt: number
  // Merkelappene bonden har skrevet selv («Ettårige», «Snittblomster»).
  tagger: string[]
  levering: string[]
  // Hovedbonden eier droppet og er selgeren. Medbøndene selger sammen med hovedbonden.
  bonde: Bonde | null
  medbonder: Bonde[]
}

// Toppbildet til droppet. fokus er object-position («70% 45%»). farge er kortfargen regnet ut fra bildet (#RRGGBB),
// null når den ikke kunne regnes ut.
export type Droppbilde = { url: string; fokus: string | null; speilet: boolean; ki_generert: boolean; farge: string | null }

// Et arts- eller slektsnavn slik Medusa sender det på kundens språk: oversettelsen, eller det latinske navnet når
// oversettelsen mangler (apps/backend/src/lib/navnevisning.ts). navn_latinsk: navnet er det latinske, så det settes i
// kursiv og står ikke to ganger der det latinske navnet alt står ved siden av.
export type Visningsnavn = { navn: string; navn_latinsk: boolean }

// En bonde i droppet med punkt på kartet, det samme punktet som bondekartet bruker.
export type Droppunkt = { bonde: string; merke: string; sted: string; lat: number; lon: number }

// Det filtrene på «Alle dropp» trenger, regnet ut fra sortene i droppet. Uten duplikater, slektene sortert på navn.
// fargegrupper er verdiene i FARGEGRUPPER, levetid «ettarig», «toarig» eller «flerarig», bruk verdiene i BRUK.
export type Droppfilter = {
  slekter: ({ handle: string } & Visningsnavn)[]
  fargegrupper: string[]
  levetid: string[]
  bruk: string[]
}

// GET /store/dropp: droppene på forsiden og på «Alle dropp».
export type Droppkort = Dropphode & {
  // farge er null når den ikke er oversatt til språket: vis fargegruppene (fargeord i bibliotek/tekster.ts).
  hoder: { navn: string; serie: string | null; farge: string | null; fargegrupper: string[]; portrett: Bilde | null }[]
  toppbilde: Droppbilde | null
  // Hovedbonden og medbøndene som har et punkt på kartet.
  punkter: Droppunkt[]
  filter: Droppfilter
}

export type Droppsort = {
  id: string
  navn: string
  fullt_navn: string
  // Fargen med ord. null når den ikke er oversatt til språket: vis fargegruppene.
  farge: string | null
  fargegrupper: string[]
  nyanser?: string[]
  serie: string | null
  serieomtale: string | null
  art: { handle: string; latinsk_navn: string; slekt: { handle: string } & Visningsnavn } & Visningsnavn
  sort: string
  portrett: Bilde | null
  stilker: Bilde | null
  pris: number
  igjen: number
  med_i_rabatt: boolean
  // Bonden som eier pluggene: medbonden som la sorten inn, ellers hovedbonden. Null for en sort bøndene har felles.
  // Et dropp med flere bønder kan ha samme sort flere ganger, én per bonde.
  bonde: { handle: string; merke: string } | null
  // Størrelsen på pluggen med bondens ord: «104-brett», «5 cm potte».
  pluggstorrelse: string | null
  // Salgsenheten: hvor mange plugger av sorten som selges sammen. Sortens egen, ellers droppets (Dropp.enhet).
  enhet: number
}

export type Dropppakke = {
  id: string
  navn: string
  tekst: string | null
  pris: number
  plugger: number
  igjen: number
  innhold: { vare_id: string; antall: number }[]
}

// GET /store/dropp/:handle: droppsiden.
export type Dropp = Dropphode & {
  // Åpent, og fristen er ikke ute. Medusa avgjør det, og nekter bestillinger ellers.
  kan_bestilles: boolean
  // Rabattkoden fra bondens lenke (?kode=), når den hører til droppet og ikke er stoppet. virker_fra er dagen etter
  // bestillingsfristen. Om den gjelder for brettet, avgjør Medusa når den legges på.
  rabattkode: { kode: string; prosent: number; hvem: "alle" | "kjopere"; virker_fra: string | null } | null
  // Stedene kunden kan hente hos i stedet for å få det sendt. Adressen står i kassen, ikke her.
  hentesteder: { navn: string; poststed: string }[]
  enhet: number
  toppbilde: Droppbilde | null
  rabattrinn: { fra: number; prosent: number }[]
  sorter: Droppsort[]
  pakker: Dropppakke[]
}

// Brettet: kundens handlekurv i ett dropp. For en sort er antall plugger, for en pakke antall pakker.
export type Brett = {
  id: string
  dropp: string
  fase: Fase | null
  // I sluttsalget er bestillingen bindende med en gang, og kan ikke avbestilles.
  bindende: boolean
  linjer: { vare_id: string; type: "sort" | "pakke"; antall: number; plugger: number; sum: number; a_betale: number }[]
  plugger: number
  pakker: number
  // Mengderabatten. belop er bare rabattrinnets del av rabatten.
  rabatt: {
    // Pluggene som er med i rabatten.
    teller: number
    prosent: number
    belop: number
    neste: { fra: number; prosent: number; mangler: number } | null
  }
  // Bondens rabattkode i sluttsalget, når den gjelder, med beløpet den gir på brettet.
  rabattkode: { kode: string; prosent: number; belop: number } | null
  sum: number
  // 0 kr når brettet er et tillegg til en bestilling kunden alt har i droppet.
  frakt: number
  a_betale: number
  // Bestillingen brettet legges til på, og pluggene i den som teller med i rabatten. Null for et vanlig brett.
  tillegg: { nummer: number; plugger: number } | null
}

// GET /store/dropp/:handle/planlagt-brett: brettet hun lagret før droppet åpnet, slik det kan legges i handlekurven nå.
// fjernet er det som er borte eller blitt mindre siden hun lagret (fikk er det som er igjen av det).
export type Planlagtbrett = {
  nokkel: string
  // Maskert: «k•••@gmail.com».
  epost: string
  linjer: { vare_id: string; antall: number }[]
  fjernet: { navn: string; onsket: number; fikk: number; type: "sort" | "pakke" }[]
  sendt: boolean
}

// Plantebiblioteket.
// frilagt: bildet har gjennomsiktig bakgrunn (et frilagt hode eller stilker). null når det ikke er kjent.
export type Biblioteksbilde = Bilde & { rolle: string; rekkefolge: number; frilagt: boolean | null }

export type Sorttreff = {
  id: string
  handle: string
  navn: string
  fullt_navn: string
  farge: string | null
  fargegrupper: string[]
  // Nyansene i rekkefølge, den første er hovedfargen. Valgfri, så butikken tåler et svar fra før feltet kom.
  nyanser?: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  egenskaper: string[]
  art: {
    handle: string
    latinsk_navn: string
    levetid: string
    slekt: { handle: string; latinsk_navn: string } & Visningsnavn
  } & Visningsnavn
  serie: { handle: string; navn: string } | null
  // Søket sender ikke om bildet er frilagt.
  bilder: Omit<Biblioteksbilde, "frilagt">[]
}

export type Fasett = { type: string; values: { value: string; count: number }[] }

// GET /store/plantebibliotek/sorter
export type Sokesvar = {
  sorter: Sorttreff[]
  count: number
  offset: number
  limit: number
  facets: Partial<Record<"fargegrupper" | "levetid" | "bruk" | "serie", Fasett>>
}

export type SelgesI = {
  dropp: string
  navn: string
  status: Droppstatus
  sendes: string
  frist_at: string | null
  stenger_at: string | null
  fase: Fase | null
  apner_at: string | null
  bonde: Droppbonde | null
  // Bøndene som selger sammen med hovedbonden i droppet.
  medbonder: Droppbonde[]
}

// En bonde i et dropp i plantebiblioteket, med portrettet og utsnittet hun har valgt.
export type Droppbonde = Pick<Bonde, "handle" | "merke" | "bilde" | "bilde_fokus" | "bilde_zoom">

export type Kulde = "hardfor" | "halvhardfor" | "varmekjaer"

// GET /store/plantebibliotek/oversikt: alle godkjente sortene i ett svar, så oversikten kan filtrere i nettleseren.
export type Oversiktssort = {
  handle: string
  navn: string
  fullt_navn: string
  // Fargen med ord. null når den ikke er oversatt til språket: vis fargegruppene (fargetekst i bibliotek/tekster.ts).
  farge: string | null
  fargegrupper: string[]
  // Nyansene i rekkefølge, den første er hovedfargen. Valgfri, så butikken tåler et svar fra før feltet kom.
  nyanser?: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  art: {
    handle: string
    latinsk_navn: string
    levetid: string
    kulde: Kulde | null
    vaseliv_dager_min: number | null
    vaseliv_dager_max: number | null
    hoyde_cm_min: number | null
    hoyde_cm_max: number | null
    slekt: { handle: string; latinsk_navn: string } & Visningsnavn
  } & Visningsnavn
  serie: { handle: string; navn: string } | null
  // Det første stilkbildet og det første portrettet (frilagt hode). frilagt er null når det ikke er kjent.
  stilker: (Bilde & { frilagt: boolean | null }) | null
  portrett: Bilde | null
  // Dropp som kan bestilles nå og selger sorten, nærmeste frist først.
  selges_i: SelgesI[]
  // Bønder som dyrker sorten uten å ha et dropp med den som kan bestilles nå.
  dyrkes_av: (Droppbonde & { navn: string })[]
}

export type Bibliotekoversikt = { sorter: Oversiktssort[] }

// GET /store/plantebibliotek/arter/:art/:sort
export type Sortoppslag = {
  handle: string
  navn: string
  fullt_navn: string
  andre_navn: string[]
  farge: string | null
  fargegrupper: string[]
  // Nyansene i rekkefølge, den første er hovedfargen. Valgfri, så butikken tåler et svar fra før feltet kom.
  nyanser?: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  egenskaper: string[]
  omtale: string | null
  art: Record<string, unknown> & Visningsnavn & {
    handle: string
    latinsk_navn: string
    familie: string | null
    levetid: string
    bruk: string[]
    omtale: string | null
  }
  serie: { handle: string; navn: string; omtale: string | null; foredler: string | null } | null
  bilder: Biblioteksbilde[]
  selges_i: SelgesI[]
}

// Det plantebiblioteket vet om en art. Slektssiden og sortssiden får de samme feltene.
export type Bibliotekart = Visningsnavn & {
  handle: string
  latinsk_navn: string
  andre_navn: string[]
  familie: string | null
  levetid: Levetid
  // Verdiene i BRUK og LYS i modules/bk/bibliotek/tekster.ts.
  bruk: string[]
  lys: string[]
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  planteavstand_cm: number | null
  // Måned, 1–12.
  blomstring_fra: number | null
  blomstring_til: number | null
  herdighet: string | null
  kulde: Kulde | null
  vaseliv_dager_min: number | null
  vaseliv_dager_max: number | null
  omtale: string | null
  dyrkerad: string | null
  updated_at: string
}

export type Bibliotekserie = { handle: string; navn: string; omtale: string | null; foredler: string | null }

// GET /store/plantebibliotek/slekter: bare slekter med minst én godkjent sort, etter navn.
export type Slektkort = Visningsnavn & {
  handle: string
  latinsk_navn: string
  antall_sorter: number
  // Et frilagt blomsterhode fra slekten.
  portrett: string | null
  // Nyeste endring i slekten, artene eller sortene.
  updated_at: string
  sorter: { handle: string; fullt_navn: string; updated_at: string }[]
}

export type Slektssort = {
  handle: string
  navn: string
  fullt_navn: string
  farge: string | null
  fargegrupper: string[]
  // Nyansene i rekkefølge, den første er hovedfargen. Valgfri, så butikken tåler et svar fra før feltet kom.
  nyanser?: string[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  egenskaper: string[]
  updated_at: string
  serie: { handle: string; navn: string } | null
  bilder: Biblioteksbilde[]
}

export type Slektsart = Bibliotekart & { serier: Bibliotekserie[]; sorter: Slektssort[] }

// GET /store/plantebibliotek/slekter/:slekt
export type Slekt = Visningsnavn & {
  handle: string
  latinsk_navn: string
  andre_navn: string[]
  omtale: string | null
  updated_at: string
  arter: Slektsart[]
  // Droppene som selger minst én sort fra slekten.
  selges_i: SelgesI[]
}

// GET /store/plantebibliotek/slekter/:slekt/:sort
export type SortISlekt = Omit<Sortoppslag, "art"> & {
  art: Bibliotekart & { slekt: { handle: string; latinsk_navn: string } & Visningsnavn }
  // Høyst 12 andre sorter i slekten, samme serie først.
  i_slekten: { handle: string; fullt_navn: string; farge: string | null; fargegrupper: string[]; portrett: string | null }[]
  // Alle sortene i slekten, denne medregnet.
  antall_i_slekten: number
  updated_at: string
}

// Bondens søknader om dropp. Se livsløpet i Medusa: soknad → utkast → til_godkjenning → lagt_ut, eller avvist.
// Administrator kan be henne rette søknaden (rettes → soknad), og hun kan trekke den mens den venter (trukket).
export type Soknadsstatus = "soknad" | "avvist" | "utkast" | "til_godkjenning" | "lagt_ut" | "rettes" | "trukket"

// Toppbildet slik bonden velger det i oppsettet og når hun endrer droppet. fokus er utsnittet hun har valgt, som
// object-position med hele prosenter («70% 45%»). null: midten. Utkast lagret før utsnittet fantes, mangler det, og
// leses som midten. Feltene står i denne rekkefølgen overalt, for endringsskjemaet sammenligner dem som JSON.
export type Bondetoppbilde = { url: string; speilet: boolean; fokus: string | null }

// Oppsettet bonden redigerer. Kan være ufullstendig mens det er et utkast. art og sort er adressene i plantebiblioteket.
export type Utkast = {
  navn: string
  ingress: string
  sendes: string
  // Bestillingsfristen: «2027-02-28».
  frist: string | null
  // «Lukker for pakking»: siste dag for sluttsalget. Mangler i utkast lagret før feltet fantes.
  stenger?: string | null
  enhet: number
  frakt: number
  tagger: string[]
  levering: string[]
  toppbilde: Bondetoppbilde | null
  rabattrinn: { fra: number; prosent: number }[]
  varer: { art: string; sort: string; pris: number; antall: number; med_i_rabatt: boolean }[]
  pakker: { navn: string; tekst: string; pris: number; innhold: { art: string; sort: string; antall: number }[] }[]
}

export type Droppsoknad = {
  id: string
  navn: string
  innhold: string
  sendes: string
  status: Soknadsstatus
  merknad: string | null
  utkast: Utkast | null
  nokkel: string
  dropp: string | null
  // Sortene fra søknaden, med omtrent hvor mange plugger bonden har av hver. 0 betyr at hun ikke har sagt det.
  sorter: { art: string; sort: string; antall: number }[]
  // Planen hennes med egne ord. Tomt i søknader fra før feltene kom.
  prising: string | null
  sending: string | null
  pakking: string | null
  // «art/sort» for sortene i søknaden eller utkastet som ikke er godkjent i plantebiblioteket ennå.
  venter: string[]
  // Når hun sist rettet søknaden etter en beskjed fra administrator.
  rettet_at: string | null
  created_at: string
  updated_at: string
}

// GET /store/bonde/dropp/:handle: et dropp som er lagt ut, slik bonden endrer det. For hovedbonden og medbøndene.
// antall er alle pluggene hun har av sorten, solgt er dem som er bestilt. pa_brett: noen har sorten på brettet eller
// har bestilt den, og da står prisen fast.
// rolle: hovedbonden endrer droppet og sine egne sorter. En medbonde legger inn og endrer bare sine egne sorter.
// min på en sort: den er den innloggede bondens å endre. eier er medbonden som eier sorten, null når den er
// hovedbondens eller felles. Samme sort kan stå flere ganger, én per bonde, så sortene skilles på vare_id.
export type Droppendringsgrunnlag = {
  id: string
  handle: string
  navn: string
  ingress: string
  status: Droppstatus
  rolle: "hovedbonde" | "medbonde"
  hovedbonde: { handle: string; merke: string }
  kan_endres: boolean
  sendes: string
  frist: string | null
  frist_at: string | null
  // «Lukker for pakking», som dag («2027-03-07») og tidspunkt. Null: droppet stenger på fristen.
  stenger: string | null
  stenger_at: string | null
  fase: Fase | null
  enhet: number
  frakt: number
  tagger: string[]
  levering: string[]
  toppbilde: Bondetoppbilde | null
  rabattrinn: { fra: number; prosent: number }[]
  sorter: {
    vare_id: string
    nokkel: string
    art: string
    sort: string
    navn: string
    portrett: string | null
    pris: number
    antall: number
    solgt: number
    pa_brett: boolean
    med_i_rabatt: boolean
    eier: { handle: string; merke: string } | null
    felles: boolean
    min: boolean
    pluggstorrelse: string | null
    // Salgsenheten for sorten. Står fast når noen har den på brettet eller har bestilt den.
    enhet: number
  }[]
  pakker: { navn: string; pris: number; innhold: { navn: string; antall: number }[] }[]
}

// POST /store/bonde/dropp/:handle: bare det som sendes, endres. En ny sort må ha pris. En medbonde sender bare varer.
// Bonden sender bare sine egne sorter: en sort en annen bonde har i droppet, blir en ny vare som er hennes.
export type Droppendring = {
  navn?: string
  ingress?: string
  sendes?: string
  tagger?: string[]
  frist?: string
  // null tar «Lukker for pakking» bort, så droppet stenger på fristen.
  stenger?: string | null
  toppbilde?: Bondetoppbilde | null
  varer?: {
    art: string
    sort: string
    antall: number
    pris?: number
    med_i_rabatt?: boolean
    pluggstorrelse?: string | null
    enhet?: number
  }[]
}

// GET /store/bonde/dropp/:handle/rabattkode: kortet «Sluttsalg og rabattkode». regnestykke er regnet av Medusa-regelen
// i backend (prosentene ganges), for den billigste og den dyreste sorten i rabatten.
export type Rabattkort = {
  handle: string
  bonde: string
  status: Droppstatus
  frist_at: string | null
  stenger_at: string | null
  fase: Fase | null
  har_sluttsalg: boolean
  virker_fra: string | null
  rabattrinn: { fra: number; prosent: number }[]
  har_sorter: boolean
  regnestykke: {
    prosent: number
    priser: { pris: number; med_kode: number; trinn: { fra: number; prosent: number; pris: number }[]; under: number }[]
  }
  kode: { kode: string; prosent: number; hvem: "alle" | "kjopere"; laget_at: string; bestillinger: number } | null
  sist_stoppet: { kode: string; prosent: number; hvem: "alle" | "kjopere"; stoppet_at: string; bestillinger: number } | null
}

// E-posten med rabattkoden (apps/backend/src/workflows/dropp/send-rabattkode.ts): hvor mange som får den i hver gruppe,
// og når den ble sendt. folgere er null når koden bare gjelder dem som har bestilt.
export type Kodeutsending = {
  kode: string
  hvem: "alle" | "kjopere"
  kan_sendes: boolean
  kjopere: number
  folgere: number | null
  sendt_kjopere: { at: string; antall: number } | null
  sendt_folgere: { at: string; antall: number } | null
}

// Sorter bonden foreslår til plantebiblioteket. Administrator retter og godkjenner dem i Medusa-admin.
export type Fargegruppe = "hvit" | "gul" | "oransje" | "rosa" | "rod" | "lilla" | "bla" | "gronn" | "brun" | "svart"
// Nyansene til en sort (NYANSER i modules/bk/bibliotek/tekster.ts). Hver fargegruppe er også en nyanse.
export type Nyanse =
  | Fargegruppe
  | "kremhvit" | "champagne" | "lysgul" | "gyllen" | "fersken" | "aprikos" | "korall" | "terrakotta"
  | "lyserosa" | "laks" | "gammelrosa" | "sterkrosa" | "morkrod" | "burgunder" | "lavendel" | "mauve"
  | "morklilla" | "lysebla" | "morkbla" | "lime" | "bronse" | "sjokolade"
export type Levetid = "ettarig" | "toarig" | "flerarig"
export type Bruk = "snittblomst" | "torkeblomst" | "bed" | "krukke" | "pollinator" | "spiselig"
export type Lys = "sol" | "halvskygge" | "skygge"
export type Bilderolle = "portrett" | "stilker" | "plante" | "bukett" | "plugg" | "annet"
// rettes: administrator har bedt bonden rette forslaget. Et forslag hun trekker, slettes.
export type Forslagsstatus = "foreslatt" | "godkjent" | "avvist" | "rettes"

export type Sortfakta = {
  fullt_navn: string
  serie: string | null
  farge: string
  fargegrupper: Fargegruppe[]
  // Nyansene bonden har valgt, i den rekkefølgen hun valgte dem. Medusa regner ut fargegruppene av dem.
  nyanser?: Nyanse[]
  blomst_cm_min: number | null
  blomst_cm_max: number | null
  // Bare når sorten avviker fra arten.
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  egenskaper: string[]
  omtale: string | null
}

export type Artfakta = {
  latinsk_navn: string
  navn: string | null
  levetid: Levetid
  bruk: Bruk[]
  lys: Lys[]
  hoyde_cm_min: number | null
  hoyde_cm_max: number | null
  planteavstand_cm: number | null
  // Måned, 1–12.
  blomstring_fra: number | null
  blomstring_til: number | null
  herdighet: string | null
  omtale: string | null
  dyrkerad: string | null
}

// Et bilde bonden har lastet opp. kilde er hvem som har gitt tillatelsen, og må være med når rettighet er «tillatelse».
export type Forslagsbilde = {
  url: string
  rettighet: "eget" | "tillatelse"
  kilde: string | null
  kreditering: string
  ki_generert: boolean
}

// POST /store/bonde/sortforslag: nøyaktig én av art og ny_art.
export type Sortinnsending = {
  art?: string
  ny_art?: Artfakta
  sort: Sortfakta
  bilder: Forslagsbilde[]
}

export type Sortforslag = {
  id: string
  // art og sort er adressene, og nøkkelen i utkast og søknad.
  art: string
  sort: string
  // Slektens adresse. Sortens side i butikken er /blomst/<slekt>/<sort>.
  slekt: string
  fullt_navn: string
  artsnavn: string
  status: Forslagsstatus
  merknad: string | null
  // Portrettet om det finnes, ellers det første bildet.
  bilde: string | null
  created_at: string
  // Når hun sist rettet forslaget etter en beskjed fra administrator.
  rettet_at: string | null
  // Det hun sendte, når forslaget skal rettes. art er fakta om en ny art hun foreslo sammen med sorten.
  retting: Sortretting | null
}

// POST /store/bonde/sortforslag/:id/rett. Arten kan ikke byttes, og det latinske navnet på en ny art retter
// administrator.
export type Sortretting = {
  sort: Sortfakta
  art: Omit<Artfakta, "latinsk_navn"> | null
  bilder: Forslagsbilde[]
}

// Artene bonden kan velge for en ny sort: de godkjente, og dem hun selv har foreslått.
export type Valgbarart = {
  handle: string
  latinsk_navn: string
  navn: string | null
  status: "godkjent" | "foreslatt"
  levetid: Levetid
  // Verdiene i BRUK i plantebiblioteket.
  bruk: string[]
  serier: string[]
}

// Sortssiden (/blomst/<slekt>/<sort>): feltene sortoppslaget har fått for galleriet, merkene og bøndene. Alle er
// valgfrie, så siden tåler et svar fra før de kom. frilagt er ukjent (null) til bildet er sjekket.
export type Sortsidebilde = Biblioteksbilde & { frilagt?: boolean | null }
export type Sortside = Omit<SortISlekt, "art" | "bilder"> & {
  art: SortISlekt["art"] & {
    kulde?: Kulde | null
    vaseliv_dager_min?: number | null
    vaseliv_dager_max?: number | null
  }
  bilder: Sortsidebilde[]
  dyrkes_av?: Droppbonde[] | null
}
