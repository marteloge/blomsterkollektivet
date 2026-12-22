import { hentSamtale } from "@lib/bk/samtale"
import { bondeadresse } from "@lib/bk/nettsted"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Samtalevisning from "@modules/bk/samtale/visning"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/konto.css"
import "styles/samtale.css"

type Props = { params: Promise<{ nokkel: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("samtale")
  return { title: t("meta"), robots: { index: false, follow: false }, referrer: "no-referrer" }
}

// SAMTALEN FRA E-POSTEN: /samtale/<nokkel>. Virker uten konto, slik påmeldingslenken gjør. Adressen er hemmelig nok
// i seg selv, så siden skal aldri i søk (robots.ts), og ingen lenker herfra sender adressen videre.
export default async function Samtalelenke({ params }: Props) {
  const { nokkel } = await params
  const [samtale, t] = await Promise.all([hentSamtale("lenke", nokkel), getTranslations("samtale")])
  return (
    <div className="konto-side">
      <Hode />
      <main className="bredde sa-kundeside">
        {!samtale ? (
          <div className="sa-ikkefunnet">
            <h1>{t("fantIkke.tittel")}</h1>
            <p>{t("fantIkke.tekst")}</p>
          </div>
        ) : (
          <Samtalevisning
            samtale={samtale}
            hvem="lenke"
            id={nokkel}
            topp={
              <Link className="sa-bonde" href={bondeadresse(samtale.bonde.handle)}>
                {samtale.bonde.bilde && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={samtale.bonde.bilde} alt="" width={48} height={48} />
                )}
                <span>{samtale.bonde.navn}</span>
              </Link>
            }
          />
        )}
      </main>
      <Bunn />
    </div>
  )
}
