"use client"

import { MinBonde } from "@lib/bk/typer"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { useState } from "react"
import { Merknad } from "./felter"

// DELENE SOM FYLLES UT AV SEG SELV: droppene, omtalene, følg og del, og selgeren. Her står bare hva som vises, og
// hvor det endres.

export function LesDropp({ dropp }: { dropp: MinBonde["dropp"] }) {
  const t = useTranslations("admin.siden.les")
  const ts = useTranslations("admin.droppstatus")
  const format = useFormatter()
  return (
    <>
      <Merknad>{t("dropp")}</Merknad>
      {dropp.length ? (
        <ol className="hendelser">
          {dropp.map((d) => (
            <li className="hendelse les" key={d.handle}>
              <div>
                <h4>{d.navn}</h4>
                <p>
                  {d.frist_at
                    ? t("frist", { dato: format.dateTime(new Date(d.frist_at), { day: "numeric", month: "long" }), sendes: d.sendes })
                    : t("sendes", { sendes: d.sendes })}
                </p>
              </div>
              <span className="fralapp">{ts(d.status)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="hjelp">{t("ingenDropp")}</p>
      )}
      <p>
        <Link className="lenke" href="/admin">
          {t("tilDroppene")}
        </Link>
      </p>
    </>
  )
}

export function LesOmtaler() {
  const t = useTranslations("admin.siden.les")
  return (
    <>
      <Merknad>{t("omtaler")}</Merknad>
      <p className="hjelp">{t("omtalerHjelp")}</p>
    </>
  )
}

export function Kopier({ adresse }: { adresse: string }) {
  const t = useTranslations("admin.siden")
  const [tekst, settTekst] = useState<string | null>(null)
  return (
    <div className="adresselinje">
      <code>{adresse.replace(/^https?:\/\//, "")}</code>
      <button
        type="button"
        className="smaknapp"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(adresse)
            settTekst(t("kopiert"))
          } catch {
            settTekst(t("markerOgKopier"))
          }
          setTimeout(() => settTekst(null), 2000)
        }}
      >
        {tekst ?? t("kopier")}
      </button>
    </div>
  )
}

export function LesFolg({ adresse }: { adresse: string }) {
  const t = useTranslations("admin.siden.les")
  return (
    <>
      <Kopier adresse={adresse} />
      <Merknad>{t("folg")}</Merknad>
      <p className="hjelp">{t("folgHjelp")}</p>
    </>
  )
}

export function LesSelger({ bonde }: { bonde: MinBonde }) {
  const t = useTranslations("admin.siden.les")
  const rader: [string, string | null][] = [
    [t("foretak"), bonde.firmanavn],
    [t("orgnr"), bonde.orgnr],
    [t("sted"), bonde.poststed],
    [t("epost"), bonde.epost],
  ]
  return (
    <>
      <dl className="lesefakta">
        {rader.map(([navn, verdi]) => (
          <div key={navn}>
            <dt>{navn}</dt>
            <dd>{verdi || t("mangler")}</dd>
          </div>
        ))}
      </dl>
      <Merknad>{t("selger")}</Merknad>
      <p>
        <Link className="lenke" href="/admin/profil">
          {t("endreProfil")}
        </Link>
      </p>
    </>
  )
}
