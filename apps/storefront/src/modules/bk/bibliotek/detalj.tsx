import { bondeadresse, droppadresse, sortadresse } from "@lib/bk/nettsted"
import { Droppbonde, Oversiktssort, SelgesI } from "@lib/bk/typer"
import { merkene, utsnitt } from "@modules/bk/felles/bondemerke"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { Kanikon, Plantenavn, Plassholder, Prikk } from "./fliser"
import Kreditering from "./kreditering"
import { cm, fargetekst, Formaterer, livsmerke, Oversetter, sortfarger } from "./tekster"
import { Utvalgslenke } from "./filtergrupper"
import { erFoto, Utvalg } from "./utvalg"

// DEN VALGTE SORTEN: panelet til høyre på stor skjerm og arket fra bunnen på mobil. Ett bilde med fast høyde, navnet,
// artsnavnet og serien, faktaene, bøndene, og «Se hele sorten» og «Følg» fast nederst.

// Bonden uten portrett får forbokstaven i sirkelen, som på droppkortene.
function Ansikt({ bonde }: { bonde: Droppbonde }) {
  return bonde.bilde ? (
    <span className="ansikt">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
    </span>
  ) : (
    <span className="ansikt uten" aria-hidden="true">
      {bonde.merke.charAt(0)}
    </span>
  )
}

// Fakta som merker: farge, blomsten, livssyklus med kulden, vaseliv og høyde. Bare det som er kjent.
export function Merker({ sort }: { sort: Oversiktssort }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  const blomst = cm(sort.blomst_cm_min, sort.blomst_cm_max)
  const hoyde = cm(sort.art.hoyde_cm_min, sort.art.hoyde_cm_max)
  const { vaseliv_dager_min: fra, vaseliv_dager_max: til } = sort.art
  const farge = fargetekst(t, format, sort)
  return (
    <ul className="merker">
      {farge && (
        <li>
          {sort.fargegrupper.length > 0 && <Prikk grupper={sort.fargegrupper} />}
          {farge}
        </li>
      )}
      {blomst && <li>{t("panel.blomst", { cm: blomst })}</li>}
      <li>{livsmerke(t, sort.art)}</li>
      {(fra !== null || til !== null) && (
        <li>{t("panel.vaseliv", { dager: fra !== null && til !== null && fra !== til ? `${fra}–${til}` : String(fra ?? til) })}</li>
      )}
      {hoyde && <li>{t("panel.hoyde", { cm: hoyde })}</li>}
    </ul>
  )
}

const status = (t: Oversetter, format: Formaterer, dropp: SelgesI) => {
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  const linjer = [
    dropp.fase === "sluttsalg" && dropp.stenger_at
      ? t("panel.sluttsalg", { dato: dato(dropp.stenger_at) })
      : dropp.frist_at && t("panel.bestillInnen", { dato: dato(dropp.frist_at) }),
    dropp.sendes && t("panel.sendes", { nar: `${dropp.sendes.charAt(0).toLocaleLowerCase()}${dropp.sendes.slice(1)}` }),
  ]
  return linjer.filter(Boolean).join(" ")
}

