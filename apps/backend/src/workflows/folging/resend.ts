import type { MedusaContainer } from "@medusajs/framework/types"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { svixStemmer, type Svixhoder } from "../../lib/resend-webhook"
import { tekst } from "../../lib/tekster"
import { angreEndringer, endringslogg, finnAbonnent, folgingene, lagAbonnent, type Endringer } from "./felles"

// TILBAKEMELDING FRA RESEND (docs/folg-og-varsler.md): en e-post som ikke kom fram for godt (hard bounce), eller som
// mottakeren merket som søppel, sperrer adressen, så den aldri får e-post fra oss igjen. Søppel teller også som
// «Stopp all e-post», og lagres som et nei. Bare hun selv kan åpne adressen igjen, fra innstillingene.
// Midlertidige feil (full innboks) gjør ingenting: Resend prøver selv igjen.

export type Resendhendelse = {
  svix_id: string
  type: string
  til: string[]
  // «Permanent», «Transient» eller «Undetermined» for email.bounced.
  bounce: string | null
}

type Angre = { endringer: Endringer; mottatt: string; nye: string[] }

const sperrFraResendStep = createStep(
  "sperr-fra-resend",
  async (inn: Resendhendelse, { container }) => {
    const tjeneste = folgingene(container)
    // Samme melding to ganger (Resend sender på nytt når svaret uteblir): ingenting skjer andre gang.
    const [mottatt] = await tjeneste.listWebhookhendelses({ id: inn.svix_id }, { take: 1 })
    if (mottatt) {
      return new StepResponse({ ny: false, sperret: 0 }, null as Angre | null)
    }
    const logg = endringslogg(tjeneste)
    const sperr: "soppel" | "finnes_ikke" | null =
      inn.type === "email.complained" ? "soppel" : inn.type === "email.bounced" && inn.bounce === "Permanent" ? "finnes_ikke" : null
    let sperret = 0
    const nye: string[] = []
    if (sperr) {
      for (const epost of new Set(inn.til.map((t) => t.trim().toLowerCase()))) {
        // En adresse vi ikke har som abonnent (en kunde som bare fikk et spørsmål om vurdering), får en rad uten
        // følginger, så sperren huskes for all e-post som ikke er kvitteringer.
        let abonnent = await finnAbonnent(tjeneste, epost)
        if (!abonnent) {
          const laget = await lagAbonnent(tjeneste, epost, "nb")
          abonnent = laget.abonnent
          if (laget.ny) {
            nye.push(abonnent.id)
          }
        }
        const endring = {
          ...(abonnent.sperret_at ? {} : { sperret_at: new Date(), sperregrunn: sperr }),
          ...(sperr === "soppel" && !abonnent.stoppet_at ? { stoppet_at: new Date() } : {}),
        }
        if (Object.keys(endring).length) {
          await logg.abonnent(abonnent, endring)
          sperret++
        }
        if (sperr === "soppel") {
          await logg.samtykke({
            abonnent_id: abonnent.id,
            ja: false,
            tekst: tekst(abonnent.sprak, "samtykke.soppel"),
            kilde: "resend",
          })
        }
      }
    }
    await tjeneste.createWebhookhendelses({ id: inn.svix_id, type: inn.type })
    return new StepResponse({ ny: true, sperret }, { endringer: logg.angre, mottatt: inn.svix_id, nye } as Angre | null)
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const tjeneste = folgingene(container)
    await tjeneste.deleteWebhookhendelses(angre.mottatt)
    await angreEndringer(tjeneste, angre.endringer)
    if (angre.nye.length) {
      await tjeneste.deleteAbonnents(angre.nye)
    }
  }
)

export const sperrFraResendWorkflow = createWorkflow("sperr-fra-resend", function (inn: Resendhendelse) {
  return new WorkflowResponse(sperrFraResendStep(inn))
})

// Hele mottaket, uten HTTP: ruten gir hemmeligheten fra miljøet, og en test kan gi sin egen.
// 503 uten hemmelighet (webhooken er ikke satt opp), 401 når signaturen ikke stemmer, 400 når innholdet ikke er JSON.
export async function taImotResendmelding(
  container: MedusaContainer,
  { hemmelighet, hoder, body }: { hemmelighet: string | undefined; hoder: Svixhoder; body: Buffer | string | undefined }
): Promise<{ status: number; svar: Record<string, unknown> }> {
  if (!hemmelighet) {
    return { status: 503, svar: { message: "Webhooken fra Resend er ikke satt opp (RESEND_WEBHOOK_SECRET)" } }
  }
  if (body === undefined || !svixStemmer(hemmelighet, hoder, body)) {
    return { status: 401, svar: { message: "Signaturen stemmer ikke" } }
  }
  let melding: { type?: unknown; data?: { to?: unknown; bounce?: { type?: unknown } } }
  try {
    melding = JSON.parse(body.toString())
  } catch {
    return { status: 400, svar: { message: "Innholdet er ikke JSON" } }
  }
  const til = Array.isArray(melding.data?.to) ? melding.data.to.filter((t): t is string => typeof t === "string") : []
  const { result } = await sperrFraResendWorkflow(container).run({
    input: {
      svix_id: hoder.id!,
      type: typeof melding.type === "string" ? melding.type : "ukjent",
      til,
      bounce: typeof melding.data?.bounce?.type === "string" ? melding.data.bounce.type : null,
    },
  })
  return { status: 200, svar: { ok: true, ...result } }
}
