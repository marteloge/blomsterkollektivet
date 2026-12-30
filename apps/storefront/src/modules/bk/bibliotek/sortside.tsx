import { absolutt, bondeadresse, droppadresse, slektsadresse, sortadresse } from "@lib/bk/nettsted"
import { delProve, erProvedropp } from "@lib/bk/prove"
import { Droppbonde, SelgesI, Sortside } from "@lib/bk/typer"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import { artsfakta, hoydeFor } from "@modules/bk/bibliotek/fakta"
import { Plantenavn } from "@modules/bk/bibliotek/fliser"
import Galleri, { Galleribilde } from "@modules/bk/bibliotek/galleri"
import { sortssporsmal } from "@modules/bk/bibliotek/sporsmal"
import SporsmalOgSvar from "@modules/bk/bibliotek/sporsmal-og-svar"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import {
  artsnavnMidt,
  bildeMedRolle,
  cm,
  fargetekst,
  Formaterer,
  leveringslinje,
  livsmerke,
  maneder,
  navnPa,
  Oversetter,
  portrettAlt,
  somListe,
  sortfarger,
  stilkerAlt,
} from "@modules/bk/bibliotek/tekster"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { stor } from "@modules/bk/felles/format"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import Link from "next/link"
import { ReactNode } from "react"
import "styles/bibliotek-sort.css"

// SORTSSIDEN (Svev, designmalen #sort): galleriet til venstre. Til høyre arten, navnet, faktaene som par i en <dl>,
// og salget: salgsstatus styrer knappen (se Salg under). Under: flere sorter i slekten som en klynge av blomsterhoder,
// om arten med resten av faktaene, og spørsmål og svar. Teksten søkemotorer og skjermlesere trenger, står under
// blomstene, som i skissen.

const ROLLER = ["stilker", "portrett", "plante", "bukett", "plugg", "annet"] as const
type Rolle = (typeof ROLLER)[number]
const rolleFor = (rolle: string): Rolle => ROLLER.find((kjent) => kjent === rolle) ?? "annet"

