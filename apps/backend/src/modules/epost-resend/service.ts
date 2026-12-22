import type { ProviderSendNotificationDTO, ProviderSendNotificationResultsDTO } from "@medusajs/framework/types"
import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"

type Valg = { api_key: string; from: string }

// Kaller Resend direkte med fetch, så det trengs ingen egen pakke. Malene ligger i koden vår (src/lib/varsel.ts),
// ikke hos Resend. Det som ikke er emne og innhold, kommer i provider_data:
// - reply_to: svaradressen, når en e-post skal kunne besvares. E-postene fra innboksen har ingen: de sendes fra
//   EPOST_INGEN_SVAR (varsel.from), og svaret skrives i samtalen (src/lib/epost/samtale.ts).
// - headers: egne felt i toppen av e-posten, som List-Unsubscribe og List-Unsubscribe-Post (RFC 8058)
// - idempotency_key: sendes som Idempotency-Key, så et nytt forsøk etter en feil ikke gir to e-poster. Resend husker
//   nøkkelen i 24 timer (https://resend.com/docs/dashboard/emails/idempotency-keys). E-postene om det hun følger,
//   bruker id-en til mottakerraden.
// - avsendernavn: navnet foran adressen vår, som «Blomster i Byen via Blomsterkollektivet». Adressen er alltid vår.
// Tekstutgaven er content.text.
class ResendService extends AbstractNotificationProviderService {
  static identifier = "epost-resend"
  protected valg: Valg

  constructor(_: unknown, valg: Valg) {
    super()
    this.valg = valg
  }

  static validateOptions(valg: Record<string, unknown>) {
    if (!valg.api_key || !valg.from) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Resend trenger api_key og from")
    }
  }

  async send(varsel: ProviderSendNotificationDTO): Promise<ProviderSendNotificationResultsDTO> {
    if (!varsel.content?.subject || !varsel.content.html) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "E-posten mangler emne eller innhold")
    }
    const { reply_to: svarTil, headers: felt, idempotency_key: nokkel, avsendernavn } = varsel.provider_data ?? {}
    const fra = varsel.from?.trim() || this.valg.from
    // «Navn <adresse>» eller bare adressen. Anførselstegn og linjeskift i navnet tas bort, så feltet ikke kan brytes.
    const adresse = fra.match(/<([^>]+)>/)?.[1] ?? fra
    const avsender =
      typeof avsendernavn === "string" && avsendernavn.trim()
        ? `"${avsendernavn.replace(/["\\\r\n]/g, "").trim()}" <${adresse}>`
        : fra
    const svar = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.valg.api_key}`,
        "Content-Type": "application/json",
        ...(typeof nokkel === "string" && nokkel ? { "Idempotency-Key": nokkel } : {}),
      },
      body: JSON.stringify({
        from: avsender,
        to: varsel.to,
        subject: varsel.content.subject,
        html: varsel.content.html,
        ...(varsel.content.text ? { text: varsel.content.text } : {}),
        ...(typeof svarTil === "string" && svarTil ? { reply_to: svarTil } : {}),
        ...(felt && typeof felt === "object" ? { headers: felt } : {}),
      }),
    })
    const innhold = (await svar.json().catch(() => ({}))) as { id?: string; message?: string }
    if (!svar.ok) {
      // Meldingen fra Resend sier hva som var galt, uten nøkkelen.
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Resend svarte ${svar.status}: ${innhold.message ?? "ukjent feil"}`
      )
    }
    return { id: innhold.id }
  }
}

export default ResendService
