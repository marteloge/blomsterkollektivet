import type { Ordrestatus } from "@lib/bk/ordre-typer"

// Statusen slik den står for bonden og kunden (navnerommet ordre.status). En bestilling som hentes, er «klar til
// henting» når Medusa sier sendt, og «hentet» når bonden har merket den (docs/kasse.md, «Hent selv»).
export const statusnokkel = (o: { status: Ordrestatus; henting: unknown; hentet_at: string | null }) =>
  o.henting && o.status === "sendt" ? (o.hentet_at ? "hentet" : "klar") : o.status
