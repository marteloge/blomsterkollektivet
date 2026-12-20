import { hentSoknad, hentSort, hentSortforslag, sokSorter } from "@lib/bk/api"
import { trekkTilbake } from "@lib/bk/bonde"
import { Droppsoknad, Sortforslag, Utkast } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import { Portrett, Sortnavn } from "@modules/bk/bonde/felter"
import { flere } from "@modules/bk/felles/format"
import Oppsett, { Sortinfo } from "@modules/bk/bonde/oppsett"
import Oppsummering from "@modules/bk/bonde/oppsummering"
import { SOKNADSSTATUS } from "@modules/bk/bonde/tekster"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Fragment } from "react"
import "styles/bonde.css"

type Props = { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: "Droppet ditt" }

const nokkelFor = (del: { art: string; sort: string }) => `${del.art}/${del.sort}`

// Navn og portrett for sortene i søknaden eller utkastet, etter «art/sort». Sorter som ikke er godkjent, finnes
// bare blant bondens forslag. De andre slås opp i plantebiblioteket: ett søk per art i stedet for ett kall per sort.
// En art med flere enn 100 sorter i biblioteket kan mangle noen, og de hentes én og én.
async function sortinfo(deler: { art: string; sort: string }[], forslag: Sortforslag[], venter: string[]) {
  const oppslag: Record<string, Sortinfo> = {}
  const ventende = new Set(venter)
  const valgt = new Set(deler.map(nokkelFor))
  for (const f of forslag) {
    if (f.status !== "godkjent" && valgt.has(nokkelFor(f))) {
      // Et avvist forslag venter ikke på noe, selv om det ikke er godkjent.
      oppslag[nokkelFor(f)] = {
        navn: f.fullt_navn,
        portrett: f.bilde,
        venter: f.status === "foreslatt" && ventende.has(nokkelFor(f)),
        avvist: f.status === "avvist",
      }
    }
  }
  const fraBiblioteket = deler.filter((del) => !oppslag[nokkelFor(del)])
  const arter = [...new Set(fraBiblioteket.map((del) => del.art))]
  const svar = await Promise.all(arter.map((art) => sokSorter({ art, limit: 100 })))
  for (const sort of svar.flatMap((s) => s.sorter)) {
    const nokkel = `${sort.art.handle}/${sort.handle}`
    oppslag[nokkel] ??= {
      navn: sort.fullt_navn,
      portrett: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
      venter: ventende.has(nokkel),
    }
  }
  const mangler = fraBiblioteket.filter((del) => !oppslag[nokkelFor(del)])
  const enkeltvis = await Promise.all(mangler.map((del) => hentSort(del.art, del.sort)))
  enkeltvis.forEach((sort, i) => {
    if (sort) {
      oppslag[nokkelFor(mangler[i])] = {
        navn: sort.fullt_navn,
        portrett: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
        venter: ventende.has(nokkelFor(mangler[i])),
      }
    }
  })
  return oppslag
}

