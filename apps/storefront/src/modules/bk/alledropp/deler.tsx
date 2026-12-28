import { Droppkort } from "@lib/bk/typer"
import { bondeneI, merkene, utsnitt } from "@modules/bk/felles/bondemerke"
import { dagerTil } from "@modules/bk/felles/format"
import { getFormatter, getTranslations } from "next-intl/server"
import { CSSProperties } from "react"

// DELENE kortene, radene og toppen i «Alle dropp» har felles (design/runde17/dropp-ny-mal.js): ordene, leveringen,
// bøndene, hodene og bildet. Kortene står også på forsiden og bondens side. Bare på serveren.

// Ordene og datoene alle delene trenger, hentet én gang for siden.
export async function droppord() {
  const [t, tk, ts, tside, tb, format] = await Promise.all([
    getTranslations("dropp.liste"),
    getTranslations("dropp.kort"),
    getTranslations("dropp.sluttsalg"),
    getTranslations("dropp.side"),
    getTranslations("bonde.dropp"),
    getFormatter(),
  ])
  // Datoene står i norsk tid, uansett hvor serveren står: «31. januar».
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", timeZone: "Europe/Oslo" })
  // Merkelappen sier hvor mye det haster. I sluttsalget er det dagene til droppet lukker for pakking som teller
  // (apps/backend/src/lib/fase.ts).
  const lapp = (d: Droppkort) => {
    if (d.status === "apent") {
      if (d.fase === "sluttsalg" && d.stenger_at) {
        return ts("liste", { dager: dagerTil(d.stenger_at) })
      }
      return d.frist_at ? tk("igjen", { dager: dagerTil(d.frist_at) }) : tk("apentNa")
    }
    return d.apner_at ? tk("apnerOm", { dager: dagerTil(d.apner_at) }) : tk("kommer")
  }
  // Merket på et toppbilde laget med KI, det samme som på droppsiden. tb har «Sammen med …» til bondens side.
  return { t, tk, ts, tb, format, dato, lapp, ki: tside("kiTopp") }
}
export type Droppord = Awaited<ReturnType<typeof droppord>>

export const sluttsalg = (d: Droppkort) => d.status === "apent" && d.fase === "sluttsalg" && Boolean(d.stenger_at)

// Konvolutten foran «Sendes i posten». Henting kommer når kassen kan det.
const POST = (
  <svg className="ikon" viewBox="0 0 20 20" aria-hidden="true">
    <path
      d="M3 6.5h14v9H3z M3 6.5l7 5 7-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
)

// Leveringen og måneden på én linje: «Sendes i posten · april 2027». Måneden står med liten bokstav midt i
// setningen, som på droppsiden. tillegg er antall sorter i toppen.
export function Sendelinje({ d, ord, tillegg }: { d: Droppkort; ord: Droppord; tillegg?: string }) {
  return (
    <p className="sendelinje">
      {POST}
      <span>
        <b>{ord.tk("sendesIPosten")}</b> · {d.sendes.toLowerCase()}
        {tillegg && <span className="antsort"> · {tillegg}</span>}
      </span>
    </p>
  )
}

// Hvem droppet er fra: portrettene litt over hverandre, merkene med ord og stedene. Uten portrett står forbokstaven.
// uten er bonden siden er til: hun står ikke, og de andre står som «Sammen med …». Er hun alene, står ingen linje.
export function Bondelinje({ d, ord, uten }: { d: Droppkort; ord: Droppord; uten?: string }) {
  const bonder = bondeneI(d).filter((bonde) => bonde.handle !== uten)
  if (!bonder.length) {
    return null
  }
  const merker = merkene(ord.format, bonder)
  return (
    <p className="bondelinje">
      <span className="portretter">
        {bonder.map((bonde) => (
          <span className="portrett" key={bonde.handle}>
            {bonde.bilde ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bonde.bilde} alt="" loading="lazy" decoding="async" style={utsnitt(bonde)} />
            ) : (
              <span aria-hidden="true">{bonde.merke.charAt(0)}</span>
            )}
          </span>
        ))}
      </span>
      <span>
        <b>{uten ? ord.tb("sammenMed", { bonder: merker }) : merker}</b>
        <span className="sted">{[...new Set(bonder.map((bonde) => bonde.sted))].join(" · ")}</span>
      </span>
    </p>
  )
}

