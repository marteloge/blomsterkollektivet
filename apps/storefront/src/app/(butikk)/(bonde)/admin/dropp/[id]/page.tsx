import { hentDroppForEndring, hentSoknad, hentSort, hentSortforslag, sokSorter } from "@lib/bk/api"
import { trekkSoknad, trekkTilbake } from "@lib/bk/bonde"
import { hentRabattkort } from "@lib/bk/rabattkode"
import { Droppsoknad, Sortforslag, Utkast } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import Bekreft from "@modules/bk/bonde/bekreft"
import Droppendringsskjema from "@modules/bk/bonde/droppendring"
import { Portrett, Sortnavn } from "@modules/bk/bonde/felter"
import Oppsett, { Sortinfo } from "@modules/bk/bonde/oppsett"
import Oppsummering from "@modules/bk/bonde/oppsummering"
import Soknadsskjema from "@modules/bk/bonde/soknadsskjema"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { useTranslations } from "next-intl"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Fragment } from "react"
import "styles/bonde.css"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("dropp") }
}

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
        venter: (f.status === "foreslatt" || f.status === "rettes") && ventende.has(nokkelFor(f)),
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

// Tilbake-lenken øverst på sidene her.
function Tilbake({ tekst }: { tekst: string }) {
  return (
    <Link className="tilbake" href="/admin/dropp">
      <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M32 8H1M8 1 1 8l7 7" />
      </svg>
      {tekst}
    </Link>
  )
}

// Et dropp som er lagt ut, slik bonden endrer det. Adressen er droppets: /admin/dropp/<dropp>. Søknadene har id-er
// som begynner med «dsok_», og en adresse til et dropp kan ikke ha understrek, så de to kan ikke forveksles.
async function Droppside({ handle }: { handle: string }) {
  const [dropp, sortforslag, t, kort] = await Promise.all([
    hentDroppForEndring(handle),
    hentSortforslag(),
    getTranslations("admin"),
    hentRabattkort(handle),
  ])
  if (!dropp) {
    notFound()
  }
  return (
    <div className="bonde-side">
      <Tilbake tekst={t("droppene.droppeneDine")} />
      <h1>{dropp.navn}</h1>
      <Droppendringsskjema
        start={dropp}
        forslag={sortforslag?.forslag ?? []}
        arter={sortforslag?.arter ?? []}
        rabattkort={"rabattkort" in kort ? kort.rabattkort : null}
      />
    </div>
  )
}

