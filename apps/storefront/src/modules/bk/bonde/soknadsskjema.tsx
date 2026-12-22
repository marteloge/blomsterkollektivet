"use client"

import { rettSoknad, sokOmDropp } from "@lib/bk/bonde"
import { Droppsoknad, Sortforslag, Valgbarart } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"
import { Kryss, Linje, Portrett, Sortnavn, Tall } from "./felter"
import Sortvelger, { Sortvalg } from "./sortvelger"

// SØKNADEN OM ET DROPP: navnet, når det sendes, sortene med omtrent hvor mange plugger hun har av hver, og planen
// for pris, sending og pakking med egne ord (Marte 2026-12-20). Det er det administrator trenger for å svare.
// Sortene velges i nettleseren, så skjemaet sendes som et objekt og ikke som skjemadata.
// Med «rett» er det en søknad administrator har bedt henne rette: skjemaet starter med det hun skrev, og sendes
// på nytt i stedet for som en ny søknad. «sorter» har navn og bilde til sortene i den.

const nokkelFor = (del: { art: string; sort: string }) => `${del.art}/${del.sort}`

type Valgt = Sortvalg & { antall: number }

type Props = {
  forslag: Sortforslag[]
  arter: Valgbarart[]
  rett?: { soknad: Droppsoknad; sorter: Record<string, { navn: string; portrett: string | null; venter: boolean }> }
}

