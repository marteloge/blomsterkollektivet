"use client"

import { lagreFordeling } from "@lib/bk/fordeling"
import type { Fordeling } from "@lib/bk/fordeling-typer"
import { useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"

// MEDBØNDENE OG PLUGGENE PER BONDE i et dropp. Bare hovedbonden ser skjemaet. Hun velger medbøndene blant de godkjente
// bøndene, og skriver hvor mange plugger hver har av sortene. Hun har selv resten, som vises uten felt. Reglene holdes
// av Medusa (apps/backend/src/workflows/dropp/fordeling.ts). Her vises bare det hun kan se før hun lagrer: at
// medbøndene ikke har flere plugger enn det som er i droppet.

type Bondevalg = { handle: string; merke: string }

type Props = { start: Fordeling; bonder: Bondevalg[] }

// Feltene som tekst, så et felt kan stå tomt mens hun skriver. Tomt er 0.
type Antall = Record<string, Record<string, string>>

const antallFra = (fordeling: Fordeling): Antall =>
  Object.fromEntries(
    fordeling.sorter.map((sort) => [
      sort.vare_id,
      Object.fromEntries(Object.entries(sort.andeler).map(([bonde, antall]) => [bonde, antall ? String(antall) : ""])),
    ])
  )

export default function Fordelingsskjema({ start, bonder }: Props) {
  const [fordeling, settFordeling] = useState(start)
  const [medbonder, settMedbonder] = useState(start.medbonder)
  const [antall, settAntall] = useState(() => antallFra(start))
  const [valgt, settValgt] = useState("")
  const [melding, settMelding] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, startVent] = useTransition()
  const t = useTranslations("fordeling")

  const ledige = bonder.filter(
    (b) => b.handle !== fordeling.hovedbonde.handle && !medbonder.some((m) => m.handle === b.handle)
  )
  const tall = (vare_id: string, bonde: string) => Number(antall[vare_id]?.[bonde] || 0)
  const rest = (sort: Fordeling["sorter"][number]) =>
    sort.lager - medbonder.reduce((sum, m) => sum + tall(sort.vare_id, m.handle), 0)

  const leggTil = () => {
    const bonde = ledige.find((b) => b.handle === valgt)
    if (bonde) {
      settMedbonder((m) => [...m, bonde])
      settValgt("")
    }
  }

  const settFelt = (vare_id: string, bonde: string, verdi: string) =>
    settAntall((a) => ({ ...a, [vare_id]: { ...a[vare_id], [bonde]: verdi } }))

  const lagre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const andeler = fordeling.sorter.flatMap((sort) =>
      medbonder.flatMap((m) => {
        const verdi = antall[sort.vare_id]?.[m.handle]?.trim()
        return verdi ? [{ vare_id: sort.vare_id, bonde: m.handle, antall: Number(verdi) }] : []
      })
    )
    startVent(async () => {
      const svar = await lagreFordeling(fordeling.dropp.handle, { medbonder: medbonder.map((m) => m.handle), andeler })
      if ("fordeling" in svar) {
        settFordeling(svar.fordeling)
        settMedbonder(svar.fordeling.medbonder)
        settAntall(antallFra(svar.fordeling))
        settMelding({ ok: svar.ok })
      } else {
        settMelding(svar)
      }
    })
  }

  return (
    <form className="fordeling-skjema" onSubmit={lagre}>
      <section aria-labelledby="medbonder">
        <h2 id="medbonder">{t("medbonder.tittel")}</h2>
        <p className="ordre-under">{t("medbonder.under")}</p>
        {medbonder.length === 0 ? (
          <p className="bonde-tomt">{t("medbonder.ingen")}</p>
        ) : (
          <ul className="fordeling-medbonder">
            {medbonder.map((m) => (
              <li key={m.handle}>
                <b>{m.merke}</b>
                <button
                  type="button"
                  className="bonde-tekstknapp"
                  onClick={() => settMedbonder((alle) => alle.filter((x) => x.handle !== m.handle))}
                >
                  {t("medbonder.taBort", { merke: m.merke })}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="fordeling-velg">
          <label className="konto-felt">
            <span>{t("medbonder.velg")}</span>
            <select value={valgt} onChange={(e) => settValgt(e.target.value)}>
              <option value="">{t("medbonder.ingenValgt")}</option>
              {ledige.map((b) => (
                <option key={b.handle} value={b.handle}>
                  {b.merke}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="knapp konto-kontur bonde-liten" disabled={!valgt} onClick={leggTil}>
            {t("medbonder.leggTil")}
          </button>
        </div>
        <p className="ordre-under fordeling-hjelp">{t("medbonder.taBortHjelp")}</p>
      </section>

      <section className="ordre-plukk fordeling-tabell" aria-labelledby="nokkel">
        <h2 id="nokkel">{t("nokkel.tittel")}</h2>
        <p className="ordre-under">{t("nokkel.under")}</p>
        <div className="fordeling-rull">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("nokkel.sort")}</th>
                <th scope="col">{t("nokkel.iDroppet")}</th>
                {medbonder.map((m) => (
                  <th scope="col" key={m.handle}>
                    {m.merke}
                  </th>
                ))}
                <th scope="col">{t("nokkel.deg", { merke: fordeling.hovedbonde.merke })}</th>
              </tr>
            </thead>
            <tbody>
              {fordeling.sorter.map((sort) => {
                const igjen = rest(sort)
                return (
                  <tr key={sort.vare_id}>
                    <th scope="row">{sort.navn}</th>
                    <td>{sort.lager}</td>
                    {medbonder.map((m) => (
                      <td key={m.handle}>
                        <input
                          className="fordeling-tall"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={sort.lager}
                          step={1}
                          placeholder="0"
                          aria-label={t("nokkel.feltFor", { merke: m.merke, sort: sort.navn })}
                          value={antall[sort.vare_id]?.[m.handle] ?? ""}
                          onChange={(e) => settFelt(sort.vare_id, m.handle, e.target.value)}
                        />
                      </td>
                    ))}
                    <td className={igjen < 0 ? "fordeling-for-mange" : undefined}>
                      {igjen < 0 ? t("nokkel.forMange") : igjen}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {melding && "feil" in melding && (
        <p className="konto-feil" role="alert">
          {melding.feil}
        </p>
      )}
      {melding && "ok" in melding && (
        <p className="konto-ok" role="status">
          {melding.ok}
        </p>
      )}
      <button className="knapp" disabled={venter}>
        {t("nokkel.lagre")}
      </button>
    </form>
  )
}
