import { hentSoknad, hentSort, sokSorter } from "@lib/bk/api"
import { trekkTilbake } from "@lib/bk/bonde"
import { Utkast } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import Oppsett, { Sortinfo } from "@modules/bk/bonde/oppsett"
import Oppsummering from "@modules/bk/bonde/oppsummering"
import { SOKNADSSTATUS } from "@modules/bk/bonde/tekster"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import "styles/bonde.css"

type Props = { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: "Droppet ditt" }

// Navn og portrett for sortene i utkastet, etter «art/sort». Ett søk per art i stedet for ett kall per sort.
// En art med flere enn 100 sorter i biblioteket kan mangle noen, og de hentes én og én.
async function sortinfo(utkast: Utkast | null) {
  const oppslag: Record<string, Sortinfo> = {}
  if (!utkast) {
    return oppslag
  }
  const arter = [...new Set(utkast.varer.map((vare) => vare.art))]
  const svar = await Promise.all(arter.map((art) => sokSorter({ art, limit: 100 })))
  for (const sort of svar.flatMap((s) => s.sorter)) {
    oppslag[`${sort.art.handle}/${sort.handle}`] = {
      navn: sort.fullt_navn,
      portrett: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
    }
  }
  const mangler = utkast.varer.filter((vare) => !oppslag[`${vare.art}/${vare.sort}`])
  const enkeltvis = await Promise.all(mangler.map((vare) => hentSort(vare.art, vare.sort)))
  enkeltvis.forEach((sort, i) => {
    if (sort) {
      oppslag[`${mangler[i].art}/${mangler[i].sort}`] = {
        navn: sort.fullt_navn,
        portrett: bildeMedRolle(sort.bilder, "portrett")?.url ?? null,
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
  const sorter = await sortinfo(soknad.utkast)

  return (
    <div className="bonde-side">
      <Link className="tilbake" href="/bonde">
        <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M32 8H1M8 1 1 8l7 7" />
        </svg>
        Bondens side
      </Link>
      <h1>{soknad.utkast?.navn || soknad.navn}</h1>
      <p className="konto-ingress">
        <span className="konto-lapp">{SOKNADSSTATUS[soknad.status]}</span>
      </p>

      {soknad.status === "soknad" && (
        <section>
          <h2>Søknaden</h2>
          <p>Søknaden venter på svar fra Blomsterkollektivet.</p>
          <Soknaden navn={soknad.navn} innhold={soknad.innhold} sendes={soknad.sendes} />
        </section>
      )}

      {soknad.status === "avvist" && (
        <section>
          <h2>Søknaden</h2>
          <p>Søknaden ble ikke godkjent.</p>
          {soknad.merknad && <p className="bonde-merknad">{soknad.merknad}</p>}
          <Soknaden navn={soknad.navn} innhold={soknad.innhold} sendes={soknad.sendes} />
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
          <Oppsett id={soknad.id} nokkel={soknad.nokkel} start={soknad.utkast ?? tomtUtkast(soknad)} sorter={sorter} />
        </>
      )}

      {soknad.status === "til_godkjenning" && (
        <section>
          <h2>Sendt til godkjenning</h2>
          <p>Droppet er sendt til godkjenning, og kan ikke endres mens det ligger der.</p>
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

function Soknaden(props: { navn: string; innhold: string; sendes: string }) {
  return (
    <dl className="bonde-fakta">
      <dt>Navn</dt>
      <dd>{props.navn}</dd>
      <dt>Innhold</dt>
      <dd className="bonde-linjer">{props.innhold}</dd>
      <dt>Sendes</dt>
      <dd>{props.sendes}</dd>
    </dl>
  )
}

// Kontrakten sier at utkastet er null til søknaden er godkjent. Skulle det likevel mangle i status utkast,
// begynner oppsettet med det hun søkte om.
const tomtUtkast = (soknad: { navn: string; sendes: string }): Utkast => ({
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
  varer: [],
  pakker: [],
})
