import { hentSortforslag } from "@lib/bk/api"
import Sortoversikt from "@modules/bk/bonde/sortoversikt"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Metadata } from "next"

export const metadata: Metadata = { title: "Sorter" }

// Sortene bonden har foreslått til plantebiblioteket, og veien til å foreslå en ny.
export default async function Sorter() {
  await krevBonde("/bonde/sorter")
  const sortforslag = await hentSortforslag()
  return <Sortoversikt forslag={sortforslag?.forslag ?? []} arter={sortforslag?.arter ?? []} />
}
