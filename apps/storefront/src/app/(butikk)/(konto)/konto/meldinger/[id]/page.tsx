import { hentKunde } from "@lib/bk/api"
import { hentSamtale } from "@lib/bk/samtale"
import Kontonav from "@modules/bk/ordre/kontonav"
import Samtalevisning from "@modules/bk/samtale/visning"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import "styles/varsler.css"
import "styles/samtale.css"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("konto.meldinger")
  return { title: t("tittel"), robots: { index: false, follow: false } }
}

// ÉN SAMTALE under Min side. Å åpne den merker den som lest.
export default async function Melding({ params }: Props) {
  const { id } = await params
  const kunde = await hentKunde()
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent(`/konto/meldinger/${id}`)}`)
  }
  const [samtale, t] = await Promise.all([hentSamtale("kunde", id), getTranslations("konto.meldinger")])
  if (!samtale) {
    notFound()
  }
  const navn = [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") || kunde.email
  return (
    <div className="vs">
      <div className="vs-konto">
        <Kontonav navn={navn} her="meldinger" />
        <div className="innhold">
          <Samtalevisning
            samtale={samtale}
            hvem="kunde"
            id={id}
            topp={
              <Link className="lenke sa-tilbake" href="/konto/meldinger">
                {t("tilbake")}
              </Link>
            }
          />
        </div>
      </div>
    </div>
  )
}
