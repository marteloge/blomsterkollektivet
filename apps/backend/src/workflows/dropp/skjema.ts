import { z } from "@medusajs/framework/zod"
import { tilHandle } from "../../lib/handle"
import { type Del, norsk } from "../../lib/tekster"
import { DROPPSTATUSER } from "../../modules/dropp/models/felles"

const handle = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, norsk("skjema.handle"))

// En sort pekes ut med arten og sorten i plantebiblioteket: «scabiosa-atropurpurea» og «banana-scoop».
const sortref = { art: handle, sort: handle }
export const sortnokkel = (ref: { art: string; sort: string }) => `${ref.art}/${ref.sort}`

const unike = (verdier: string[]) => new Set(verdier).size === verdier.length

// Utsnittet av toppbildet bonden velger: CSS object-position med to hele prosenter fra 0 til 100, «70% 45%».
// Kortene, delingsbildet og kortfargen (src/lib/kortfarge.ts) leser det. null eller tomt: midten.
const TOPPBILDE_FOKUS = /^(100|[1-9]?\d)% (100|[1-9]?\d)%$/
const fokus = z.string().regex(TOPPBILDE_FOKUS, norsk("skjema.dropp.fokus"))

export const droppSkjema = z
  .object({
    bonde: handle,
    handle,
    navn: z.string().min(1),
    ingress: z.string().min(1),
    toppbilde: z
      .object({
        url: z.string().min(1),
        fokus: fokus.nullable().optional(),
        speilet: z.boolean().default(false),
        // Vises som «Bildet er laget med KI» på droppsiden. Bonden blir ikke spurt (Marte 2026-12-19).
        ki_generert: z.boolean().default(false),
      })
      .optional(),
    status: z.enum(DROPPSTATUSER).default("planlagt"),
    apner_at: z.coerce.date().optional(),
    frist_at: z.coerce.date().optional(),
    // «Lukker for pakking». Krever bestillingsfristen, og er aldri før den (src/lib/fase.ts).
    stenger_at: z.coerce.date().optional(),
    sendes: z.string().min(1),
    enhet: z.number().int().positive().default(1),
    // Kroner, med merverdiavgift.
    frakt: z.number().nonnegative(),
    tagger: z.array(z.string().min(1)).default([]),
    levering: z.array(z.string().min(1)).default([]),
    rabattrinn: z
      .array(z.object({ fra: z.number().int().positive(), prosent: z.number().positive().max(100) }))
      .default([]),
    varer: z
      .array(
        z.object({
          ...sortref,
          // Kroner per plugg, med merverdiavgift.
          pris: z.number().positive(),
          // Hvor mange plugger bonden har å selge.
          antall: z.number().int().nonnegative(),
          med_i_rabatt: z.boolean().default(true),
        })
      )
      .min(1),
    pakker: z
      .array(
        z.object({
          handle,
          navn: z.string().min(1),
          tekst: z.string().optional(),
          // Kroner per pakke, med merverdiavgift.
          pris: z.number().positive(),
          innhold: z.array(z.object({ ...sortref, antall: z.number().int().positive() })).min(1),
        })
      )
      .default([]),
  })
  .refine((d) => !d.stenger_at || (!!d.frist_at && d.stenger_at >= d.frist_at), norsk("feil.utkast.stengerForFrist"))
  .refine((d) => unike(d.varer.map(sortnokkel)), norsk("skjema.dropp.sammeSort"))
  .refine((d) => unike(d.pakker.map((p) => p.handle)), norsk("skjema.dropp.pakkeadresse"))
  .refine((d) => unike(d.rabattrinn.map((r) => String(r.fra))), norsk("skjema.dropp.rabattrinn"))
  .refine((d) => d.pakker.every((p) => unike(p.innhold.map(sortnokkel))), norsk("skjema.dropp.sammeSortIPakke"))
  .refine((d) => {
    const iDroppet = new Set(d.varer.map(sortnokkel))
    return d.pakker.every((p) => p.innhold.every((linje) => iDroppet.has(sortnokkel(linje))))
  }, norsk("skjema.dropp.pakkeUtenfor"))

