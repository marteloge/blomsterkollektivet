import { hentDropp, hentKunde } from "@lib/bk/api"
import { hentBetalingsmate, hentKasse } from "@lib/bk/kasse"
import { droppadresse, kasseadresse } from "@lib/bk/nettsted"
import Betaling from "@modules/bk/kasse/betaling"
import { Selger, Vilkar } from "@modules/bk/kasse/felles"
import Kassebrett from "@modules/bk/kasse/kassebrett"
import Leveringsskjema from "@modules/bk/kasse/leveringsskjema"
import Bunn from "@modules/bk/felles/bunn"
import { kr } from "@modules/bk/felles/format"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound, permanentRedirect, redirect } from "next/navigation"
import "styles/kasse.css"

type Props = { params: Promise<{ handle: string; dropp: string }>; searchParams: Promise<{ endre?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dropp = await hentDropp((await params).dropp)
  const t = await getTranslations("kasse.meta")
  return { title: dropp ? t("tittel", { dropp: dropp.navn }) : undefined, robots: { index: false, follow: false } }
}

// KASSEN for brettet kunden har i droppet. Skissen er design/blaatrykk/kasse.html, se docs/kasse.md.
// Trinn 1 er navn og adresse. Når de er lagret og frakten er lagt på, viser trinn 3 summen slik Medusa har regnet den,
// og betalingen. ?endre åpner trinn 1 igjen. Uten brett sendes kunden tilbake til droppet.
// Er brettet et tillegg til en bestilling kunden alt har i droppet, er adressen bestillingens, og det er ingen ny
// frakt (apps/backend/src/lib/tillegg.ts). Den innloggede kunden med en åpen bestilling sendes innom
// /bestilling/<id>/legg-til, som gjør brettet til et tillegg og kommer tilbake hit.
export default async function Side({ params, searchParams }: Props) {
  const { handle: bondeHandle, dropp: handle } = await params
  const { endre } = await searchParams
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
  const [mate, kunde, t] = await Promise.all([
    kasse.klar ? hentBetalingsmate(kasse.region_id) : null,
    kasse.kunde.innlogget && !kasse.kunde.adresse ? hentKunde() : null,
    getTranslations("kasse"),
  ])
  const merke = kasse.selger?.merke ?? ""
  const tillegg = kasse.tillegg
  const skjema = !tillegg && (!kasse.klar || endre !== undefined)
  const a = kasse.kunde.adresse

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
          <p className="kasse-ingress">
            {tillegg
              ? t.rich("tillegg.ingress", { merke, nummer: tillegg.nummer, sendes: kasse.dropp.sendes, b: (del) => <b>{del}</b> })
              : t.rich("ingress", { merke, sendes: kasse.dropp.sendes, b: (del) => <b>{del}</b> })}
          </p>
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
              <p className="kasse-under">{t("levering.under")}</p>
              <Leveringsskjema
                dropp={handle}
                kunde={kasse.kunde}
                forslag={{ fornavn: kunde?.first_name ?? "", etternavn: kunde?.last_name ?? "" }}
              />
            </section>
          ) : (
            <section className="kasse-trinn ferdig" aria-labelledby="trinn1">
              <div className="kasse-trinnhode">
                <span className="kasse-nr" aria-hidden="true">
                  ✓
                </span>
                <h2 id="trinn1">{t("levering.ferdigTittel")}</h2>
                {!tillegg && (
                  <Link className="lenke" href="?endre">
                    {t("levering.endre")}
                  </Link>
                )}
              </div>
              {tillegg && <p className="kasse-under">{t("tillegg.adresse", { nummer: tillegg.nummer })}</p>}
              {a && (
                <p className="kasse-utfylt">
                  {a.fornavn} {a.etternavn}
                  <br />
                  {a.adresse}, {a.postnummer} {a.poststed}
                  <span>{[kasse.kunde.epost, a.telefon].filter(Boolean).join(" · ")}</span>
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

          <section className="kasse-trinn" aria-labelledby="trinn2">
            <div className="kasse-trinnhode">
              <span className="kasse-nr">2</span>
              <h2 id="trinn2">{t("frakt.tittel")}</h2>
            </div>
            <div className="kasse-valg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
                <path d="m3 7.5 9 4.5 9-4.5M12 12v9" />
              </svg>
              <span>
                <b>{tillegg ? t("tillegg.frakt", { nummer: tillegg.nummer }) : t("frakt.navn", { merke })}</b>
                {tillegg ? t("tillegg.fraktUnder", { sendes: kasse.dropp.sendes }) : t("frakt.under", { sendes: kasse.dropp.sendes })}
              </span>
              <span className="belop">{kr(kasse.dropp.frakt)}</span>
            </div>
          </section>

          <section className="kasse-trinn" aria-labelledby="trinn3">
            <div className="kasse-trinnhode">
              <span className="kasse-nr">3</span>
              <h2 id="trinn3">{t("betaling.tittel")}</h2>
            </div>
            {skjema ? (
              <p className="kasse-under">{t("betaling.forst")}</p>
            ) : (
              <Betaling
                dropp={handle}
                mate={mate}
                total={kasse.sum.total}
                kanBestilles={kasse.dropp.kan_bestilles}
                vilkar={
                  <Vilkar
                    merke={merke}
                    sendes={kasse.dropp.sendes}
                    frakt={kasse.sum.frakt}
                    test={!!mate?.test}
                    tillegg={tillegg?.nummer}
                  />
                }
              />
            )}
          </section>

          {kasse.selger && <Selger mobil selger={{ ...kasse.selger, sted: kasse.selger.poststed || kasse.selger.sted }} />}
        </div>
        <Kassebrett kasse={kasse} dropp={dropp} />
      </main>
      <Bunn />
    </div>
  )
}
