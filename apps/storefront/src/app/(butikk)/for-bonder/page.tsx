import { hentBonder } from "@lib/bk/api"
import { sidedata } from "@lib/bk/nettsted"
import { erProvebonde } from "@lib/bk/prove"
import Arrangementer from "@modules/bk/forbonder/arrangementer"
import Assistent from "@modules/bk/forbonder/assistent"
import Butikken from "@modules/bk/forbonder/butikken"
import Forhandlere from "@modules/bk/forbonder/forhandlere"
import KomIGang from "@modules/bk/forbonder/kom-i-gang"
import Pitchskript from "@modules/bk/forbonder/pitchskript"
import Pluggsalg from "@modules/bk/forbonder/pluggsalg"
import Synlighet from "@modules/bk/forbonder/synlighet"
import Landingsbunn from "@modules/bk/landing/bunn"
import Kapittellinje from "@modules/bk/landing/kapittellinje"
import Landingskript from "@modules/bk/landing/landingskript"
import { JORDET } from "@modules/bk/landing/jordet"
import { Svevhode, Svevtopp } from "@modules/bk/landing/svev"
import { Bondebryter, Bondeknapp } from "@modules/bk/landing/tmp-bondevei"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import "styles/landing.css"
import "styles/for-bonder.css"
import "styles/svev.css"

// FOR BØNDER: /for-bonder, pitchen til blomsterbønder. Fra design/runde13/anbefalt/index.html (det som har
// data-les="bonde" og data-pitch), med samme klassenavn. Seks nummererte seksjoner: hva som er tungvint i dag, hva
// bonden får, og et bilde av det. Prisene står på /priser.
//
// Åpningen er den samme som på forsiden, toppen «Svev» (landing/svev.tsx, Svev 5: «Bruk samme hero som for
// hagekundene»), med «blomstene» i kursiv. Rett under står kapittellinjen, sidens egen innholdsliste.
//
// Det som ser ut som data, er data: finnes det en godkjent bonde, står siden hennes i vinduet i 01 og bildet hennes i
// 02. Ellers står et eksempel merket «Eksempel». Tallene i søylene, samtalen og ukelisten er eksempler og merket slik.

const KAPITLER = ["butikken", "synlighet", "pluggsalg", "arrangementer", "assistent", "forhandlere", "kom-i-gang"] as const

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("forbonder.meta")
  return sidedata({ tittel: t("tittel"), beskrivelse: t("beskrivelse"), sti: "/for-bonder", bilde: null })
}

// MIDLERTIDIG: ?tegn=a til f velger mellom forslagene til tegninger i toppen, og ?vei=a til d mellom forslagene til
// veien over til forsiden (design/runde23/), til Marte har valgt.
export default async function ForBonder({ searchParams }: { searchParams: Promise<{ tegn?: string; vei?: string }> }) {
  const [bonder, t, topp, { tegn, vei }] = await Promise.all([
    hentBonder(),
    getTranslations("forbonder.kapitler"),
    getTranslations("landing.topp.bonde"),
    searchParams,
  ])
  // Bonden som vises: den med et åpent dropp og bilde først, fordi den har mest å vise. En prøvebonde
  // (lib/bk/prove.ts) vises ikke som en ekte bonde: er hun den eneste, står eksemplet.
  const bonde =
    bonder
      .filter((ett) => !erProvebonde(ett.handle))
      .sort((a, b) => Number(!!b.dropp) * 2 + Number(!!b.bilde) - (Number(!!a.dropp) * 2 + Number(!!a.bilde)))[0] ?? null

  return (
    <div className="landing">
      <Svevhode hopp="#kapitler" aktiv="forBonder" />
      <main className="pitch">
        <Svevtopp
          over={topp("over")}
          tittel={topp.rich("tittel", { k: (del) => <em>{del}</em> })}
          intro={topp("tekst")}
          knapp={{ tekst: topp("knapp"), href: "#butikken", pil: "↓" }}
          tegninger={JORDET[tegn ?? ""] ?? JORDET.a}
          bryter={vei === "a" ? <Bondebryter side="bonde" /> : null}
        />
        <Kapittellinje kapitler={KAPITLER.map((id) => ({ id, navn: t(id) }))} />
        <Butikken bonde={bonde} />
        <Synlighet bonde={bonde} />
        <Pluggsalg />
        <Arrangementer />
        <Assistent />
        <Forhandlere />
        <KomIGang />
      </main>
      <Landingsbunn />
      {vei === "b" || vei === "c" || vei === "d" ? <Bondeknapp side="bonde" utgave={vei} /> : null}
      <Landingskript />
      <Pitchskript />
    </div>
  )
}