export type DroppInn = z.input<typeof droppSkjema>
export type NyttDropp = z.output<typeof droppSkjema>

// SØKNADEN om et dropp: det bonden skriver før noe er satt opp. Sortene søker hun opp i plantebiblioteket,
// eller legger til selv hvis de mangler, med omtrent hvor mange plugger hun har av hver. 0 betyr at hun ikke vet ennå.
// Prisen, sendingen og pakkingen forteller hun om med egne ord (Marte 2026-12-20). Den siste teksten er til resten.
const plan = (mangler: string) => z.string().trim().min(1, mangler).max(1000)
export const droppsoknadSkjema = z
  .object({
    navn: z.string().trim().min(2).max(60),
    sendes: z.string().trim().min(1).max(60),
    sorter: z
      .array(z.object({ ...sortref, antall: z.number().int().min(0).max(100000).default(0) }))
      .max(200)
      .default([]),
    prising: plan(norsk("skjema.droppsoknad.prising")),
    sending: plan(norsk("skjema.droppsoknad.sending")),
    pakking: plan(norsk("skjema.droppsoknad.pakking")),
    innhold: z.string().trim().max(1000).default(""),
  })
  .refine((s) => s.sorter.length > 0 || !!s.innhold, norsk("skjema.droppsoknad.sortEllerInnhold"))
  .refine((s) => unike(s.sorter.map(sortnokkel)), norsk("skjema.droppsoknad.sammeSort"))

// UTKASTET: oppsettet bonden redigerer etter at søknaden er godkjent. Det lagres som det er, også halvferdig:
// tomme tekster og ingen sorter er lov. Her kontrolleres bare form og størrelse. Om det kan legges ut,
// kontrolleres når hun sender det til godkjenning (manglerIUtkast under, og reglene for et dropp over).
export const utkastSkjema = z.object({
  navn: z.string().trim().max(60),
  ingress: z.string().trim().max(400),
  sendes: z.string().trim().max(60),
  // Bestillingsfristen: «2027-01-31». Fram til den kan kunden avbestille gratis.
  frist: z.iso.date().nullable(),
  // «Lukker for pakking»: siste dag det går an å bestille. Mellom fristen og denne dagen er det sluttsalg. Tomt: droppet
  // stenger på fristen. Utkast som ble lagret før feltet fantes, har det ikke.
  stenger: z.iso.date().nullable().default(null),
  enhet: z.number().int().min(0).max(100),
  frakt: z.number().min(0).max(10000),
  tagger: z.array(z.string().trim().min(1).max(40)).max(8),
  levering: z.array(z.string().trim().min(1).max(40)).max(4),
  // fokus: utsnittet bonden har valgt. Utkast som ble lagret før det fantes, har det ikke, og får midten.
  toppbilde: z
    .object({ url: z.string().min(1).max(500), speilet: z.boolean(), fokus: fokus.nullable().default(null) })
    .nullable(),
  rabattrinn: z.array(z.object({ fra: z.number().int().min(0), prosent: z.number().min(0).max(100) })).max(6),
  varer: z
    .array(
      z.object({ ...sortref, pris: z.number().min(0), antall: z.number().int().min(0), med_i_rabatt: z.boolean() })
    )
    .max(200),
  pakker: z
    .array(
      z.object({
        navn: z.string().trim().max(60),
        tekst: z.string().trim().max(400),
        pris: z.number().min(0),
        innhold: z.array(z.object({ ...sortref, antall: z.number().int().min(1) })).max(200),
      })
    )
    .max(20),
})

export type Utkast = z.output<typeof utkastSkjema>

export const lagreUtkastSkjema = z.object({ utkast: utkastSkjema })

