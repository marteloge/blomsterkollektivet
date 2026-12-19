import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { uploadFilesWorkflow } from "@medusajs/medusa/core-flows"
import { krevGodkjentBonde } from "../../../../lib/bonde"

const MAKS = 8 * 1024 * 1024

// Filtypene vi tar imot, med de første bytene en slik fil alltid har.
const TYPER = {
  "image/jpeg": { ending: "jpg", start: [0xff, 0xd8, 0xff] },
  "image/png": { ending: "png", start: [0x89, 0x50, 0x4e, 0x47] },
  "image/webp": { ending: "webp", start: [0x52, 0x49, 0x46, 0x46] },
} as const

export const bildeSkjema = z.object({
  filnavn: z.string().max(200),
  type: z.enum(["image/jpeg", "image/png", "image/webp"]),
  // Filen som base64. Fire tegn per tre byte.
  innhold: z.string().min(1).max(Math.ceil(MAKS / 3) * 4),
})

// POST /store/bonde/bilder   { filnavn, type, innhold }
// Bonden laster opp et bilde til droppet sitt. Svaret er adressen bildet fikk.
// Hele filen ligger i minnet mens den tas imot. Det holder for bilder opp til 8 MB.
export async function POST(req: AuthenticatedMedusaRequest<z.infer<typeof bildeSkjema>>, res: MedusaResponse) {
  await krevGodkjentBonde(req.scope, req.auth_context.actor_id)
  const { type, innhold } = req.validatedBody
  const fil = Buffer.from(innhold, "base64")
  // Typen nettleseren oppgir, kan være hva som helst. Innholdet må stemme med den.
  if (!fil.length || fil.length > MAKS || !TYPER[type].start.every((byte, i) => fil[i] === byte)) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Filen er ikke et bilde vi kan bruke. Bruk JPEG, PNG eller WebP.")
  }
  const { result } = await uploadFilesWorkflow(req.scope).run({
    input: {
      // Navnet fra bondens maskin brukes ikke. Det kan inneholde hva som helst.
      files: [{ filename: `toppbilde.${TYPER[type].ending}`, mimeType: type, content: innhold, access: "public" }],
    },
  })
  res.status(201).json({ url: result[0].url })
}
