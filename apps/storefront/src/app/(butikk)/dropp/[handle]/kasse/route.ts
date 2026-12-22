import { tilDroppet } from "@modules/bk/dropp/videresend"

// DEN GAMLE ADRESSEN til kassen. Kassen flyttet med droppet (docs/sidekart.md), og sendes dit (301).
export async function GET(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  return tilDroppet(req, (await params).handle, "/kasse")
}