export default function Soknadsskjema(props: Props) {
  const start = props.rett?.soknad
  const [navn, settNavn] = useState(start?.navn ?? "")
  const [sendes, settSendes] = useState(start?.sendes ?? "")
  const [prising, settPrising] = useState(start?.prising ?? "")
  const [sending, settSending] = useState(start?.sending ?? "")
  const [pakking, settPakking] = useState(start?.pakking ?? "")
  const [innhold, settInnhold] = useState(start?.innhold ?? "")
  const [sorter, settSorter] = useState<Valgt[]>(() =>
    (start?.sorter ?? []).map((del) => {
      const info = props.rett?.sorter[nokkelFor(del)]
      return {
        art: del.art,
        sort: del.sort,
        antall: del.antall,
        navn: info?.navn ?? del.sort,
        bilde: info?.portrett ?? null,
        venter: info?.venter ?? false,
      }
    })
  )
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, startVent] = useTransition()
  const t = useTranslations("admin")

  // Funksjonsformen, fordi flere sorter kan legges til i ett trykk, og et nytt forslag legges til rett etter at
  // skjemaet for det er lukket. Antallet starter på 0: hun fyller det ut om hun vet det.
  const leggTil = (valg: Sortvalg) => {
    settFeil(null)
    settSorter((alle) => (alle.some((s) => nokkelFor(s) === nokkelFor(valg)) ? alle : [...alle, { ...valg, antall: 0 }]))
  }
  const taBort = (sort: { art: string; sort: string }) =>
    settSorter((alle) => alle.filter((s) => nokkelFor(s) !== nokkelFor(sort)))

  const plugger = sorter.reduce((sum, s) => sum + s.antall, 0)

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sorter.length === 0 && !innhold.trim()) {
      settFeil(t("soknadsskjema.minstEnSort"))
      return
    }
    settFeil(null)
    startVent(async () => {
      // Går det bra, sender handlingen henne videre til søknaden, og det kommer ikke noe svar hit.
      const innsending = {
        navn,
        sendes,
        prising,
        sending,
        pakking,
        innhold,
        sorter: sorter.map(({ art, sort, antall }) => ({ art, sort, antall })),
      }
      const svar = props.rett ? await rettSoknad(props.rett.soknad.id, innsending) : await sokOmDropp(innsending)
      if (svar && "feil" in svar) {
        settFeil(svar.feil)
      }
    })
  }

  return (
    <form className="konto-skjema bonde-soknad" onSubmit={send}>
      <div className="bonde-felter bonde-smal">
        <Linje tittel={t("soknadsskjema.navn")}>
          <input value={navn} onChange={(e) => settNavn(e.target.value)} minLength={2} maxLength={60} required />
        </Linje>
        <Linje tittel={t("soknadsskjema.sendes")} hjelp={t("soknadsskjema.sendesHjelp")}>
          <input
            value={sendes}
            onChange={(e) => settSendes(e.target.value)}
            maxLength={60}
            required
            placeholder={t("soknadsskjema.sendesPlassholder")}
          />
        </Linje>
      </div>

      <section className="bonde-soknadsdel">
        <h2>{t("soknadsskjema.sortene")}</h2>
        <p>{t("soknadsskjema.sorteneTekst")}</p>
        <Sortvelger
          valgt={new Set(sorter.map(nokkelFor))}
          leggTil={leggTil}
          forslag={props.forslag}
          arter={props.arter}
        />
        <p className="bonde-undertittel">{t("soknadsskjema.sorteneISoknaden")}</p>
        {sorter.length === 0 ? (
          <p>{t("soknadsskjema.ingenValgt")}</p>
        ) : (
          <>
            <p className="bonde-hjelp">{t("soknadsskjema.antallHjelp")}</p>
            <ul className="bonde-valgte">
              {sorter.map((valg) => (
                <li key={nokkelFor(valg)}>
                  <Portrett url={valg.bilde} navn={valg.navn} />
                  <Sortnavn navn={valg.navn} venter={valg.venter} />
                  <label className="bonde-antall">
                    <Tall
                      verdi={valg.antall}
                      min={0}
                      max={100000}
                      hele
                      aria-label={t("soknadsskjema.pluggerAv", { navn: valg.navn })}
                      endre={(antall) =>
                        settSorter((alle) => alle.map((s) => (nokkelFor(s) === nokkelFor(valg) ? { ...s, antall } : s)))
                      }
                    />
                    <span>{t("soknadsskjema.plugger")}</span>
                  </label>
                  <Kryss hva={valg.navn} trykk={() => taBort(valg)} />
                </li>
              ))}
            </ul>
            <p className="bonde-sum">
              {plugger > 0
                ? t("soknadsskjema.sumMedPlugger", {
                    sorter: t("enheter.sorter", { antall: sorter.length }),
                    plugger: t("enheter.plugger", { antall: plugger }),
                  })
                : t("soknadsskjema.sum", { sorter: t("enheter.sorter", { antall: sorter.length }) })}
            </p>
          </>
        )}
      </section>

      <section className="bonde-soknadsdel">
        <h2>{t("soknadsskjema.prisTittel")}</h2>
        <p>{t("soknadsskjema.prisTekst")}</p>
        <div className="bonde-felter bonde-smal">
          <Linje tittel={t("soknadsskjema.pris")} hjelp={t("soknadsskjema.prisHjelp")}>
            <textarea rows={3} maxLength={1000} required value={prising} onChange={(e) => settPrising(e.target.value)} />
          </Linje>
          <Linje tittel={t("soknadsskjema.sending")} hjelp={t("soknadsskjema.sendingHjelp")}>
            <textarea rows={3} maxLength={1000} required value={sending} onChange={(e) => settSending(e.target.value)} />
          </Linje>
          <Linje tittel={t("soknadsskjema.pakking")} hjelp={t("soknadsskjema.pakkingHjelp")}>
            <textarea rows={3} maxLength={1000} required value={pakking} onChange={(e) => settPakking(e.target.value)} />
          </Linje>
          <Linje tittel={t("soknadsskjema.mer")} hjelp={t("soknadsskjema.merHjelp")}>
            <textarea rows={3} maxLength={1000} value={innhold} onChange={(e) => settInnhold(e.target.value)} />
          </Linje>
        </div>
      </section>

      {feil && (
        <p className="konto-feil" role="alert">
          {feil}
        </p>
      )}
      <button className="knapp" disabled={venter}>
        {props.rett ? t("dropp.rett.send") : t("soknadsskjema.send")}
      </button>
    </form>
  )
}