// Ett dropp bonden har søkt om. Hva siden viser, kommer an på hvor langt søknaden har kommet.
export default async function Droppsoknadside({ params }: Props) {
  const { id } = await params
  await krevBonde(`/admin/dropp/${id}`)
  if (!id.startsWith("dsok_")) {
    return <Droppside handle={id} />
  }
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
  const [t, format] = await Promise.all([getTranslations("admin"), getFormatter()])
  // Søknaden kan trekkes mens den venter på svar, og mens hun er bedt om å rette den. Siden spør først.
  const trekk = (
    <Bekreft
      knapp={t("dropp.trekk.knapp")}
      sporsmal={t("dropp.trekk.sporsmal")}
      tekst={t("dropp.trekk.tekst")}
      ja={t("dropp.trekk.ja")}
      avbryt={t("dropp.trekk.avbryt")}
      handling={trekkSoknad.bind(null, soknad.id)}
    />
  )

  return (
    <div className="bonde-side">
      <Tilbake tekst={t("droppene.droppeneDine")} />
      <h1>{soknad.utkast?.navn || soknad.navn}</h1>
      <p className="konto-ingress">
        <span className="konto-lapp">{t(`soknadsstatus.${soknad.status}`)}</span>
      </p>

      {soknad.status === "soknad" && (
        <section>
          <h2>{t("soknad.soknaden")}</h2>
          <p>{t("soknad.venter")}</p>
          {soknad.rettet_at && (
            <p>
              {t("dropp.rett.rettet", {
                dato: format.dateTime(new Date(soknad.rettet_at), { day: "numeric", month: "long" }),
              })}
            </p>
          )}
          <Soknaden soknad={soknad} sorter={sorter} />
          {trekk}
        </section>
      )}

      {soknad.status === "rettes" && (
        <section>
          <h2>{t("dropp.rett.tittel")}</h2>
          <p>{t("dropp.rett.tekst")}</p>
          {soknad.merknad && (
            <div className="bonde-beskjed" role="note">
              <strong>{t("soknad.beskjed")}</strong>
              <p>{soknad.merknad}</p>
            </div>
          )}
          <Soknadsskjema forslag={forslag} arter={sortforslag?.arter ?? []} rett={{ soknad, sorter }} />
          <div className="bonde-trekk">{trekk}</div>
        </section>
      )}

      {soknad.status === "trukket" && (
        <section>
          <h2>{t("soknad.soknaden")}</h2>
          <p>{t("dropp.trekk.trukket")}</p>
          <p className="bonde-knapper">
            <Link className="knapp" href="/admin/dropp/ny">
              {t("dropp.trekk.sokPaNytt")}
            </Link>
          </p>
          <Soknaden soknad={soknad} sorter={sorter} />
        </section>
      )}

      {soknad.status === "avvist" && (
        <section>
          <h2>{t("soknad.soknaden")}</h2>
          <p>{t("soknad.ikkeGodkjent")}</p>
          {soknad.merknad && <p className="bonde-merknad">{soknad.merknad}</p>}
          <Soknaden soknad={soknad} sorter={sorter} />
        </section>
      )}

      {soknad.status === "utkast" && (
        <>
          {soknad.merknad && (
            <div className="bonde-beskjed" role="note">
              <strong>{t("soknad.beskjed")}</strong>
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
          <h2>{t("soknad.sendtTittel")}</h2>
          <p>{t("soknad.sendtTekst")}</p>
          {venterIUtkast && <p>{t("soknad.sorterVenter")}</p>}
          {avvistIUtkast && <p>{t("soknad.sortAvvist")}</p>}
          <p className="bonde-knapper">
            <a
              className="knapp konto-kontur"
              href={`/forhandsvis/${soknad.id}?nokkel=${encodeURIComponent(soknad.nokkel)}`}
              target="_blank"
              rel="noreferrer"
            >
              {t("soknad.forhandsvisning")}
            </a>
          </p>
          {soknad.utkast && <Oppsummering utkast={soknad.utkast} sorter={sorter} />}
          <div className="bonde-kort-skjema">
            <Skjema handling={trekkTilbake} knapp={t("soknad.trekkTilbake")} kontur>
              <input type="hidden" name="id" value={soknad.id} />
            </Skjema>
          </div>
        </section>
      )}

      {soknad.status === "lagt_ut" && (
        <section>
          <h2>{t("soknad.lagtUtTittel")}</h2>
          <p>{t("soknad.lagtUtTekst")}</p>
          <p className="bonde-knapper">
            {soknad.dropp && (
              <Link className="knapp" href={`/admin/dropp/${soknad.dropp}`}>
                {t("dropp.endre.endre")}
              </Link>
            )}
            {soknad.dropp && (
              <Link className="knapp konto-kontur" href={`/dropp/${soknad.dropp}`}>
                {t("soknad.tilDroppet")}
              </Link>
            )}
            <Link className="knapp konto-kontur" href="/admin/dropp">
              {t("soknad.tilbakeTilAdmin")}
            </Link>
          </p>
        </section>
      )}
    </div>
  )
}

function Soknaden({ soknad, sorter }: { soknad: Droppsoknad; sorter: Record<string, Sortinfo> }) {
  const t = useTranslations("admin")
  return (
    <>
      <dl className="bonde-fakta">
        <dt>{t("soknad.fakta.navn")}</dt>
        <dd>{soknad.navn}</dd>
        <dt>{t("soknad.fakta.sendes")}</dt>
        <dd>{soknad.sendes}</dd>
        {(
          [
            ["pris", soknad.prising],
            ["sending", soknad.sending],
            ["pakking", soknad.pakking],
            ["mer", soknad.innhold],
          ] as const
        ).map(
          ([navn, tekst]) =>
            tekst && (
              <Fragment key={navn}>
                <dt>{t(`soknad.fakta.${navn}`)}</dt>
                <dd className="bonde-linjer">{tekst}</dd>
              </Fragment>
            )
        )}
      </dl>
      {soknad.sorter.length > 0 && (
        <>
          <h3 className="bonde-undertittel">{t("soknad.sortene")}</h3>
          <ul className="bonde-valgte">
            {soknad.sorter.map((del) => {
              const info = sorter[nokkelFor(del)]
              return (
                <li key={nokkelFor(del)}>
                  <Portrett url={info?.portrett ?? null} navn={info?.navn ?? del.sort} />
                  <Sortnavn navn={info?.navn ?? del.sort} venter={info?.venter ?? false} avvist={info?.avvist} />
                  {del.antall > 0 && (
                    <span className="bonde-antall">{t("enheter.plugger", { antall: del.antall })}</span>
                  )}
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
