import "server-only"

import { hentDropp } from "@lib/bk/api"
import { droppadresse } from "@lib/bk/nettsted"

// VIDERESENDINGEN til droppets fulle adresse, /bonde/<bonde>/dropp/<dropp> (docs/sidekart.md). Brukes av snarveien
// /d/<dropp> og av den gamle adressen /dropp/<dropp>, som begge sendes videre med 301. Spørringen følger med
// (?utm_…). Adressen i Location er relativ, så den er riktig bak en proxy. Ukjent dropp gir 404.
export async function tilDroppet(req: Request, handle: string, etter = "") {
  const dropp = await hentDropp(handle)
  if (!dropp?.bonde) {
    return new Response(null, { status: 404 })
  }
  return new Response(null, {
    status: 301,
    headers: { Location: `${droppadresse(dropp.bonde.handle, dropp.handle)}${etter}${new URL(req.url).search}` },
  })
}
