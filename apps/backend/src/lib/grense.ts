import { createHash, timingSafeEqual } from "node:crypto"
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { feil, type Nokkel, oversettFeil } from "./tekster"

// GRENSE PER AVSENDER: hvor mange forespørsler samme sted kan sende i et tidsrom. Telleren ligger i minnet til denne
// prosessen. Det holder lokalt og med én server. I drift, med flere prosesser, må den ligge i Redis (samme tjeneste
// som hurtigbufferen), ellers teller hver prosess for seg og tømmes ved omstart.
export function lagGrense(antall: number, vindu: number) {
  const grense = lagGrenseMedVentetid(antall, vindu)
  return (nokkel: string) => grense(nokkel) === 0
}

// Avsendere som er borte, ryddes bort hvert RYDD_HVERT. kall, ikke ved hvert kall: en gjennomgang er like lang som
// kartet. Kartet har dessuten et tak. Kommer det flere avsendere enn taket innenfor ett vindu (mange adresser på
// kort tid), kastes de som har vært stille lengst, ned til 90 % av taket, så neste kall ikke må rydde igjen. Da kan
// en av dem slippe gjennom før vinduet er over. Det er prisen for at minnet ikke vokser uten grense. Med Redis i drift
// er taket der i stedet.
const RYDD_HVERT = 1000
const MAKS_AVSENDERE = 10_000

// Som lagGrense, men gir hvor mange millisekunder avsenderen må vente før neste forespørsel slipper gjennom, og 0
// når denne slapp gjennom. Brukes til Retry-After (API-et for bøndene, src/lib/bondeapi.ts).
export function lagGrenseMedVentetid(antall: number, vindu: number) {
  // Rekkefølgen i kartet er når avsenderen sist sendte noe: hver ny tid flytter henne bakerst.
  const sendt = new Map<string, number[]>()
  let kall = 0
  return (nokkel: string) => {
    const na = Date.now()
    kall += 1
    if (kall % RYDD_HVERT === 0 || sendt.size >= MAKS_AVSENDERE) {
      for (const [annen, tider] of sendt) {
        if (na - tider[tider.length - 1] >= vindu) {
          sendt.delete(annen)
        }
      }
      for (const annen of sendt.keys()) {
        if (sendt.size < MAKS_AVSENDERE * 0.9) {
          break
        }
        sendt.delete(annen)
      }
    }
    const siste = (sendt.get(nokkel) ?? []).filter((tid) => na - tid < vindu)
    if (siste.length >= antall) {
      sendt.set(nokkel, siste)
      // Den eldste i vinduet går ut først. Da er det plass igjen.
      return Math.max(1, siste[0] + vindu - na)
    }
    sendt.delete(nokkel)
    sendt.set(nokkel, [...siste, na])
    return 0
  }
}

// AVSENDEREN. Kall fra butikken går fra butikkens tjener, så butikken sender den besøkendes adresse i
// x-bk-klient-ip. Den stoles bare på når kallet også har x-bk-intern med hemmeligheten BUTIKK_INTERN_NOKKEL (minst
// 32 tegn), som bare butikken har. Ellers er avsenderen adressen kallet kom fra (req.ip). Hemmeligheten sammenlignes
// som SHA-256, i konstant tid og uten å røpe lengden.
const sha = (verdi: string) => createHash("sha256").update(verdi).digest()

function fraButikken(req: MedusaRequest) {
  const hemmelig = process.env.BUTIKK_INTERN_NOKKEL ?? ""
  const sendt = req.get("x-bk-intern")
  return hemmelig.length >= 32 && !!sendt && timingSafeEqual(sha(sendt), sha(hemmelig))
}

// En IPv6-adresse teller som hele /64-nettet den er i: én tilkobling har som regel et helt /64, og kan bytte adresse
// innenfor det for hver forespørsel. IPv4 (også skrevet som ::ffff:1.2.3.4) er adressen som før.
export function nettverk(adresse: string) {
  const ip = adresse.trim().replace(/^\[|\]$/g, "").split("%")[0]
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i)
  if (v4) {
    return v4[1]
  }
  if (!ip.includes(":")) {
    return ip
  }
  const [venstre, hoyre = ""] = ip.toLowerCase().split("::")
  const v = venstre ? venstre.split(":") : []
  const h = hoyre ? hoyre.split(":") : []
  const grupper = ip.includes("::") ? [...v, ...Array(Math.max(0, 8 - v.length - h.length)).fill("0"), ...h] : v
  return `${grupper
    .slice(0, 4)
    .map((g) => (Number.parseInt(g || "0", 16) || 0).toString(16))
    .join(":")}::/64`
}

export const avsender = (req: MedusaRequest) =>
  nettverk((fraButikken(req) && req.get("x-bk-klient-ip")?.trim()) || req.ip || "ukjent")

// 429 har ingen egen type i Medusa. Svaret lages derfor her, oversatt som de andre feilene.
export function svarForMange(req: MedusaRequest, res: MedusaResponse, nokkel: Nokkel) {
  const { message } = oversettFeil(feil("too_many_requests", nokkel), req.locale)
  res.status(429).json({ type: "too_many_requests", message })
}
