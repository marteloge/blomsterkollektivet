"use client"

import { Besok, Besokssted } from "@lib/bk/bondeside-typer"
import BesokKart from "@modules/bk/bondekart/besok-kart"
import { useFormatter, useTranslations } from "next-intl"
import { Felt, useVerktoy } from "./felter"

// BESØK GÅRDEN: stedene der kundene kan komme (boden, selvplukk, standen på torget), med dager, tider og sesong.
// Adressen vises som området eller hele adressen fra profilen. «Etter avtale» står under åpningstidene.
// Under valget står nålen på kartet over bøndene slik kundene ser den (lagret: valget som er lagret nå).

type Props = { verdi: Besok; sett: (verdi: Besok) => void; sted: string; lagret: Besok["adresse"] }

const DAGER = [0, 1, 2, 3, 4, 5, 6]

export default function RedigerBesok({ verdi, sett, sted, lagret }: Props) {
  const t = useTranslations("admin.siden.besok")
  const format = useFormatter()
  const { spor } = useVerktoy()
  // 5. januar 2026 er en mandag, så dag 0 er mandag.
  const dagnavn = (d: number) => format.dateTime(new Date(2026, 0, 5 + d), { weekday: "short" }).replace(".", "")
  const endre = (i: number, endring: Partial<Besokssted>) =>
    sett({ ...verdi, steder: verdi.steder.map((s, j) => (j === i ? { ...s, ...endring } : s)) })
  const ar = new Date().getFullYear()

  const nytt = () =>
    sett({
      ...verdi,
      steder: [
        ...verdi.steder,
        {
          id: `s${Date.now().toString(36)}`,
          navn: "",
          tekst: "",
          dager: [5],
          fra: "10:00",
          til: "14:00",
          sesong_fra: `${ar}-06-01`,
          sesong_til: `${ar}-08-31`,
          hvert_aar: true,
        },
      ],
    })

  const fjern = async (i: number) => {
    const navn = verdi.steder[i].navn || t("nyttSted")
    if (await spor(t("fjernTittel"), t("fjernTekst", { navn }), t("fjern"))) {
      sett({ ...verdi, steder: verdi.steder.filter((_, j) => j !== i) })
    }
  }

  return (
    <>
      <div className="gruppe">
        <h3>{t("stedene")}</h3>
        {verdi.steder.map((s, i) => (
          <div className="kort sted" key={s.id}>
            <div className="stedtopp">
              <h4>{s.navn || t("nyttSted")}</h4>
              <button type="button" className="lenkeknapp dus" onClick={() => fjern(i)}>
                {t("fjern")}
              </button>
            </div>
            <div className="to">
              <Felt etikett={t("navn")} verdi={s.navn} sett={(navn) => endre(i, { navn })} maks={50} plass={t("navnPlass")} />
              <Felt etikett={t("kortTekst")} verdi={s.tekst} sett={(tekst) => endre(i, { tekst })} maks={90} />
            </div>
            <fieldset>
              <legend>{t("dager")}</legend>
              <div className="dager">
                {DAGER.map((d) => (
                  <button
                    type="button"
                    className="brikke"
                    key={d}
                    aria-pressed={s.dager.includes(d)}
                    onClick={() =>
                      endre(i, {
                        dager: s.dager.includes(d) ? s.dager.filter((x) => x !== d) : [...s.dager, d].sort((a, b) => a - b),
                      })
                    }
                  >
                    {dagnavn(d)}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="to">
              <Felt etikett={t("apner")} type="time" verdi={s.fra} sett={(fra) => fra && endre(i, { fra })} />
              <Felt etikett={t("stenger")} type="time" verdi={s.til} sett={(til) => til && endre(i, { til })} />
            </div>
            <div className="to">
              <Felt etikett={t("sesongFra")} type="date" verdi={s.sesong_fra} sett={(v) => v && endre(i, { sesong_fra: v })} />
              <Felt etikett={t("sesongTil")} type="date" verdi={s.sesong_til} sett={(v) => v && endre(i, { sesong_til: v })} />
            </div>
            <label className="kryss">
              <input type="checkbox" checked={s.hvert_aar} onChange={(e) => endre(i, { hvert_aar: e.target.checked })} />
              {t("hvertAar")}
            </label>
          </div>
        ))}
        <p>
          <button type="button" className="knapp kontur liten" onClick={nytt}>
            {t("leggTil")}
          </button>
        </p>
      </div>
      <fieldset className="gruppe">
        <legend className="smatittel">{t("adressen")}</legend>
        <div className="valg">
          <label>
            <input
              type="radio"
              name="siden-adresse"
              checked={verdi.adresse === "omrade"}
              onChange={() => sett({ ...verdi, adresse: "omrade" })}
            />
            {t("omrade", { sted })}
            <small>{t("omradeHjelp")}</small>
          </label>
          <label>
            <input
              type="radio"
              name="siden-adresse"
              checked={verdi.adresse === "hele"}
              onChange={() => sett({ ...verdi, adresse: "hele" })}
            />
            {t("hele")}
            <small>{t("heleHjelp")}</small>
          </label>
        </div>
        <BesokKart valgt={verdi.adresse} lagret={lagret} />
      </fieldset>
      <div className="gruppe">
        <Felt
          etikett={t("avtale")}
          verdi={verdi.avtale}
          sett={(avtale) => sett({ ...verdi, avtale })}
          rader={2}
          maks={160}
          hjelp={t("avtaleHjelp")}
        />
      </div>
    </>
  )
}
