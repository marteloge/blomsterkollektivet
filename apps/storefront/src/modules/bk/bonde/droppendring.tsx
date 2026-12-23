"use client"

import { endreDropp, settDroppstatus } from "@lib/bk/bonde"
import { droppsnarvei } from "@lib/bk/nettsted"
import { Droppendring, Droppendringsgrunnlag, Rabattkort, Sortforslag, Valgbarart } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"
import Bekreft from "./bekreft"
import { Kryss, Linje, Portrett, Sortnavn, Tall } from "./felter"
import { Toppbilde } from "./oppsett"
import Sluttsalgkort from "./sluttsalg"
import Sortvelger, { Sortvalg } from "./sortvelger"

// ENDRE ET DROPP SOM ER LAGT UT. Kundene kan ha bestilt, så mindre kan endres enn i oppsettet. Reglene holdes av
// Medusa (src/workflows/dropp/endre-dropp.ts), og feltene her viser dem før hun prøver: prisen er låst når den står
// fast, og antallet kan ikke settes under det som er bestilt. Bare det hun har endret, sendes.

// rabattkort: kortet «Sluttsalg og rabattkode», med de to fristene. Bestillingsfristen endres der, ikke under «Om droppet».
type Props = { start: Droppendringsgrunnlag; forslag: Sortforslag[]; arter: Valgbarart[]; rabattkort: Rabattkort | null }

type Ny = Sortvalg & { pris: number; antall: number; med_i_rabatt: boolean }

const liste = (tekst: string) =>
  tekst
    .split(",")
    .map((del) => del.trim())
    .filter(Boolean)

// Det hun kan endre, slik det står i skjemaet. Sammenlignes med droppet for å finne hva som er endret.
const skjemaFra = (dropp: Droppendringsgrunnlag) => ({
  navn: dropp.navn,
  ingress: dropp.ingress,
  sendes: dropp.sendes,
  tagger: dropp.tagger.join(", "),
  toppbilde: dropp.toppbilde,
  sorter: Object.fromEntries(dropp.sorter.map((sort) => [sort.nokkel, { pris: sort.pris, antall: sort.antall }])),
})

