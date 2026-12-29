"use client"

import { lagreFordeling } from "@lib/bk/fordeling"
import type { Fordeling } from "@lib/bk/fordeling-typer"
import { useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"

// MEDBØNDENE OG HVEM SOM EIER SORTENE i et dropp. Bare hovedbonden ser skjemaet. Hun velger medbøndene blant de
// godkjente bøndene, gir hver en prosent av de felles sortene, og krysser av for hvilke av sine egne sorter som er
// felles. Sortene en medbonde har lagt inn, er hennes og kan ikke endres her. Reglene holdes av Medusa
// (apps/backend/src/workflows/dropp/fordeling.ts). Her vises bare det hun kan se før hun lagrer: at medbøndene ikke
// har mer enn 100 prosent til sammen.

type Bondevalg = { handle: string; merke: string }

type Props = { start: Fordeling; bonder: Bondevalg[] }

// Prosenten som tekst, så feltet kan stå tomt mens hun skriver. Tomt er 0.
type Medbonde = Bondevalg & { prosent: string }

const medbonderFra = (fordeling: Fordeling): Medbonde[] =>
  fordeling.medbonder.map((m) => ({
    handle: m.handle,
    merke: m.merke,
    prosent: m.prosent ? String(m.prosent) : "",
  }))

const fellesFra = (fordeling: Fordeling) => new Set(fordeling.sorter.filter((s) => s.felles).map((s) => s.vare_id))

export default function Fordelingsskjema({ start, bonder }: Props) {
  const [fordeling, settFordeling] = useState(start)
  const [medbonder, settMedbonder] = useState(() => medbonderFra(start))
  const [felles, settFelles] = useState(() => fellesFra(start))
  const [valgt, settValgt] = useState("")
  const [melding, settMelding] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, startVent] = useTransition()
  const t = useTranslations("fordeling")

  const ledige = bonder.filter(
    (b) => b.handle !== fordeling.hovedbonde.handle && !medbonder.some((m) => m.handle === b.handle)
  )
  const rest = 100 - medbonder.reduce((sum, m) => sum + Number(m.prosent || 0), 0)
  // Sortene hovedbonden kan dele: dem ingen medbonde eier.
  const mine = fordeling.sorter.filter((sort) => !sort.eier)
  const merkeFor = new Map(fordeling.medbonder.map((m) => [m.handle, m.merke]))

  const leggTil = () => {
    const bonde = ledige.find((b) => b.handle === valgt)
    if (bonde) {
      settMedbonder((m) => [...m, { ...bonde, prosent: "" }])
      settValgt("")
    }
  }

  const lagre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startVent(async () => {
      const svar = await lagreFordeling(fordeling.dropp.handle, {
        medbonder: medbonder.map((m) => ({
          bonde: m.handle,
          prosent: Number(m.prosent || 0),
        })),
        felles: [...felles],
      })
      if ("fordeling" in svar) {
        settFordeling(svar.fordeling)
        settMedbonder(medbonderFra(svar.fordeling))
        settFelles(fellesFra(svar.fordeling))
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
          <>
            <ul className="fordeling-medbonder">
              {medbonder.map((m) => (
                <li key={m.handle}>
                  <b>{m.merke}</b>
                  <label className="fordeling-prosent">
                    <input
                      className="fordeling-tall"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100}
                      step={1}
                      placeholder="0"
                      aria-label={t("medbonder.prosentFor", { merke: m.merke })}
                      value={m.prosent}
                      onChange={(e) =>
                        settMedbonder((alle) =>
                          alle.map((x) => (x.handle === m.handle ? { ...x, prosent: e.target.value } : x))
                        )
                      }
                    />
                    <span>{t("medbonder.prosent")}</span>
                  </label>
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
            <p className={rest < 0 ? "ordre-under fordeling-for-mange" : "ordre-under"}>
              {rest < 0 ? t("medbonder.over") : t("medbonder.duHar", { prosent: rest })}
            </p>
          </>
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
        {mine.length > 0 && (
          <p className="fordeling-alle">
            <button
              type="button"
              className="bonde-tekstknapp"
              onClick={() => settFelles(new Set(mine.map((sort) => sort.vare_id)))}
            >
              {t("nokkel.alleFelles")}
            </button>
            <button type="button" className="bonde-tekstknapp" onClick={() => settFelles(new Set())}>
              {t("nokkel.ingenFelles")}
            </button>
          </p>
        )}
        <div className="fordeling-rull">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("nokkel.sort")}</th>
                <th scope="col">{t("nokkel.iDroppet")}</th>
                <th scope="col">{t("nokkel.eier")}</th>
              </tr>
            </thead>
            <tbody>
              {fordeling.sorter.map((sort) => (
                <tr key={sort.vare_id}>
                  <th scope="row">{sort.navn}</th>
                  <td>{sort.lager}</td>
                  <td>
                    {sort.eier ? (
                      merkeFor.get(sort.eier) ?? sort.eier
                    ) : (
                      <label className="fordeling-felles">
                        <input
                          type="checkbox"
                          checked={felles.has(sort.vare_id)}
                          aria-label={t("nokkel.fellesFor", {
                            sort: sort.navn,
                          })}
                          onChange={(e) =>
                            settFelles((f) => {
                              const ny = new Set(f)
                              if (e.target.checked) {
                                ny.add(sort.vare_id)
                              } else {
                                ny.delete(sort.vare_id)
                              }
                              return ny
                            })
                          }
                        />
                        <span>{felles.has(sort.vare_id) ? t("nokkel.felles") : t("nokkel.din")}</span>
                      </label>
                    )}
                  </td>
                </tr>
              ))}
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
