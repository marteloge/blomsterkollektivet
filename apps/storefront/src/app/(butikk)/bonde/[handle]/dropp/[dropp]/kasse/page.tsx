import { hentDropp, hentKunde } from "@lib/bk/api"
import { hentBetalingsmate, hentKasse } from "@lib/bk/kasse"
import { droppadresse, kasseadresse } from "@lib/bk/nettsted"
import Betaling from "@modules/bk/kasse/betaling"
import { Vilkar } from "@modules/bk/kasse/felles"
import Kassebrett, { Summen } from "@modules/bk/kasse/kassebrett"
import Leveringsskjema from "@modules/bk/kasse/leveringsskjema"
import { sendesetning } from "@modules/bk/dropp/levering"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound, permanentRedirect, redirect } from "next/navigation"
import "styles/kasse.css"

type Props = {
  params: Promise<{ handle: string; dropp: string }>
  searchParams: Promise<{ endre?: string; betaling?: string; levering?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dropp = await hentDropp((await params).dropp)
  const t = await getTranslations("kasse.meta")
  return { title: dropp ? t("tittel", { dropp: dropp.navn }) : undefined, robots: { index: false, follow: false } }
}

// KASSEN for brettet kunden har i droppet. Skissene er design/runde19/kasse-trinn1-mobil.html, kasse-trinn2-mobil.html
// (variant A) og kasse-trinn2-stor.html, se docs/kassedesign.md.
// To trinn: «Sendes til» (navn og adresse) og «Betaling». Når adressen er lagret og frakten er lagt på, viser
// betalingen summen slik Medusa har regnet den, rett over knappen. Hver ting står én gang: selgeren, sendingen og
// avbestillingen i «Dette sier du ja til», frakten i summen. ?endre åpner trinn 1 igjen. Uten brett sendes kunden
// tilbake til droppet. ?betaling=avbrutt|stoppet: kunden kom tilbake fra banken (kasse/betalt/route.ts).
// Er brettet et tillegg til en bestilling kunden alt har i droppet, er adressen bestillingens, og det er ingen ny
// frakt (apps/backend/src/lib/tillegg.ts). Den innloggede kunden med en åpen bestilling sendes innom
// /bestilling/<id>/legg-til, som gjør brettet til et tillegg og kommer tilbake hit.
// Hent selv (docs/kasse.md): har droppet hentesteder, velger kunden i trinn 1 mellom sending og henting.
// ?levering=henting er valget før det er lagret, så brettet viser frakten for det. Uten hentesteder er kassen som før.
export default async function Side({ params, searchParams }: Props) {
  const { handle: bondeHandle, dropp: handle } = await params
  const { endre, betaling: retur, levering } = await searchParams
  const [dropp, kasse] = await Promise.all([hentDropp(handle), hentKasse(handle)])
  if (!dropp?.bonde) {
    notFound()
  }
  // Kassen ligger under droppet, som ligger under bonden (docs/sidekart.md).
  if (dropp.bonde.handle !== bondeHandle) {
    permanentRedirect(kasseadresse(dropp.bonde.handle, handle))
  }
  if (!kasse || !kasse.brett.linjer.length) {
    redirect(droppadresse(bondeHandle, handle))
  }
  if (kasse.apen_bestilling) {
    redirect(`/bestilling/${kasse.apen_bestilling.id}/legg-til?til=kasse`)
  }
  const [mate, kunde, t, tk, format, sprak] = await Promise.all([
    kasse.klar ? hentBetalingsmate(kasse.region_id) : null,
    kasse.kunde.innlogget && !kasse.kunde.adresse ? hentKunde() : null,
    getTranslations("kasse"),
    getTranslations("dropp.kort"),
    getFormatter(),
    getLocale(),
  ])
  const merke = kasse.selger?.merke ?? ""
  const tillegg = kasse.tillegg
  const skjema = !tillegg && (!kasse.klar || endre !== undefined)
  const a = kasse.kunde.adresse
  // Stedet som er lagret på brettet (eller på bestillingen et tillegg hører til).
  const sted = tillegg?.henting ?? kasse.hentesteder.find((h) => h.id === kasse.henting) ?? null
  // Det kunden har valgt i skjemaet og ikke lagret ennå, eller det som er lagret.
  // «sending» i adressen betyr at hun har valgt bort et lagret hentested.
  const henterNa = skjema
    ? kasse.hentesteder.length > 0 && (levering === "henting" || (levering !== "sending" && !!kasse.henting))
    : !!sted
  const dato = (tid: string, ukedag = false) =>
    format.dateTime(new Date(tid), {
      ...(ukedag ? { weekday: "long" as const } : {}),
      day: "numeric",
      month: "long",
      timeZone: "Europe/Oslo",
    })
  // Fristen for gratis avbestilling står i «Dette sier du ja til». I sluttsalget er bestillingen bindende.
  const sluttsalg = kasse.dropp.fase === "sluttsalg"

  return (
    <div className="kasse-side">
      <Hode />
      <main className="bredde kasse">
        <div className="kasse-skjema">
          <Link className="tilbake" href={droppadresse(bondeHandle, handle)}>
            <svg viewBox="0 0 32 16" aria-hidden="true">
              <path d="M32 8H2M9 1L2 8l7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span>{t("tilbake", { dropp: dropp.navn })}</span>
          </Link>
          <h1>{tillegg ? t("tillegg.tittel") : t("tittel")}</h1>
          {tillegg && (
            <p className="kasse-ingress">
              {t.rich("tillegg.ingress", {
                merke,
                nummer: tillegg.nummer,
                // «Sendes april 2027», eller bondens egen setning (modules/bk/dropp/levering.ts).
                sending: sendesetning(kasse.dropp.sendes, sprak, (nar) => tk("sendes", { nar })),
                b: (del) => <b>{del}</b>,
              })}
            </p>
          )}
          {sluttsalg && kasse.dropp.kan_bestilles && (
            <div className="kasse-sluttsalg" role="note">
              <b>
                <span className="kasse-sluttmerke">{t("sluttsalg.merke")}</span> {t("sluttsalg.tittel", { dropp: kasse.dropp.navn })}
              </b>
              {kasse.dropp.frist_at && t("sluttsalg.tekst", { frist: dato(kasse.dropp.frist_at) })}
              {kasse.dropp.stenger_at && ` ${t("sluttsalg.stenger", { stenger: dato(kasse.dropp.stenger_at, true) })}`}
            </div>
          )}
          {!kasse.dropp.kan_bestilles && (
            <p className="kasse-stengt" role="note">
              {t("stengt")}
            </p>
          )}
          {kasse.tillegg_stengt && (
            <p className="kasse-stengt" role="note">
              {t("tillegg.stengt")}
            </p>
          )}

          {skjema ? (
            <section className="kasse-trinn" aria-labelledby="trinn1">
              <div className="kasse-trinnhode">
                <span className="kasse-nr">1</span>
                <h2 id="trinn1">{t("levering.tittel")}</h2>
              </div>
              <Leveringsskjema
                dropp={handle}
                kunde={kasse.kunde}
                forslag={{ fornavn: kunde?.first_name ?? "", etternavn: kunde?.last_name ?? "" }}
                frakt={kasse.dropp.frakt}
                sendes={kasse.dropp.sendes}
                hentesteder={kasse.hentesteder}
                hentested={kasse.henting}
                hentingBorte={kasse.henting_borte}
                henting={henterNa}
              />
            </section>
          ) : (
            <section className="kasse-trinn ferdig" aria-labelledby="trinn1">
              <div className="kasse-trinnhode">
                <span className="kasse-nr" aria-hidden="true">
                  ✓
                </span>
                <h2 id="trinn1">{sted ? t("henting.ferdigTittel") : t("levering.ferdigTittel")}</h2>
                {!tillegg && (
                  <Link className="lenke" href="?endre">
                    {t("levering.endre")}
                  </Link>
                )}
              </div>
              {tillegg && (
                <p className="kasse-under">
                  {sted
                    ? t("tillegg.adresseHenting", { nummer: tillegg.nummer, navn: sted.navn })
                    : t("tillegg.adresse", { nummer: tillegg.nummer })}
                </p>
              )}
              {/* Navnet og adressen. Frakten står i summen, og når det sendes, i «Dette sier du ja til». */}
              {a && (
                <p className={`kasse-utfylt${sted ? "" : " en-linje"}`}>
                  {sted ? (
                    <>
                      {a.fornavn} {a.etternavn}
                      <br />
                      <b>{sted.navn}</b>, {sted.adresse}, {sted.postnummer} {sted.poststed}
                      {sted.merknad && <span>{sted.merknad}</span>}
                    </>
                  ) : (
                    <>
                      {a.fornavn} {a.etternavn}, {a.adresse}, {a.postnummer} {a.poststed}
                    </>
                  )}
                  <span className="kasse-kontakt">{[kasse.kunde.epost, a.telefon].filter(Boolean).join(" · ")}</span>
                </p>
              )}
              {/* Uten konto kommer bestillingen fra det nettleseren husker, og på en delt maskin kan den være en annens. */}
              {tillegg && !kasse.kunde.innlogget && (
                <form method="post" action={`/dropp/${handle}/ny-bestilling`} className="kasse-varsel">
                  <span>{t("tillegg.ikkeDeg")}</span>
                  <button>{t("tillegg.nyBestilling")}</button>
                </form>
              )}
            </section>
          )}

          {/* Før trinn 1 er fylt ut, står bare overskriften. */}
          <section className={`kasse-trinn${skjema ? " senere" : " betaling"}`} aria-labelledby="trinn2" id="betaling">
            <div className="kasse-trinnhode">
              <span className="kasse-nr">2</span>
              <h2 id="trinn2">{t("betaling.tittel")}</h2>
            </div>
            {!skjema && (
              <Betaling
                dropp={handle}
                kassesti={kasseadresse(bondeHandle, handle)}
                droppsti={droppadresse(bondeHandle, handle)}
                kasse={kasse}
                mate={mate}
                sprak={sprak}
                retur={retur === "avbrutt" || retur === "stoppet" ? retur : null}
                vilkar={
                  <Vilkar
                    merke={merke}
                    sendes={kasse.dropp.sendes}
                    frakt={kasse.sum.frakt}
                    // Testbetalingen står i båndet over kortfeltet.
                    test={false}
                    sum={<Summen kasse={kasse} dropp={dropp} />}
                    selger={kasse.selger ? { ...kasse.selger, sted: kasse.selger.poststed || kasse.selger.sted } : undefined}
                    mva={!!kasse.selger?.mva_registrert}
                    tillegg={tillegg?.nummer}
                    henting={sted ? { navn: sted.navn } : undefined}
                    avbestilling={{ fase: kasse.dropp.fase, frist_at: kasse.dropp.frist_at }}
                  />
                }
              />
            )}
          </section>
        </div>
        <Kassebrett kasse={kasse} dropp={dropp} henting={henterNa} redigerer={skjema} />
      </main>
      <Bunn />
    </div>
  )
}
