import { Bilde } from "@lib/bk/typer"
import { useTranslations } from "next-intl"

// Eieren krever at hvert bilde som vises, krediteres når vi vet hvem som tok det, og at bilder laget med KI merkes synlig.
// Har bildene samme kreditering, står den én gang. Ellers står den for hvert bilde, med hva bildet viser foran.
export default function Kreditering({
  bilder,
}: {
  bilder: { bilde: Pick<Bilde, "kreditering" | "ki_generert">; hva: string }[]
}) {
  const t = useTranslations("bibliotek")
  const linjer = bilder
    .map(({ bilde, hva }) => ({ hva, foto: bilde.kreditering, ki: bilde.ki_generert }))
    .filter((linje) => linje.foto || linje.ki)
  if (!linjer.length) {
    return null
  }
  const like =
    linjer.length === bilder.length && linjer.every((linje) => linje.foto === linjer[0].foto && linje.ki === linjer[0].ki)
  return (
    <p className="bib-kreditt">
      {(like ? [{ ...linjer[0], hva: null }] : linjer).map((linje, i) => (
        <span key={i}>
          {linje.hva && t("kreditt.hva", { hva: linje.hva })}
          {linje.foto && t("kreditt.foto", { navn: linje.foto })}
          {linje.foto && linje.ki && " "}
          {linje.ki && <span className="bib-ki">{t("kreditt.ki")}</span>}
        </span>
      ))}
    </p>
  )
}
