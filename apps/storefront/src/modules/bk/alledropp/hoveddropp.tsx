import { droppadresse } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import { dagerTil } from "@modules/bk/felles/format"
import { CSSProperties } from "react"
import { Bondelinje, Droppord, fokuspunkt, Hodeklynge, Hodestripe, Sendelinje, sluttsalg, StortBilde } from "./deler"

// HOVEDDROPPET øverst (design/runde17/dropp-ny-mal.js, vindu): det åpne droppet som haster mest, eller det som
// åpner først når ingen er åpne. Toppbildet i middels høyde med en lys flate til venstre bak teksten, statuspillen
// øverst, og hodene som en stripe over nedre kant. Uten toppbilde står hodene som en klynge til høyre.
// På mobil er toppen skjult, og droppet står som første rad under overskriften (page.tsx og alle-dropp.css).
// Navnet er lenken og strekkes over hele toppen. Knappen er pynt, og teksten på den er lenkens beskrivelse.

type Props = { d: Droppkort; ord: Droppord; lagret: boolean }

// Statusen øverst, med de samme ordene som lappene på kortene. Åpent: «Åpent nå · 34 dager igjen | Bestill innen
// 31. januar». Sluttsalg: «Sluttsalg, 2 dager igjen | Selges til 30. desember · bindende bestilling». Kommer:
// «Åpner om 12 dager | 9. januar · Planlegg brettet før det åpner».
function Status({ d, ord }: { d: Droppkort; ord: Droppord }) {
  const { t, dato } = ord
  if (sluttsalg(d)) {
    return (
      <p className="vstatus salgslutt">
        <span className="vhoved">{ord.lapp(d)}</span>
        <span className="vmer">{t("status.sluttsalg", { dato: dato(d.stenger_at!) })}</span>
      </p>
    )
  }
  if (d.status === "apent") {
    return (
      <p className="vstatus apent">
        <span className="vhoved">
          {d.frist_at ? t("status.apentIgjen", { dager: dagerTil(d.frist_at) }) : ord.tk("apentNa")}
        </span>
        {d.frist_at && <span className="vmer">{t("status.bestillInnen", { dato: dato(d.frist_at) })}</span>}
      </p>
    )
  }
  return (
    <p className="vstatus snart">
      <span className="vhoved">{ord.lapp(d)}</span>
      {d.apner_at && <span className="vmer">{t("status.apner", { dato: dato(d.apner_at) })}</span>}
    </p>
  )
}

export default function Hoveddropp({ d, ord, lagret }: Props) {
  const { tk } = ord
  const apent = d.status === "apent"
  const bilde = d.toppbilde
  const navnId = "hoveddropp-navn"
  const knappId = "hoveddropp-knapp"
  return (
    <article
      className={`vindu${bilde ? "" : " uten-bilde"}`}
      aria-labelledby={navnId}
      style={fokuspunkt(bilde?.fokus) as CSSProperties}
    >
      {bilde && (
        <span className={`vinduramme${bilde.speilet ? " speilet" : ""}`} aria-hidden="true">
          <StortBilde url={bilde.url} klasse="vindubilde" forst />
        </span>
      )}
      <div className="vinduinn">
        <Status d={d} ord={ord} />
        <Bondelinje d={d} ord={ord} />
        <h2 id={navnId} className={d.navn.length > 10 ? "langt" : undefined}>
          <a className="vlenke" href={droppadresse(d.bonde?.handle, d.handle)} aria-describedby={knappId}>
            {d.navn}
          </a>
        </h2>
        {d.ingress && <p className="vingress">{d.ingress}</p>}
        <Sendelinje d={d} ord={ord} tillegg={tk("sorter", { antall: d.hoder.length })} />
        <span className={apent ? "vknapp" : "vknapp lett"} id={knappId} aria-hidden="true">
          <span className="ktekst">{apent ? tk("gaTil") : lagret ? tk("fortsett") : tk("se")}</span>
        </span>
      </div>
      <div className="vhoder">
        <Hodeklynge d={d} />
      </div>
      {bilde && <Hodestripe d={d} />}
      {bilde?.ki_generert && <span className="ki">{ord.ki}</span>}
    </article>
  )
}
