import { absolutt } from "@lib/bk/nettsted"
import { useTranslations } from "next-intl"
import Link from "next/link"
import StrukturertData from "./strukturert-data"

export type Ledd = { navn: string; sti: string }

// Veien fra plantebiblioteket ned til siden man står på. Det siste leddet er siden selv og er ingen lenke.
// Søkemotorene får den samme veien som BreadcrumbList.
export default function Brodsmuler({ ledd }: { ledd: Ledd[] }) {
  const t = useTranslations("bibliotek")
  return (
    <>
      <nav className="bib-smuler" aria-label={t("smuler")}>
        <ol>
          {ledd.map((del, i) => (
            <li key={del.sti}>
              {i < ledd.length - 1 ? (
                <Link href={del.sti}>{del.navn}</Link>
              ) : (
                <span aria-current="page">{del.navn}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <StrukturertData
        data={{
          "@type": "BreadcrumbList",
          itemListElement: ledd.map((del, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: del.navn,
            item: absolutt(del.sti),
          })),
        }}
      />
    </>
  )
}
