import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { absolutt, NETTSTED } from "./nettsted"

// DELINGSBILDENE (og:image) for bondens side og droppet: det folk ser når lenken limes inn i en melding
// (docs/sidekart.md, «Søkemotorer og KI-tjenester»). Lages av opengraph-image.tsx med ImageResponse, i oppsettet fra
// Del-boksen på bondens side (design/blaatrykk/bonde.html, docs/design.md «Del-boksen»): bildet til venstre, og til
// høyre Blomsterkollektivet, navnet, en linje under og lappen («Åpent dropp: Scoop»).

export const STORRELSE = { width: 1200, height: 630 }
const BILDEBREDDE = 571

// Butikkens farger (styles/blaatrykk.css). Bondens side bruker hennes egne.
export const FARGER = { bunn: "#FFEDE0", kort: "#FFFFFF", tittel: "#5E1A2B", blekk: "#000000" }

// Skriftene ligger i assets/skrift: Gloock og Manrope fra Fontsource (latin, WOFF, SIL Open Font License), de samme
// som next/font gir siden. ImageResponse kan ikke lese WOFF2, som next/font laster ned, og skal ikke hente noe fra
// nettet. Latin-utvalget har æ, ø, å, ä og ö. Lest én gang per prosess.
type Skrift = { name: string; data: Buffer; weight: 400 | 500 | 700; style: "normal" }
let skrifter: Promise<Skrift[]> | undefined
const lesSkrifter = async (): Promise<Skrift[]> => {
  const mappe = join(process.cwd(), "assets/skrift")
  const [gloock, manrope500, manrope700] = await Promise.all(
    ["gloock-400.woff", "manrope-500.woff", "manrope-700.woff"].map((fil) => readFile(join(mappe, fil)))
  )
  return [
    { name: "Gloock", data: gloock, weight: 400, style: "normal" },
    { name: "Manrope", data: manrope500, weight: 500, style: "normal" },
    { name: "Manrope", data: manrope700, weight: 700, style: "normal" },
  ]
}
export const hentSkrifter = () => (skrifter ??= lesSkrifter())

// Et bilde som data-adresse, så ImageResponse ikke henter det selv. Null når det ikke kan hentes, eller når
// formatet ikke kan tegnes (ImageResponse tegner JPEG, PNG og GIF; WebP blir blankt). Da lages kortet uten bildet.
export async function hentBilde(url: string | null | undefined) {
  if (!url) {
    return null
  }
  try {
    const svar = await fetch(absolutt(url))
    const type = svar.headers.get("content-type")?.split(";")[0] ?? ""
    if (!svar.ok || !/^image\/(jpeg|png|gif)$/.test(type)) {
      return null
    }
    return `data:${type};base64,${Buffer.from(await svar.arrayBuffer()).toString("base64")}`
  } catch {
    return null
  }
}

// Fargen med gjennomsiktighet. ImageResponse kan ikke color-mix, som stilarket bruker til den dusere teksten.
const dus = (hex: string) => {
  const tall = Number.parseInt(hex.slice(1), 16)
  return `rgba(${(tall >> 16) & 255}, ${(tall >> 8) & 255}, ${tall & 255}, 0.68)`
}

type Kort = {
  farger: typeof FARGER
  // Data-adressen fra hentBilde, eller null: da står forbokstaven på en flate i tittelfargen.
  bilde: string | null
  fokus?: string | null
  forbokstav: string
  overskrift: string
  linje: string
  lapp: string | null
}

export async function lagDelingsbilde({ farger, bilde, fokus, forbokstav, overskrift, linje, lapp }: Kort) {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: farger.bunn, fontFamily: "Manrope" }}>
        {bilde ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bilde}
            alt=""
            width={BILDEBREDDE}
            height={STORRELSE.height}
            style={{ objectFit: "cover", objectPosition: fokus || "50% 50%" }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: BILDEBREDDE,
              height: STORRELSE.height,
              background: farger.tittel,
              color: farger.bunn,
              fontFamily: "Gloock",
              fontSize: 220,
            }}
          >
            {forbokstav}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "52px 60px 58px" }}>
          <span style={{ fontFamily: "Gloock", fontSize: 28, color: farger.tittel }}>{NETTSTED}</span>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
            <span
              style={{ fontFamily: "Gloock", fontSize: overskrift.length > 18 ? 64 : 82, lineHeight: 1, color: farger.tittel }}
            >
              {overskrift}
            </span>
            {linje && <span style={{ marginTop: 16, fontSize: 28, fontWeight: 500, color: dus(farger.blekk) }}>{linje}</span>}
            {lapp && (
              <span
                style={{
                  alignSelf: "flex-start",
                  marginTop: 30,
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: farger.kort,
                  color: farger.blekk,
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                {lapp}
              </span>
            )}
          </div>
        </div>
      </div>
    ),
    { ...STORRELSE, fonts: await hentSkrifter() }
  )
}
