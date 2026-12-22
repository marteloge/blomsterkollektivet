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
  const tj = useTranslations("juss.lenker")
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
      {/* Vilkårene og personvernet. «Slik sorterer vi» står på alle sider (angrerettloven § 9 a, docs/vilkar.md). */}
      <Link href="/vilkar">{tj("vilkar")}</Link>
      <Link href="/personvern">{tj("personvern")}</Link>
      <Link href="/vilkar#rangering">{tj("rangering")}</Link>
      <Link href="/vilkar-for-bonder">{tj("bonder")}</Link>
      <Suspense>
        <Sprakvelger />
      </Suspense>
    </footer>
  )
}
