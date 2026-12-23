import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { butikkadresse } from "../../../../lib/folging"
import { lesOrdre } from "../../../../lib/kassevisning"
import { avnokkelStemmer, idFraAvnokkel } from "../../../../lib/kjopervarsel"
import { settDroppvarselWorkflow } from "../../../../workflows/ordre/kjopervarsel"

// SLÅ AV E-POST OM DROPPET, for kjøperne (src/lib/kjopervarsel.ts, avmeldingForKjoper). Lenken står nederst i
// e-postene til dem som har bestilt, og i List-Unsubscribe. Som /varsler/av: ikke under /store, fordi e-postprogrammet
// ikke har nøkkelen /store krever.

// ETT TRYKK FRA E-POSTPROGRAMMET (RFC 8058): POST med «List-Unsubscribe=One-Click». Slår av, og tåler å bli kalt flere
// ganger. Svaret er 200 også når nøkkelen er feil, så lenken ikke kan brukes til å finne bestillinger.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const nokkel = req.params.nokkel
  const ordre = await lesOrdre(req.scope, idFraAvnokkel(nokkel))
  if (ordre && avnokkelStemmer(nokkel, ordre)) {
    await settDroppvarselWorkflow(req.scope).run({ input: { order_id: ordre.id, avnokkel: nokkel, pa: false } })
  }
  res.status(200).json({ ok: true })
}

// Åpnes lenken i en nettleser, går hun til kvitteringen, der knappen «Slå av» står. Siden slår ikke av når den åpnes,
// fordi lenkeskannere åpner lenker i e-post. Lenken til kvitteringen har nøkkelen fra e-posten, som knappen trenger.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const nokkel = req.params.nokkel
  const ordre = await lesOrdre(req.scope, idFraAvnokkel(nokkel))
  const butikk = butikkadresse(req.scope)
  if (!ordre?.nokkel || !avnokkelStemmer(nokkel, ordre)) {
    res.redirect(303, `${butikk}/`)
    return
  }
  res.redirect(
    303,
    `${butikk}/bestilling/${encodeURIComponent(ordre.id)}?nokkel=${encodeURIComponent(ordre.nokkel)}#varsel`
  )
}
