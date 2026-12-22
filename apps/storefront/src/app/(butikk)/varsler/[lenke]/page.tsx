import { hentInnstillinger } from "@lib/bk/folging"
import Varselinnstillinger from "@modules/bk/folg/innstillinger"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"

type Props = { params: Promise<{ lenke: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("folg.innstillinger")
  return { title: t("tittel"), robots: { index: false, follow: false } }
}

// INNSTILLINGENE fra «Velg hva du får» i en e-post, uten innlogging. Lenken kan bare endre e-postene.
export default async function Lenkevarsler(props: Props) {
  const lenke = decodeURIComponent((await props.params).lenke)
  const innstillinger = await hentInnstillinger(lenke)
  if (!innstillinger) {
    const t = await getTranslations("folg.innstillinger")
    return (
      <div className="vs vs-ugyldig">
        <h1>{t("ugyldig")}</h1>
        <p>{t("ugyldigLinje")}</p>
        <Link className="knapp" href="/logg-inn?neste=%2Fkonto%2Fvarsler">
          {t("loggInnKnapp")}
        </Link>
      </div>
    )
  }
  return <Varselinnstillinger key={lenke} start={innstillinger} lenke={lenke} />
}
