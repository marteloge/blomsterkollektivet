import { tilDroppet } from "@modules/bk/dropp/videresend"

// SNARVEIEN som deles (Del-knappen og QR-koden): /d/<dropp> sender videre til droppets fulle adresse (301).
export async function GET(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  return tilDroppet(req, (await params).handle)
}