// Ett dropp bonden har søkt om. Hva siden viser, kommer an på hvor langt søknaden har kommet.
export default async function Droppsoknadside({ params }: Props) {
  const { id } = await params
  await krevBonde(`/bonde/dropp/${id}`)
  const soknad = await hentSoknad(id)
  if (!soknad) {
    notFound()
  }
  // Forslagene trengs til navn og bilde for sorter som ikke er godkjent, og til sortvelgeren i oppsettet.
  const sortforslag = soknad.status === "lagt_ut" ? null : await hentSortforslag()
  const forslag = sortforslag?.forslag ?? []
  const deler = soknad.utkast?.varer ?? soknad.sorter
  const sorter = await sortinfo(deler, forslag, soknad.venter)
  // «venter» fra Medusa har med både sortene som venter og dem som er avvist. Bonden trenger å vite forskjellen:
  // den ene løser seg selv, den andre må hun ta bort.
  const iUtkast = soknad.status === "utkast" || soknad.status === "til_godkjenning"
  const venterIUtkast = iUtkast && deler.some((del) => sorter[nokkelFor(del)]?.venter)
  const avvistIUtkast = iUtkast && deler.some((del) => sorter[nokkelFor(del)]?.avvist)

  return (
    <div className="bonde-side">
      <Link className="tilbake" href="/bonde">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        Droppene dine
      </Link>
      <h1>{soknad.utkast?.navn || soknad.navn}</h1>
      <p className="konto-ingress">
        <span className="konto-lapp">{SOKNADSSTATUS[soknad.status]}</span>
      </p>

      {soknad.status === "soknad" && (
        <section>
          <h2>Søknaden</h2>
          <p>Søknaden venter på svar fra Blomsterkollektivet.</p>
          <Soknaden soknad={soknad} sorter={sorter} />
        </section>
      )}

      {soknad.status === "avvist" && (
        <section>
          <h2>Søknaden</h2>
          <p>Søknaden ble ikke godkjent.</p>
          {soknad.merknad && <p className="bonde-merknad">{soknad.merknad}</p>}
          <Soknaden soknad={soknad} sorter={sorter} />
        </section>
      )}

      {soknad.status === "utkast" && (
        <>
          {soknad.merknad && (
            <div className="bonde-beskjed" role="note">
              <strong>Beskjed fra Blomsterkollektivet</strong>
              <p>{soknad.merknad}</p>
            </div>
          )}
          <Oppsett
            id={soknad.id}
            nokkel={soknad.nokkel}
            start={soknad.utkast ?? tomtUtkast(soknad)}
            sorter={sorter}
            forslag={forslag}
            arter={sortforslag?.arter ?? []}
          />
        </>
      )}

      {soknad.status === "til_godkjenning" && (
        <section>
          <h2>Sendt til godkjenning</h2>
          <p>Droppet er sendt til godkjenning, og kan ikke endres mens det ligger der.</p>
          {venterIUtkast && (
            <p>
              Noen av sortene venter på godkjenning i plantebiblioteket. Droppet kan ikke legges ut før sortene er
              godkjent.
            </p>
          )}
          {avvistIUtkast && (
            <p>
              Minst én av sortene er ikke godkjent i plantebiblioteket. Trekk droppet tilbake og ta den bort, ellers
              kan det ikke legges ut.
            </p>
          )}
          <p className="bonde-knapper">
            <a
              className="knapp konto-kontur"
              href={`/forhandsvis/${soknad.id}?nokkel=${encodeURIComponent(soknad.nokkel)}`}
              target="_blank"
              rel="noreferrer"
            >
              Se forhåndsvisning
            </a>
          </p>
          {soknad.utkast && <Oppsummering utkast={soknad.utkast} sorter={sorter} />}
          <div className="bonde-kort-skjema">
            <Skjema handling={trekkTilbake} knapp="Trekk tilbake og endre" kontur>
              <input type="hidden" name="id" value={soknad.id} />
            </Skjema>
          </div>
        </section>
      )}

      {soknad.status === "lagt_ut" && (
        <section>
          <h2>Lagt ut</h2>
          <p>Droppet er lagt ut. Du åpner det for bestilling fra bondens side.</p>
          <p className="bonde-knapper">
            {soknad.dropp && (
              <Link className="knapp" href={`/dropp/${soknad.dropp}`}>
                Gå til droppet
              </Link>
            )}
            <Link className="knapp konto-kontur" href="/bonde">
              Tilbake til bondens side
            </Link>
          </p>
        </section>
      )}
    </div>
  )
}

function Soknaden({ soknad, sorter }: { soknad: Droppsoknad; sorter: Record<string, Sortinfo> }) {
  return (
    <>
      <dl className="bonde-fakta">
        <dt>Navn</dt>
        <dd>{soknad.navn}</dd>
        <dt>Sendes</dt>
        <dd>{soknad.sendes}</dd>
        {(
          [
            ["Pris", soknad.prising],
            ["Sending", soknad.sending],
            ["Pakking", soknad.pakking],
            ["Mer om droppet", soknad.innhold],
          ] as const
        ).map(
          ([navn, tekst]) =>
            tekst && (
              <Fragment key={navn}>
                <dt>{navn}</dt>
                <dd className="bonde-linjer">{tekst}</dd>
              </Fragment>
            )
        )}
      </dl>
      {soknad.sorter.length > 0 && (
        <>
          <h3 className="bonde-undertittel">Sortene</h3>
          <ul className="bonde-valgte">
            {soknad.sorter.map((del) => {
              const info = sorter[nokkelFor(del)]
              return (
                <li key={nokkelFor(del)}>
                  <Portrett url={info?.portrett ?? null} navn={info?.navn ?? del.sort} />
                  <Sortnavn navn={info?.navn ?? del.sort} venter={info?.venter ?? false} avvist={info?.avvist} />
                  {del.antall > 0 && <span className="bonde-antall">{flere(del.antall, "plugg", "plugger")}</span>}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}

// Kontrakten sier at utkastet er null til søknaden er godkjent. Skulle det likevel mangle i status utkast,
// begynner oppsettet med det hun søkte om, slik Medusa gjør når søknaden godkjennes.
const tomtUtkast = (soknad: Droppsoknad): Utkast => ({
  navn: soknad.navn,
  ingress: "",
  sendes: soknad.sendes,
  frist: null,
  enhet: 1,
  frakt: 0,
  tagger: [],
  levering: [],
  toppbilde: null,
  rabattrinn: [],
  varer: soknad.sorter.map(({ art, sort, antall }) => ({ art, sort, pris: 0, antall, med_i_rabatt: true })),
  pakker: [],
})