export default function Droppendringsskjema({ start, forslag, arter, rabattkort }: Props) {
  const [dropp, settDropp] = useState(start)
  const [skjema, settSkjema] = useState(() => skjemaFra(start))
  const [nye, settNye] = useState<Ny[]>([])
  const [melding, settMelding] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, startVent] = useTransition()
  const t = useTranslations("admin")
  const format = useFormatter()

  const endre = <K extends keyof typeof skjema>(felt: K, verdi: (typeof skjema)[K]) =>
    settSkjema((s) => ({ ...s, [felt]: verdi }))
  const endreSort = (nokkel: string, endring: Partial<{ pris: number; antall: number }>) =>
    settSkjema((s) => ({ ...s, sorter: { ...s.sorter, [nokkel]: { ...s.sorter[nokkel], ...endring } } }))

  // Endringene slik Medusa tar imot dem: bare feltene og sortene som er annerledes enn i droppet.
  const endring: Droppendring = {}
  if (skjema.navn.trim() !== dropp.navn) endring.navn = skjema.navn.trim()
  if (skjema.ingress.trim() !== dropp.ingress) endring.ingress = skjema.ingress.trim()
  if (skjema.sendes.trim() !== dropp.sendes) endring.sendes = skjema.sendes.trim()
  if (liste(skjema.tagger).join("\n") !== dropp.tagger.join("\n")) endring.tagger = liste(skjema.tagger)
  if (JSON.stringify(skjema.toppbilde) !== JSON.stringify(dropp.toppbilde)) endring.toppbilde = skjema.toppbilde
  const varer: NonNullable<Droppendring["varer"]> = []
  for (const sort of dropp.sorter) {
    const ny = skjema.sorter[sort.nokkel]
    if (ny && (ny.antall !== sort.antall || ny.pris !== sort.pris)) {
      varer.push({
        art: sort.art,
        sort: sort.sort,
        antall: ny.antall,
        ...(ny.pris !== sort.pris ? { pris: ny.pris } : {}),
      })
    }
  }
  for (const sort of nye) {
    varer.push({ art: sort.art, sort: sort.sort, antall: sort.antall, pris: sort.pris, med_i_rabatt: sort.med_i_rabatt })
  }
  if (varer.length) endring.varer = varer
  const endret = Object.keys(endring).length > 0

  const lagre = (e: FormEvent) => {
    e.preventDefault()
    if (!endret) {
      settMelding({ feil: t("dropp.endre.ingenEndringer") })
      return
    }
    startVent(async () => {
      const svar = await endreDropp(dropp.handle, endring)
      if ("dropp" in svar) {
        // Det Medusa lagret, også det som er bestilt i mellomtiden, er det skjemaet viser nå.
        settDropp(svar.dropp)
        settSkjema(skjemaFra(svar.dropp))
        settNye([])
        settMelding({ ok: svar.ok })
      } else {
        settMelding(svar)
      }
    })
  }

  // NYE SORTER. En sort som venter på godkjenning i plantebiblioteket, kan ikke selges ennå.
  const iDroppet = new Set([...dropp.sorter.map((sort) => sort.nokkel), ...nye.map((sort) => `${sort.art}/${sort.sort}`)])
  const leggTil = (valg: Sortvalg) => {
    if (valg.venter) {
      settMelding({ feil: t("dropp.endre.maaGodkjennes", { navn: valg.navn }) })
      return
    }
    settNye((alle) =>
      alle.some((s) => s.art === valg.art && s.sort === valg.sort)
        ? alle
        : [...alle, { ...valg, pris: 0, antall: 0, med_i_rabatt: true }]
    )
  }
  const endreNy = (i: number, endring: Partial<Ny>) =>
    settNye((alle) => alle.map((sort, j) => (j === i ? { ...sort, ...endring } : sort)))

  const harRabatt = dropp.rabattrinn.length > 0
  const dato = (dag: string) => format.dateTime(new Date(`${dag}T12:00:00`), { day: "numeric", month: "long" })
  // Sluttsalg: «Lukker for pakking» er satt og senere enn fristen.
  const harSluttsalg = !!dropp.frist && !!dropp.stenger && dropp.stenger > dropp.frist
  const kr = (belop: number) => t("dropp.endre.kr", { belop: format.number(belop) })

  if (!dropp.kan_endres) {
    return (
      <>
        <p className="konto-ingress">
          <span className="bonde-lapp" data-status={dropp.status}>
            {t(`droppstatus.${dropp.status}`)}
          </span>
        </p>
        <p>{t("dropp.endre.statusAvsluttet")}</p>
      </>
    )
  }

  return (
    <>
      <p className="konto-ingress">{t("dropp.endre.ingress")}</p>
      <section>
        <h2>{t("dropp.endre.status")}</h2>
        <p>
          <span className="bonde-lapp" data-status={dropp.fase === "sluttsalg" ? "sluttsalg" : dropp.status}>
            {dropp.fase === "sluttsalg" ? t("dropp.endre.lappSlutt") : t(`droppstatus.${dropp.status}`)}
          </span>
        </p>
        <p>
          {dropp.status === "apent"
            ? dropp.fase === "sluttsalg" && dropp.stenger
              ? t("dropp.endre.statusSlutt", { stenger: dato(dropp.stenger) })
              : dropp.frist && harSluttsalg
                ? t("dropp.endre.statusApentSlutt", { frist: dato(dropp.frist), stenger: dato(dropp.stenger!) })
                : dropp.frist
                  ? t("dropp.endre.statusApentTil", { dato: dato(dropp.frist) })
                  : t("dropp.endre.statusApent")
            : t("dropp.endre.statusKommer")}
        </p>
        {(dropp.status === "kommer" || dropp.status === "apent") && (
          <Bekreft
            knapp={t("dropp.avslutt.knapp")}
            sporsmal={t("dropp.avslutt.sporsmal")}
            tekst={t("dropp.avslutt.tekst")}
            ja={t("dropp.avslutt.ja")}
            avbryt={t("dropp.avslutt.avbryt")}
            handling={async () => {
              const skjemadata = new FormData()
              skjemadata.set("handle", dropp.handle)
              skjemadata.set("status", "pakkes")
              const svar = await settDroppstatus(skjemadata)
              if ("ok" in svar) {
                settDropp((d) => ({ ...d, status: "pakkes", kan_endres: false }))
              }
              return svar
            }}
          />
        )}
      </section>

      {/* De to fristene og rabattkoden. Datoene lagres for seg, og skjemaet under ser det nye droppet. */}
      <Sluttsalgkort
        dropp={dropp}
        start={rabattkort}
        lagret={settDropp}
      />

      <form className="bonde-oppsett" onSubmit={lagre}>
        <section>
          <h2>{t("oppsett.omDroppet")}</h2>
          <div className="bonde-felter">
            <Linje tittel={t("oppsett.navn")} hjelp={t("dropp.endre.navnHjelp")}>
              <input value={skjema.navn} maxLength={60} required onChange={(e) => endre("navn", e.target.value)} />
            </Linje>
            <Linje tittel={t("oppsett.ingress")} hjelp={t("oppsett.ingressHjelp")}>
              <textarea
                rows={3}
                value={skjema.ingress}
                maxLength={400}
                required
                onChange={(e) => endre("ingress", e.target.value)}
              />
            </Linje>
            <Linje tittel={t("oppsett.sendes")} hjelp={t("oppsett.sendesHjelp")}>
              <input value={skjema.sendes} maxLength={60} required onChange={(e) => endre("sendes", e.target.value)} />
            </Linje>
            <Linje tittel={t("oppsett.merkelapper")} hjelp={t("oppsett.merkelapperHjelp")}>
              <input value={skjema.tagger} onChange={(e) => endre("tagger", e.target.value)} />
            </Linje>
          </div>
        </section>

        <section>
          <h2>{t("oppsett.toppbilde")}</h2>
          <Toppbilde toppbilde={skjema.toppbilde} endre={(bilde) => endre("toppbilde", bilde)} />
        </section>

        <section>
          <h2>{t("oppsett.sortene")}</h2>
          <p>{t("dropp.endre.sorterTekst")}</p>
          {dropp.status === "apent" && <p className="bonde-hjelp">{t("dropp.endre.prisLastApent")}</p>}
          <div className="bonde-varer">
            <div className="bonde-varehode" aria-hidden="true">
              <span>{t("oppsett.sort")}</span>
              <span>{t("oppsett.prisPerPlugg")}</span>
              <span>{t("oppsett.pluggerDuHar")}</span>
              <span>{t("dropp.endre.bestilt")}</span>
            </div>
            <ul>
              {dropp.sorter.map((sort) => {
                const verdi = skjema.sorter[sort.nokkel] ?? { pris: sort.pris, antall: sort.antall }
                // Prisen står fast når droppet er åpent (sagt én gang over), og når noen har sorten på brettet
                // eller har bestilt den (sagt ved sorten).
                const pabrett = sort.pa_brett || sort.solgt > 0 ? t("dropp.endre.prisLastBrett") : undefined
                const prislas = dropp.status === "apent" ? t("dropp.endre.prisLastApent") : pabrett
                return (
                  <li key={sort.nokkel} className="bonde-varerad">
                    <div className="bonde-sorthode">
                      <Portrett url={sort.portrett} navn={sort.navn} />
                      <Sortnavn navn={sort.navn} venter={false} under={pabrett} />
                    </div>
                    <label className="bonde-celle">
                      <span>{t("oppsett.prisPerPlugg")}</span>
                      <Tall
                        verdi={verdi.pris}
                        min={0}
                        disabled={!!prislas}
                        title={prislas}
                        aria-label={t("oppsett.prisFor", { navn: sort.navn })}
                        endre={(tall) => endreSort(sort.nokkel, { pris: tall })}
                      />
                    </label>
                    <label className="bonde-celle">
                      <span>{t("oppsett.pluggerDuHar")}</span>
                      <Tall
                        verdi={verdi.antall}
                        min={sort.solgt}
                        hele
                        aria-label={t("oppsett.pluggerAv", { navn: sort.navn })}
                        endre={(tall) => endreSort(sort.nokkel, { antall: tall })}
                      />
                    </label>
                    <span className="bonde-bestilt">
                      {verdi.antall <= sort.solgt && sort.solgt > 0
                        ? t("dropp.endre.utsolgt", { antall: sort.solgt })
                        : t("dropp.endre.bestiltAv", { antall: sort.solgt })}
                    </span>
                  </li>
                )
              })}
              {nye.map((sort, i) => (
                <li key={`${sort.art}/${sort.sort}`} className="bonde-varerad">
                  <div className="bonde-sorthode">
                    <Portrett url={sort.bilde} navn={sort.navn} />
                    <Sortnavn navn={sort.navn} venter={false} under={t("dropp.endre.ny")} />
                  </div>
                  <label className="bonde-celle">
                    <span>{t("oppsett.prisPerPlugg")}</span>
                    <Tall
                      verdi={sort.pris}
                      min={0}
                      aria-label={t("oppsett.prisFor", { navn: sort.navn })}
                      endre={(tall) => endreNy(i, { pris: tall })}
                    />
                  </label>
                  <label className="bonde-celle">
                    <span>{t("oppsett.pluggerDuHar")}</span>
                    <Tall
                      verdi={sort.antall}
                      min={0}
                      hele
                      aria-label={t("oppsett.pluggerAv", { navn: sort.navn })}
                      endre={(tall) => endreNy(i, { antall: tall })}
                    />
                  </label>
                  {harRabatt ? (
                    <label className="bonde-avkryss">
                      <input
                        type="checkbox"
                        checked={sort.med_i_rabatt}
                        aria-label={t("oppsett.medIRabattFor", { navn: sort.navn })}
                        onChange={(e) => endreNy(i, { med_i_rabatt: e.target.checked })}
                      />
                      <span>{t("oppsett.medIRabatt")}</span>
                    </label>
                  ) : (
                    <span />
                  )}
                  <Kryss hva={sort.navn} trykk={() => settNye((alle) => alle.filter((_, j) => j !== i))} />
                </li>
              ))}
            </ul>
          </div>
          <p className="bonde-undertittel">{t("dropp.endre.leggTil")}</p>
          <p className="bonde-hjelp">{t("dropp.endre.leggTilHjelp", { enhet: dropp.enhet })}</p>
          <Sortvelger valgt={iDroppet} leggTil={leggTil} forslag={forslag} arter={arter} />
        </section>

        <section>
          <h2>{t("dropp.endre.fast")}</h2>
          <p>{t("dropp.endre.fastTekst")}</p>
          <dl className="bonde-fakta">
            <dt>{t("dropp.endre.frakt")}</dt>
            <dd>{kr(dropp.frakt)}</dd>
            <dt>{t("dropp.endre.enhet")}</dt>
            <dd>{t("enheter.plugger", { antall: dropp.enhet })}</dd>
            <dt>{t("dropp.endre.levering")}</dt>
            <dd>{dropp.levering.length ? format.list(dropp.levering, { type: "conjunction" }) : t("dropp.endre.ingen")}</dd>
            <dt>{t("dropp.endre.rabatt")}</dt>
            <dd>
              {dropp.rabattrinn.length
                ? format.list(
                    dropp.rabattrinn.map((trinn) => t("dropp.endre.rabattrinn", trinn)),
                    { type: "conjunction" }
                  )
                : t("dropp.endre.ingen")}
            </dd>
            <dt>{t("dropp.endre.pakker")}</dt>
            <dd>
              {dropp.pakker.length
                ? dropp.pakker
                    .map(
                      (pakke) =>
                        `${pakke.navn} (${kr(pakke.pris)}): ${format.list(
                          pakke.innhold.map((linje) => `${linje.antall} ${linje.navn}`),
                          { type: "conjunction" }
                        )}`
                    )
                    .join(" · ")
                : t("dropp.endre.ingen")}
            </dd>
          </dl>
        </section>

        <section className="bonde-bunn">
          {melding && "feil" in melding && (
            <p className="konto-feil" role="alert">
              {melding.feil}
            </p>
          )}
          {melding && "ok" in melding && !endret && (
            <p className="konto-ok" role="status">
              {melding.ok}
            </p>
          )}
          {endret && <p className="bonde-ulagret">{t("ulagret")}</p>}
          <div className="bonde-knapper">
            <button className="knapp" disabled={venter}>
              {t("dropp.endre.lagre")}
            </button>
            <a className="knapp konto-kontur" href={droppsnarvei(dropp.handle)} target="_blank" rel="noreferrer">
              {t("dropp.endre.seIButikken")}
            </a>
          </div>
        </section>
      </form>
    </>
  )
}
