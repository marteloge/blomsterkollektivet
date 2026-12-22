import { MinBonde } from "@lib/bk/typer"
import { EPOST } from "@modules/bk/felles/bunn"
import { getTranslations } from "next-intl/server"
import Link from "next/link"

// Hvor kunden står som bonde: ikke søkt, venter på svar, avvist eller godkjent.
export default async function Bondestatus({ bonde }: { bonde: MinBonde | null }) {
  const t = await getTranslations("konto.status")
  if (!bonde) {
    return (
      <>
        <p>{t("ingen")}</p>
        <p>
          <Link className="lenke" href="/konto/bli-bonde">
            {t("sok")}
          </Link>
        </p>
      </>
    )
  }
  const b = (navn: React.ReactNode) => <b>{navn}</b>
  if (bonde.status === "godkjent") {
    return (
      <>
        <p>{t.rich("godkjent", { merke: bonde.merke, b })}</p>
        <p>
          <Link className="lenke" href="/admin">
            {t("admin")}
          </Link>
        </p>
      </>
    )
  }
  if (bonde.status === "avvist") {
    return (
      <p>
        {t.rich("avvist", {
          merke: bonde.merke,
          epost: EPOST,
          b,
          lenke: (adresse) => (
            <a className="lenke" href={`mailto:${EPOST}`}>
              {adresse}
            </a>
          ),
        })}
      </p>
    )
  }
  return <p>{t.rich("sendt", { merke: bonde.merke, b })}</p>
}
