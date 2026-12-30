import { sortadresse } from "@lib/bk/nettsted"
import { Fargegruppe, Visningsnavn } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { useTranslations } from "next-intl"
import { CSSProperties, memo, MouseEvent } from "react"
import { erNyanse, FARGEHEX, FARGER, Formaterer, NYANSER, nyanserFor, Oversetter, somListe } from "./tekster"
import { Bibliotekssort, FREMME, hovedfarge, SAMLES_OVER, sortnokkel, Visning } from "./utvalg"

// SORTSKORTENE i plantebiblioteket (Svev, designmalen #bibliotek): blomsterhodet på samme flate for alle, med luft
// rundt, slektsnavnet lite og sortnavnet under. Ingen boks og ingen skygge, så formene får variere: en løvemunn står
// høy og smal ved siden av en rund skabiosa. Med JavaScript åpner et trykk panelet i stedet (velg), og lenken er for å
// åpne sorten i en ny fane og for søkemotorene.

// Trykket på en sort (samme funksjon hele tiden), og sorten som er valgt (panelet står åpent for den).
type Velgfunksjon = (handle: string, e: MouseEvent<HTMLAnchorElement>) => void
type Velg = { velg: Velgfunksjon; valgt: string | null }
// Ett kort tegnes bare på nytt når sorten, plassen eller valget endres, så et filterbytte med 300 sorter
// bare rører dem som kommer og går.
type Blomst = { sort: Bibliotekssort; i: number; valgt: boolean; velg: Velgfunksjon }

// Bilder lenger ned enn de første radene lastes først når de nærmer seg skjermen.
const LAT = 18

// Prikken for en fargegruppe i fargevalgene og over gruppene i oversikten. Ukjent gruppe står hvit.
export function Prikk({ grupper }: { grupper: string[] }) {
  // En fargegruppe eller en nyanse: hver fargegruppe er selv en nyanse med samme farge på prikken.
  const gruppe = grupper[0]
  const hex = gruppe && erNyanse(gruppe) ? NYANSER[gruppe].hex : FARGEHEX.hvit
  return <i className="prikk" style={{ "--f": hex } as CSSProperties} aria-hidden="true" />
}

// Fargen i faktalisten på sortsiden og i panelet: én prikk for hver nyanse, i sortens rekkefølge, og teksten.
// Prikkene er pynt; navnene står som tekst. Har sorten en egen fargetekst («hvit med gul midte»), står den, og
// nyansenavnene står under i dus skrift når teksten ikke alt nevner dem alle. Uten fargetekst er navnene teksten.
// null når sorten verken har tekst eller nyanser.
export const fargefakta = (
  t: Oversetter,
  format: Formaterer,
  sort: { farge: string | null; fargegrupper: string[]; nyanser?: string[] }
) => {
  const nyanser = nyanserFor(sort)
  const navn = nyanser.map((nyanse) => t(`verdi.nyanse.${nyanse as "hvit"}`).toLowerCase())
  const tekst = sort.farge ?? (navn.length ? somListe(format, navn) : null)
  if (!tekst) {
    return null
  }
  const liten = tekst.toLowerCase()
  const under = sort.farge && navn.some((ord) => !liten.includes(ord)) ? stor(somListe(format, navn)) : null
  return (
    <>
      {nyanser.length > 0 && (
        <span className="toner" aria-hidden="true">
          {nyanser.map((nyanse, i) => (
            <i key={i} className="prikk" style={{ "--f": NYANSER[nyanse].hex } as CSSProperties} />
          ))}
        </span>
      )}
      <span className="fargetekst">
        {stor(tekst)}
        {under && <small>{under}</small>}
      </span>
    </>
  )
}

// Handleposen: kan bestilles nå. Som ikon i tekst, eller i en kobolt skive i hjørnet av bildet.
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

// Et arts- eller slektsnavn slik Medusa sender det: det latinske står i kursiv (navn_latinsk).
export function Plantenavn({ navn }: { navn: Visningsnavn }) {
  return navn.navn_latinsk ? <i lang="la">{navn.navn}</i> : <>{navn.navn}</>
}

