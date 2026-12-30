"use client"

import { endreDropp, settDroppstatus } from "@lib/bk/bonde"
import { droppsnarvei } from "@lib/bk/nettsted"
import { Droppendring, Droppendringsgrunnlag, Rabattkort, Sortforslag, Valgbarart } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"
import Bekreft from "./bekreft"
import { Kryss, Linje, Merkelappforslag, Portrett, Sortnavn, Tall } from "./felter"
import { Toppbilde } from "./oppsett"
import Sluttsalgkort from "./sluttsalg"
import Sortvelger, { Sortvalg } from "./sortvelger"

// ENDRE ET DROPP SOM ER LAGT UT. Kundene kan ha bestilt, så mindre kan endres enn i oppsettet. Reglene holdes av
// Medusa (src/workflows/dropp/endre-dropp.ts), og feltene her viser dem før hun prøver: prisen er låst når den står
// fast, og antallet kan ikke settes under det som er bestilt. Bare det hun har endret, sendes.
//
// FLERE BØNDER I DROPPET. Hovedbonden endrer droppet og sine egne sorter. En medbonde (dropp.rolle) ser bare sortene:
// hun legger inn sine egne og endrer dem. Sortene til de andre bøndene står under, til å se på. Samme sort kan stå to
// ganger i droppet, én per bonde, så sortene skilles på vare_id, ikke på navnet.
//
// SALGSENHETEN står på hver sort («Selges sammen»): Scoop selges tre og tre, og en annen bondes sort i samme dropp
// én og én. En ny sort begynner på droppets. Den står fast når noen har sorten på brettet eller har bestilt den.

// rabattkort: kortet «Sluttsalg og rabattkode», med de to fristene. Bestillingsfristen endres der, ikke under «Om droppet».
type Props = { start: Droppendringsgrunnlag; forslag: Sortforslag[]; arter: Valgbarart[]; rabattkort: Rabattkort | null }

type Ny = Sortvalg & { pris: number; antall: number; med_i_rabatt: boolean; pluggstorrelse: string; enhet: number }
type Sortfelt = { pris: number; antall: number; pluggstorrelse: string; enhet: number }

