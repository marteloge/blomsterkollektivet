import Widgetramme from "@modules/bk/innebygd/widgetramme"
import { hentWidgetbonde } from "@modules/bk/innebygd/hent"
import { notFound } from "next/navigation"

// Rammen rundt hver widget: bondens farger og skrift, linjen «Gjennom Blomsterkollektivet», og høyden til siden
// rammen står på.
export default async function Widgetlayout(props: { children: React.ReactNode; params: Promise<{ handle: string }> }) {
  const { handle } = await props.params
  const bonde = await hentWidgetbonde(handle)
  if (!bonde) {
    notFound()
  }
  return <Widgetramme bonde={bonde}>{props.children}</Widgetramme>
}
