"use client"

import { Tilbud } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { Bildevalg, Bryter, Felt, Merknad } from "./felter"
import { Kommende } from "@lib/bk/kommende"
import { KOMMER_FOR } from "./kommer"

// TILBUDENE: åtte faste typer, alltid i lista, i samme rekkefølge. Typene blir filtre på kartet over alle bønder, så
// bonden kan ikke legge til egne. Hun slår dem av og på, og kan endre overskriften, teksten og bildet. En tom
// overskrift er standardnavnet på språket siden vises på. Der bestilling på siden kommer senere, står det, med lenke
// til kortet under «Mer du kan tilby».

const TILBUDSTYPER = ["plugger", "buketter", "kurs", "selvplukk", "marked", "aapen_hage", "bryllup", "gardsbutikk"] as const

type Props = { verdi: Tilbud[]; sett: (verdi: Tilbud[]) => void; visKommer: (id: Kommende) => void }

export default function RedigerTilbud({ verdi, sett, visKommer }: Props) {
  const t = useTranslations("admin.siden.tilbud")
  const alle = TILBUDSTYPER.map(
    (id): Tilbud => verdi.find((tb) => tb.id === id) ?? { id, navn: "", pa: false, tekst: "", bilde: null }
  )
  const endre = (i: number, endring: Partial<Tilbud>) => sett(alle.map((tb, j) => (j === i ? { ...tb, ...endring } : tb)))
  return (
    <>
      <Merknad>{t("merknad")}</Merknad>
      <div className="tilbudvalg">
        {alle.map((tb, i) => {
          const kommer = KOMMER_FOR[tb.id]
          const standard = t(`typer.${tb.id}`)
          const navn = tb.navn.trim() || standard
          return (
            <div className={`kort${tb.pa ? "" : " av"}`} key={tb.id}>
              <div className="tilbudtopp">
                <span className="rundt">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {tb.bilde ? <img src={tb.bilde} alt="" /> : null}
                </span>
                <b>
                  {navn}
                  <small>{tb.pa ? t("pa") : t("av")}</small>
                </b>
                <Bryter pa={tb.pa} etikett={t("bryter", { navn })} onClick={() => endre(i, { pa: !tb.pa })} />
              </div>
              {kommer ? (
                <p className="kommerlinje">
                  {t("bestilling")} <span className="kommerlapp">{t("kommer")}</span>{" "}
                  <a
                    className="lenke"
                    href={`#siden-kommer-${kommer}`}
                    onClick={(e) => {
                      e.preventDefault()
                      visKommer(kommer)
                    }}
                  >
                    {t("seKommer")}
                  </a>
                </p>
              ) : null}
              {tb.pa ? (
                <div className="tilbudinnhold">
                  <Felt
                    etikett={t("overskrift")}
                    verdi={tb.navn}
                    sett={(n) => endre(i, { navn: n })}
                    maks={40}
                    plass={standard}
                    hjelp={t("overskriftHjelp")}
                  />
                  <Felt etikett={t("linje")} verdi={tb.tekst} sett={(tekst) => endre(i, { tekst })} maks={110} rader={2} />
                  <div className="felt">
                    <span className="etikett">{t("bildet")}</span>
                    <Bildevalg valgt={tb.bilde} velg={(bilde) => endre(i, { bilde })} etikett={t("bildetTil", { navn })} />
                  </div>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </>
  )
}
