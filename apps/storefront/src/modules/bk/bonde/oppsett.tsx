"use client"

import { lagreUtkast, sendTilGodkjenning } from "@lib/bk/bonde"
import { Bondetoppbilde, Sortforslag, Utkast, Valgbarart } from "@lib/bk/typer"
import { useTranslations } from "next-intl"
import { ChangeEvent, CSSProperties, FormEvent, PointerEvent, useState, useTransition } from "react"
import { Kryss, Linje, Merkelappforslag, Portrett, Sortnavn, Tall } from "./felter"
import { BILDETYPER, lastOppBilde, useBildefeil } from "./last-opp-bilde"
import Sortvelger, { Sortvalg } from "./sortvelger"

// OPPSETTET: bonden redigerer hele utkastet her i nettleseren og lagrer alt samlet. Medusa kontrollerer det som lagres.

// Navn og portrett for en sort, etter «art/sort». Utkastet har bare adressene.
// venter er sant når sorten er bondens eget forslag og ikke er godkjent i plantebiblioteket ennå.
// avvist er sant når forslaget er avvist. Da må sorten ut av droppet.
export type Sortinfo = { navn: string; portrett: string | null; venter: boolean; avvist?: boolean }

type Props = {
  id: string
  nokkel: string
  start: Utkast
  sorter: Record<string, Sortinfo>
  forslag: Sortforslag[]
  arter: Valgbarart[]
}

const nokkelFor = (del: { art: string; sort: string }) => `${del.art}/${del.sort}`
const liste = (tekst: string) =>
  tekst
    .split(",")
    .map((del) => del.trim())
    .filter(Boolean)

