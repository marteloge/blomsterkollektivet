// NIVÅENE og hva de gir, for visningen i admin (låsene, Pro-merket, /admin/abonnement). Det er Medusa som avgjør
// (apps/backend/src/lib/niva.ts). Lista er den samme, og må endres sammen med den der.
// Kallene til Medusa står i niva-handling.ts (hentAbonnement, startProvePro).

export const NIVAER = ["gratis", "pro", "premium"] as const
export type Niva = (typeof NIVAER)[number]

// Det laveste nivået som gir funksjonen.
export const FUNKSJONER = {
  egne_farger: "pro",
  pro_deler: "pro",
  egne_eposter: "pro",
  statistikk: "pro",
  widget_uten_merke: "pro",
  api: "premium",
  mcp: "premium",
} as const satisfies Record<string, Niva>
export type Funksjon = keyof typeof FUNKSJONER

// Det vi tar per salg på hvert nivå, i prosent og kroner (ANDELER i apps/backend/src/lib/niva.ts, som avgjør).
// Står her for tabellene på /admin/abonnement og /priser. Det en bonde faktisk betaler, kommer fra Medusa.
export const ANDELER: Record<Niva, Abonnement["andeler"]> = {
  gratis: { andel_dropp: 4, andel_plass: 4, fast_avgift_dropp: 200 },
  pro: { andel_dropp: 3, andel_plass: 3, fast_avgift_dropp: 0 },
  premium: { andel_dropp: 2, andel_plass: 2, fast_avgift_dropp: 0 },
}

// Delene av bondens side som er med i Pro (PRO_DELER i apps/backend/src/workflows/bondeside/skjema.ts).
export const PRO_DELER = ["sesongen"] as const

// Det Medusa svarer på /store/bonde/abonnement. niva er det som gjelder nå: Gratis når prøvetiden eller året er
// gått ut, selv om valgt_niva sier noe annet. Datoene er ISO-tid, slutten av dagen i Norden.
export type Abonnement = {
  niva: Niva
  valgt_niva: Niva
  provetid_til: string | null
  gyldig_til: string | null
  prove_brukt: boolean
  kan_prove: boolean
  i_provetid: boolean
  andeler: { andel_dropp: number; andel_plass: number; fast_avgift_dropp: number }
  // Administrator har fritatt bonden for andelen vår. Da er andelene 0.
  uten_andel: boolean
  tilganger: Record<Funksjon, boolean>
  funksjoner: typeof FUNKSJONER
}

// Det redigeringen av siden får med (niva i /store/bonde/side).
export type Sideniva = Pick<Abonnement, "niva" | "provetid_til" | "kan_prove" | "tilganger">

export const harNivaet = (niva: Niva, funksjon: Funksjon) =>
  NIVAER.indexOf(niva) >= NIVAER.indexOf(FUNKSJONER[funksjon])
