import Vurderingsramme from "@modules/bk/vurdering/ramme"
import { getTranslations } from "next-intl/server"

// Lenken stemmer ikke. Svaret er 404, med forklaringen på språket hun leser.
export default async function FantIkkeVurdering() {
  const t = await getTranslations("vurdering.fantIkke")
  return (
    <Vurderingsramme bonde={null} tilbake={null}>
      <div className="avboks">
        <h1>{t("tittel")}</h1>
        <p>{t("tekst")}</p>
      </div>
    </Vurderingsramme>
  )
}