const sortfelt = (sort: Droppendringsgrunnlag["sorter"][number]): Sortfelt => ({
  pris: sort.pris,
  antall: sort.antall,
  pluggstorrelse: sort.pluggstorrelse ?? "",
  enhet: sort.enhet,
})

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
  sorter: Object.fromEntries(dropp.sorter.filter((sort) => sort.min).map((sort) => [sort.vare_id, sortfelt(sort)])),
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
  const endreSort = (vare_id: string, endring: Partial<Sortfelt>) =>
    settSkjema((s) => ({ ...s, sorter: { ...s.sorter, [vare_id]: { ...s.sorter[vare_id], ...endring } } }))

  const hovedbonde = dropp.rolle === "hovedbonde"
  // Sortene hun kan endre, og de andre bøndenes, som hun bare ser.
  const mine = dropp.sorter.filter((sort) => sort.min)
  const andres = dropp.sorter.filter((sort) => !sort.min)

  // Endringene slik Medusa tar imot dem: bare feltene og sortene som er annerledes enn i droppet. Det som gjelder
  // hele droppet, sender bare hovedbonden.
  const endring: Droppendring = {}
  if (hovedbonde) {
    if (skjema.navn.trim() !== dropp.navn) endring.navn = skjema.navn.trim()
    if (skjema.ingress.trim() !== dropp.ingress) endring.ingress = skjema.ingress.trim()
    if (skjema.sendes.trim() !== dropp.sendes) endring.sendes = skjema.sendes.trim()
    if (liste(skjema.tagger).join("\n") !== dropp.tagger.join("\n")) endring.tagger = liste(skjema.tagger)
    if (JSON.stringify(skjema.toppbilde) !== JSON.stringify(dropp.toppbilde)) endring.toppbilde = skjema.toppbilde
  }
  const varer: NonNullable<Droppendring["varer"]> = []
  for (const sort of mine) {
    const ny = skjema.sorter[sort.vare_id]
    const plugg = ny?.pluggstorrelse.trim() ?? ""
    const nyPlugg = plugg !== (sort.pluggstorrelse ?? "")
    if (ny && (ny.antall !== sort.antall || ny.pris !== sort.pris || nyPlugg || ny.enhet !== sort.enhet)) {
      varer.push({
        art: sort.art,
        sort: sort.sort,
        antall: ny.antall,
        ...(ny.pris !== sort.pris ? { pris: ny.pris } : {}),
        ...(nyPlugg ? { pluggstorrelse: plugg || null } : {}),
        ...(ny.enhet !== sort.enhet ? { enhet: ny.enhet } : {}),
      })
    }
  }
  for (const sort of nye) {
    varer.push({
      art: sort.art,
      sort: sort.sort,
      antall: sort.antall,
      pris: sort.pris,
      med_i_rabatt: sort.med_i_rabatt,
      pluggstorrelse: sort.pluggstorrelse.trim() || null,
      enhet: sort.enhet,
    })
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

  // NYE SORTER. En sort som venter på godkjenning i plantebiblioteket, kan ikke selges ennå. En sort en annen bonde
  // har i droppet, kan hun legge inn likevel: da er den hennes egen vare, ved siden av den andre.
  const iDroppet = new Set([...mine.map((sort) => sort.nokkel), ...nye.map((sort) => `${sort.art}/${sort.sort}`)])
  const leggTil = (valg: Sortvalg) => {
    if (valg.venter) {
      settMelding({ feil: t("dropp.endre.maaGodkjennes", { navn: valg.navn }) })
      return
    }
    settNye((alle) =>
      alle.some((s) => s.art === valg.art && s.sort === valg.sort)
        ? alle
        : [...alle, { ...valg, pris: 0, antall: 0, med_i_rabatt: true, pluggstorrelse: "", enhet: dropp.enhet }]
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

  // Merket ved en sort hun ikke kan endre: «Felles», eller bonden som eier den.
  const eierAv = (sort: (typeof dropp.sorter)[number]) =>
    sort.felles
      ? t("dropp.endre.eierFelles")
      : t("dropp.endre.eierFra", { merke: sort.eier?.merke ?? dropp.hovedbonde.merke })

  return (
    <>
      <p className="konto-ingress">
        {hovedbonde ? t("dropp.endre.ingress") : t("dropp.endre.ingressMedbonde", { merke: dropp.hovedbonde.merke })}
      </p>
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
        {hovedbonde && (dropp.status === "kommer" || dropp.status === "apent") && (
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
      {hovedbonde && <Sluttsalgkort dropp={dropp} start={rabattkort} lagret={settDropp} />}

      <form className="bonde-oppsett" onSubmit={lagre}>
        {hovedbonde && (
          <>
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
                <Merkelappforslag
                  sorter={[...dropp.sorter, ...nye]}
                  arter={arter}
                  tagger={skjema.tagger}
                  endre={(tagger) => endre("tagger", tagger)}
                />
              </div>
            </section>

            <section>
              <h2>{t("oppsett.toppbilde")}</h2>
              <Toppbilde toppbilde={skjema.toppbilde} endre={(bilde) => endre("toppbilde", bilde)} />
            </section>
          </>
        )}

        <section>
          <h2>{hovedbonde ? t("oppsett.sortene") : t("dropp.endre.sorteneDine")}</h2>
          <p>{t("dropp.endre.sorterTekst")}</p>
          <p className="bonde-hjelp">{t("dropp.endre.pluggstorrelseHjelp")}</p>
          <p className="bonde-hjelp">{t("dropp.endre.selgesHjelp")}</p>
          {dropp.status === "apent" && <p className="bonde-hjelp">{t("dropp.endre.prisLastApent")}</p>}
          {mine.length === 0 && nye.length === 0 && <p className="bonde-tomt">{t("dropp.endre.ingenSorter")}</p>}
          <div className="bonde-varer bonde-varer-plugg" hidden={mine.length === 0 && nye.length === 0}>
            <div className="bonde-varehode" aria-hidden="true">
              <span>{t("oppsett.sort")}</span>
              <span>{t("dropp.endre.pluggstorrelse")}</span>
              <span>{t("dropp.endre.selges")}</span>
              <span>{t("oppsett.prisPerPlugg")}</span>
              <span>{t("oppsett.pluggerDuHar")}</span>
              <span>{t("dropp.endre.bestilt")}</span>
            </div>
            <ul>
              {mine.map((sort) => {
                const verdi = skjema.sorter[sort.vare_id] ?? sortfelt(sort)
                // Prisen står fast når droppet er åpent (sagt én gang over), og når noen har sorten på brettet
                // eller har bestilt den (sagt ved sorten). Da står salgsenheten også fast.
                const last = sort.pa_brett || sort.solgt > 0
                const pabrett = last ? t("dropp.endre.prisLastBrett") : undefined
                const prislas = dropp.status === "apent" ? t("dropp.endre.prisLastApent") : pabrett
                const under = [sort.felles ? t("dropp.endre.eierFelles") : "", pabrett ?? ""].filter(Boolean).join(" · ")
                return (
                  <li key={sort.vare_id} className="bonde-varerad">
                    <div className="bonde-sorthode">
                      <Portrett url={sort.portrett} navn={sort.navn} />
                      <Sortnavn navn={sort.navn} venter={false} under={under || undefined} />
                    </div>
                    <label className="bonde-celle">
                      <span>{t("dropp.endre.pluggstorrelse")}</span>
                      <input
                        value={verdi.pluggstorrelse}
                        maxLength={40}
                        aria-label={t("dropp.endre.pluggstorrelseFor", { navn: sort.navn })}
                        onChange={(e) => endreSort(sort.vare_id, { pluggstorrelse: e.target.value })}
                      />
                    </label>
                    <label className="bonde-celle">
                      <span>{t("dropp.endre.selges")}</span>
                      <Tall
                        verdi={verdi.enhet}
                        min={1}
                        max={100}
                        hele
                        required
                        disabled={last}
                        title={last ? t("dropp.endre.selgesLast") : undefined}
                        aria-label={t("dropp.endre.selgesFor", { navn: sort.navn })}
                        endre={(tall) => endreSort(sort.vare_id, { enhet: tall })}
                      />
                    </label>
                    <label className="bonde-celle">
                      <span>{t("oppsett.prisPerPlugg")}</span>
                      <Tall
                        verdi={verdi.pris}
                        min={0}
                        disabled={!!prislas}
                        title={prislas}
                        aria-label={t("oppsett.prisFor", { navn: sort.navn })}
                        endre={(tall) => endreSort(sort.vare_id, { pris: tall })}
                      />
                    </label>
                    <label className="bonde-celle">
                      <span>{t("oppsett.pluggerDuHar")}</span>
                      <Tall
                        verdi={verdi.antall}
                        min={sort.solgt}
                        hele
                        aria-label={t("oppsett.pluggerAv", { navn: sort.navn })}
                        endre={(tall) => endreSort(sort.vare_id, { antall: tall })}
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
                    <span>{t("dropp.endre.pluggstorrelse")}</span>
                    <input
                      value={sort.pluggstorrelse}
                      maxLength={40}
                      aria-label={t("dropp.endre.pluggstorrelseFor", { navn: sort.navn })}
                      onChange={(e) => endreNy(i, { pluggstorrelse: e.target.value })}
                    />
                  </label>
                  <label className="bonde-celle">
                    <span>{t("dropp.endre.selges")}</span>
                    <Tall
                      verdi={sort.enhet}
                      min={1}
                      max={100}
                      hele
                      required
                      aria-label={t("dropp.endre.selgesFor", { navn: sort.navn })}
                      endre={(tall) => endreNy(i, { enhet: tall })}
                    />
                  </label>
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
          <p className="bonde-hjelp">{t("dropp.endre.leggTilHjelp")}</p>
          {andres.length > 0 && <p className="bonde-hjelp">{t("dropp.endre.leggTilSamme")}</p>}
          <Sortvelger valgt={iDroppet} leggTil={leggTil} forslag={forslag} arter={arter} />
        </section>

        {/* Sortene til de andre bøndene i droppet. Hun ser dem, men endrer dem ikke. */}
        {andres.length > 0 && (
          <section>
            <h2>{t("dropp.endre.andresTittel")}</h2>
            <p>{t("dropp.endre.andresTekst")}</p>
            <div className="bonde-varer bonde-varer-plugg">
              <div className="bonde-varehode" aria-hidden="true">
                <span>{t("oppsett.sort")}</span>
                <span>{t("dropp.endre.pluggstorrelse")}</span>
                <span>{t("dropp.endre.selges")}</span>
                <span>{t("oppsett.prisPerPlugg")}</span>
                <span>{t("dropp.endre.plugger")}</span>
                <span>{t("dropp.endre.bestilt")}</span>
              </div>
              <ul>
                {andres.map((sort) => (
                  <li key={sort.vare_id} className="bonde-varerad bonde-varerad-les">
                    <div className="bonde-sorthode">
                      <Portrett url={sort.portrett} navn={sort.navn} />
                      <Sortnavn navn={sort.navn} venter={false} under={eierAv(sort)} />
                    </div>
                    <span data-navn={t("dropp.endre.pluggstorrelse")}>{sort.pluggstorrelse}</span>
                    <span data-navn={t("dropp.endre.selges")}>{sort.enhet}</span>
                    <span data-navn={t("oppsett.prisPerPlugg")}>{kr(sort.pris)}</span>
                    <span data-navn={t("dropp.endre.plugger")}>{sort.antall}</span>
                    <span className="bonde-bestilt">{t("dropp.endre.bestiltAv", { antall: sort.solgt })}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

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
