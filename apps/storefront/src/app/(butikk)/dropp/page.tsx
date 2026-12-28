import { hentBonder, hentDroppliste } from "@lib/bk/api"
import { utvalgteBonder } from "@lib/bk/forside"
import { absolutt, droppadresse, sidedata } from "@lib/bk/nettsted"
import { Droppkort } from "@lib/bk/typer"
import { droppord } from "@modules/bk/alledropp/deler"
import Droppflis from "@modules/bk/alledropp/droppflis"
import { FARGEPRIKK } from "@modules/bk/alledropp/farger"
import Filterlinje, { Nedtrekksliste } from "@modules/bk/alledropp/filterlinje"
import Hoveddropp from "@modules/bk/alledropp/hoveddropp"
import { medLagretBrett } from "@modules/bk/alledropp/lagret"
import Pluggene from "@modules/bk/alledropp/pluggene"
import Pluggknapp from "@modules/bk/alledropp/pluggknapp"
import { Ingendropp, Nestedropp, Tomtresultat } from "@modules/bk/alledropp/tilstander"
import {
  antallValgt,
  droppadresseMed,
  Gruppe,
  GRUPPER,
  kartsteder,
  KJENTE,
  lesValg,
  navnFraDroppene,
  passer,
  TOMT_VALG,
  valggrupper,
  veksle,
} from "@modules/bk/alledropp/utvalg"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { bondeneI } from "@modules/bk/felles/bondemerke"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import Inntoning from "@modules/bk/felles/inntoning"
import { Metadata } from "next"
import { getLocale, getTranslations } from "next-intl/server"
import { CSSProperties } from "react"
import "styles/landing.css"
import "styles/alle-dropp.css"

// ALLE DROPP: /dropp, fra design/runde17/dropp-ny.html (standardvalgene). Filterlinjen øverst, droppet som haster mest
// i toppen, «Åpne nå» som kort og «Kommer» som lave rader. Under dem hva et dropp er, Martes animerte plugger (#plugg)
// og slik virker et dropp (#slik). Utvalget står i adressen, så filtrene virker uten JavaScript, og filtrerte
// adresser blir ikke egne treff. Søkemotorene får siden som CollectionPage med droppene som ItemList.

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const tekster = async () => {
  const t = await getTranslations("dropp.liste")
  return { tittel: t("tittel"), beskrivelse: t("beskrivelse") }
}

// Filtrerte adresser kan deles, men blir ikke egne treff: «noindex, follow» og canonical til /dropp.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [{ tittel, beskrivelse }, valg] = await Promise.all([tekster(), searchParams.then(lesValg)])
  const data = await sidedata({ tittel, beskrivelse, sti: "/dropp", bilde: null })
  return antallValgt(valg) ? { ...data, robots: { index: false, follow: true } } : data
}

// De åpne først, så de som kommer. Innenfor hver gruppe står de som Medusa gir dem, det som haster mest først.
const apneForst = (dropp: Droppkort[]) =>
  [...dropp].sort((a, b) => Number(b.status === "apent") - Number(a.status === "apent"))

// Listene på linjen: Sted, Kategori (livssyklus og bruk), Blomst og Farge.
const LISTER: [Nedtrekksliste["id"], Gruppe[]][] = [
  ["sted", ["sted"]],
  ["kategori", ["livssyklus", "bruk"]],
  ["blomst", ["blomst"]],
  ["farge", ["farge"]],
]

const STEG = ["en", "to", "tre"] as const