// Overskriften sier hva bøndene under den gjør: «Kan bestilles av» står bare over droppene som kan bestilles nå. De som
// dyrker sorten uten, står under «Dyrkes også av», eller «Dyrkes av» når ingen kan ta imot bestilling.
function Dyrkere({ sort }: { sort: Oversiktssort }) {
  const t = useTranslations("bibliotek")
  const format = useFormatter()
  if (!sort.selges_i.length && !sort.dyrkes_av.length) {
    return (
      <p className="ingenbonde">
        <b>{t("panel.ingenBonde")}</b> {t("panel.ingenBondeFolg")}
      </p>
    )
  }
  return (
    <>
      {sort.selges_i.length > 0 && (
        <>
          <p className="smalltittel">
            <Kanikon />
            {t("panel.kanBestillesAv")}
          </p>
          <ul className="dyrkere">
            {sort.selges_i.map((dropp) => {
              const bonder = dropp.bonde ? [dropp.bonde, ...dropp.medbonder] : dropp.medbonder
              return (
                <li key={dropp.dropp}>
                  <Link className="dyrker" href={droppadresse(dropp.bonde?.handle, dropp.dropp)}>
                    <span className="ansikter">
                      {bonder.map((bonde) => (
                        <Ansikt key={bonde.handle} bonde={bonde} />
                      ))}
                    </span>
                    <span>
                      <b>{bonder.length ? merkene(format, bonder) : dropp.navn}</b>
                      <span>{status(t, format, dropp)}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
      {sort.dyrkes_av.length > 0 && (
        <>
          <p className="smalltittel">{sort.selges_i.length ? t("panel.dyrkesOgsaAv") : t("panel.dyrkesAv")}</p>
          <ul className="dyrkere">
            {sort.dyrkes_av.map((bonde) => (
              <li key={bonde.handle}>
                <Link className="dyrker" href={bondeadresse(bonde.handle)}>
                  <span className="ansikter">
                    <Ansikt bonde={bonde} />
                  </span>
                  <span>
                    <b>{bonde.merke}</b>
                    <span>{t("panel.harIkkeApnet")}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

type Props = {
  sort: Oversiktssort
  // «5 av 15» i listen som vises.
  nr: number
  antall: number
  // Utvalgene pilene og krysset fører til. Lenker, så de virker uten JavaScript. Bla erstatter punktet i historikken.
  forrige: Utvalg
  neste: Utvalg
  lukk: Utvalg
}

export default function Detalj({ sort, nr, antall, forrige, neste, lukk }: Props) {
  const t = useTranslations("bibliotek")
  const foto = sort.stilker && erFoto(sort.stilker) ? sort.stilker : null
  const bilde = sort.stilker ?? sort.portrett
  return (
    <>
      <div className="dtopp">
        <span className="dteller">{nr > 0 ? t("panel.teller", { nr, antall }) : ""}</span>
        <Utvalgslenke className="rund forrige" til={forrige} erstatt aria-label={t("panel.forrige")} />
        <Utvalgslenke className="rund neste" til={neste} erstatt aria-label={t("panel.neste")} />
        <Utvalgslenke className="rund lukk" til={lukk} aria-label={t("panel.lukk")} />
      </div>
      <div className={foto ? "dbilde dbilde-foto" : "dbilde"} style={sortfarger(sort.fargegrupper)}>
        {bilde ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="dstilk" src={bilde.url} alt={bilde.alt ?? ""} />
        ) : (
          <Plassholder klasse="dstilk" tekst={t("flis.bildeKommer")} />
        )}
        {sort.stilker && sort.portrett && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="dhode" src={sort.portrett.url} alt="" />
        )}
      </div>
      {bilde && (
        <Kreditering
          bilder={[
            ...(sort.stilker ? [{ bilde: sort.stilker, hva: t("bilde.stilkene") }] : []),
            ...(sort.portrett ? [{ bilde: sort.portrett, hva: t("bilde.blomsterhodet") }] : []),
          ]}
        />
      )}
      <div className="dtekst">
        <h2 id="dnavn" tabIndex={-1}>
          {sort.fullt_navn}
        </h2>
        <p className="dserie">
          <Plantenavn navn={sort.art} />
          {sort.serie && ` · ${t("panel.serien", { serie: sort.serie.navn })}`}
        </p>
        <Merker sort={sort} />
        <Dyrkere sort={sort} />
      </div>
      {/* Knappene står fast nederst i panelet. De ligger utenfor teksten, så de kan klebe over hele høyden, også over
          bildet når panelet er lavt (telefonen på tvers). */}
      <div className="handling">
        <Link className="knapp" href={sortadresse(sort.art.slekt.handle, sort.handle)}>
          {t("panel.seHele")}
        </Link>
        <Folgknapp
          variant="liten"
          info={{
            mal: { type: "sort", slekt: sort.art.slekt.handle, handle: sort.handle },
            navn: sort.fullt_navn,
            bilde: sort.portrett?.url ?? null,
          }}
        />
      </div>
    </>
  )
}