// Er det ikke sjekket om bildet er frilagt, gjetter filtypen: PNG og WebP har som regel gjennomsiktig bakgrunn her.
const FRILAGT_TYPE = /\.(png|webp)(\?|#|$)/i

// Stilkene viser mest av planten og står først. Ellers rekkefølgen bonden eller redaktøren har satt.
const galleribilder = (t: Oversetter, sort: Sortside): Galleribilde[] =>
  [...sort.bilder]
    .sort((a, b) => Number(a.rolle !== "stilker") - Number(b.rolle !== "stilker") || a.rekkefolge - b.rekkefolge)
    .map((bilde) => {
      const rolle = rolleFor(bilde.rolle)
      const navn = sort.fullt_navn
      return {
        bilde: { url: bilde.url, rolle: bilde.rolle, kreditering: bilde.kreditering, ki_generert: bilde.ki_generert },
        hva: t(`galleri.rolle.${rolle}`),
        alt:
          rolle === "stilker"
            ? stilkerAlt(t, navn)
            : rolle === "portrett"
              ? portrettAlt(t, navn)
              : (bilde.alt ?? t(`galleri.alt.${rolle}`, { navn })),
        frilagt: bilde.frilagt ?? FRILAGT_TYPE.test(bilde.url),
      }
    })

// Faktaene øverst, som par i en <dl> med tynne linjer (Svev: pilleformen betyr at noe kan trykkes): farge, blomsten,
// livssyklus med kulden, vaseliv, høyde, blomstring, lys og bruk. Bare det sorten og arten har verdi for.
const toppfakta = (t: Oversetter, format: Formaterer, sort: Sortside): [string, ReactNode][] => {
  const { art } = sort
  const hoyde = hoydeFor(sort, art)
  const vmin = art.vaseliv_dager_min ?? null
  const vmax = art.vaseliv_dager_max ?? null
  const blomstrer = maneder(format, art.blomstring_fra, art.blomstring_til)
  const farge = fargetekst(t, format, sort)
  return (
    [
      [
        t("fakta.farge"),
        farge && (
          <>
            <i className="prikk" aria-hidden="true" />
            {farge}
          </>
        ),
      ],
      [t("fakta.blomst"), cm(sort.blomst_cm_min, sort.blomst_cm_max)],
      [t("fakta.levetid"), livsmerke(t, { levetid: art.levetid, kulde: art.kulde ?? null })],
      [
        t("fakta.vaseliv"),
        (vmin ?? vmax) !== null &&
          t("fakta.dager", { dager: vmin !== null && vmax !== null && vmin !== vmax ? `${vmin}–${vmax}` : String(vmin ?? vmax) }),
      ],
      [t("fakta.hoyde"), cm(hoyde.hoyde_cm_min, hoyde.hoyde_cm_max)],
      [t("fakta.blomstrer"), blomstrer && stor(blomstrer)],
      [t("fakta.lys"), art.lys.map((lys) => navnPa(t, "lys", lys)).join(", ")],
      [t("fakta.bruk"), art.bruk.map((bruk) => navnPa(t, "bruk", bruk)).join(", ")],
    ] as [string, ReactNode][]
  ).filter(([, verdi]) => verdi)
}

type Dyrker = { bonde: Droppbonde; lenke: string; tekst: string }

// SALGET: status for de ekte droppene (prøvedroppene er tatt ut før dette), med hver sin setning. Åpent: et dropp som
// tar imot bestillinger nå. Planlagt: et dropp som kommer. Stengt: et åpent dropp som ikke tar imot flere bestillinger
// (fasen er null etter stengetid, eller når det er utsolgt). Avsluttet: droppet pakkes eller er sendt. Ingen: ingen
// dropp med sorten. Kjent tak: Medusa sier ikke om et åpent dropp er utsolgt eller bare stengt, så de deler setning.
type Salg = "apent" | "planlagt" | "stengt" | "avsluttet" | "ingen"
const erApent = (dropp: SelgesI) => dropp.status === "apent" && Boolean(dropp.fase)
const erPlanlagt = (dropp: SelgesI) => dropp.status === "kommer" || dropp.status === "planlagt"
const salgFor = (selgesI: SelgesI[]): Salg =>
  selgesI.some(erApent)
    ? "apent"
    : selgesI.some(erPlanlagt)
      ? "planlagt"
      : selgesI.some((dropp) => dropp.status === "apent")
        ? "stengt"
        : selgesI.length
          ? "avsluttet"
          : "ingen"

// «Kan bestilles av» er bøndene i et åpent dropp med sorten, nærmeste frist først. «Dyrkes av» er de andre: med et
// dropp som kommer, eller som dyrker den uten dropp nå. Hver bonde står én gang, der hun er nærmest å kunne selge.
const dyrkere = (t: Oversetter, format: Formaterer, sort: Sortside, sprak: string) => {
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  const apne = new Map<string, Dyrker>()
  const andre = new Map<string, Dyrker>()
  for (const dropp of sort.selges_i) {
    const lenke = droppadresse(dropp.bonde?.handle, dropp.dropp)
    const bonder = dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder
    // Et åpent dropp tar imot bestillinger bare i en fase. Etter stengetid, før statusen er byttet, er fasen null.
    if (erApent(dropp)) {
      const tekst = [
        dropp.fase === "sluttsalg" && dropp.stenger_at
          ? t("sort.sluttsalg", { dato: dato(dropp.stenger_at) })
          : dropp.frist_at && t("sort.bestillInnen", { dato: dato(dropp.frist_at) }),
        dropp.sendes && leveringslinje(t, dropp.sendes, sprak),
      ]
        .filter(Boolean)
        .join(" ")
      for (const bonde of bonder) {
        if (!apne.has(bonde.handle)) {
          apne.set(bonde.handle, { bonde, lenke, tekst })
        }
      }
    }
  }
  for (const dropp of sort.selges_i) {
    const kommer = erPlanlagt(dropp)
    const stengt = dropp.status === "apent" && !dropp.fase
    if (!kommer && !stengt) {
      continue
    }
    const lenke = droppadresse(dropp.bonde?.handle, dropp.dropp)
    const tekst = stengt
      ? t("sort.stengt")
      : dropp.apner_at
        ? t("sort.apner", { dato: dato(dropp.apner_at) })
        : t("sort.kommer")
    for (const bonde of dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder) {
      if (!apne.has(bonde.handle) && !andre.has(bonde.handle)) {
        andre.set(bonde.handle, { bonde, lenke, tekst })
      }
    }
  }
  for (const bonde of sort.dyrkes_av ?? []) {
    if (!apne.has(bonde.handle) && !andre.has(bonde.handle)) {
      andre.set(bonde.handle, { bonde, lenke: bondeadresse(bonde.handle), tekst: t("sort.harIkkeApnet") })
    }
  }
  return { apne: [...apne.values()], andre: [...andre.values()] }
}

function Dyrkerliste({ tittel, rader }: { tittel: ReactNode; rader: Dyrker[] }) {
  return (
    <>
      <h3 className="smalltittel">{tittel}</h3>
      <ul className="dyrkere">
        {rader.map(({ bonde, lenke, tekst }) => (
          <li key={bonde.handle}>
            <Link className="dyrker" href={lenke}>
              {bonde.bilde ? (
                <span className="ansikt">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bonde.bilde}
                    alt=""
                    loading="lazy"
                    style={utsnitt(bonde)}
                  />
                </span>
              ) : (
                <span className="ansikt uten" aria-hidden="true">
                  {bonde.merke.charAt(0)}
                </span>
              )}
              <span>
                <b>{bonde.merke}</b>
                <span>{tekst}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

// Faktaene om sorten og arten under «Om arten», i fast rekkefølge. Bare radene som har en verdi, og ikke de som
// alt står øverst (toppfakta).
const fakta = (t: Oversetter, format: Formaterer, sort: Sortside, utenom: Set<string>) =>
  (
    [
      [t("sort.latinsk"), <i key="latinsk" lang="la">{sort.art.latinsk_navn}</i>],
      [t("fakta.farge"), fargetekst(t, format, sort)],
      [t("fakta.blomst"), cm(sort.blomst_cm_min, sort.blomst_cm_max)],
      [t("fakta.egenskaper"), sort.egenskaper.length > 0 && stor(sort.egenskaper.join(", "))],
      ...artsfakta(t, format, sort.art, hoydeFor(sort, sort.art)),
      [
        t("fakta.serie"),
        sort.serie && (
          <>
            {sort.serie.navn}
            {sort.serie.omtale && <span className="mer">{sort.serie.omtale}</span>}
          </>
        ),
      ],
      [t("fakta.foredler"), sort.serie?.foredler],
    ] as [string, ReactNode][]
  ).filter(([navn, verdi]) => verdi && !utenom.has(navn))

// Taxon med arten og slekten over seg, så svarmotorene ser hvor sorten hører hjemme.
const taxon = (sort: Sortside, bilder: string[]) => {
  const { art } = sort
  const { slekt } = art
  // Navnet på kundens språk er et annet navn på arten, ikke når Medusa sendte det latinske.
  const artsnavn = [!art.navn_latinsk && art.navn, ...art.andre_navn].filter(Boolean)
  return {
    "@type": "Taxon",
    name: sort.fullt_navn,
    taxonRank: "cultivar",
    alternateName: sort.andre_navn.length ? sort.andre_navn : undefined,
    image: bilder.length ? bilder.map(absolutt) : undefined,
    url: absolutt(sortadresse(slekt.handle, sort.handle)),
    description: sort.omtale ?? undefined,
    parentTaxon: {
      "@type": "Taxon",
      name: art.latinsk_navn,
      taxonRank: "species",
      alternateName: artsnavn.length ? artsnavn : undefined,
      url: absolutt(`${slektsadresse(slekt.handle)}#${art.handle}`),
      parentTaxon: {
        "@type": "Taxon",
        name: slekt.latinsk_navn,
        taxonRank: "genus",
        alternateName: slekt.navn_latinsk ? undefined : slekt.navn,
        url: absolutt(slektsadresse(slekt.handle)),
      },
    },
  }
}

export default async function Sortsiden({ sort: hentet }: { sort: Sortside }) {
  const [t, format, sprak] = await Promise.all([getTranslations("bibliotek"), getFormatter(), getLocale()])
  // Prøvedroppene (lib/bk/prove.ts) er ikke salg: de styrer ikke status og knapp, og spørsmålet om hvor sorten kan
  // kjøpes, nevner dem ikke. De står for seg, merket «Prøve», uten frist, sending og nedtelling.
  const delt = delProve(hentet.selges_i, erProvedropp)
  const sort = { ...hentet, selges_i: delt.ekte }
  const { art } = sort
  const { slekt } = art
  const stilker = bildeMedRolle(sort.bilder, "stilker")
  const portrett = bildeMedRolle(sort.bilder, "portrett")
  const { apne, andre } = dyrkere(t, format, sort, sprak)
  const prove: Dyrker[] = delt.prove.flatMap((dropp) =>
    (dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder).map((bonde) => ({
      bonde,
      lenke: droppadresse(dropp.bonde?.handle, dropp.dropp),
      tekst: t("prove.tekst"),
    }))
  )
  const topp = toppfakta(t, format, sort)
  const salg = salgFor(sort.selges_i)
  // Første åpne dropp har nærmeste frist (Medusa sorterer selges_i slik). Det er der «Se i droppet» fører.
  const forsteApne = sort.selges_i.find(erApent)
  const planlagt = sort.selges_i.filter(erPlanlagt)
  const apner = planlagt
    .map((dropp) => dropp.apner_at)
    .filter((tid): tid is string => Boolean(tid))
    .sort()[0]
  const salgslinje = {
    apent: t("sort.salg.apent", { antall: new Set(apne.map((rad) => rad.bonde.handle)).size }),
    planlagt: apner
      ? t("sort.salg.planlagtDato", { dato: format.dateTime(new Date(apner), { day: "numeric", month: "long" }) })
      : t("sort.salg.planlagt"),
    stengt: t("sort.salg.stengt"),
    avsluttet: t("sort.salg.avsluttet"),
    ingen: andre.length ? t("sort.salg.ingen") : t("sort.ingenBonde"),
  }[salg]
  const folg = {
    mal: { type: "sort" as const, slekt: slekt.handle, handle: sort.handle },
    navn: sort.fullt_navn,
    bilde: portrett?.url ?? null,
  }

  return (
    <div className="bibsort">
      <div className="bredde">
        <Brodsmuler
          ledd={[
            { navn: t("tittel"), sti: "/blomst" },
            { navn: slekt.navn, sti: slektsadresse(slekt.handle) },
            { navn: sort.fullt_navn, sti: sortadresse(slekt.handle, sort.handle) },
          ]}
        />

        <div className="s1" style={sortfarger(sort.fargegrupper)}>
          <Galleri navn={sort.fullt_navn} bilder={galleribilder(t, sort)} />

          <div className="s1tekst">
            <p className="overlinje">
              {[<Plantenavn key="art" navn={art} />, sort.serie && t("sort.serie", { serie: sort.serie.navn })]
                .filter(Boolean)
                .map((del, i) => (
                  <span key={i}>
                    {i > 0 && " · "}
                    {del}
                  </span>
                ))}
            </p>
            <h1>{sort.fullt_navn}</h1>
            {sort.omtale && <p className="omtale">{sort.omtale}</p>}
            {topp.length > 0 && (
              <dl className="data">
                {topp.map(([navn, verdi]) => (
                  <div key={navn}>
                    <dt>{navn}</dt>
                    <dd>{verdi}</dd>
                  </div>
                ))}
              </dl>
            )}

            {/* SALGSSTATUS STYRER KNAPPEN. Åpent salg: bøndene med fristen og leveringslinjen, så én fylt «Se i
                droppet», og «Følg» som kontur. Ellers er «Følg» den fylte hovedhandlingen. */}
            <section className="salg" aria-labelledby="bibsort-salg">
              <h2 id="bibsort-salg" className="bib-skjult">
                {t("sort.salg.tittel")}
              </h2>
              <p className={`salgslinje salg-${salg}`}>
                {salg === "apent" && <i className="kanikon" aria-hidden="true" />}
                <b>{salgslinje}</b>
                {salg !== "apent" && <> {t("sort.ingenBondeFolg")}</>}
              </p>
              {apne.length > 0 && <Dyrkerliste tittel={t("sort.kanBestillesAv")} rader={apne} />}
              <div className="handling">
                {forsteApne ? (
                  <>
                    <Link className="knapp" href={droppadresse(forsteApne.bonde?.handle, forsteApne.dropp)}>
                      {t("sort.salg.seDroppet")} <span aria-hidden="true">→</span>
                    </Link>
                    <Folgknapp variant="kontur" info={folg} />
                  </>
                ) : (
                  <Folgknapp variant="stor" info={folg} />
                )}
              </div>
              {andre.length > 0 && (
                <Dyrkerliste tittel={apne.length ? t("sort.dyrkesOgsaAv") : t("sort.dyrkesAv")} rader={andre} />
              )}
              {prove.length > 0 && (
                <Dyrkerliste
                  tittel={
                    <>
                      {t("prove.tittel")} <span className="provemerke">{t("prove.merke")}</span>
                    </>
                  }
                  rader={prove}
                />
              )}
            </section>
          </div>
        </div>

        <section className="naboer" aria-labelledby="bibsort-naboer">
          <h2 id="bibsort-naboer" className="smalltittel">
            {sort.i_slekten.length
              ? t("sort.flereSorter", { slekt: slekt.navn })
              : t("sort.slekten", { slekt: slekt.navn })}
          </h2>
          {sort.i_slekten.length > 0 && (
            <ul className="sortklynge">
              {sort.i_slekten.map((nabo) => (
                <li key={nabo.handle}>
                  <Link className="treff" href={sortadresse(slekt.handle, nabo.handle)}>
                    {nabo.portrett ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={nabo.portrett} alt="" width={380} height={380} loading="lazy" />
                    ) : (
                      <span className="utenbilde" aria-hidden="true">
                        <small>{nabo.fullt_navn}</small>
                      </span>
                    )}
                    <b className={nabo.portrett ? undefined : "bib-skjult"}>{nabo.fullt_navn}</b>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="allesorter">
            <Link className="lenke" href={slektsadresse(slekt.handle)}>
              {sort.antall_i_slekten > 1
                ? t("sort.seAlle", { antall: sort.antall_i_slekten, slekt: slekt.navn })
                : t("sort.omSlekten", { slekt: slekt.navn })}
            </Link>
          </p>
        </section>

        <section className="omarten" aria-labelledby="bibsort-omarten">
          <div>
            <h2 id="bibsort-omarten">{t("sort.om", { art: artsnavnMidt(art) })}</h2>
            {art.omtale && <p>{art.omtale}</p>}
            {art.andre_navn.length > 0 && (
              <p className="dus">{t("ogsaKalt", { navn: somListe(format, art.andre_navn) })}</p>
            )}
            {art.dyrkerad && (
              <>
                <h3>{t("dyrkerad")}</h3>
                <p className="dyrkerad">{art.dyrkerad}</p>
              </>
            )}
          </div>
          <dl className="sortfakta">
            {fakta(t, format, sort, new Set(topp.map(([navn]) => navn))).map(([navn, verdi]) => (
              <div key={navn}>
                <dt>{navn}</dt>
                <dd>{verdi}</dd>
              </div>
            ))}
          </dl>
        </section>

        <SporsmalOgSvar par={sortssporsmal(t, format, sort)} />

        <StrukturertData data={taxon(sort, [stilker, portrett].flatMap((bilde) => (bilde ? [bilde.url] : [])))} />
      </div>
    </div>
  )
}
