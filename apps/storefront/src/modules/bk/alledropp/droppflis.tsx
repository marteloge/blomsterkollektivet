import { droppadresse } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import { CSSProperties } from "react"
import {
  Bondelinje,
  droppord,
  Droppord,
  fokuspunkt,
  Hodeklynge,
  Hoderekke,
  Sendelinje,
  sluttsalg,
  StortBilde,
} from "./deler"
import { droppfarger } from "./farger"
import { medLagretBrett } from "./lagret"
import "styles/droppflis.css"

// ET DROPP I EN LISTE (design/runde17/dropp-ny-mal.js, kort), på «Alle dropp», forsiden og bondens side. Kortet står
// i <ul className="flisliste"> for de åpne og <ul className="flisliste radliste"> for dem som kommer. To former:
//   kort: de åpne på stor skjerm, tre i bredden. Toppbildet dekker hele kortet, og kortfargen legger seg over
//         nedenfra. Navnet, omtalen, leveringen, antall sorter, bonden, hodene i én rad og «Se droppet» med pil.
//   rad:  «Kommer», lave rader to i bredden på en lysere flate, med klyngen av hoder til venstre og en lett knapp.
// På mobil er begge lave rader med en rund pil (droppflis.css).
// Navnet er lenken, og den strekkes over hele kortet. Det som ser ut som en knapp, er pynt: hele kortet er trykkflaten,
// og lenken har droppets navn som navn. Teksten på «knappen» er lenkens beskrivelse.

// Tegningen på et kort uten toppbilde, etter den første slekten i droppet som har en. Ellers et blad.
const TEGNINGER: Record<string, string> = {
  skabiosa: "skabiosa",
  scabiosa: "skabiosa",
  kosmos: "kosmos",
  cosmos: "kosmos",
  revebjelle: "revebjelle",
  digitalis: "revebjelle",
  kornblomst: "knopp",
  centaurea: "knopp",
}

type Props = {
  d: Droppkort
  form: "kort" | "rad"
  ord: Droppord
  // Leseren har lagret et brett i droppet før det åpnet («Planlegg brettet»).
  lagret: boolean
  // Kortet står på siden til denne bonden (handle). Da står ikke hennes eget merke på kortet, bare de andre bøndene
  // i droppet, som «Sammen med …».
  bonde?: string
  // Droppet er fra en prøvebonde (lib/bk/prove.ts, regnet ut på serveren). Det er ikke salg: kortet er merket «Prøve»
  // i stedet for nedtellingen, og har ingen sendetid eller bindende bestilling.
  prove?: boolean
}

export default function Droppflis({ d, form, ord, lagret, bonde, prove = false }: Props) {
  const { tk } = ord
  const apent = d.status === "apent" && !prove
  const navnId = `flis-${d.handle}`
  const fotId = `flisfot-${d.handle}`
  const bilde = d.toppbilde
  const farger = droppfarger(d.filter.fargegrupper, bilde?.farge ?? null)
  const tegning = TEGNINGER[d.filter.slekter.find((slekt) => TEGNINGER[slekt.handle])?.handle ?? ""] ?? "blad-1"
  const knappetekst = apent ? tk("gaTil") : lagret ? tk("fortsett") : tk("se")

  return (
    <li className="flispost">
      <article
        className={`droppflis${bilde ? " har-bilde" : ""}`}
        style={
          {
            "--tone": farger.tone,
            "--tone2": farger.tone2,
            "--kortfarge": farger.kortfarge,
            ...fokuspunkt(bilde?.fokus),
          } as CSSProperties
        }
      >
        {form === "kort" &&
          (bilde ? (
            <span className={`flisbilde${bilde.speilet ? " speilet" : ""}`} aria-hidden="true">
              <StortBilde url={bilde.url} klasse="flisfoto" />
            </span>
          ) : (
            <span className="flisbilde tegnet" aria-hidden="true">
              <span className="tegning" style={{ "--motiv": `url("/blaatrykk/blomster/${tegning}.svg")` } as CSSProperties} />
            </span>
          ))}
        <div className="flistopp">
          <h3 id={navnId}>
            <a className="flislenke" href={droppadresse(d.bonde?.handle, d.handle)} aria-describedby={fotId}>
              {d.navn}
            </a>
          </h3>
          {prove ? (
            <span className="flislapp prove">{tk("prove")}</span>
          ) : (
            <span className={sluttsalg(d) ? "flislapp salgslutt" : apent ? "flislapp hast" : "flislapp"}>{ord.lapp(d)}</span>
          )}
        </div>
        {form === "kort" && d.ingress && <p className="flisingress">{d.ingress}</p>}
        {!prove && <Sendelinje d={d} ord={ord} />}
        <p className="flisom">
          <b>{tk("sorter", { antall: d.hoder.length })}</b>
          {!prove && sluttsalg(d) && (
            <>
              {" · "}
              <span className="bindende">{tk("bindende")}</span>
            </>
          )}
        </p>
        <Bondelinje d={d} ord={ord} uten={bonde} />
        <div className="flishoder">
          <Hodeklynge d={d} />
          {form === "kort" && <Hoderekke d={d} />}
        </div>
        <div className="flisfot" id={fotId} aria-hidden="true">
          <span className={apent ? "flisknapp" : "flisknapp lett"}>
            <span className="ktekst">{apent && form === "kort" ? tk("seDroppet") : knappetekst}</span>
            <i className="kpil" />
          </span>
        </div>
        {bilde?.ki_generert && form === "kort" && <span className="ki">{ord.ki}</span>}
      </article>
    </li>
  )
}

// DROPPENE PÅ FORSIDEN OG BONDENS SIDE, uten toppen, overskriftene og filtrene fra «Alle dropp»: de åpne som kort, og
// de som kommer som rader under, i rekkefølgen siden gir dem. Bare på serveren: oppslaget etter brett leseren har
// lagret, leser informasjonskapslene. bonde er bonden siden er til (Props over).
export async function Droppflisene({ dropp, bonde }: { dropp: Droppkort[]; bonde?: string }) {
  const [ord, lagret] = await Promise.all([droppord(), medLagretBrett(dropp)])
  return (["kort", "rad"] as const).map((form) => {
    const utvalg = dropp.filter((d) => (d.status === "apent") === (form === "kort"))
    return (
      utvalg.length > 0 && (
        <ul key={form} className={form === "kort" ? "flisliste" : "flisliste radliste"} data-vis="">
          {utvalg.map((d) => (
            <Droppflis key={d.handle} d={d} form={form} ord={ord} lagret={lagret.has(d.handle)} bonde={bonde} />
          ))}
        </ul>
      )
    )
  })
}