// Utkastet bonden starter med når søknaden er godkjent: sortene fra søknaden med antallet hun skrev, uten pris.
export const tomtUtkast = (soknad: {
  navn: string
  sendes: string
  sorter: { art: string; sort: string; antall?: number }[]
}): Utkast => ({
  navn: soknad.navn,
  ingress: "",
  sendes: soknad.sendes,
  frist: null,
  stenger: null,
  enhet: 1,
  frakt: 0,
  tagger: [],
  levering: [],
  toppbilde: null,
  rabattrinn: [],
  varer: soknad.sorter.map(({ art, sort, antall }) => ({ art, sort, pris: 0, antall: antall ?? 0, med_i_rabatt: true })),
  pakker: [],
})

// ENDRING AV ET DROPP SOM ER LAGT UT. Bare feltene som sendes, endres. Reglene som avhenger av droppet, som at
// lageret ikke kan bli mindre enn det som er bestilt, kontrolleres i arbeidsflyten (endre-dropp.ts).
//   varer: sortene som endres eller legges til. En sort som er i droppet, får nytt antall og eventuelt ny pris.
//          En ny sort må ha pris. med_i_rabatt gjelder bare nye sorter. Bonden endrer bare sine egne sorter: en sort
//          en annen bonde i droppet har, er ny for henne, og blir hennes egen vare (endre-dropp.ts). Derfor står en
//          sort høyst én gang her, selv om den kan stå flere ganger i droppet.
//          pluggstorrelse: størrelsen på pluggen med bondens ord. Tom tekst eller null tar den bort.
//   toppbilde.fokus: utsnittet. null setter det tilbake til midten. Uten fokus står det som er valgt, med mindre
//          bildet byttes: da begynner det nye bildet på midten.
// Frakt, salgsenhet, levering, rabattrinn og pakker står fast etter at droppet er lagt ut.
// Lengdekravene er refine, ikke min: Medusa skriver om min-feil til engelsk, og da blir de ikke oversatt.
export const droppendringSkjema = z.object({
  navn: z.string().trim().max(60).refine((s) => s.length >= 2, norsk("feil.utkast.navn")).optional(),
  ingress: z.string().trim().max(400).refine((s) => s.length >= 1, norsk("feil.utkast.ingress")).optional(),
  sendes: z.string().trim().max(60).refine((s) => s.length >= 1, norsk("feil.utkast.sendes")).optional(),
  tagger: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
  // Bestillingsfristen: «2027-01-31».
  frist: z.iso.date().optional(),
  // «Lukker for pakking»: siste dag det går an å bestille. null tar den bort, så droppet stenger på fristen.
  stenger: z.iso.date().nullable().optional(),
  toppbilde: z
    .object({ url: z.string().min(1).max(500), speilet: z.boolean(), fokus: fokus.nullable().optional() })
    .nullable()
    .optional(),
  varer: z
    .array(
      z.object({
        ...sortref,
        antall: z.number().int().min(0).max(100000),
        // At prisen er over 0, kontrolleres i arbeidsflyten, så meldingen kan si hvilken sort det gjelder.
        pris: z.number().min(0).max(100000).optional(),
        med_i_rabatt: z.boolean().optional(),
        pluggstorrelse: z.string().trim().max(40).nullable().optional(),
        // Salgsenheten for sorten. Uten den følger en ny sort droppets.
        enhet: z.number().int().min(1).max(100).optional(),
      })
    )
    .max(200)
    .refine((varer) => unike(varer.map(sortnokkel)), norsk("skjema.dropp.sammeSort"))
    .optional(),
})

export type Droppendring = z.infer<typeof droppendringSkjema>

