"use client"

import { Kontakt } from "@lib/bk/bondeside-typer"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { useState } from "react"
import { Bryter, Felt, useVerktoy } from "./felter"
import { Ikon } from "./ikoner"

// TA KONTAKT: et skjema på siden. Svaret går til e-posten hennes, og adressen vises bare om hun vil.
// Telefonnummeret og e-postadressen kommer fra profilen.

type Props = { verdi: Kontakt; sett: (verdi: Kontakt) => void; telefon: string | null; epost: string | null }

const SVARTID = ["dag", "to", "uke"] as const

export default function RedigerKontakt({ verdi, sett, telefon, epost }: Props) {
  const t = useTranslations("admin.siden.kontakt")
  const { beskjed } = useVerktoy()
  const [nytt, settNytt] = useState("")

  const leggTil = () => {
    const navn = nytt.trim()
    if (!navn) {
      document.getElementById("siden-nyttemne")?.focus()
      return
    }
    if (verdi.emner.some((e) => e.navn.toLowerCase() === navn.toLowerCase())) {
      beskjed(t("finnes", { navn }))
      return
    }
    sett({ ...verdi, emner: [...verdi.emner, { navn, pa: true, egen: true }] })
    settNytt("")
  }

  return (
    <>
      <Felt
        etikett={t("ingress")}
        verdi={verdi.ingress}
        sett={(ingress) => sett({ ...verdi, ingress })}
        maks={160}
        rader={3}
        hjelp={t("ingressHjelp")}
      />
      <fieldset className="gruppe">
        <legend className="smatittel">{t("emner")}</legend>
        <p className="hjelp">{t("emnerHjelp")}</p>
        <div className="emner">
          {verdi.emner.map((e, i) => (
            <div className="emne" key={`${e.navn}-${i}`}>
              <label className="kryss">
                <input
                  type="checkbox"
                  checked={e.pa}
                  onChange={(ev) =>
                    sett({ ...verdi, emner: verdi.emner.map((x, j) => (j === i ? { ...x, pa: ev.target.checked } : x)) })
                  }
                />
                {e.navn}
              </label>
              {e.egen ? (
                <button
                  type="button"
                  className="ikonknapp"
                  aria-label={t("slettEmne", { navn: e.navn })}
                  onClick={() => sett({ ...verdi, emner: verdi.emner.filter((_, j) => j !== i) })}
                >
                  <Ikon.soppel />
                </button>
              ) : null}
            </div>
          ))}
        </div>
        <div className="leggtilrad">
          <label className="visuelt-skjult" htmlFor="siden-nyttemne">
            {t("nyttEmne")}
          </label>
          <input
            className="inn"
            id="siden-nyttemne"
            maxLength={40}
            placeholder={t("nyttEmnePlass")}
            autoComplete="off"
            value={nytt}
            onChange={(e) => settNytt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                leggTil()
              }
            }}
          />
          <button type="button" className="knapp kontur liten" onClick={leggTil}>
            {t("leggTil")}
          </button>
        </div>
      </fieldset>
      <div className="kort tilbudtopp">
        <b>
          {t("visEpost")}
          <small>{epost ? t("visEpostHjelp", { epost }) : t("manglerEpost")}</small>
        </b>
        <Bryter pa={verdi.vis_epost} etikett={t("visEpost")} onClick={() => sett({ ...verdi, vis_epost: !verdi.vis_epost })} />
      </div>
      <div className="kort tilbudtopp">
        <b>
          {t("visTelefon")}
          <small>{telefon ? t("visTelefonHjelp", { telefon }) : t("manglerTelefon")}</small>
        </b>
        <Bryter
          pa={verdi.vis_telefon}
          etikett={t("visTelefon")}
          onClick={() => sett({ ...verdi, vis_telefon: !verdi.vis_telefon })}
        />
      </div>
      <p className="hjelp">
        <Link className="lenke" href="/admin/profil">
          {t("endreProfil")}
        </Link>
      </p>
      <fieldset>
        <legend>{t("svartid")}</legend>
        <div className="valg">
          {SVARTID.map((s) => (
            <label key={s}>
              <input type="radio" name="siden-svartid" checked={verdi.svartid === s} onChange={() => sett({ ...verdi, svartid: s })} />
              {t(`svartider.${s}`)}
            </label>
          ))}
        </div>
        <p className="hjelp svarhjelp">{t("svartidHjelp", { svartid: t(`svartider.${verdi.svartid}`).toLowerCase() })}</p>
      </fieldset>
    </>
  )
}
