import { useTranslations } from "next-intl"
import Link from "next/link"
import { Suspense } from "react"
import Ordmerke from "./ordmerke"
import { Kapsellenke } from "./kapselvalg"
import Sprakvelger from "./sprakvelger"

export const EPOST = "hei@blomsterkollektivet.no"

// Bunnen av siden.
// useTranslations, ikke getTranslations: bunnen brukes også inne i komponenter i nettleseren.
export default function Bunn() {
  const t = useTranslations("felles")
  const tf = useTranslations("foresporsel")
  const tb = useTranslations("forbonder")
  const tj = useTranslations("juss.lenker")
  return (
    <footer className="bunn">
      <Link className="logo" href="/">
        <Ordmerke />
      </Link>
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
      <Kapsellenke />
      <Suspense>
        <Sprakvelger />
      </Suspense>
    </footer>
  )
}
