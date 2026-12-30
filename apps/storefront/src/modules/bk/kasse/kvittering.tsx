import type { Kvittering as Data } from "@lib/bk/kasse-typer"
import { bondeadresse, droppadresse } from "@lib/bk/nettsted"
import type { Dropp } from "@lib/bk/typer"
import { sendesetning } from "@modules/bk/dropp/levering"
import { merkene } from "@modules/bk/felles/bondemerke"
import { kr, stor } from "@modules/bk/felles/format"
import { useFormatter, useLocale, useTranslations } from "next-intl"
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
  const sprak = useLocale()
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
  const kort = k.betaling?.mate === "kort" ? k.betaling : null
  // Mengderabatten og rabattkodene står hver for seg. sum.rabatt er alle til sammen.
  const mengderabatt = Math.round((k.sum.rabatt - k.rabattkoder.reduce((s, r) => s + r.belop, 0)) * 100) / 100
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
          {!k.epost
            ? t("kvittering.mottattUtenEpost", { merke })
            : kort && !k.test
              ? t("kvittering.mottattKort", { merke, epost: k.epost })
              : t("kvittering.mottatt", { merke, epost: k.epost })}
        </p>
        {/* Fakta om bestillingen som par i <dl>: nummeret, dagen og hvordan den er betalt. */}
        <dl className="kasse-nummer">
          <div>
            <dt>{t("kvittering.bestilling")}</dt>
            <dd>{t("kvittering.nr", { nummer: k.nummer })}</dd>
          </div>
          <div>
            <dt>{t("kvittering.lagtInn")}</dt>
            <dd>{dato}</dd>
          </div>
          {(kort || k.test) && (
            <div>
              <dt>{t("kvittering.betalt")}</dt>
              <dd>
                {!kort
                  ? t("kvittering.betaltTest")
                  : kort.lommebok
                    ? kort.lommebok
                    : kort.merke && kort.siste4
                      ? t("kvittering.betaltKort", { kort: kort.merke, siste: kort.siste4 })
                      : t("kvittering.betaltKortUten")}
              </dd>
            </div>
          )}
        </dl>
        {k.test && <span className="kasse-test">{t("kvittering.test")}</span>}
      </section>

      <ol className="kasse-naa">
        <li>
          <b>{t("kvittering.naTittel")}</b>
          {t("kvittering.naTekst", { merke })}
        </li>
        <li>
          {/* Henting: tiden alene. Sending: «Sendes april 2027», eller bondens egen setning (dropp/levering.ts). */}
          <b>{k.henting ? stor(k.dropp.sendes) : sendesetning(k.dropp.sendes, sprak, (nar) => td("kort.sendes", { nar }))}</b>
          {k.henting ? t("kvittering.hentesTekst", { navn: k.henting.navn }) : t("kvittering.sendesTekst")}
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
              {mengderabatt > 0 && (
                <div className="spart">
                  <dt>{k.rabattkoder.length ? t("kvittering.mengderabatt") : t("brett.rabatt")}</dt>
                  <dd>−{kr(mengderabatt)}</dd>
                </div>
              )}
              {k.rabattkoder.map((r) => (
                <div className="spart" key={r.kode}>
                  <dt>
                    <em className="pst">−{r.prosent} %</em> {t("kvittering.rabattkode", { kode: r.kode })}
                  </dt>
                  <dd>−{kr(r.belop)}</dd>
                </div>
              ))}
              <div>
                <dt>{k.henting ? t("brett.henting") : t("brett.frakt")}</dt>
                <dd>{kr(k.sum.frakt)}</dd>
              </div>
            </dl>
            <dl className="sum kasse-betale">
              <div className="alt">
                <dt>{k.test ? t("brett.sum") : t("brett.betalt")}</dt>
                <dd>{kr(k.sum.total)}</dd>
              </div>
            </dl>
            {k.selger?.mva_registrert && <p className="kasse-smaa">{t("brett.mva", { belop: kr(k.sum.mva) })}</p>}
            {k.tillegg.length > 0 && (
              <div className="kasse-smaa">
                {t("tillegg.senere")}
                {/* Hvert tillegg med kortet det ble betalt med. Det kan være et annet enn bestillingens. */}
                <ul className="kasse-tillegg">
                  {k.tillegg.map((tillegg) => (
                    <li key={tillegg.nummer}>
                      {t("tillegg.linje", { dato: kortDato(tillegg.lagt_inn), plugger: tillegg.plugger, belop: kr(tillegg.total) })}
                      {tillegg.betaling?.mate === "kort" &&
                        (tillegg.betaling.lommebok
                          ? `, ${t("tillegg.lommebok", { lommebok: tillegg.betaling.lommebok })}`
                          : tillegg.betaling.merke &&
                            tillegg.betaling.siste4 &&
                            `, ${t("tillegg.kort", { kort: tillegg.betaling.merke, siste: tillegg.betaling.siste4 })}`)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          {/* Hent selv: stedet, merknaden og når det må hentes. Adressen på bestillingen er stedets. */}
          {k.henting && (
            <section className="kasse-kort" aria-labelledby="hentesHos">
              <h2 id="hentesHos">{t("kvittering.hentesHos", { navn: k.henting.navn })}</h2>
              <address>
                {k.henting.adresse}
                <br />
                {k.henting.postnummer} {k.henting.poststed}
              </address>
              {k.henting.merknad && <p className="kasse-smaa">{k.henting.merknad}</p>}
              <p className="kasse-henteregel">{t("henting.regel")}</p>
              {k.adresse && (
                <p className="kasse-smaa">
                  {t("kvittering.henter", { navn: `${k.adresse.fornavn} ${k.adresse.etternavn}`.trim() })}
                  {k.adresse.telefon && `, ${k.adresse.telefon}`}
                </p>
              )}
            </section>
          )}
          {k.adresse && !k.henting && (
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
          {kort && <p className="kasse-smaa">{t("kvittering.stripe", { merke })}</p>}
          <Vilkar
            merke={merke}
            sendes={k.dropp.sendes}
            frakt={k.sum.frakt}
            test={k.test}
            mva={!!k.selger?.mva_registrert}
            henting={k.henting ? { navn: k.henting.navn } : undefined}
            kvittering={{ tid: godtatt }}
            // Fasen og fristen da hun betalte, lagret på ordren: etter fristen var det sluttsalg, og bestillingen er
            // bindende.
            avbestilling={{ fase: k.fase, frist_at: k.frist_at }}
          />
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
          <Link className="knapp sekundaer" href={bondeadresse(k.selger.handle)}>
            {t("kvittering.seAlt", { merke })}
          </Link>
        )}
      </div>
    </div>
  )
}
