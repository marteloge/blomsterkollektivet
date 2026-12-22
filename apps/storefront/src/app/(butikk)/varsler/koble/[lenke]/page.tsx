import Koble from "@modules/bk/folg/koble"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"

type Props = { params: Promise<{ lenke: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("folg.koble")
  return { title: t("metaTittel"), robots: { index: false, follow: false } }
}

// KOBLE VARSLENE TIL KONTOEN, fra lenken i e-posten. Siden gjør ingenting før hun trykker på knappen (POST til
// Medusa), så en lenkeskanner ikke kan koble noe.
export default async function Koblingsside(props: Props) {
  const { lenke } = await props.params
  return <Koble lenke={decodeURIComponent(lenke)} />
}
