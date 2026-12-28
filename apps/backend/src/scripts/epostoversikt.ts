import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { scener as bestilling } from "./epostoversikt/bestilling"
import { scener as bonde } from "./epostoversikt/bonde"
import type { Fanget, Hjelp, Scene } from "./epostoversikt/felles"
import { scener as folgere } from "./epostoversikt/folgere"
import { scener as konto } from "./epostoversikt/konto"
import { scener as pamelding } from "./epostoversikt/pamelding"

// E-POSTOVERSIKTEN: tegner hver e-post butikken kan sende, med den ekte koden og testdata, og legger dem i
// design/epostoversikt/. Siden design/epostoversikt/index.html viser dem (http://localhost:4173/epostoversikt/).
// Ingenting sendes: e-postene fanges idet de gis til varslene, før Resend.
//
// Kjøres mot en kopi av en testdatabase, aldri mot drift. Navnet på databasen må inneholde «epost»:
//   DATABASE_URL=…/blomsterkollektivet_epost pnpm exec medusa exec ./src/scripts/epostoversikt.ts
// EPOSTOVERSIKT_BARE=bestilling,konto tegner bare de bolkene, og lar resten ligge.
const BOLKER: Record<string, Scene[]> = { bestilling, pamelding, konto, folgere, bonde }

const UT = path.resolve(process.cwd(), "../../design/epostoversikt")

// Teksten innboksen viser etter emnet (dokument i src/lib/epost/oppsett.ts). Fyllet etter den tas bort.
const forhandstekst = (html: string) =>
  (html.match(/<div style="display:none[^"]*">([^<]*)<\/div>/)?.[1] ?? "")
    .replace(/(&#8199;|&#847;|\u2007|\u034f)/g, "")
    .trim()

export default async function epostoversikt({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const database = (process.env.DATABASE_URL ?? "").split("/").pop() ?? ""
  if (!database.includes("epost") || process.env.RESEND_API_KEY || process.env.NODE_ENV === "production") {
    throw new Error("Oversikten kjøres bare mot en kopi (databasenavn med «epost»), uten RESEND_API_KEY og ikke i drift.")
  }

  // Adressen uten svar, som i drift. Lokalt er den ikke satt, og da ville e-postene som ikke tar imot svar, sett ut
  // som om svar går til oss. Bare i denne prosessen.
  process.env.EPOST_INGEN_SVAR ||= "Blomsterkollektivet <ikke-svar@blomsterkollektivet.no>"

  // Varslene er én tjeneste for hele prosessen, så dette fanger også det abonnenter og arbeidsflyter sender.
  const fanget: Fanget[] = []
  const varsler = container.resolve(Modules.NOTIFICATION) as unknown as {
    createNotifications: (inn: Record<string, any>) => Promise<unknown>
  }
  varsler.createNotifications = async (inn) => {
    if (inn.channel === "email") {
      const ekstra = inn.provider_data ?? {}
      fanget.push({
        mal: inn.template,
        til: inn.to,
        ingenSvar: !!inn.from,
        avsendernavn: ekstra.avsendernavn ?? null,
        emne: inn.content?.subject ?? "",
        html: inn.content?.html ?? "",
        tekst: inn.content?.text ?? null,
        headers: ekstra.headers ?? null,
      })
    }
    return { id: "fanget" }
  }

  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const bare = (process.env.EPOSTOVERSIKT_BARE ?? "").split(",").map((b) => b.trim()).filter(Boolean)
  await mkdir(path.join(UT, "eposter"), { recursive: true })
  await mkdir(path.join(UT, "data"), { recursive: true })

  for (const [bolk, scener] of Object.entries(BOLKER)) {
    if (bare.length && !bare.includes(bolk)) {
      continue
    }
    const rader: Record<string, unknown>[] = []
    for (const scene of scener) {
      const start = fanget.length
      const mine = () => fanget.slice(start).filter((e) => !scene.mal || e.mal === scene.mal)
      const hjelp: Hjelp = {
        fanget: mine,
        vent: async (antall = 1, ms = 5000) => {
          const slutt = Date.now() + ms
          while (mine().length < antall && Date.now() < slutt) {
            await new Promise((ferdig) => setTimeout(ferdig, 50))
          }
        },
        sql: async (sporring, verdier = []) => (await pg.raw(sporring, verdier as any[])).rows,
      }
      let feil: string | null = null
      try {
        await scene.kjor(container, hjelp)
      } catch (e) {
        feil = e instanceof Error ? e.message : String(e)
      }
      // Samme e-post til flere mottakere vises én gang.
      const unike = mine().filter((e, i, alle) => alle.findIndex((a) => a.html === e.html) === i)
      if (!unike.length && !feil) {
        feil = "Scenen sendte ingen e-post."
      }
      const eposter: Record<string, unknown>[] = []
      for (const [i, e] of unike.entries()) {
        const navn = unike.length > 1 ? `${scene.id}-${i + 1}` : scene.id
        await writeFile(path.join(UT, "eposter", `${navn}.html`), e.html)
        await writeFile(path.join(UT, "eposter", `${navn}.txt`), e.tekst ?? "")
        eposter.push({
          side: `eposter/${navn}.html`,
          tekstfil: e.tekst ? `eposter/${navn}.txt` : null,
          mal: e.mal,
          emne: e.emne,
          forhandstekst: forhandstekst(e.html),
          avsendernavn: e.avsendernavn ?? "Blomsterkollektivet",
          svar: e.ingenSvar ? "ingen" : "oss",
          avmelding: !!e.headers?.["List-Unsubscribe"],
        })
      }
      rader.push({ id: scene.id, navn: scene.navn, gruppe: scene.gruppe, nar: scene.nar, fil: scene.fil, feil, eposter })
      logger.info(`${scene.id}: ${feil ?? `${eposter.length} e-post(er)`}`)
    }
    await writeFile(path.join(UT, "data", `${bolk}.json`), JSON.stringify(rader, null, 2))
  }
  logger.info(`Skrevet til ${UT}`)
}
