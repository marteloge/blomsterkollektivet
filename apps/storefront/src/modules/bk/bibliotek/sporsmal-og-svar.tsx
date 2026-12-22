import { useTranslations } from "next-intl"
import { Sporsmal } from "./sporsmal"
import StrukturertData from "./strukturert-data"

// Spørsmålene står synlig på siden, og de samme står som FAQPage i de strukturerte dataene.
// Med færre enn to spørsmål er det ingen seksjon å ha.
export default function SporsmalOgSvar({ par }: { par: Sporsmal[] }) {
  const t = useTranslations("bibliotek")
  if (par.length < 2) {
    return null
  }
  return (
    <section className="bib-blokk bib-faq" aria-labelledby="bib-faq">
      <h2 id="bib-faq">{t("faq.tittel")}</h2>
      <div className="bib-sporsmal">
        {par.map(({ sporsmal, svar }) => (
          <div key={sporsmal}>
            <h3>{sporsmal}</h3>
            <p>{svar}</p>
          </div>
        ))}
      </div>
      <StrukturertData
        data={{
          "@type": "FAQPage",
          mainEntity: par.map(({ sporsmal, svar }) => ({
            "@type": "Question",
            name: sporsmal,
            acceptedAnswer: { "@type": "Answer", text: svar },
          })),
        }}
      />
    </section>
  )
}
