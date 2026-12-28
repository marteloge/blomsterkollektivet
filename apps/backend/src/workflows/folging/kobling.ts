import { MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, createWorkflow, StepResponse, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { butikkadresse, KOBLING_VARER, koblingslenke, koblingStemmer } from "../../lib/folging"
import { feil, tekst, type Sprak } from "../../lib/tekster"
import { beskjed } from "../../lib/epost/oppsett"
import { KOLLEKTIVET } from "../../lib/epost/tema"
import {
  fjernKundelenke,
  finnAbonnent,
  folgingene,
  kobleKunde,
  lagAbonnent,
  lesKunde,
} from "./felles"

// KOBLE VARSLENE TIL KONTOEN. Medusa sjekker ikke adressen når en konto lages, så en konto får ikke se eller endre
// varslene til adressen sin før den har bevist at adressen er hennes: ved innlogging med Google eller lenke på e-post,
// eller med lenken i e-posten «Koble varslene til kontoen din». Lenken krever et trykk på en knapp i butikken (POST),
// så et e-postprogram som henter lenken på forhånd, ikke kobler noe. Den virker i to døgn, og en ny lenke gjør de
// gamle ugyldige.

type SendInn = { kunde_id: string; sprak: Sprak; tving: boolean }
type Koblingsangre =
  | { slett: string }
  | { id: string; epost: string; sendt_at: Date; bekreftet_at: Date | null }
  | null

// Sender lenken. Uten tving sendes den bare når ingen gyldig lenke er sendt til den adressen før (første gang hun
// åpner /konto/varsler). Med tving («Send på nytt») sendes en ny. Gir når den sist ble sendt.
const sendKoblingStep = createStep(
  "send-kobling",
  async ({ kunde_id, sprak, tving }: SendInn, { container }) => {
    const tjeneste = folgingene(container)
    const kunde = await lesKunde(container, kunde_id)
    const epost = kunde.email.toLowerCase()
    const [finnes] = await tjeneste.listKontokoblings({ kunde_id }, { take: 1 })
    const gyldig =
      finnes && finnes.epost === epost && Date.now() - new Date(finnes.sendt_at).getTime() < KOBLING_VARER
    if (gyldig && !tving) {
      return new StepResponse({ epost, sendt_at: new Date(finnes.sendt_at), sendt: false }, null as Koblingsangre)
    }
    const sendt_at = new Date()
    const kobling = finnes
      ? await tjeneste.updateKontokoblings({ id: finnes.id, epost, sendt_at, bekreftet_at: null })
      : await tjeneste.createKontokoblings({ kunde_id, epost, sendt_at })
    const href = `${butikkadresse(container)}/varsler/koble/${koblingslenke(container, kobling)}`
    const emne = tekst(sprak, "epost.koble.emne")
    const innhold = beskjed(KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [tekst(sprak, "epost.koble.tekst")],
      knapp: { href, tekst: tekst(sprak, "epost.koble.lenke") },
      fordi: [tekst(sprak, "epost.koble.ikkeDeg")],
    })
    // Går den ikke, rulles koblingen tilbake (under), så hun kan prøve igjen.
    await container.resolve(Modules.NOTIFICATION).createNotifications({
      to: epost,
      channel: "email",
      template: "folging.kobling",
      content: { subject: emne, html: innhold.html, text: innhold.tekst },
      // Lokalt skrives e-posten i loggen. Lenken står i data, så den kan prøves der.
      data: (process.env.NODE_ENV || "development") === "development" ? { emne, lenke: href, tekst: innhold.tekst } : {},
    })
    return new StepResponse(
      { epost, sendt_at, sendt: true },
      (finnes
        ? { id: finnes.id, epost: finnes.epost, sendt_at: finnes.sendt_at, bekreftet_at: finnes.bekreftet_at }
        : { slett: kobling.id }) as Koblingsangre
    )
  },
  async (forrige, { container }) => {
    if (!forrige) {
      return
    }
    const tjeneste = folgingene(container)
    if ("slett" in forrige) {
      await tjeneste.deleteKontokoblings(forrige.slett)
    } else {
      await tjeneste.updateKontokoblings(forrige)
    }
  }
)

export const sendKoblingWorkflow = createWorkflow("send-kobling", function (inn: SendInn) {
  return new WorkflowResponse(sendKoblingStep(inn))
})

// Hun trykket på knappen fra lenken. Kontoen må fortsatt ha den adressen lenken ble sendt til. Finnes ingen abonnent
// med adressen, lages den, så innstillingene virker med en gang. Å trykke igjen gjør ingenting.
const bekreftKoblingStep = createStep(
  "bekreft-kobling",
  async ({ lenke, sprak }: { lenke: string; sprak: Sprak }, { container }) => {
    const tjeneste = folgingene(container)
    const [kobling] = await tjeneste.listKontokoblings({ id: lenke.split(".")[0] ?? "" }, { take: 1 })
    if (!kobling || !koblingStemmer(container, lenke, kobling)) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.koblingLenke")
    }
    const kunde = await lesKunde(container, kobling.kunde_id)
    if (kunde.email.toLowerCase() !== kobling.epost) {
      throw feil(MedusaError.Types.NOT_FOUND, "feil.folg.koblingLenke")
    }
    if (kunde.abonnent?.id) {
      return new StepResponse({ koblet: true }, null)
    }
    let abonnent = await finnAbonnent(tjeneste, kobling.epost)
    let ny: string | null = null
    if (!abonnent) {
      const laget = await lagAbonnent(tjeneste, kobling.epost, sprak)
      abonnent = laget.abonnent
      ny = laget.ny ? abonnent.id : null
    }
    // Er adressen allerede koblet til en annen konto (som også har bevist den), blir den stående der.
    if (!(await kobleKunde(container, abonnent.id, kunde.id))) {
      throw feil(MedusaError.Types.NOT_ALLOWED, "feil.folg.koblet")
    }
    await tjeneste.updateKontokoblings({ id: kobling.id, bekreftet_at: new Date() })
    return new StepResponse({ koblet: true }, { kobling: kobling.id, abonnent_id: abonnent.id, kunde_id: kunde.id, ny })
  },
  async (angre, { container }) => {
    if (!angre) {
      return
    }
    const tjeneste = folgingene(container)
    await fjernKundelenke(container, angre.abonnent_id, angre.kunde_id)
    await tjeneste.updateKontokoblings({ id: angre.kobling, bekreftet_at: null })
    if (angre.ny) {
      await tjeneste.deleteAbonnents(angre.ny)
    }
  }
)

export const bekreftKoblingWorkflow = createWorkflow(
  "bekreft-kobling",
  function (inn: { lenke: string; sprak: Sprak }) {
    return new WorkflowResponse(bekreftKoblingStep(inn))
  }
)
