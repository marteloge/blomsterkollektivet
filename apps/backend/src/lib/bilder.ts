import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { uploadFilesWorkflow } from "@medusajs/medusa/core-flows"
import sharp from "sharp"
import { FILADRESSE } from "./butikk"
import { feil } from "./tekster"

// OPPLASTING AV BILDER, fra bonden i butikken og fra administrator. Filen kommer som base64 i en vanlig forespørsel.
// Hele filen ligger i minnet mens den tas imot. Det holder for bilder opp til 8 MB.

const MAKS = 8 * 1024 * 1024

// Filtypene vi tar imot, med de første bytene en slik fil alltid har. null er en byte som kan være hva som helst:
// WebP er «RIFF», lengden (fire byte) og «WEBP». Andre RIFF-filer (lyd, video) har noe annet enn «WEBP» der.
const TYPER = {
  "image/jpeg": { ending: "jpg", start: [0xff, 0xd8, 0xff] },
  "image/png": { ending: "png", start: [0x89, 0x50, 0x4e, 0x47] },
  "image/webp": { ending: "webp", start: [0x52, 0x49, 0x46, 0x46, null, null, null, null, 0x57, 0x45, 0x42, 0x50] },
} as const

// Bildet kodes om før det lagres, så det ikke tar med seg metadata: EXIF med posisjonen der bildet ble tatt (GPS),
// kameraet og tidspunktet. Det er bondens gård, eller kundens hage. Først roteres det slik EXIF sier at det skal
// stå, så det ikke blir liggende på siden når EXIF er borte. sharp tar ikke med metadata uten at det bes om.
// Et animert bilde blir stående med det første bildet.
async function utenMetadata(fil: Buffer, type: keyof typeof TYPER) {
  const bilde = sharp(fil, { failOn: "error" }).rotate()
  if (type === "image/jpeg") {
    return bilde.jpeg({ quality: 90, mozjpeg: true }).toBuffer()
  }
  return type === "image/png" ? bilde.png().toBuffer() : bilde.webp({ quality: 90 }).toBuffer()
}

export const bildeSkjema = z.object({
  filnavn: z.string().max(200),
  type: z.enum(["image/jpeg", "image/png", "image/webp"]),
  // Filen som base64. Fire tegn per tre byte.
  innhold: z.string().min(1).max(Math.ceil(MAKS / 3) * 4),
})

// Lagrer bildet i Medusas fillager og gir adressen det fikk.
export async function lagreBilde(container: MedusaContainer, { type, innhold }: z.infer<typeof bildeSkjema>) {
  const fil = Buffer.from(innhold, "base64")
  // Typen nettleseren oppgir, kan være hva som helst. Innholdet må stemme med den.
  if (!fil.length || fil.length > MAKS || !TYPER[type].start.every((byte, i) => byte === null || fil[i] === byte)) {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ikkeBilde")
  }
  // Det som ser ut som et bilde, men ikke kan leses som et, er ikke et bilde.
  const renset = await utenMetadata(fil, type).catch(() => {
    throw feil(MedusaError.Types.INVALID_DATA, "feil.ikkeBilde")
  })
  const { result } = await uploadFilesWorkflow(container).run({
    input: {
      // Navnet fra avsenderens maskin brukes ikke. Det kan inneholde hva som helst.
      files: [
        {
          filename: `bilde.${TYPER[type].ending}`,
          mimeType: type,
          content: renset.toString("base64"),
          access: "public",
        },
      ],
    },
  })
  return result[0].url
}

// Bilder som skal vises i butikken, må være lastet opp hit. En adresse til et annet nettsted kunne byttet innhold
// etter at administrator har godkjent det. Bondens portrett vises dessuten uten at noen har godkjent det.
//
// Adressen leses slik nettleseren leser den. Der er «\» det samme som «/», og tabulator og linjeskift midt i en
// adresse blir borte, så «/\annet.no/x» er et annet nettsted selv om det ser ut som en sti her. Slike tegn står
// aldri i adressene fillageret lager, og avvises. Det som er igjen, må peke på fillageret eller på butikken selv.
const HER = "https://butikken.invalid"
const filadresse = FILADRESSE.endsWith("/") ? FILADRESSE : `${FILADRESSE}/`
export function erOpplastet(url: string) {
  if (/[\\\s\u0000-\u001f\u007f]/.test(url)) {
    return false
  }
  if (url.startsWith(filadresse)) {
    return true
  }
  try {
    return url.startsWith("/") && new URL(url, HER).origin === HER
  } catch {
    return false
  }
}