const medBilde = (d: Droppkort) => d.hoder.flatMap((hode) => (hode.portrett ? [hode.portrett.url] : []))

// Klyngen av blomsterhoder på mobil og i «Kommer»-radene. Bare sortene med bilde, høyst åtte. Har ingen av dem bilde,
// står den blå tegningen av en plugg der.
export function Hodeklynge({ d }: { d: Droppkort }) {
  const vises = medBilde(d).slice(0, 8)
  if (!vises.length) {
    return (
      <div className="ingenhoder" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/blaatrykk/plugg/02.svg" alt="" loading="lazy" />
      </div>
    )
  }
  const per = vises.length <= 3 ? vises.length : vises.length <= 6 ? 3 : 4
  return (
    <ul className="hodeklynge" style={{ "--per": per } as CSSProperties} aria-hidden="true">
      {vises.map((url, i) => (
        <li key={i}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" loading="lazy" decoding="async" />
        </li>
      ))}
    </ul>
  )
}

// Hodene i én rad fra venstre på de åpne kortene, med «+N» sist når ikke alle får plass. Hvor mange som får plass,
// velges med en container query etter bredden på kortet (droppflis.css): TRINN er antall hoder før «+N» fra det
// bredeste til det smaleste. Klassen sN skjuler hodet på trinn N, pN viser «+N» for trinn N. Er det bare ett hode
// for mye, står hodet i stedet for «+1». Sorter uten bilde av hodet står som en lys, rund lapp med en knopp.
const TRINN = [6, 5, 4, 3, 2, 1]
export function Hoderekke({ d }: { d: Droppkort }) {
  const n = d.hoder.length
  if (!n) {
    return null
  }
  const vis = TRINN.map((k) => (n <= k + 1 ? n : k))
  return (
    <ul className="hoderekke" aria-hidden="true">
      {d.hoder.slice(0, vis[0]).map((hode, i) => (
        <li
          key={i}
          className={[hode.portrett ? "" : "utenbilde", ...vis.map((v, trinn) => (i >= v ? `s${trinn}` : ""))]
            .filter(Boolean)
            .join(" ")}
          style={{ "--j": i } as CSSProperties}
        >
          {hode.portrett ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={hode.portrett.url} alt="" loading="lazy" decoding="async" />
          ) : (
            <span className="knopp" />
          )}
        </li>
      ))}
      {vis.map((v, trinn) =>
        n > v ? (
          <li key={`p${trinn}`} className={`flere p${trinn}`}>
            +{n - v}
          </li>
        ) : null
      )}
    </ul>
  )
}

// Hodene i stripen over nedre kant av toppen: høyst åtte med bilde, og «+N» for resten.
export function Hodestripe({ d }: { d: Droppkort }) {
  const vises = medBilde(d).slice(0, 8)
  const flere = d.hoder.length - vises.length
  if (!vises.length) {
    return null
  }
  return (
    <ul className="hodestripe" aria-hidden="true">
      {vises.map((url, i) => (
        <li key={i}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" loading="lazy" decoding="async" />
        </li>
      ))}
      {flere > 0 && <li className="flere">+{flere}</li>}
    </ul>
  )
}

// Et bilde som bare vises på stor skjerm. På mobil står droppene som lave rader uten bilde, og da skal bildet ikke
// lastes: kilden for smal skjerm er et tomt bilde.
const TOMT_BILDE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
export function StortBilde({ url, klasse, forst }: { url: string; klasse: string; forst?: boolean }) {
  return (
    <picture>
      <source media="(max-width: 900px)" srcSet={TOMT_BILDE} />
      <img
        className={klasse}
        src={url}
        alt=""
        decoding="async"
        loading={forst ? "eager" : "lazy"}
        fetchPriority={forst ? "high" : "auto"}
      />
    </picture>
  )
}

// Fokuspunktet til toppbildet («70% 45%») som to tall, så kortet kan flytte bildet etter det. Uten: midten.
export function fokuspunkt(fokus: string | null | undefined): Record<string, string> {
  const [fx, fy] = (fokus ?? "").split(/\s+/)
  return /^-?\d+(\.\d+)?%$/.test(fx ?? "") && /^-?\d+(\.\d+)?%$/.test(fy ?? "") ? { "--fx": fx, "--fy": fy } : {}
}
