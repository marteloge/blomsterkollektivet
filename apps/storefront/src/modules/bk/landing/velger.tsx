import { useTranslations } from "next-intl"
import Link from "next/link"

// VELGEREN: «For deg med hage | For blomsterbønder», som «Privat | Bedrift» hos banken. De to er hver sin side
// (/ og /for-bonder), så velgeren er to lenker. I trange spalter skjuler stilarket det første ordet (.lang).
// liten: utgaven i kapittellinjen, med «bønder» i stedet for «blomsterbønder».
export type Leser = "hage" | "bonde"

export default function Velger({ les, liten = false }: { les: Leser; liten?: boolean }) {
  const t = useTranslations("landing.velger")
  const lang = (del: React.ReactNode) => <span className="lang">{del}</span>
  return (
    <div className={liten ? "velger liten-velger" : "velger"} role="group" aria-label={t("etikett")}>
      <Link href="/" aria-current={les === "hage" ? "page" : undefined}>
        {t.rich("hage", { l: lang })}
      </Link>
      <Link href="/for-bonder" aria-current={les === "bonde" ? "page" : undefined}>
        {t.rich(liten ? "bondeKort" : "bonde", { l: lang })}
      </Link>
    </div>
  )
}
