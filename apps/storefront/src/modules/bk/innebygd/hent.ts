import "server-only"
import { hentBondesideOffentlig } from "@lib/bk/api"
import { cache } from "react"

// Rammen, metadataene og widgeten spør etter samme bonde. Slik hentes hun bare én gang per visning.
// Aldri utkastet: widgeten viser det kundene ser.
export const hentWidgetbonde = cache((handle: string) => hentBondesideOffentlig(handle))
