import "server-only"

// PRØVEBØNDER (Svev, 2026-12-29): bønder som bare finnes for å prøve butikken, som «Testgården» med «Prøvedropp».
// Det de har, er ikke salg: droppene deres teller ikke som åpne, sortene deres står ikke som «kan bestilles», og de
// vises for seg, merket som prøve. Uten dette sendte «Se åpne dropp» på forsiden kunden til et prøvedropp.
//
// Listen er handlene til prøvebøndene, skilt med komma, i miljøvariabelen BK_PROVEBONDER (se .env.template).
// Variabelen leses bare på serveren. En komponent i nettleseren får svaret som en egenskap.
//
// Kjent tak: listen står i butikkens miljø, ikke i Medusa. Medusa vet derfor ikke hvem som er prøve, og e-postene
// derfra (varsel om at et dropp har åpnet, nyhetsbrevet) skiller ikke ut prøvedropp. Neste steg er et felt på bonden
// i bondemodulen, satt av administrator, som både butikken og utsendingene leser.
const HANDLER = new Set(
  (process.env.BK_PROVEBONDER ?? "")
    .split(",")
    .map((handle) => handle.trim())
    .filter(Boolean)
)

export const erProvebonde = (handle: string | null | undefined) => !!handle && HANDLER.has(handle)

// Et dropp er en prøve når bonden som eier det, er det. Medbøndene avgjør ikke.
export const erProvedropp = (dropp: { bonde: { handle: string } | null }) => erProvebonde(dropp.bonde?.handle)

// Deler en liste i det som er ekte og det som er prøve, i samme rekkefølge.
export const delProve = <T,>(liste: T[], erProve: (ett: T) => boolean) => ({
  ekte: liste.filter((ett) => !erProve(ett)),
  prove: liste.filter(erProve),
})