const Kort = memo(function Kort({ sort, i, valgt, velg }: Blomst) {
  const t = useTranslations("bibliotek")
  // Hodet først, for alle sortene skal ha samme slags bilde på samme flate. Bare uten hode står stilkene.
  const bilde = sort.portrett ?? sort.stilker
  const kan = sort.selges_i.length > 0
  return (
    <li style={{ "--i": i } as CSSProperties}>
      <a
        className="sortskort"
        href={sortadresse(sort.art.slekt.handle, sort.handle)}
        data-sort={sortnokkel(sort)}
        data-nokkel={`sort:${sortnokkel(sort)}`}
        aria-current={valgt ? "true" : undefined}
        onClick={(e) => velg(sortnokkel(sort), e)}
      >
        <span className="kbilde">
          {bilde ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bilde.url} alt="" loading={i > LAT ? "lazy" : undefined} decoding="async" />
          ) : (
            <Plassholder klasse="kplass" tekst={t("flis.bildeKommer")} />
          )}
          {kan && (
            <span className="kan" title={t("kanBestilles")}>
              <Kanikon />
            </span>
          )}
        </span>
        <span className="kslekt">
          <Plantenavn navn={sort.art.slekt} />
          <span className="skjult">: </span>
        </span>
        <b className="knavn">{sort.fullt_navn}</b>
        {kan && <span className="skjult">, {t("kanBestilles").toLocaleLowerCase()}</span>}
        {!bilde && <span className="skjult">{t("flis.utenBilde")}</span>}
      </a>
    </li>
  )
})

// Kortene i et rutenett. «Skjul navn» (visning hoder) tar bort navnene for øyet, så bare blomstene står igjen.
// Skjermleseren får navnene uansett.
function Liste({ liste, visning, start, velg }: { liste: Bibliotekssort[]; visning: Visning; start: number; velg: Velg }) {
  return (
    <ul className={visning === "hoder" ? "kortene utennavn" : "kortene"}>
      {liste.map((sort, i) => (
        <Kort key={sortnokkel(sort)} sort={sort} i={start + i} valgt={velg.valgt === sortnokkel(sort)} velg={velg.velg} />
      ))}
    </ul>
  )
}

// Treffene i valgt visning. Over SAMLES_OVER sorter samles de etter hovedfargen, og hver sort står én gang. De første
// i hver farge står fremme, resten ligger i en <details> som virker uten JavaScript. Tallet ved overskriften teller
// etter hovedfargen og sier det, for fargefilteret teller alle med fargen (se TELLEREGLENE i utvalg.ts).
// farger er rekkefølgen på fargene (fargerekke i utvalg.ts): de kunden har valgt, står først. Listen er ordnet likt.
export function Treffliste({
  liste,
  visning,
  velg,
  farger = FARGER,
}: {
  liste: Bibliotekssort[]
  visning: Visning
  velg: Velg
  farger?: string[]
}) {
  const t = useTranslations("bibliotek")
  if (liste.length <= SAMLES_OVER) {
    return <Liste liste={liste} visning={visning} start={0} velg={velg} />
  }
  const fremme = FREMME[visning]
  let start = 0
  return (
    <>
      {[...farger, "uten"].map((farge) => {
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
              <small>
                {farge === "uten"
                  ? t("antallSorter", { antall: iFargen.length })
                  : t("utvalg.iHovedfarge", {
                      antall: iFargen.length,
                      farge: t(`verdi.farge.${farge as Fargegruppe}`).toLocaleLowerCase(),
                    })}
              </small>
            </h2>
            <Liste liste={iFargen.slice(0, fremme)} visning={visning} start={forst} velg={velg} />
            {rest.length > 0 && (
              <details className="resten">
                <summary>
                  <span className="pil">{t("utvalg.visFlere", { antall: rest.length })}</span>
                </summary>
                <Liste liste={rest} visning={visning} start={forst + fremme} velg={velg} />
              </details>
            )}
          </section>
        )
      })}
    </>
  )
}
