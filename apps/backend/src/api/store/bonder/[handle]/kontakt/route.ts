import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { avsender, lagGrense, svarForMange } from "../../../../../lib/grense"
import { sprakFra } from "../../../../../lib/tekster"
import type { Kontaktmelding } from "../../../../../workflows/bondeside/skjema"
import { sendKontaktmeldingWorkflow } from "../../../../../workflows/bondeside/kontakt"

// Høyst fem meldinger per avsender i timen, og høyst 30 til samme bonde i timen fra alle til sammen, så ingen kan
// fylle innboksen hennes fra mange adresser (src/lib/grense.ts: tellerne ligger i minnet, Redis i drift).
const underGrensen = lagGrense(5, 60 * 60 * 1000)
const underBondegrensen = lagGrense(30, 60 * 60 * 1000)

// POST /store/bonder/:handle/kontakt   { navn, epost, emne?, melding, telefon?, felle? }
// Kunden skriver til bonden fra siden hennes. Meldingen blir en samtale i innboksen, og svaret kommer i en e-post med
// lenke til samtalen. Er kunden innlogget, hører samtalen til kontoen.
export async function POST(req: AuthenticatedMedusaRequest<Kontaktmelding>, res: MedusaResponse) {
  if (!underGrensen(avsender(req))) {
    return svarForMange(req, res, "feil.side.forMangeMeldinger")
  }
  if (!underBondegrensen(req.params.handle.toLowerCase())) {
    return svarForMange(req, res, "feil.samtale.bondeOpptatt")
  }
  const { felle, ...melding } = req.validatedBody
  // Er fella fylt ut, er det en robot. Svaret er det samme, så den merker ingen forskjell.
  if (felle?.trim()) {
    res.json({ ok: true })
    return
  }
  await sendKontaktmeldingWorkflow(req.scope).run({
    input: {
      ...melding,
      handle: req.params.handle,
      sprak: sprakFra(req.locale),
      kunde_id: req.auth_context?.actor_id || null,
    },
  })
  res.json({ ok: true })
}
