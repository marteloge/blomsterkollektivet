import { useTranslations } from "next-intl"
import Link from "next/link"
import { Suspense } from "react"
import Sprakvelger from "./sprakvelger"

export const EPOST = "hei@blomsterkollektivet.no"

// Bunnen av siden. På forsiden står logoen som tekst, for der er man allerede.
// useTranslations, ikke getTranslations: bunnen brukes også inne i komponenter i nettleseren.
export default function Bunn({ forside = false }: { forside?: boolean }) {
  const t = useTranslations("felles")
  const tf = useTranslations("foresporsel")
  const tb = useTranslations("forbonder")
  return (
    <footer className="bunn">
      {forside ? (
        <span className="logo">Blomsterkollektivet</span>
      ) : (
        <Link className="logo" href="/">
          Blomsterkollektivet
        </Link>
      )}
      <a href={`mailto:${EPOST}`}>{EPOST}</a>
      <Link href="/om-oss">{t("omOss")}</Link>
      <Link href="/for-bonder">{tb("lenke")}</Link>
      {/* Forespørselen (/foresporsel) har ingen plass i toppen i skissene. Den nås herfra og fra /bonde. */}
      <Link href="/foresporsel">{tf("lenke")}</Link>
      <Suspense>
        <Sprakvelger />
      </Suspense>
    </footer>
  )
}
