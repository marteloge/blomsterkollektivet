import { sortadresse } from "@lib/bk/nettsted"
import { Fargegruppe, Oversiktssort } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties, memo, MouseEvent } from "react"
import { cm, FARGER, sortfarger } from "./tekster"
import { bondeneTil, erFoto, FREMME, hovedfarge, SAMLES_OVER, Visning } from "./utvalg"

// FLISENE (Foto) og HODENE (Hoder) i plantebiblioteket, med samme lenke til sortens side. Med JavaScript åpner et trykk
// panelet i stedet (velg), og lenken er for å åpne sorten i en ny fane og for søkemotorene.

// Trykket på en sort (samme funksjon hele tiden), og sorten som er valgt (panelet står åpent for den).
type Velgfunksjon = (handle: string, e: MouseEvent<HTMLAnchorElement>) => void
type Velg = { velg: Velgfunksjon; valgt: string | null }
// Én flis eller ett hode tegnes bare på nytt når sorten, plassen eller valget endres, så et filterbytte med 300 sorter
// bare rører dem som kommer og går.
type Blomst = { sort: Oversiktssort; i: number; valgt: boolean; velg: Velgfunksjon }

// Bilder lenger ned enn de første radene lastes først når de nærmer seg skjermen.
const LAT = { foto: 9, hoder: 20 }

// Prikken i fargevalgene og på flisen. To fargegrupper gir en delt prikk.
export function Prikk({ grupper }: { grupper: string[] }) {
  const farger = sortfarger(grupper)
  return <i className="prikk" style={{ "--f": farger["--t"], "--f2": farger["--t2"] } as CSSProperties} aria-hidden="true" />
}

// Handleposen: kan bestilles nå. Som ikon i tekst, eller i en burgunder skive på flisen og ved hodet.
export function Kanikon() {
  return <i className="kanikon" aria-hidden="true" />
}

// Plassholderen for en sort uten bilde: den blå stiplede sirkelen med én linje tekst. Teksten er pynt for
// skjermleseren: navnet står i lenken, og «uten bilde» står én gang som skjult tekst.
export function Plassholder({ klasse, tekst }: { klasse: string; tekst: string }) {
  return (
    <span className={`${klasse} utenbilde`} aria-hidden="true">
      <small>{tekst}</small>
    </span>
  )
}

// Linjen under sortsnavnet: det norske artsnavnet, eller det latinske når arten ikke har et.
export function Artsnavn({ sort }: { sort: Oversiktssort }) {
  return sort.art.navn ? <>{sort.art.navn}</> : <i lang="la">{sort.art.latinsk_navn}</i>
}

const Flis = memo(function Flis({ sort, i, valgt, velg }: Blomst) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  const lat = i > LAT.foto ? "lazy" : undefined
  const foto = sort.stilker && erFoto(sort.stilker) ? sort.stilker : null
  const frilagt = sort.stilker && !foto ? sort.stilker : null
  const bonder = bondeneTil(sort)
  const storrelse = cm(sort.blomst_cm_min, sort.blomst_cm_max)
  return (
    <li className={foto ? "flis flis-hel" : "flis"} style={{ ...sortfarger(sort.fargegrupper), "--i": i } as CSSProperties}>
      <a
        className="flislenke"
        href={sortadresse(sort.art.slekt.handle, sort.handle)}
        data-sort={sort.handle}
        data-nokkel={`sort:${sort.handle}`}
        aria-current={valgt ? "true" : undefined}
        onClick={(e) => velg(sort.handle, e)}
      >
        {foto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="fbak" src={foto.url} alt="" loading={lat} decoding="async" />
        )}
        <span className="fbilde">
          {frilagt ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="fstilk" src={frilagt.url} alt="" loading={lat} decoding="async" />
          ) : !foto && sort.portrett ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="fstilk fhodestor" src={sort.portrett.url} alt="" loading={lat} decoding="async" />
          ) : (
            !foto && <Plassholder klasse="fstilk" tekst={t("flis.bildeKommer")} />
          )}
          {sort.stilker && sort.portrett && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="fhode" src={sort.portrett.url} alt="" loading="lazy" decoding="async" />
          )}
        </span>
        {sort.selges_i.length > 0 && (
          <span className="kanmerke" title={t("kanBestilles")}>
            <Kanikon />
            <span className="skjult">{t("kanBestilles")}. </span>
          </span>
        )}
        <span className="ftekst">
          <b>
            {sort.fullt_navn}
            {!sort.stilker && !sort.portrett && <span className="skjult">{t("flis.utenBilde")}</span>}
          </b>
          <span className="fart">
            <Artsnavn sort={sort} />
          </span>
          <span className="fom">
            {sort.fargegrupper.length > 0 && <Prikk grupper={sort.fargegrupper} />}
            {[sort.farge && stor(sort.farge), storrelse].filter(Boolean).join(" · ")}
          </span>
          <span className="fmer" aria-hidden="true">
            {bonder.length
              ? t("flis.dyrkesAv", { bonder: format.list(bonder.map((bonde) => bonde.merke), { type: "conjunction" }) })
              : t("flis.ingenBonde")}
          </span>
        </span>
      </a>
    </li>
  )
})

