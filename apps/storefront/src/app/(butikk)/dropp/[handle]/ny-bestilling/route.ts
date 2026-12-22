import { bestillingskake, brettkake } from "@lib/bk/brettkake"
import { droppadresse } from "@lib/bk/nettsted"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const HANDLE = /^[a-z0-9]+(-[a-z0-9]+)*$/

// «Ikke din bestilling?» Nettleseren husker bestillingen som sist ble gjort i droppet, og det som legges på brettet,
// blir et tillegg til den (apps/backend/src/lib/tillegg.ts). På en maskin flere bruker, kan det være en annens.
// Her glemmes bestillingen og brettet, så den som sitter der, starter med et tomt brett og sin egen adresse.
// Et skjema med POST, så ingen lenke kan gjøre det for henne. Adressen her er den korte, uten bonden, og etterpå
// sender snarveien henne til droppet under bonden (docs/sidekart.md).
export async function POST(_: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  if (!HANDLE.test(handle)) {
    redirect("/")
  }
  const kaker = await cookies()
  kaker.delete(bestillingskake(handle))
  kaker.delete(brettkake(handle))
  redirect(droppadresse(null, handle))
}
