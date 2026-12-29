"use client"

import { Dropp } from "@lib/bk/typer"
import { bondeneI, merkene } from "@modules/bk/felles/bondemerke"
import "styles/planflate.css"
import { Antall } from "./bruk-brett"
import { sortlinjenavn, useDroppTekst } from "./vare"

type Props = { dropp: Dropp; antall: Antall }

// NÅR DROPPET ÅPNER (design/runde13/anbefalt/dropp.html): tre steg, og e-posten hun får når droppet åpner. Kortet er
// en etterligning av den ekte e-posten i apps/backend/src/lib/epost/planlagt-brett.ts, med tekstene fra
// apps/backend/src/lib/tekster/<språk>.ts (epost.planlagtBrett.*), kopiert til dropp.json under planflate.epost.
// Endres e-posten der, må kortet og tekstene her følge med. Linjene følger brettet. Med et tomt brett står de første
// sortene i droppet, én enhet av hver, merket «Eksempel». Ingen bilder i linjene, for e-posten har ingen.
export default function Planklart({ dropp, antall }: Props) {
  const { t, format } = useDroppTekst()
  const linjer = Object.entries(antall).flatMap(([vare_id, n]) => {
    const sort = dropp.sorter.find((s) => s.id === vare_id)
    if (sort) {
      return [{ vare_id, navn: sortlinjenavn(dropp, sort), verdi: t("planflate.epost.plugger", { antall: n }) }]
    }
    const pakke = dropp.pakker.find((p) => p.id === vare_id)
    return pakke ? [{ vare_id, navn: pakke.navn, verdi: t("planflate.epost.pakker", { antall: n }) }] : []
  })
  const eksempel = !linjer.length
  const vist = eksempel
    ? dropp.sorter.slice(0, 3).map((sort) => ({
        vare_id: sort.id,
        navn: sortlinjenavn(dropp, sort),
        verdi: t("planflate.epost.plugger", { antall: dropp.enhet }),
      }))
    : linjer
  const bonde = dropp.bonde
  const emne = t("planflate.epost.emne", { dropp: dropp.navn })
  const fra = merkene(format, bondeneI(dropp))

  return (
    <section className="bredde planklart" aria-labelledby="pk-tittel">
      <div className="pk-tekst">
        <h2 id="pk-tittel">{t("planflate.klart.tittel")}</h2>
        <p>{t("planflate.klart.tekst", { dropp: dropp.navn })}</p>
        <ol className="pk-steg">
          {(["lagre", "epost", "bestill"] as const).map((steg) => (
            <li key={steg}>
              <b>{t(`planflate.klart.${steg}Tittel`)}</b>
              {t(`planflate.klart.${steg}Tekst`)}
            </li>
          ))}
        </ol>
      </div>
      <article className="pk-epost" aria-label={t("planflate.klart.kort")}>
        <dl className="pk-hode">
          <div>
            <dt>{t("planflate.klart.emneEtikett")}</dt>
            <dd>{emne}</dd>
          </div>
        </dl>
        <div className="pk-kropp">
          <p className="pk-logo">Blomsterkollektivet</p>
          {/* Som i e-posten: med medbønder står alle merkene, ellers merket med navnet og stedet. */}
          {bonde && (
            <p className="pk-overlinje">
              {dropp.medbonder.length ? fra : `${bonde.merke} · ${[bonde.navn, bonde.sted].filter(Boolean).join(", ")}`}
            </p>
          )}
          <h3>{emne}</h3>
          <p>{t("planflate.epost.tekst", { dropp: dropp.navn, merke: fra })}</p>
          {dropp.frist_at && (
            <p>
              {t("planflate.epost.frist", {
                dato: format.dateTime(new Date(dropp.frist_at), { day: "numeric", month: "long", timeZone: "Europe/Oslo" }),
              })}
            </p>
          )}
          {eksempel && <p className="pk-eksempel">{t("planflate.klart.eksempel")}</p>}
          <table className="pk-linjer">
            <tbody>
              {vist.map((linje) => (
                <tr key={linje.vare_id}>
                  <td>{linje.navn}</td>
                  <td>{linje.verdi}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Knappen i e-posten henter brettet fram. Her er den bare et bilde av den. */}
          <span className="pk-knapp">
            {t("planflate.epost.lenke")}
          </span>
          <p className="pk-dus">{t("planflate.epost.lageret")}</p>
        </div>
        <div className="pk-fot">
          <p>{t("planflate.epost.fordi", { dropp: dropp.navn })}</p>
          <p>
            <u>{t("planflate.epost.slett")}</u>
          </p>
          <p>Blomsterkollektivet</p>
        </div>
      </article>
    </section>
  )
}