export default function Oppsett({ id, nokkel, start, sorter: startsorter, forslag, arter }: Props) {
  const [utkast, settUtkast] = useState<Utkast>(start)
  // Merkelappene og leveringen skrives som tekst med komma, og blir lister når utkastet lagres.
  const [tagger, settTagger] = useState(start.tagger.join(", "))
  const [levering, settLevering] = useState(start.levering.join(", "))
  const [sorter, settSorter] = useState(startsorter)
  const [lagret, settLagret] = useState(() => JSON.stringify(start))
  const [melding, settMelding] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, startVent] = useTransition()
  const t = useTranslations("admin")

  const ferdig: Utkast = { ...utkast, tagger: liste(tagger), levering: liste(levering) }
  const endret = JSON.stringify(ferdig) !== lagret
  const venterPaSorter = utkast.varer.some((vare) => sorter[nokkelFor(vare)]?.venter)
  const harAvvistSort = utkast.varer.some((vare) => sorter[nokkelFor(vare)]?.avvist)

  const endre = <K extends keyof Utkast>(felt: K, verdi: Utkast[K]) => settUtkast((u) => ({ ...u, [felt]: verdi }))

  // Gir true når utkastet er lagret.
  const lagre = async () => {
    const svar = await lagreUtkast(id, ferdig)
    settMelding(svar)
    if ("ok" in svar) {
      settLagret(JSON.stringify(ferdig))
    }
    return "ok" in svar
  }

  const lagreKnapp = (e: FormEvent) => {
    e.preventDefault()
    startVent(async () => {
      await lagre()
    })
  }

  const forhandsvis = () => {
    // Fanen åpnes med en gang klikket skjer, ellers stopper nettleseren den som en sprettopp.
    const fane = window.open("", "_blank")
    startVent(async () => {
      if (await lagre()) {
        const adresse = `/forhandsvis/${id}?nokkel=${encodeURIComponent(nokkel)}`
        if (fane) {
          fane.location.href = adresse
        } else {
          window.open(adresse, "_blank")
        }
      } else {
        fane?.close()
      }
    })
  }

  const sendInn = () => {
    startVent(async () => {
      if (await lagre()) {
        // Går det bra, sender handlingen siden videre, og det kommer ikke noe svar hit.
        const svar = await sendTilGodkjenning(id)
        if (svar) {
          settMelding(svar)
        }
      }
    })
  }

  // SORTENE
  const leggTil = (valg: Sortvalg) => {
    const ny = { art: valg.art, sort: valg.sort }
    settSorter((s) => ({ ...s, [nokkelFor(ny)]: { navn: valg.navn, portrett: valg.bilde, venter: valg.venter } }))
    // Funksjonsformen, fordi et nytt forslag legges til rett etter at skjemaet for det er lukket.
    settUtkast((u) =>
      u.varer.some((vare) => nokkelFor(vare) === nokkelFor(ny))
        ? u
        : { ...u, varer: [...u.varer, { ...ny, pris: 0, antall: 0, med_i_rabatt: true }] }
    )
  }
  const endreVare = (i: number, endring: Partial<Utkast["varer"][number]>) =>
    endre(
      "varer",
      utkast.varer.map((vare, j) => (j === i ? { ...vare, ...endring } : vare))
    )
  // En sort som tas bort, tas også ut av pakkene.
  const taBort = (i: number) => {
    const borte = nokkelFor(utkast.varer[i])
    settUtkast((u) => ({
      ...u,
      varer: u.varer.filter((_, j) => j !== i),
      pakker: u.pakker.map((pakke) => ({
        ...pakke,
        innhold: pakke.innhold.filter((del) => nokkelFor(del) !== borte),
      })),
    }))
  }

  // PAKKENE
  const endrePakke = (i: number, endring: Partial<Utkast["pakker"][number]>) =>
    endre(
      "pakker",
      utkast.pakker.map((pakke, j) => (j === i ? { ...pakke, ...endring } : pakke))
    )
  // 0 betyr at sorten ikke er med, og da står den ikke i pakken.
  const settIPakke = (i: number, del: { art: string; sort: string }, antall: number) => {
    const resten = utkast.pakker[i].innhold.filter((d) => nokkelFor(d) !== nokkelFor(del))
    const innhold = antall > 0 ? [...resten, { art: del.art, sort: del.sort, antall }] : resten
    // Samme rekkefølge som sortene, så pakken ikke stokkes om mens hun skriver.
    const plass = (d: { art: string; sort: string }) => utkast.varer.findIndex((v) => nokkelFor(v) === nokkelFor(d))
    endrePakke(i, { innhold: innhold.sort((a, b) => plass(a) - plass(b)) })
  }

  return (
    <form className="bonde-oppsett" onSubmit={lagreKnapp}>
      <section>
        <h2>{t("oppsett.omDroppet")}</h2>
        <div className="bonde-felter">
          <Linje tittel={t("oppsett.navn")}>
            <input value={utkast.navn} maxLength={60} onChange={(e) => endre("navn", e.target.value)} />
          </Linje>
          <Linje tittel={t("oppsett.ingress")} hjelp={t("oppsett.ingressHjelp")}>
            <textarea rows={3} value={utkast.ingress} maxLength={400} onChange={(e) => endre("ingress", e.target.value)} />
          </Linje>
          <Linje tittel={t("oppsett.sendes")} hjelp={t("oppsett.sendesHjelp")}>
            <input value={utkast.sendes} maxLength={60} onChange={(e) => endre("sendes", e.target.value)} />
          </Linje>
          {/* De to fristene står sammen: «Lukker for pakking» er aldri før bestillingsfristen (Medusa kontrollerer). */}
          <div className="konto-rad">
            <Linje tittel={t("oppsett.frist")} hjelp={t("oppsett.fristHjelp")}>
              <input
                type="date"
                value={utkast.frist ?? ""}
                onChange={(e) => endre("frist", e.target.value || null)}
              />
            </Linje>
            <Linje tittel={t("oppsett.stenger")} hjelp={t("oppsett.stengerHjelp")}>
              <input
                type="date"
                value={utkast.stenger ?? ""}
                min={utkast.frist ?? undefined}
                onChange={(e) => endre("stenger", e.target.value || null)}
              />
            </Linje>
          </div>
          <div className="konto-rad">
            <Linje tittel={t("oppsett.enhet")} hjelp={t("oppsett.enhetHjelp")}>
              <Tall verdi={utkast.enhet} min={1} hele endre={(tall) => endre("enhet", tall)} />
            </Linje>
            <Linje tittel={t("oppsett.frakt")} hjelp={t("oppsett.fraktHjelp")}>
              <Tall verdi={utkast.frakt} min={0} endre={(tall) => endre("frakt", tall)} />
            </Linje>
          </div>
          <Linje tittel={t("oppsett.merkelapper")} hjelp={t("oppsett.merkelapperHjelp")}>
            <input value={tagger} onChange={(e) => settTagger(e.target.value)} />
          </Linje>
          <Merkelappforslag sorter={utkast.varer} arter={arter} tagger={tagger} endre={settTagger} />
          <Linje tittel={t("oppsett.levering")} hjelp={t("oppsett.leveringHjelp")}>
            <input value={levering} onChange={(e) => settLevering(e.target.value)} />
          </Linje>
        </div>
      </section>

      <section>
        <h2>{t("oppsett.toppbilde")}</h2>
        <Toppbilde toppbilde={utkast.toppbilde} endre={(bilde) => endre("toppbilde", bilde)} />
      </section>

      <section>
        <h2>{t("oppsett.sortene")}</h2>
        <Sortvelger
          valgt={new Set(utkast.varer.map(nokkelFor))}
          leggTil={leggTil}
          forslag={forslag}
          arter={arter}
        />
        <p className="bonde-undertittel">{t("oppsett.sorteneIDroppet")}</p>
        {utkast.varer.length === 0 ? (
          <p>{t("oppsett.ingenValgt")}</p>
        ) : (
          <>
            {/* Én linje per sort, så en lang liste er til å se over. Overskriftene står én gang, over kolonnene.
                På en smal skjerm står de ved hvert felt i stedet. */}
            <div className="bonde-varer">
              <div className="bonde-varehode" aria-hidden="true">
                <span>{t("oppsett.sort")}</span>
                <span>{t("oppsett.prisPerPlugg")}</span>
                <span>{t("oppsett.pluggerDuHar")}</span>
                <span>{t("oppsett.rabatt")}</span>
              </div>
              <ul>
                {utkast.varer.map((vare, i) => {
                  const info = sorter[nokkelFor(vare)]
                  const navn = info?.navn ?? vare.sort
                  return (
                    <li key={nokkelFor(vare)} className="bonde-varerad">
                      <div className="bonde-sorthode">
                        <Portrett url={info?.portrett ?? null} navn={navn} />
                        <Sortnavn navn={navn} venter={info?.venter ?? false} avvist={info?.avvist} />
                      </div>
                      <label className="bonde-celle">
                        <span>{t("oppsett.prisPerPlugg")}</span>
                        <Tall
                          verdi={vare.pris}
                          min={0}
                          aria-label={t("oppsett.prisFor", { navn })}
                          endre={(tall) => endreVare(i, { pris: tall })}
                        />
                      </label>
                      <label className="bonde-celle">
                        <span>{t("oppsett.pluggerDuHar")}</span>
                        <Tall
                          verdi={vare.antall}
                          min={0}
                          hele
                          aria-label={t("oppsett.pluggerAv", { navn })}
                          endre={(tall) => endreVare(i, { antall: tall })}
                        />
                      </label>
                      <label className="bonde-avkryss">
                        <input
                          type="checkbox"
                          checked={vare.med_i_rabatt}
                          aria-label={t("oppsett.medIRabattFor", { navn })}
                          onChange={(e) => endreVare(i, { med_i_rabatt: e.target.checked })}
                        />
                        <span>{t("oppsett.medIRabatt")}</span>
                      </label>
                      <Kryss hva={navn} trykk={() => taBort(i)} />
                    </li>
                  )
                })}
              </ul>
            </div>
            <p className="bonde-sum">
              {t("oppsett.sum", {
                sorter: t("enheter.sorter", { antall: utkast.varer.length }),
                plugger: t("enheter.plugger", { antall: utkast.varer.reduce((sum, vare) => sum + vare.antall, 0) }),
              })}
            </p>
          </>
        )}
      </section>

      <section>
        <h2>{t("oppsett.rabatt")}</h2>
        <p>{t("oppsett.rabattTekst")}</p>
        <ul className="bonde-sorter">
          {utkast.rabattrinn.map((trinn, i) => (
            <li key={i} className="bonde-kort bonde-trinn">
              <Linje tittel={t("oppsett.fraAntall")}>
                <Tall
                  verdi={trinn.fra}
                  min={1}
                  hele
                  endre={(tall) =>
                    endre(
                      "rabattrinn",
                      utkast.rabattrinn.map((t, j) => (j === i ? { ...t, fra: tall } : t))
                    )
                  }
                />
              </Linje>
              <Linje tittel={t("oppsett.prosent")}>
                <Tall
                  verdi={trinn.prosent}
                  min={1}
                  max={100}
                  endre={(tall) =>
                    endre(
                      "rabattrinn",
                      utkast.rabattrinn.map((t, j) => (j === i ? { ...t, prosent: tall } : t))
                    )
                  }
                />
              </Linje>
              <button
                type="button"
                className="bonde-tekstknapp"
                onClick={() => endre("rabattrinn", utkast.rabattrinn.filter((_, j) => j !== i))}
              >
                {t("oppsett.taBort")}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="knapp konto-kontur"
          onClick={() => endre("rabattrinn", [...utkast.rabattrinn, { fra: 0, prosent: 0 }])}
        >
          {t("oppsett.leggTilRabatt")}
        </button>
      </section>

      <section>
        <h2>{t("oppsett.pakker")}</h2>
        <ul className="bonde-sorter">
          {utkast.pakker.map((pakke, i) => (
            <li key={i} className="bonde-kort">
              <div className="bonde-felter">
                <div className="konto-rad">
                  <Linje tittel={t("oppsett.pakkenavn")}>
                    <input value={pakke.navn} maxLength={60} onChange={(e) => endrePakke(i, { navn: e.target.value })} />
                  </Linje>
                  <Linje tittel={t("oppsett.pakkepris")}>
                    <Tall verdi={pakke.pris} min={0} endre={(tall) => endrePakke(i, { pris: tall })} />
                  </Linje>
                </div>
                <Linje tittel={t("oppsett.pakketekst")}>
                  <textarea
                    rows={2}
                    value={pakke.tekst}
                    maxLength={400}
                    onChange={(e) => endrePakke(i, { tekst: e.target.value })}
                  />
                </Linje>
                {utkast.varer.length === 0 ? (
                  <p>{t("oppsett.sorterForst")}</p>
                ) : (
                  <fieldset className="bonde-innhold">
                    <legend>{t("oppsett.pakkeinnhold")}</legend>
                    {utkast.varer.map((vare) => (
                      <Linje key={nokkelFor(vare)} tittel={sorter[nokkelFor(vare)]?.navn ?? vare.sort} rad>
                        <Tall
                          verdi={pakke.innhold.find((d) => nokkelFor(d) === nokkelFor(vare))?.antall ?? 0}
                          min={0}
                          hele
                          endre={(tall) => settIPakke(i, vare, tall)}
                        />
                      </Linje>
                    ))}
                  </fieldset>
                )}
                <div className="bonde-radvalg">
                  <span>
                    {t("oppsett.tilSammen", {
                      plugger: t("enheter.plugger", { antall: pakke.innhold.reduce((sum, d) => sum + d.antall, 0) }),
                    })}
                  </span>
                  <button
                    type="button"
                    className="bonde-tekstknapp"
                    onClick={() => endre("pakker", utkast.pakker.filter((_, j) => j !== i))}
                  >
                    {t("oppsett.taBortPakken")}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="knapp konto-kontur"
          onClick={() => endre("pakker", [...utkast.pakker, { navn: "", tekst: "", pris: 0, innhold: [] }])}
        >
          {t("oppsett.leggTilPakke")}
        </button>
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
        {venterPaSorter && <p>{t("oppsett.sorterVenter")}</p>}
        {harAvvistSort && <p>{t("oppsett.sortAvvist")}</p>}
        <div className="bonde-knapper">
          <button className="knapp konto-kontur" disabled={venter}>
            {t("oppsett.lagre")}
          </button>
          <button type="button" className="knapp konto-kontur" disabled={venter} onClick={forhandsvis}>
            {t("oppsett.forhandsvisning")}
          </button>
          <button type="button" className="knapp" disabled={venter} onClick={sendInn}>
            {t("oppsett.send")}
          </button>
        </div>
      </section>
    </form>
  )
}

// Bildet i toppen av droppet. Brukes også når bonden endrer et dropp som er lagt ut (droppendring.tsx).
export function Toppbilde(props: { toppbilde: Utkast["toppbilde"]; endre: (bilde: Utkast["toppbilde"]) => void }) {
  const [feil, settFeil] = useState<string | null>(null)
  const [laster, startLast] = useTransition()
  const t = useTranslations("admin")
  const bildefeil = useBildefeil()

  const velg = (e: ChangeEvent<HTMLInputElement>) => {
    const fil = e.target.files?.[0]
    e.target.value = ""
    if (!fil) {
      return
    }
    settFeil(null)
    startLast(async () => {
      const svar = await lastOppBilde(fil, bildefeil)
      if ("feil" in svar) {
        settFeil(svar.feil)
      } else {
        props.endre({ url: svar.url, speilet: props.toppbilde?.speilet ?? false, fokus: null })
      }
    })
  }

  return (
    <div className="bonde-felter">
      {props.toppbilde && (
        <Utsnitt bilde={props.toppbilde} endre={(fokus) => props.toppbilde && props.endre({ ...props.toppbilde, fokus })} />
      )}
      <Linje tittel={props.toppbilde ? t("bilde.bytt") : t("bilde.velg")} hjelp={t("bilde.hjelp")}>
        <input type="file" accept={BILDETYPER.join(",")} disabled={laster} onChange={velg} />
      </Linje>
      {laster && <p role="status">{t("bilde.laster")}</p>}
      {feil && (
        <p className="konto-feil" role="alert">
          {feil}
        </p>
      )}
      {props.toppbilde && (
        <div className="bonde-radvalg">
          <label className="bonde-avkryss">
            <input
              type="checkbox"
              checked={props.toppbilde.speilet}
              onChange={(e) => props.toppbilde && props.endre({ ...props.toppbilde, speilet: e.target.checked })}
            />
            {t("oppsett.speilvend")}
          </label>
          <button type="button" className="bonde-tekstknapp" onClick={() => props.endre(null)}>
            {t("bilde.fjern")}
          </button>
        </div>
      )}
    </div>
  )
}

// UTSNITTET av toppbildet. Bonden ser hele bildet og trykker eller drar merket til det som skal være med. Ved siden av
// ser hun med en gang hvordan det blir på kortet i «Alle dropp» (stående) og i toppen av droppsiden (liggende), tegnet
// med de samme reglene som der (.flisfoto i droppflis.css og .toppbilde i blaatrykk.css). Skyverne gjør det samme fra
// tastaturet og for skjermleser. Fokuset er et punkt i bildet selv (object-position), og speilingen kommer etterpå,
// som på de ekte flatene. Merket og skyveren for sidelengs følger bildet slik hun ser det, også når det er speilet.
// Verdien lagres med resten av skjemaet. «Midtstill» tar fokuset bort, så det lagres tomt.
function Utsnitt({ bilde, endre }: { bilde: Bondetoppbilde; endre: (fokus: string | null) => void }) {
  const t = useTranslations("admin")
  const [fx, fy] = (bilde.fokus ?? "50% 50%").split(" ").map((del) => Number.parseFloat(del))
  const vistX = bilde.speilet ? 100 - fx : fx
  // Fra punktet slik hun ser det, til hele prosenter i bildet, som Medusa tar imot.
  const sett = (x: number, y: number) => {
    const prosent = (tall: number) => Math.round(Math.min(100, Math.max(0, tall)))
    endre(`${prosent(bilde.speilet ? 100 - x : x)}% ${prosent(y)}%`)
  }
  const pek = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    sett(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100)
  }

  return (
    <fieldset
      className="bonde-utsnitt"
      style={{ "--fx": `${fx}%`, "--fy": `${fy}%`, "--speil": bilde.speilet ? -1 : 1 } as CSSProperties}
    >
      <legend>{t("oppsett.utsnitt")}</legend>
      <p className="bonde-utsnitt-hjelp">{t("oppsett.utsnittHjelp")}</p>
      <div className="bonde-utsnitt-flater">
        {/* Pekeren fanges mens hun drar, så merket følger fingeren også utenfor bildet. Siden ruller ikke (touch-action). */}
        <div
          className="bonde-utsnitt-hele"
          onPointerDown={(e) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture(e.pointerId)
            pek(e)
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              pek(e)
            }
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bilde.url} alt={t("oppsett.toppbildeAlt")} draggable={false} />
          <span className="bonde-utsnitt-merke" style={{ left: `${vistX}%`, top: `${fy}%` }} aria-hidden="true" />
        </div>
        <div className="bonde-utsnitt-vis" aria-hidden="true">
          <figure className="bonde-utsnitt-kort">
            <span className="bonde-utsnitt-ramme">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bilde.url} alt="" draggable={false} />
            </span>
            <figcaption>{t("oppsett.utsnittKort")}</figcaption>
          </figure>
          <figure className="bonde-utsnitt-topp">
            <span className="bonde-utsnitt-ramme">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bilde.url} alt="" draggable={false} />
            </span>
            <figcaption>{t("oppsett.utsnittTopp")}</figcaption>
          </figure>
        </div>
      </div>
      <label className="bonde-utsnitt-skyver">
        <span>{t("oppsett.utsnittSidelengs")}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(vistX)}
          aria-valuetext={`${Math.round(vistX)} %`}
          onChange={(e) => sett(Number(e.target.value), fy)}
        />
      </label>
      <label className="bonde-utsnitt-skyver">
        <span>{t("oppsett.utsnittOppOgNed")}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(fy)}
          aria-valuetext={`${Math.round(fy)} %`}
          onChange={(e) => sett(vistX, Number(e.target.value))}
          // Pil opp flytter merket opp. En skyver øker ellers med pil opp, og her er mer lenger ned.
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              sett(vistX, fy + (e.key === "ArrowUp" ? -1 : 1))
            }
          }}
        />
      </label>
      <button type="button" className="bonde-tekstknapp" disabled={!bilde.fokus} onClick={() => endre(null)}>
        {t("oppsett.midtstill")}
      </button>
    </fieldset>
  )
}