const Hode = memo(function Hode({ sort, i, valgt, velg }: Blomst) {
  const t = useTranslations("bibliotek")
  return (
    <li style={{ "--i": i } as CSSProperties}>
      <a
        className="treff"
        href={sortadresse(sort.art.slekt.handle, sort.handle)}
        data-sort={sort.handle}
        data-nokkel={`sort:${sort.handle}`}
        aria-current={valgt ? "true" : undefined}
        onClick={(e) => velg(sort.handle, e)}
      >
        {sort.portrett ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sort.portrett.url} alt="" loading={i > LAT.hoder ? "lazy" : undefined} decoding="async" />
        ) : (
          <Plassholder klasse="hodeplass" tekst={sort.fullt_navn} />
        )}
        <b className={sort.portrett ? undefined : "skjult"}>
          {sort.fullt_navn}
          <span className="skjult">, </span>
          <span className="hart">
            <Artsnavn sort={sort} />
          </span>
        </b>
        {sort.selges_i.length > 0 && (
          <span className="kan" title={t("kanBestilles")}>
            <Kanikon />
            <span className="skjult">, {t("kanBestilles").toLocaleLowerCase()}</span>
          </span>
        )}
        {!sort.portrett && <span className="skjult">{t("flis.utenBilde")}</span>}
      </a>
    </li>
  )
})

function Liste({ liste, visning, start, antall, velg }: { liste: Oversiktssort[]; visning: Visning; start: number; antall: number; velg: Velg }) {
  if (visning === "foto") {
    return (
      <ul className="fliser">
        {liste.map((sort, i) => (
          <Flis key={sort.handle} sort={sort} i={start + i} valgt={velg.valgt === sort.handle} velg={velg.velg} />
        ))}
      </ul>
    )
  }
  // Med få sorter blir hodene store, så klyngen fyller første skjerm.
  const [bred, smal] = antall <= 18 ? [6, 3] : [9, 4]
  return (
    <ul className="hodeklynge" style={{ "--per-bred": bred, "--per-smal": smal } as CSSProperties}>
      {liste.map((sort, i) => (
        <Hode key={sort.handle} sort={sort} i={start + i} valgt={velg.valgt === sort.handle} velg={velg.velg} />
      ))}
    </ul>
  )
}

// Treffene i valgt visning. Over SAMLES_OVER sorter samles de etter hovedfargen, og hver sort står én gang. De første
// i hver farge står fremme, resten ligger i en <details> som virker uten JavaScript.
export function Treffliste({ liste, visning, velg }: { liste: Oversiktssort[]; visning: Visning; velg: Velg }) {
  const t = useTranslations("bibliotek")
  if (liste.length <= SAMLES_OVER) {
    return <Liste liste={liste} visning={visning} start={0} antall={liste.length} velg={velg} />
  }
  const fremme = FREMME[visning]
  let start = 0
  return (
    <>
      {[...FARGER, "uten"].map((farge) => {
        const iFargen = liste.filter((sort) => hovedfarge(sort) === farge)
        if (!iFargen.length) {
          return null
        }
        const forst = start
        start += iFargen.length
        const rest = iFargen.slice(fremme)
        return (
          <section className="fargebolk" key={farge} aria-labelledby={`fb-${farge}`}>
            <h2 id={`fb-${farge}`}>
              {farge !== "uten" && <Prikk grupper={[farge]} />}
              {farge === "uten" ? t("utvalg.andreFarger") : t(`verdi.farge.${farge as Fargegruppe}`)}{" "}
              <small>{t("antallSorter", { antall: iFargen.length })}</small>
            </h2>
            <Liste liste={iFargen.slice(0, fremme)} visning={visning} start={forst} antall={liste.length} velg={velg} />
            {rest.length > 0 && (
              <details className="resten">
                <summary>
                  <span className="pil">{t("utvalg.visFlere", { antall: rest.length })}</span>
                </summary>
                <Liste liste={rest} visning={visning} start={forst + fremme} antall={liste.length} velg={velg} />
              </details>
            )}
          </section>
        )
      })}
    </>
  )
}
