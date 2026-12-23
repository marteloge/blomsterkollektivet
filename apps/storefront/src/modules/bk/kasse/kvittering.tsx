import type { Kvittering as Data } from "@lib/bk/kasse-typer"
import { bondeadresse, droppadresse } from "@lib/bk/nettsted"
import type { Dropp } from "@lib/bk/typer"
import { merkene } from "@modules/bk/felles/bondemerke"
import { kr, stor } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { hoderPaBrett, Selger, Vilkar } from "./felles"

// KVITTERINGEN (/bestilling/<id>). Alt her er lagret på ordren i Medusa: linjene, summen, adressen og selgeren slik
// hun sto i profilen da kunden bestilte. Droppet brukes bare til blomsterhodene, og kan være borte.
// status: det som står over takken på Min side (status og sporing). Siden rundt gir <main>.
// Kunden har én bestilling per dropp. Det hun har lagt til senere, er med i linjene og summen, og står for seg under
// dem. leggTil er lenken til å legge til mer, så lenge droppet er åpent og bestillingen ikke er pakket. varsel slår
// e-posten om droppet av eller på (apps/backend/src/workflows/ordre/kjopervarsel.ts).
export default function Kvittering(props: {
  k: Data
  dropp: Dropp | null
  status?: React.ReactNode
  leggTil?: string
  varsel?: () => Promise<void>
}) {
  const { k, dropp, status } = props
  const t = useTranslations("kasse")
  const td = useTranslations("dropp")
  const format = useFormatter()
  const merke = k.selger?.merke ?? ""
  const hoder = dropp ? hoderPaBrett(dropp, k.linjer) : []
  const dato = format.dateTime(new Date(k.lagt_inn), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Oslo" })
  const godtatt = k.vilkar.godtatt_at
    ? format.dateTime(new Date(k.vilkar.godtatt_at), {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Oslo",
      })
    : null
  const adresse = k.selger
    ? [k.selger.adresse, [k.selger.postnummer, k.selger.poststed].filter(Boolean).join(" ")].filter(Boolean).join(", ")
    : ""
  const b = (del: React.ReactNode) => <b>{del}</b>
  const kortDato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", timeZone: "Europe/Oslo" })

  return (
    <div className="kasse-kvittering">
      {status}
      {k.lagt_til && (
        <p className="kasse-stengt" role="status">
          {t("tillegg.lagtTil", { nummer: k.nummer })}
        </p>
      )}
      <section className="kasse-takk" aria-labelledby="takk">
        {hoder.length > 0 && (
          <div className="kasse-hoder" aria-hidden="true">
            {hoder.slice(0, 8).map(({ sort }) =>
              // eslint-disable-next-line @next/next/no-img-element
              sort.portrett ? <img key={sort.id} src={sort.portrett.url} alt="" /> : null
            )}
          </div>
        )}
        <h1 id="takk">{k.adresse?.fornavn ? t("kvittering.takk", { navn: k.adresse.fornavn }) : t("kvittering.takkUtenNavn")}</h1>
        <p>
          {k.epost ? t("kvittering.mottatt", { merke, epost: k.epost }) : t("kvittering.mottattUtenEpost", { merke })}
        </p>
        <p className="kasse-nummer">
          <span>{t.rich("kvittering.nummer", { nummer: k.nummer, b })}</span>
          <span>{t.rich("kvittering.lagtInn", { dato, b })}</span>
          {k.test && <span>{t.rich("kvittering.betaltMed", { b })}</span>}
        </p>
        {k.test && <span className="kasse-test">{t("kvittering.test")}</span>}
      </section>

      <ol className="kasse-naa">
        <li>
          <b>{t("kvittering.naTittel")}</b>
          {t("kvittering.naTekst", { merke })}
        </li>
        <li>
          <b>{stor(k.dropp.sendes)}</b>
          {t("kvittering.sendesTekst")}
        </li>
        <li>
          <b>{t("kvittering.sporsmalTittel")}</b>
          {k.selger?.epost
            ? t("kvittering.sporsmalTekst", { merke, epost: k.selger.epost, nummer: k.nummer })
            : t("kvittering.sporsmalUtenEpost", { merke, nummer: k.nummer })}
        </li>
      </ol>

      <div className="kasse-deler">
        <div>
          <section className="kasse-kort" aria-labelledby="bestilt">
            {/* Droppet er fra alle bøndene i det. Selgeren i kvitteringen er hovedbonden alene. */}
            <h2 id="bestilt">
              {t("brett.fra", {
                dropp: k.dropp.navn,
                merke: merkene(format, [...(k.selger ? [k.selger] : []), ...k.dropp.medbonder]),
              })}
            </h2>
            <ul className="linjer">
              {k.linjer.map((l, i) => (
                <li key={l.vare_id ?? i}>
                  <span>
                    <b>{l.navn}</b>
                    {l.type === "pakke"
                      ? t("brett.pakke", { antall: l.antall, plugger: l.plugger })
                      : td("antall.plugger", { antall: l.antall })}
                  </span>
                  <span className="belop">{kr(l.sum)}</span>
                </li>
              ))}
            </ul>
            <dl className="sum kasse-sum">
              <div>
                <dt>{stor(td("antall.plugger", { antall: k.plugger }))}</dt>
                <dd>{kr(k.sum.varer)}</dd>
              </div>
              {k.sum.rabatt > 0 && (
                <div className="spart">
                  <dt>{t("brett.rabatt")}</dt>
                  <dd>−{kr(k.sum.rabatt)}</dd>
                </div>
              )}
              <div>
                <dt>{t("brett.frakt")}</dt>
                <dd>{kr(k.sum.frakt)}</dd>
              </div>
            </dl>
            <dl className="sum kasse-betale">
              <div className="alt">
                <dt>{k.test ? t("brett.sum") : t("brett.betalt")}</dt>
                <dd>{kr(k.sum.total)}</dd>
              </div>
            </dl>
            <p className="kasse-smaa">{t("brett.mva", { belop: kr(k.sum.mva) })}</p>
            {k.tillegg.length > 0 && (
              <p className="kasse-smaa">
                {t("tillegg.senere")}{" "}
                {k.tillegg
                  .map((tillegg) => t("tillegg.linje", { dato: kortDato(tillegg.lagt_inn), plugger: tillegg.plugger, belop: kr(tillegg.total) }))
                  .join(" · ")}
              </p>
            )}
          </section>
          {k.adresse && (
            <section className="kasse-kort" aria-labelledby="sendesTil">
              <h2 id="sendesTil">{t("kvittering.sendesTil")}</h2>
              <address>
                {k.adresse.fornavn} {k.adresse.etternavn}
                <br />
                {k.adresse.adresse}
                <br />
                {k.adresse.postnummer} {k.adresse.poststed}
                <br />
                {t("levering.norge")}
              </address>
              {k.adresse.telefon && <p className="kasse-smaa">{k.adresse.telefon}</p>}
            </section>
          )}
        </div>
        <div>
          {k.selger && (
            <Selger
              kvittering
              selger={{ ...k.selger, ...k.bonde, adresse: adresse || null }}
            />
          )}
          <Vilkar merke={merke} sendes={k.dropp.sendes} frakt={k.sum.frakt} test={k.test} kvittering={{ tid: godtatt }} />
        </div>
      </div>

      {k.kan_legge_til && props.leggTil && <p className="kasse-ingress">{t("tillegg.leggTilTekst")}</p>}
      {k.kan_legge_til && props.varsel && (
        <form action={props.varsel} className="kasse-varsel" id="varsel">
          <span>{k.droppvarsel ? t("varsel.pa") : t("varsel.av")}</span>
          <button>{k.droppvarsel ? t("varsel.slaAv") : t("varsel.slaPa")}</button>
        </form>
      )}
      <div className="kasse-videre">
        {k.kan_legge_til && props.leggTil ? (
          // Ikke <Link>: adressen gjør brettet til et tillegg, og skal ikke hentes på forhånd.
          <a className="knapp" href={props.leggTil}>
            {t("tillegg.leggTil")}
          </a>
        ) : (
          <Link className="knapp" href={droppadresse(k.selger?.handle, k.dropp.handle)}>
            {t("tilbake", { dropp: k.dropp.navn })}
          </Link>
        )}
        {k.selger && (
          <Link className="knapp kontur" href={bondeadresse(k.selger.handle)}>
            {t("kvittering.seAlt", { merke })}
          </Link>
        )}
      </div>
    </div>
  )
}