export default async function AlleDropp({ searchParams }: Props) {
  const valg = lesValg(await searchParams)
  const [hentet, ord, { tittel, beskrivelse }, sprak] = await Promise.all([
    hentDroppliste(),
    droppord(),
    tekster(),
    getLocale(),
  ])
  const { t } = ord
  const alle = apneForst(hentet)
  const liste = alle.filter((d) => passer(d, valg))
  // Hoveddroppet er det første i listen: det åpne som haster mest, eller det som åpner først når ingen er åpne.
  // Tallene i overskriftene teller det som står under dem, uten hoveddroppet.
  const [hoved, ...resten] = liste
  const apne = resten.filter((d) => d.status === "apent")
  const kommer = resten.filter((d) => d.status !== "apent")
  const [lagret, bonder] = await Promise.all([
    medLagretBrett(liste),
    alle.length ? [] : hentBonder().then(utvalgteBonder, () => []),
  ])

  // Filtrene. Navnene på stedene og slektene står på droppene, de andre i meldingene.
  const { steder, slekter } = navnFraDroppene(alle)
  const navn = (gruppe: Gruppe, verdi: string) =>
    gruppe === "sted"
      ? (steder.get(verdi) ?? verdi)
      : gruppe === "blomst"
        ? (slekter.get(verdi) ?? verdi)
        : KJENTE[gruppe]?.includes(verdi)
          ? t(`filter.verdi.${gruppe}.${verdi}`)
          : verdi
  const hex = (verdi: string) => FARGEPRIKK[verdi] ?? null
  const grupper = alle.length < 2 ? [] : valggrupper(alle, valg, navn, hex)
  const lister = LISTER.flatMap(([id, ider]): Nedtrekksliste[] => {
    const deler = grupper.filter((g) => ider.includes(g.gruppe))
    return deler.length
      ? [
          {
            id,
            deler,
            valgt: ider.reduce((sum, g) => sum + valg[g].length, 0),
            fjern: droppadresseMed({ ...valg, ...Object.fromEntries(ider.map((g) => [g, []])) }),
          },
        ]
      : []
  })
  const valgte = GRUPPER.flatMap((gruppe) =>
    valg[gruppe].map((id) => ({
      gruppe,
      id,
      navn: navn(gruppe, id),
      antall: 0,
      valgt: true,
      href: droppadresseMed(veksle(valg, gruppe, id)),
      hex: gruppe === "farge" ? hex(id) : null,
    }))
  )
  const fjernAlle = droppadresseMed(TOMT_VALG)
  // Kartet hører til stedene, og trengs bare når droppene har punkter.
  const kart =
    grupper.some((g) => g.gruppe === "sted") && alle.some((d) => d.punkter.length)
      ? kartsteder(alle, valg, steder, ord.lapp)
      : null

  const del = (id: "apne" | "kommer", dropp: Droppkort[]) =>
    dropp.length > 0 && (
      <section className={`droppdel d-${id}`} aria-labelledby={`del-${id}`}>
        <h2 className="delskille" id={`del-${id}`}>
          {t(`del.${id}`)} <small>{t("filter.antallDropp", { antall: dropp.length })}</small>
        </h2>
        <ul className={id === "apne" ? "flisliste" : "flisliste radliste"}>
          {dropp.map((d) => (
            <Droppflis key={d.handle} d={d} form={id === "apne" ? "kort" : "rad"} ord={ord} lagret={lagret.has(d.handle)} />
          ))}
        </ul>
      </section>
    )

  const innhold = !alle.length ? (
    <Ingendropp bonder={bonder} />
  ) : !hoved ? (
    <Tomtresultat
      fjernAlle={fjernAlle}
      forslag={valgte.flatMap((v) => {
        const uten = veksle(valg, v.gruppe, v.id)
        const antall = alle.filter((d) => passer(d, uten)).length
        // «Uten Stavanger», «Uten Skabiosa», men «Uten rosa» og «Uten snittblomst».
        const navnet = v.gruppe === "sted" || v.gruppe === "blomst" ? v.navn : v.navn.toLowerCase()
        return antall ? [{ navn: navnet, antall, href: v.href }] : []
      })}
    />
  ) : (
    <>
      <Hoveddropp d={hoved} ord={ord} lagret={lagret.has(hoved.handle)} />
      {del("apne", apne)}
      {del("kommer", kommer)}
      {alle.length === 1 && <Nestedropp />}
    </>
  )

  return (
    <>
      <Hode aktiv="dropp" />
      <div className="landing">
        <main className="alledropp">
          <div className="bredde">
            <h1 className="skjult">{t("topp.tittel")}</h1>
            {/* Antallet meldes når utvalget endres. */}
            <p className="skjult" role="status">
              {antallValgt(valg) ? t("filter.treff", { antall: liste.length, alle: alle.length }) : ""}
            </p>
            <Filterlinje
              lister={lister}
              grupper={grupper}
              valgte={valgte}
              fjernAlle={fjernAlle}
              treff={liste.length}
              alle={alle.length}
              kart={kart}
            />
          </div>
          <div className="bredde" id="droppene">
            {innhold}
          </div>

          <Pluggene />

          <section className="kapittel" id="slik" aria-labelledby="alledropp-slik">
            <div className="bredde">
              <header className="kapittelhode" data-vis="">
                <h2 id="alledropp-slik">{t("slik.tittel")}</h2>
              </header>
              <ol className="steg">
                {STEG.map((steg, i) => (
                  <li key={steg} data-vis="" style={{ "--i": i } as CSSProperties}>
                    <b>{t(`slik.${steg}.tittel`)}</b>
                    {t(`slik.${steg}.tekst`)}
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <Pluggknapp />
        </main>
      </div>
      <Bunn />
      <Inntoning />
      <StrukturertData
        data={{
          "@type": "CollectionPage",
          name: tittel,
          description: beskrivelse,
          url: absolutt("/dropp"),
          inLanguage: sprak,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: liste.length,
            itemListElement: liste.map((ett, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: [ett.navn, ...bondeneI(ett).map((bonde) => bonde.merke)].join(", "),
              url: absolutt(droppadresse(ett.bonde?.handle, ett.handle)),
            })),
          },
        }}
      />
    </>
  )
}
