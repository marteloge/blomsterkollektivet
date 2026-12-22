import { FARGEGRUPPER } from "../../plantebibliotek/models/felles"

// FORESPØRSEL (docs/teknisk-plan.md, fase 7, og skissen design/blaatrykk/foresporsel.html). Valgene kunden har i
// trinn 1 og i filteret, og det bonden svarer i profilen sin. Navnene som vises, står i butikkens tekster
// (navnerommet foresporsel) og i src/lib/tekster for e-postene.

// Anledningene kunden kan velge. «Til meg selv» og «Annet» utelukker ingen bonde, så bonden krysser bare av for
// de seks første.
export const ANLEDNINGER = ["bryllup", "fest", "begravelse", "konfirmasjon", "bedrift", "gave", "selv", "annet"] as const
export const BONDEANLEDNINGER = ["bryllup", "fest", "begravelse", "konfirmasjon", "bedrift", "gave"] as const
export const PRODUKTER = ["buketter", "brud", "botter", "dekor", "plugg", "kurs"] as const
export const LEVERINGSMATER = ["hente", "levert", "post"] as const
// Avstand i km fra stedet kunden oppgir. 0 er hele landet.
export const AVSTANDER = [25, 50, 150, 0] as const
// Fargene er fargegruppene i plantebiblioteket, så de kan sammenlignes med sortene bonden dyrker. «Bare sesongen»
// står alene.
export const FARGEVALG = [...FARGEGRUPPER, "sesong"] as const
export const BUDSJETTER = ["under_2000", "fra_2000", "fra_5000", "fra_15000", "over_50000", "vet_ikke"] as const
// Om bonden sender med posten: ikke, bare pluggplanter, eller alt.
export const POSTVALG = ["nei", "plugger", "ja"] as const
export const SPROYTING = ["nei", "delvis", "ja"] as const
// sendt: e-posten er sendt. lest: bonden har åpnet den i innboksen. svart: hun har svart kunden på e-post.
// avslatt: hun kan ikke ta oppdraget, og kunden har fått beskjed.
export const MOTTAKERSTATUSER = ["sendt", "lest", "svart", "avslatt"] as const
// Høyst så mange bønder per forespørsel.
export const MAKS_BONDER = 5
// «Overrask meg» i blomstene står alene, som «Bare sesongen» i fargene.
export const OVERRASK = "overrask"