// Dagen en frist er, norsk tid: «2027-01-31». Motsatt av sluttenAvDagen.
export const fristdag = (frist: Date | string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" }).format(new Date(frist))

// Fristen er ut den dagen bonden har valgt, norsk tid. Norge er én eller to timer foran UTC, etter årstiden.
export function sluttenAvDagen(dato: string) {
  const klokka = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Oslo", hour: "2-digit", hourCycle: "h23" })
  const sommer = new Date(`${dato}T23:59:59+02:00`)
  return klokka.format(sommer) === "23" ? sommer : new Date(`${dato}T23:59:59+01:00`)
}

// Det som mangler før utkastet kan sendes til godkjenning, skrevet for bonden (src/lib/tekster).
// Tom liste betyr at det er klart.
export function manglerIUtkast(utkast: Utkast, naa = new Date()): Del[] {
  const mangler: Del[] = []
  if (utkast.navn.length < 2) mangler.push({ nokkel: "feil.utkast.navn" })
  if (!utkast.ingress) mangler.push({ nokkel: "feil.utkast.ingress" })
  if (!utkast.sendes) mangler.push({ nokkel: "feil.utkast.sendes" })
  if (!utkast.frist) mangler.push({ nokkel: "feil.utkast.frist" })
  else if (sluttenAvDagen(utkast.frist) <= naa) mangler.push({ nokkel: "feil.utkast.fristPassert" })
  if (utkast.stenger && !utkast.frist) mangler.push({ nokkel: "feil.utkast.stengerUtenFrist" })
  else if (utkast.stenger && utkast.frist && utkast.stenger < utkast.frist)
    mangler.push({ nokkel: "feil.utkast.stengerForFrist" })
  if (utkast.enhet < 1) mangler.push({ nokkel: "feil.utkast.enhet" })
  if (!utkast.varer.length) mangler.push({ nokkel: "feil.utkast.varer" })
  if (utkast.varer.some((vare) => vare.pris <= 0)) mangler.push({ nokkel: "feil.utkast.pris" })
  if (utkast.varer.some((vare) => vare.antall < utkast.enhet))
    mangler.push({ nokkel: "feil.utkast.antall", verdier: { enhet: utkast.enhet } })
  if (utkast.rabattrinn.some((trinn) => trinn.fra < 1 || trinn.prosent <= 0))
    mangler.push({ nokkel: "feil.utkast.rabattrinn" })
  if (utkast.pakker.some((pakke) => !pakke.navn)) mangler.push({ nokkel: "feil.utkast.pakkenavn" })
  if (utkast.pakker.some((pakke) => pakke.pris <= 0)) mangler.push({ nokkel: "feil.utkast.pakkepris" })
  if (utkast.pakker.some((pakke) => !pakke.innhold.length)) mangler.push({ nokkel: "feil.utkast.tomPakke" })
  return mangler
}

// Utkastet slik arbeidsflyten som oppretter et dropp, tar det imot. Droppet legges ut som annonsert:
// det vises, men kan ikke bestilles før bonden åpner det.
export function tilDroppInn(utkast: Utkast, bonde: string): DroppInn {
  return {
    bonde,
    handle: tilHandle(utkast.navn),
    navn: utkast.navn,
    ingress: utkast.ingress,
    toppbilde: utkast.toppbilde ?? undefined,
    status: "kommer",
    frist_at: utkast.frist ? sluttenAvDagen(utkast.frist) : undefined,
    stenger_at: utkast.frist && utkast.stenger ? sluttenAvDagen(utkast.stenger) : undefined,
    sendes: utkast.sendes,
    enhet: utkast.enhet,
    frakt: utkast.frakt,
    tagger: utkast.tagger,
    levering: utkast.levering,
    rabattrinn: utkast.rabattrinn,
    varer: utkast.varer,
    pakker: utkast.pakker.map((pakke) => ({
      handle: tilHandle(pakke.navn),
      navn: pakke.navn,
      tekst: pakke.tekst || undefined,
      pris: pakke.pris,
      innhold: pakke.innhold,
    })),
  }
}
