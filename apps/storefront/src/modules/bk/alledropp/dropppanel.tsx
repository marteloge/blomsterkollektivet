import { droppadresse } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import { sendetid } from "@modules/bk/dropp/levering"
import { bondeneI, merkene, utsnitt } from "@modules/bk/felles/bondemerke"
import { kr, stor } from "@modules/bk/felles/format"
import { hodesider } from "./bukett"
import { droppord, Droppord, sluttsalg } from "./deler"
import Droppflis from "./droppflis"
import Hodesider from "./hodesider"
import { medLagretBrett } from "./lagret"
import "styles/dropppanel.css"

// DROPPANELET: ett dropp i full bredde, på «Alle dropp» og på forsiden. Forslag E i design/runde20 (Marte
// 2026-12-30). Til venstre står blomsterhodene som en bukett, sju om gangen, og man blar i resten (hodesider.tsx).
// Til høyre står bonden stort, med portrett og sted, så navnet på droppet som en liten linje, beskrivelsen,
// merkelappene bonden har skrevet selv, og fire fakta: fristen, sendingen, frakten og antall sorter. Ingen pris:
// den varierer for mye mellom sortene.
// Panelet måler seg selv (container i dropppanel.css). På mobil står bonden øverst, så hodene, så resten, alt
// midtstilt. Rekkefølgen her er den på mobil, og den tastatur og skjermleser får.
//
// Navnet på droppet er lenken, og den dekker panelet. Hodene er en egen lenke til samme sted, skjult for
// skjermlesere og tastatur, så de kan vise navnet sitt når man holder over dem, og så raden kan sveipes. Knappen er
// pynt, og teksten på den er lenkens beskrivelse. Navnene på sortene står også som skjult tekst.

type Props = {
  d: Droppkort
  ord: Droppord
  // Leseren har lagret et brett i droppet før det åpnet («Planlegg brettet»).
  lagret: boolean
  // Nivået på overskriften: 2 på «Alle dropp», 3 under en seksjonsoverskrift.
  niva?: 2 | 3
}

export default function Dropppanel({ d, ord, lagret, niva = 2 }: Props) {
  const { tk, tp, dato, format } = ord
  const apent = d.status === "apent"
  const href = droppadresse(d.bonde?.handle, d.handle)
  const bonder = bondeneI(d)
  const navnId = `panel-${d.handle}`
  const knappId = `panelknapp-${d.handle}`
  const Tittel = niva === 3 ? "h3" : "h2"

  // Bare sortene med bilde av hodet står i buketten. Har ingen bilde, står den blå tegningen av en plugg der.
  const sider = hodesider(
    d.hoder.flatMap((hode) => (hode.portrett ? [{ navn: hode.navn, serie: hode.serie, url: hode.portrett.url }] : []))
  )

  // Det som gjelder nå: fristen, sluttsalget eller åpningen. Før åpning står både dagen og klokkeslettet.
  const naa: [string, string] | null = sluttsalg(d)
    ? [tp("selgesTil"), dato(d.stenger_at!)]
    : apent
      ? d.frist_at
        ? [tp("frist"), dato(d.frist_at)]
        : null
      : d.apner_at
        ? [
            tp("apner"),
            format.dateTime(new Date(d.apner_at), {
              day: "numeric",
              month: "long",
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Europe/Oslo",
            }),
          ]
        : null
  // Sendetiden er bondens egne ord: som regel bare tiden («April 2027»), noen ganger en hel setning
  // (modules/bk/dropp/levering.ts). En hel setning står under «Levering», ikke etter «Sendes».
  const tid = sendetid(d.sendes, ord.sprak)
  const fakta: [string, string][] = [
    ...(naa ? [naa] : []),
    "egen" in tid ? [tp("levering"), tid.egen] : [tp("sendes"), stor(tid.nar)],
    [tp("frakt"), kr(d.frakt)],
    [tp("sorter"), String(d.hoder.length)],
  ]

  return (
    <div className="dropppanelramme">
      <article className="dropppanel" aria-labelledby={navnId}>
        {bonder.length > 0 && (
          <div className="dp-bonde">
            <span className="dp-portretter">
              {bonder.map((bonde) => (
                <span className="dp-portrett" key={bonde.handle}>
                  {bonde.bilde ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={bonde.bilde} alt="" loading="lazy" decoding="async" style={utsnitt(bonde)} />
                  ) : (
                    <span aria-hidden="true">{bonde.merke.charAt(0)}</span>
                  )}
                </span>
              ))}
            </span>
            <p>
              <b className="dp-bondenavn">{merkene(format, bonder)}</b>
              <span className="dp-sted">{[...new Set(bonder.map((bonde) => bonde.sted))].join(" · ")}</span>
            </p>
          </div>
        )}
        {sider.length > 0 ? (
          <Hodesider
            sider={sider}
            href={href}
            ord={{
              forrige: tp("forrige"),
              neste: tp("neste"),
              side: sider.map((_, i) => tp("side", { nr: i + 1, antall: sider.length })),
            }}
          />
        ) : (
          <span className="dp-hoder dp-ingen" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/blaatrykk/plugg/02.svg" alt="" loading="lazy" />
          </span>
        )}
        <div className="dp-tekst">
          <Tittel id={navnId}>
            <a className="dp-lenke" href={href} aria-describedby={knappId}>
              {d.navn}
            </a>
          </Tittel>
          {d.ingress && <p className="dp-ingress">{d.ingress}</p>}
          {d.tagger.length > 0 && (
            <ul className="dp-merker" aria-label={tp("merkelapper")}>
              {d.tagger.map((merke) => (
                <li key={merke}>{merke}</li>
              ))}
            </ul>
          )}
          <dl className="dp-fakta">
            {fakta.map(([navn, verdi]) => (
              <div key={navn}>
                <dt>{navn}</dt>
                <dd>{verdi}</dd>
              </div>
            ))}
          </dl>
          <p className="dp-handling">
            <span className={apent ? "knapp" : "knapp sekundaer"} id={knappId} aria-hidden="true">
              {apent ? tk("gaTil") : lagret ? tk("fortsett") : tk("se")} <span>→</span>
            </span>
            <span className="dp-hast">{ord.lapp(d)}</span>
          </p>
          {d.hoder.length > 0 && (
            <p className="dp-skjult">
              {tk("sorter", { antall: d.hoder.length })}:{" "}
              {format.list(
                d.hoder.map((hode) => hode.navn),
                { type: "conjunction" }
              )}
            </p>
          )}
        </div>
      </article>
    </div>
  )
}

// DROPPENE PÅ FORSIDEN: de åpne som paneler, ett per rad, og de som kommer som rader under (droppflis.tsx). Bare på
// serveren: oppslaget etter brett leseren har lagret, leser informasjonskapslene.
export async function Dropppanelene({ dropp }: { dropp: Droppkort[] }) {
  const [ord, lagret] = await Promise.all([droppord(), medLagretBrett(dropp)])
  const apne = dropp.filter((d) => d.status === "apent")
  const kommer = dropp.filter((d) => d.status !== "apent")
  return (
    <>
      {apne.length > 0 && (
        <div className="panelliste" data-vis="">
          {apne.map((d) => (
            <Dropppanel key={d.handle} d={d} ord={ord} lagret={lagret.has(d.handle)} niva={3} />
          ))}
        </div>
      )}
      {kommer.length > 0 && (
        <ul className="flisliste radliste" data-vis="">
          {kommer.map((d) => (
            <Droppflis key={d.handle} d={d} form="rad" ord={ord} lagret={lagret.has(d.handle)} />
          ))}
        </ul>
      )}
    </>
  )
}
