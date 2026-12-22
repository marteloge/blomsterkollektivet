import { redirect } from "next/navigation"

// Forespørslene er flyttet inn i innboksen. Gamle lenker (e-poster, bokmerker) sendes dit.
export default function Foresporsler() {
  redirect("/admin/innboks?type=foresporsel")
}
