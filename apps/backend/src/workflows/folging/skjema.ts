import { z } from "@medusajs/framework/zod"
import { norsk } from "../../lib/tekster"
import { BONDEVALG, SPRAKENE, TAKTER } from "../../modules/folging/models/felles"

// SKJEMAENE for følge og varsler. Rutene kontrollerer dem i src/api/middlewares.ts.

const handle = z.string().trim().min(1).max(200)
const id = z.string().trim().min(1).max(100)
const epost = z.string().trim().toLowerCase().pipe(z.email())
const valg = z.array(z.enum(BONDEVALG, norsk("skjema.side.ugyldigValg"))).max(BONDEVALG.length)
// Tom streng betyr at ønsket ikke ble sendt.
const onske = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .transform((tekst) => tekst || undefined)

// Det man følger, med adressene butikken bruker: /bonde/<handle>, /blomst/<slekt> og /blomst/<slekt>/<sort>.
export const malSkjema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bonde"), handle }),
  z.object({ type: z.literal("slekt"), handle }),
  z.object({ type: z.literal("sort"), slekt: handle, handle }),
  z.object({ type: z.literal("nyhetsbrev") }),
])
export type Mal = z.infer<typeof malSkjema>

// POST /store/folg. Uten innlogging må adressen være med. Innlogget brukes adressen på kontoen.
// valg gjelder en bonde. Uten valg er alle tre på, som i dialogen. nyhetsbrev er boksen ved siden av, og er et eget ja.
export const folgSkjema = z.object({
  mal: malSkjema,
  epost: epost.optional(),
  valg: valg.optional(),
  nyhetsbrev: z.boolean().optional(),
  hvem: z.enum(["jobb", "hobby"]).optional(),
  onske,
  // Siden hun fulgte fra, som «/bonde/blomster-i-byen».
  kilde: z.string().trim().max(300).optional(),
  // Fella mot roboter. Et menneske ser ikke feltet og lar det være tomt.
  felle: z.string().max(200).optional(),
})
export type FolgInn = z.input<typeof folgSkjema>

// POST /store/varsel: nyhetsbrevet på forsiden, som før.
export const varselSkjema = z.object({
  epost,
  hvem: z.enum(["jobb", "hobby"]),
  onske,
  felle: z.string().max(200).optional(),
})
export type VarselInn = z.input<typeof varselSkjema>

// Én endring i innstillingene om gangen. Endringene lagres med en gang, så siden sender én per bryter.
export const endringSkjema = z.discriminatedUnion("handling", [
  // «Stopp all e-post».
  z.object({ handling: z.literal("stopp"), pa: z.boolean() }),
  // Pause i så mange dager. 0 avslutter pausen.
  z.object({ handling: z.literal("pause"), dager: z.number().int().min(0).max(90) }),
  z.object({ handling: z.literal("takt"), takt: z.enum(TAKTER) }),
  z.object({ handling: z.literal("sprak"), sprak: z.enum(SPRAKENE) }),
  // Bryterne for en bonde: nye dropp, siste dager og kurs.
  z.object({ handling: z.literal("valg"), folging_id: id, valg }),
  z.object({ handling: z.literal("slutt"), folging_id: id }),
  // Angre «Slutt å følge».
  z.object({ handling: z.literal("folg"), folging_id: id }),
  z.object({
    handling: z.literal("nyhetsbrev"),
    pa: z.boolean(),
    hvem: z.enum(["jobb", "hobby"]).optional(),
    sjelden: z.boolean().optional(),
  }),
  // Åpne en sperret adresse igjen. Bare hun selv kan, fra innstillingene.
  z.object({ handling: z.literal("apne") }),
])
export type Endring = z.infer<typeof endringSkjema>

// Valgene på siden etter avmeldingen (design/blaatrykk/varsler-av.html). Hvert er ett trykk. Grunnen er valgfri og
// kan sendes for seg.
export const ETTER_AVMELDING = ["angre", "bare_dropp", "uten_frist", "uke", "pause", "alt", "bare_sort", "sjelden"] as const
export const GRUNNER = ["for_mange", "ikke_interessant", "aldri_bedt", "annet"] as const

export const etterAvmeldingSkjema = z
  .object({
    valg: z.enum(ETTER_AVMELDING).optional(),
    // «Bare én sort»: sorten fra planten hun meldte av.
    sort_id: id.optional(),
    grunn: z.enum(GRUNNER).optional(),
    tekst: z.string().trim().max(1000).optional(),
  })
  .refine((inn) => inn.valg || inn.grunn, { message: norsk("skjema.side.mangler") })
  .refine((inn) => inn.valg !== "bare_sort" || inn.sort_id, { message: norsk("skjema.side.mangler") })
export type EtterAvmelding = z.infer<typeof etterAvmeldingSkjema>

// «Send en e-post til meg selv» i Medusa-admin: hvilken e-post, og på hvilket språk.
export const PROVETYPER = ["velkommen", "dropp_apnet", "dropp_apnet_plante", "frist_snart", "ny_hendelse", "samlet"] as const
export const proveSkjema = z.object({ type: z.enum(PROVETYPER), sprak: z.enum(SPRAKENE).default("nb") })
export type Proveinn = z.infer<typeof proveSkjema>
