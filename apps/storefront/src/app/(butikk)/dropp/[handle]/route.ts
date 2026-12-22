import { tilDroppet } from "@modules/bk/dropp/videresend"

// DEN GAMLE ADRESSEN til droppet. Droppet ligger under bonden nå (docs/sidekart.md), og delte lenker sendes dit (301).
export async function GET(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  return tilDroppet(req, (await params).handle)
}
