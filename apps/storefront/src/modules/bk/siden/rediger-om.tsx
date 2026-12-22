"use client"

import { Om } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { Bildefelt, Felt } from "./felter"
import { Ikon } from "./ikoner"

// OM GÅRDEN: sitatet, teksten, to bilder og faktaene i korte trekk. Faktaene er par av navn og verdi. Forslagene
// til navn er de samme på alle bondesider, så kundene kjenner dem igjen. Et tomt felt vises ikke på siden.

type Props = { verdi: Om; sett: (verdi: Om) => void }

export default function RedigerOm({ verdi, sett }: Props) {
  const t = useTranslations("admin.siden.om")
  const forslag = Object.values(t.raw("faktaforslag") as Record<string, string>).filter(
    (nokkel) => !verdi.fakta.some((f) => f.nokkel.trim().toLowerCase() === nokkel.toLowerCase())
  )
  const endreFakta = (i: number, endring: Partial<Om["fakta"][number]>) =>
    sett({ ...verdi, fakta: verdi.fakta.map((f, j) => (j === i ? { ...f, ...endring } : f)) })

  return (
    <>
      <div className="gruppe">
        <Felt etikett={t("sitat")} verdi={verdi.sitat} sett={(sitat) => sett({ ...verdi, sitat })} maks={140} rader={2} hjelp={t("sitatHjelp")} />
        <Felt etikett={t("tekst")} verdi={verdi.tekst} sett={(tekst) => sett({ ...verdi, tekst })} maks={1200} rader={12} hjelp={t("tekstHjelp")} />
      </div>
      <div className="gruppe">
        <h3>{t("bildene")}</h3>
        <Bildefelt etikett={t("bilde1")} bilde={verdi.bilde1} sett={(bilde1) => sett({ ...verdi, bilde1 })} form="firkant" kanFjerne />
        <Bildefelt etikett={t("bilde2")} bilde={verdi.bilde2} sett={(bilde2) => sett({ ...verdi, bilde2 })} form="firkant" kanFjerne />
      </div>
      <div className="gruppe">
        <h3>{t("fakta")}</h3>
        <p className="hjelp">{t("faktaHjelp")}</p>
        {verdi.fakta.map((f, i) => (
          <div className="kort fakta" key={i}>
            <div className="to">
              <Felt etikett={t("nokkel")} verdi={f.nokkel} sett={(nokkel) => endreFakta(i, { nokkel })} maks={30} />
              <Felt etikett={t("verdi")} verdi={f.verdi} sett={(v) => endreFakta(i, { verdi: v })} maks={80} />
            </div>
            <button
              type="button"
              className="ikonknapp"
              aria-label={t("slett", { navn: f.nokkel || t("nytt") })}
              onClick={() => sett({ ...verdi, fakta: verdi.fakta.filter((_, j) => j !== i) })}
            >
              <Ikon.soppel />
            </button>
          </div>
        ))}
        <div className="brikker" role="group" aria-label={t("leggTil")}>
          {forslag.map((nokkel) => (
            <button
              type="button"
              className="brikke"
              key={nokkel}
              onClick={() => sett({ ...verdi, fakta: [...verdi.fakta, { nokkel, verdi: "" }] })}
            >
              + {nokkel}
            </button>
          ))}
          <button
            type="button"
            className="brikke"
            onClick={() => sett({ ...verdi, fakta: [...verdi.fakta, { nokkel: "", verdi: "" }] })}
          >
            + {t("eget")}
          </button>
        </div>
      </div>
    </>
  )
}
