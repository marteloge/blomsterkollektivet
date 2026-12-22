"use client"

import { kobleFra, type Tilkobling } from "@lib/bk/ki"
import { useFormatter, useTranslations } from "next-intl"
import { useState } from "react"

// KOBLET TIL (/admin/ki): adressen hun limer inn i Claude eller ChatGPT, og KI-tjenestene som er koblet til, med
// tilgangene og når de sist ble brukt. «Koble fra» spør først, og virker fra neste kall.

type Props = { tilkoblinger: Tilkobling[]; adresse: string; premium: boolean }

export default function Tilkoblinger({ tilkoblinger: forste, adresse, premium }: Props) {
  const t = useTranslations("admin.ki")
  const format = useFormatter()
  const [tilkoblinger, settTilkoblinger] = useState(forste)
  const [kopiert, settKopiert] = useState(false)
  const [trekker, settTrekker] = useState<string | null>(null)
  const [opptatt, settOpptatt] = useState<string | null>(null)
  const [feil, settFeil] = useState<string | null>(null)
  const [melding, settMelding] = useState<string | null>(null)

  const tid = (verdi: string) =>
    format.dateTime(new Date(verdi), {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Oslo",
    })

  const kopier = async () => {
    await navigator.clipboard.writeText(adresse)
    settKopiert(true)
  }

  const trekk = async (tilkobling: Tilkobling) => {
    settOpptatt(tilkobling.id)
    settFeil(null)
    const svar = await kobleFra(tilkobling.id)
    settOpptatt(null)
    settTrekker(null)
    if ("feil" in svar) {
      settFeil(svar.feil)
      return
    }
    settTilkoblinger(svar.tilkoblinger)
    settMelding(t("liste.frakoblet", { navn: tilkobling.klientnavn }))
  }

  return (
    <>
      {premium && (
        <section aria-labelledby="ki-adresse-tittel">
          <h2 id="ki-adresse-tittel">{t("adresse.tittel")}</h2>
          <p>{t("adresse.tekst")}</p>
          <code className="apin-kode ki-adresse">{adresse}</code>
          <div className="apin-rad">
            <button type="button" className="knapp bonde-liten" onClick={kopier}>
              {kopiert ? t("adresse.kopiert") : t("adresse.kopier")}
            </button>
          </div>
          <h3 className="ki-slik">{t("slik.tittel")}</h3>
          <ol className="ki-steg">
            <li>{t.rich("slik.claude", { b: (tekst) => <strong>{tekst}</strong> })}</li>
            <li>{t.rich("slik.chatgpt", { b: (tekst) => <strong>{tekst}</strong> })}</li>
            <li>{t("slik.godkjenn")}</li>
          </ol>
        </section>
      )}

      <section aria-labelledby="ki-liste-tittel">
        <h2 id="ki-liste-tittel">{t("liste.tittel")}</h2>
        {melding && (
          <p className="apin-ok" role="status">
            {melding}
          </p>
        )}
        {feil && (
          <p className="apin-feil" role="alert">
            {feil}
          </p>
        )}
        {tilkoblinger.length === 0 ? (
          <p>{t("liste.ingen")}</p>
        ) : (
          <ul className="apin-liste">
            {tilkoblinger.map((k) => (
              <li key={k.id}>
                <div className="apin-hode">
                  <strong>{k.klientnavn}</strong>
                  <span className="apin-liten">{t("liste.svarTil", { vert: k.redirect_vert })}</span>
                </div>
                <ul className="apin-lapper">
                  {k.tilganger.map((tilgang) => (
                    <li key={tilgang}>{tilgang}</li>
                  ))}
                </ul>
                <p className="apin-liten">
                  {t("liste.koblet", { tid: tid(k.opprettet) })} ·{" "}
                  {k.sist_brukt ? t("liste.sistBrukt", { tid: tid(k.sist_brukt) }) : t("liste.aldriBrukt")}
                </p>
                {trekker === k.id ? (
                  <div className="apin-rad">
                    <span>{t("liste.sikker")}</span>
                    <button
                      type="button"
                      className="knapp bonde-liten"
                      disabled={opptatt === k.id}
                      onClick={() => trekk(k)}
                    >
                      {t("liste.ja")}
                    </button>
                    <button type="button" className="knapp kontur bonde-liten" onClick={() => settTrekker(null)}>
                      {t("liste.avbryt")}
                    </button>
                  </div>
                ) : (
                  <button type="button" className="knapp kontur bonde-liten" onClick={() => settTrekker(k.id)}>
                    {t("liste.trekk")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
