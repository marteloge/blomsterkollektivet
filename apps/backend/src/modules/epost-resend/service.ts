import type { ProviderSendNotificationDTO, ProviderSendNotificationResultsDTO } from "@medusajs/framework/types"
import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"

type Valg = { api_key: string; from: string }

// Kaller Resend direkte med fetch, så det trengs ingen egen pakke. Bare emne og HTML: malene ligger i koden vår
// (src/lib/varsel.ts), ikke hos Resend.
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
    const svar = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.valg.api_key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: varsel.from?.trim() || this.valg.from,
        to: varsel.to,
        subject: varsel.content.subject,
        html: varsel.content.html,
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
