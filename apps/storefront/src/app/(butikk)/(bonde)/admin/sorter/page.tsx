import { hentSortforslag } from "@lib/bk/api"
import Sortoversikt from "@modules/bk/bonde/sortoversikt"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("sorter") }
}

// Sortene bonden har foreslått til plantebiblioteket, og veien til å foreslå en ny.
export default async function Sorter() {
  await krevBonde("/admin/sorter")
  const sortforslag = await hentSortforslag()
  return <Sortoversikt forslag={sortforslag?.forslag ?? []} arter={sortforslag?.arter ?? []} />
}
