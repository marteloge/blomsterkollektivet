import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateStoresWorkflow } from "@medusajs/medusa/core-flows"

// Språkene butikken kan vises på. Norsk er grunnspråket: tekstene i plantebiblioteket står på norsk, og en tekst
// uten oversettelse vises på norsk. De andre språkene får tekst når noen oversetter i Medusa-admin
// (Innstillinger > Oversettelser). Butikken ber om et språk med ?locale=sv-SE eller headeren x-medusa-locale.
//
// Medusa 2.25 har ikke noe standardspråk på butikken, bare en liste over språk den støtter. Norsk står først.
// Kjøres én gang av «medusa db:migrate», men tåler å kjøres igjen: bare det som mangler, legges til.
const SPRAK = [
  { code: "nb-NO", name: "Norwegian Bokmål (Norway)" },
  { code: "sv-SE", name: "Swedish (Sweden)" },
  { code: "da-DK", name: "Danish (Denmark)" },
  { code: "en-GB", name: "English (United Kingdom)" },
]

export default async function sprakIButikken({ container }: { container: MedusaContainer }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const oversettelser = container.resolve(Modules.TRANSLATION)

  // Medusa legger inn de vanlige språkene når serveren starter. Dette sørger for at våre fire finnes uansett.
  const finnes = new Set(
    (await oversettelser.listLocales({ code: SPRAK.map((sprak) => sprak.code) })).map((locale) => locale.code)
  )
  const mangler = SPRAK.filter((sprak) => !finnes.has(sprak.code))
  if (mangler.length) {
    await oversettelser.createLocales(mangler)
  }

  const { data: butikker } = await query.graph({ entity: "store", fields: ["id", "supported_locales.locale_code"] })
  for (const butikk of butikker) {
    const har = (butikk.supported_locales ?? []).flatMap((locale) => (locale ? [locale.locale_code] : []))
    const koder = SPRAK.map((sprak) => sprak.code)
    if (koder.every((code) => har.includes(code))) {
      continue
    }
    // Listen erstatter den som står, så språkene butikken alt har, er med etter våre.
    const alle = [...koder, ...har.filter((code) => !koder.includes(code))]
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: butikk.id },
        update: { supported_locales: alle.map((locale_code) => ({ locale_code })) },
      },
    })
  }

  logger.info(`Butikken støtter ${SPRAK.map((sprak) => sprak.code).join(", ")}. Norsk er grunnspråket.`)
}
