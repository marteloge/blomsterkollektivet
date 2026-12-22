import { getRequestConfig } from "next-intl/server"
import { cookies, headers } from "next/headers"
import { erSprak, Sprak, SPRAKKAPSEL, sprakFraVert, STANDARDSPRAK } from "./sprak"
import { meldinger } from "./meldinger"

// Språket for hver forespørsel: kundens eget valg (informasjonskapselen), ellers domenet.
export const finnSprak = async (): Promise<Sprak> => {
  const valgt = (await cookies()).get(SPRAKKAPSEL)?.value
  if (erSprak(valgt)) {
    return valgt
  }
  return sprakFraVert((await headers()).get("host"))
}

export default getRequestConfig(async () => {
  const locale = await finnSprak()
  return {
    locale,
    messages: await meldinger(locale),
    timeZone: "Europe/Oslo",
    // En tekst som mangler på et språk, faller tilbake til norsk i meldinger(). Mangler den også på norsk, er det en feil
    // i koden, og nøkkelen vises, så den blir oppdaget.
    getMessageFallback: ({ namespace, key }) => [namespace, key].filter(Boolean).join("."),
    onError: (feil) => {
      if (feil.code !== "MISSING_MESSAGE" || locale === STANDARDSPRAK) {
        console.error(feil)
      }
    },
  }
})
