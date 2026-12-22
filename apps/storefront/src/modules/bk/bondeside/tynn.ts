import type { BondesideOffentlig } from "@lib/bk/api"
import type { Del } from "@lib/bk/bondeside-typer"

// TYNNE SIDER holdes ute av søk (docs/sidekart.md, «Søkemotorer og KI-tjenester»): en godkjent bonde uten tekst og
// uten dropp får «noindex, follow» til hun har fylt ut noe. Lenkene på siden følges fortsatt.
//
// Regelen: siden har innhold når minst én av disse står på den:
//   - et dropp (de samme droppene som forsiden viser),
//   - en hendelse i «Det som skjer»,
//   - en omtale fra en kunde,
//   - tekst hun har skrevet selv: ingressen i toppen (eller omtalen fra profilen, som står der når ingressen er tom),
//     sitatet eller teksten om gården, teksten til et tilbud som er slått på, eller et eget spørsmål med svar.
// En del hun har skjult, teller ikke. Bilder alene teller ikke: søkemotorene trenger tekst for å forstå siden, og
// et bilde uten tekst er like tynt for dem. Navnet, stedet og tittelen står på alle sider og teller heller ikke.
// Sidekartet (app/sitemap.ts) tar bare med bønder som har et dropp i butikken, og de har alltid innhold etter regelen.
export function erTynnSide(bonde: BondesideOffentlig) {
  const { side } = bonde
  const synlig = (del: Del) => !side.deler.skjult.includes(del)
  const harTekst =
    !!(side.topp.ingress.trim() || bonde.omtale?.trim()) ||
    (synlig("om") && !!(side.om.sitat.trim() || side.om.tekst.trim())) ||
    (synlig("tilbud") && side.tilbud.some((tilbud) => tilbud.pa && tilbud.tekst.trim())) ||
    (synlig("sporsmal") && side.sporsmal.egne.some((sp) => sp.sp.trim() && sp.svar.trim()))
  const harHendelser = synlig("skjer") && bonde.hendelser.length > 0
  return !(harTekst || harHendelser || bonde.dropp.length > 0 || bonde.omtaler.antall > 0)
}
