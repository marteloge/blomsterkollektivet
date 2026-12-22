"use client"

import { Farger, SKRIFTER, Utseende } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { CSSProperties, useState } from "react"
import { Merknad } from "./felter"
import { FARGEFELT, FORSLAG, FORSLAGENE, HEX, SKRIFTNAVN, SKRIFTVARIABEL, STANDARDUTSEENDE, temaFor } from "./tema"

// FARGER OG SKRIFT for hele siden. Åtte forslag fyller ut de fem fargefeltene, og hvert felt kan endres med
// fargevelgeren eller fargekoden. Fargene er hennes valg, og de sjekkes ikke. Egne farger er med i Pro: uten Pro er
// fargefeltene låst, og Medusa godtar bare forslagene.

// egneFarger: hun har Pro. Uten Pro kan hun velge forslagene, men ikke endre fargefeltene.
type Props = {
  verdi: Utseende
  sett: (verdi: Utseende) => void
  merke: string
  egneFarger: boolean
  oppgrader: () => void
}

export default function RedigerUtseende({ verdi, sett, merke, egneFarger, oppgrader }: Props) {
  const t = useTranslations("admin.siden.utseende")
  // Fargekoden hun skriver, til den er en hel kode. Da går den inn i fargene.
  const [skrives, settSkrives] = useState<Partial<Farger>>({})

  const settFarge = (felt: keyof Farger, kode: string) => {
    const ren = kode.trim().toLowerCase()
    settSkrives((s) => ({ ...s, [felt]: kode }))
    if (HEX.test(ren)) {
      const farger = { ...verdi.farger, [felt]: ren }
      sett({ ...verdi, farger, tema: temaFor(farger) })
    }
  }
  const fargestatus = verdi.tema === "egen" ? t("endretAvDeg") : t("fra", { tema: t(`tema.${verdi.tema}`) })

  return (
    <>
      <Merknad>{t("merknad")}</Merknad>
      {!egneFarger && verdi.tema === "egen" ? <Merknad>{t("egenUtenPro")}</Merknad> : null}
      <fieldset className="gruppe">
        <legend className="smatittel">{t("farger")}</legend>
        <p className="hjelp">{t("forslagHjelp")}</p>
        <div className="temaer">
          {FORSLAGENE.map((tema) => {
            const f = FORSLAG[tema]
            const prove = {
              "--pbunn": f.bunn,
              "--ptittel": f.tittel,
              "--pknapp": f.knapp,
              "--pkort": f.kort,
              "--pfont": SKRIFTVARIABEL[verdi.skrift],
            } as CSSProperties
            return (
              <label className="temakort" key={tema}>
                <input
                  type="radio"
                  name="siden-tema"
                  value={tema}
                  checked={verdi.tema === tema}
                  onChange={() => {
                    settSkrives({})
                    sett({ ...verdi, tema, farger: { ...FORSLAG[tema] } })
                  }}
                />
                <span className="temaprove" style={prove} aria-hidden="true">
                  <b>Aa</b>
                  <i />
                  <i />
                </span>
                <b>{t(`tema.${tema}`)}</b>
              </label>
            )
          })}
        </div>
        <div className={`palett${egneFarger ? "" : " last"}`}>
          <p className="palettehode">
            <b>
              {t("fargeneDine")} <span className="promerke">Pro</span>
            </b>{" "}
            <span className="fargestatus">{fargestatus}</span>
          </p>
          {FARGEFELT.map((felt) => (
            <div className="fargerad" key={felt}>
              <input
                type="color"
                value={verdi.farger[felt]}
                aria-label={t("velgFarge", { felt: t(`felt.${felt}.navn`) })}
                disabled={!egneFarger}
                onChange={(e) => settFarge(felt, e.target.value)}
              />
              <span className="fargenavn">
                <b>{t(`felt.${felt}.navn`)}</b>
                <small>{t(`felt.${felt}.hjelp`)}</small>
              </span>
              <input
                className="inn fargekode"
                value={skrives[felt] ?? verdi.farger[felt]}
                aria-label={t("fargekode", { felt: t(`felt.${felt}.navn`) })}
                aria-invalid={skrives[felt] !== undefined && !HEX.test(skrives[felt]!.trim().toLowerCase())}
                maxLength={7}
                disabled={!egneFarger}
                spellCheck={false}
                autoComplete="off"
                onChange={(e) => settFarge(felt, e.target.value)}
                onBlur={() => settSkrives((s) => ({ ...s, [felt]: undefined }))}
              />
            </div>
          ))}
          {egneFarger ? null : (
            <div className="prolas">
              <p>{t("prolas")}</p>
              <button type="button" className="knapp" onClick={oppgrader}>
                {t("lasOpp")}
              </button>
            </div>
          )}
        </div>
      </fieldset>
      <fieldset className="gruppe">
        <legend className="smatittel">{t("skrift")}</legend>
        <p className="hjelp">{t("skriftHjelp")}</p>
        <div className="skrifter">
          {SKRIFTER.map((skrift) => (
            <label className="skriftkort" key={skrift}>
              <input
                type="radio"
                name="siden-skrift"
                value={skrift}
                checked={verdi.skrift === skrift}
                onChange={() => sett({ ...verdi, skrift })}
              />
              <span className="skriftprove" style={{ fontFamily: SKRIFTVARIABEL[skrift] }}>
                {merke}
              </span>
              <small>
                <b>{t(`skrifter.${skrift}`)}</b> · {SKRIFTNAVN[skrift]}
              </small>
            </label>
          ))}
        </div>
      </fieldset>
      <p>
        <button
          type="button"
          className="lenkeknapp"
          onClick={() => {
            settSkrives({})
            sett({ ...STANDARDUTSEENDE, farger: { ...STANDARDUTSEENDE.farger } })
          }}
        >
          {t("standard")}
        </button>
      </p>
    </>
  )
}
