"use client"

import { lagreUtkast, sendTilGodkjenning } from "@lib/bk/bonde"
import { Sortforslag, Utkast, Valgbarart } from "@lib/bk/typer"
import { flere } from "@modules/bk/felles/format"
import { ChangeEvent, FormEvent, useState, useTransition } from "react"
import { Kryss, Linje, Portrett, Sortnavn, Tall } from "./felter"
import { BILDETYPER, lastOppBilde } from "./last-opp-bilde"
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
        <h2>Om droppet</h2>
        <div className="bonde-felter">
          <Linje tittel="Navn på droppet">
            <input value={utkast.navn} maxLength={60} onChange={(e) => endre("navn", e.target.value)} />
          </Linje>
          <Linje tittel="Kort tekst om droppet" hjelp="Én eller to setninger som står under navnet.">
            <textarea rows={3} value={utkast.ingress} maxLength={400} onChange={(e) => endre("ingress", e.target.value)} />
          </Linje>
          <div className="konto-rad">
            <Linje tittel="Sendes" hjelp="Med ord, for eksempel April 2027.">
              <input value={utkast.sendes} maxLength={60} onChange={(e) => endre("sendes", e.target.value)} />
            </Linje>
            <Linje tittel="Bestillingsfrist" hjelp="Siste dag kundene kan bestille.">
              <input
                type="date"
                value={utkast.frist ?? ""}
                onChange={(e) => endre("frist", e.target.value || null)}
              />
            </Linje>
          </div>
          <div className="konto-rad">
            <Linje
              tittel="Salgsenhet"
              hjelp="Hvor mange plugger av samme sort som selges sammen. Med 3 kjøper kunden 3, 6 eller 9 plugger av en sort."
            >
              <Tall verdi={utkast.enhet} min={1} hele endre={(tall) => endre("enhet", tall)} />
            </Linje>
            <Linje tittel="Frakt i kroner" hjelp="Per bestilling, med mva.">
              <Tall verdi={utkast.frakt} min={0} endre={(tall) => endre("frakt", tall)} />
            </Linje>
          </div>
          <Linje tittel="Merkelapper" hjelp="Skill dem med komma, for eksempel Ettårige, Snittblomster.">
            <input value={tagger} onChange={(e) => settTagger(e.target.value)} />
          </Linje>
          <Linje tittel="Levering" hjelp="Skill dem med komma, for eksempel Sendes i Norge.">
            <input value={levering} onChange={(e) => settLevering(e.target.value)} />
          </Linje>
        </div>
      </section>

      <section>
        <h2>Bildet i toppen</h2>
        <Toppbilde toppbilde={utkast.toppbilde} endre={(bilde) => endre("toppbilde", bilde)} />
      </section>

      <section>
        <h2>Sortene</h2>
        <Sortvelger
          valgt={new Set(utkast.varer.map(nokkelFor))}
          leggTil={leggTil}
          forslag={forslag}
          arter={arter}
        />
        <p className="bonde-undertittel">Sortene i droppet</p>
        {utkast.varer.length === 0 ? (
          <p>Ingen sorter er valgt ennå.</p>
        ) : (
          <>
            {/* Én linje per sort, så en lang liste er til å se over. Overskriftene står én gang, over kolonnene.
                På en smal skjerm står de ved hvert felt i stedet. */}
            <div className="bonde-varer">
              <div className="bonde-varehode" aria-hidden="true">
                <span>Sort</span>
                <span>Pris per plugg, kr</span>
                <span>Plugger du har</span>
                <span>Rabatt</span>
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
                        <span>Pris per plugg, kr</span>
                        <Tall
                          verdi={vare.pris}
                          min={0}
                          aria-label={`Pris per plugg for ${navn}, i kroner`}
                          endre={(tall) => endreVare(i, { pris: tall })}
                        />
                      </label>
                      <label className="bonde-celle">
                        <span>Plugger du har</span>
                        <Tall
                          verdi={vare.antall}
                          min={0}
                          hele
                          aria-label={`Plugger du har av ${navn}`}
                          endre={(tall) => endreVare(i, { antall: tall })}
                        />
                      </label>
                      <label className="bonde-avkryss">
                        <input
                          type="checkbox"
                          checked={vare.med_i_rabatt}
                          aria-label={`${navn} er med i rabatten`}
                          onChange={(e) => endreVare(i, { med_i_rabatt: e.target.checked })}
                        />
                        <span>Med i rabatten</span>
                      </label>
                      <Kryss hva={navn} trykk={() => taBort(i)} />
                    </li>
                  )
                })}
              </ul>
            </div>
            <p className="bonde-sum">
              {flere(utkast.varer.length, "sort", "sorter")},{" "}
              {flere(
                utkast.varer.reduce((sum, vare) => sum + vare.antall, 0),
                "plugg",
                "plugger"
              )}{" "}
              til sammen.
            </p>
          </>
        )}
      </section>

      <section>
        <h2>Rabatt</h2>
        <p>Rabatten gjelder sortene som er med i rabatten, regnet etter hvor mange plugger kunden kjøper.</p>
        <ul className="bonde-sorter">
          {utkast.rabattrinn.map((trinn, i) => (
            <li key={i} className="bonde-kort bonde-trinn">
              <Linje tittel="Fra antall plugger">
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
              <Linje tittel="Prosent">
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
                Ta bort
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="knapp konto-kontur"
          onClick={() => endre("rabattrinn", [...utkast.rabattrinn, { fra: 0, prosent: 0 }])}
        >
          Legg til rabatt
        </button>
      </section>

      <section>
        <h2>Ferdige pakker</h2>
        <ul className="bonde-sorter">
          {utkast.pakker.map((pakke, i) => (
            <li key={i} className="bonde-kort">
              <div className="bonde-felter">
                <div className="konto-rad">
                  <Linje tittel="Navn på pakken">
                    <input value={pakke.navn} maxLength={60} onChange={(e) => endrePakke(i, { navn: e.target.value })} />
                  </Linje>
                  <Linje tittel="Pris i kroner">
                    <Tall verdi={pakke.pris} min={0} endre={(tall) => endrePakke(i, { pris: tall })} />
                  </Linje>
                </div>
                <Linje tittel="Tekst">
                  <textarea
                    rows={2}
                    value={pakke.tekst}
                    maxLength={400}
                    onChange={(e) => endrePakke(i, { tekst: e.target.value })}
                  />
                </Linje>
                {utkast.varer.length === 0 ? (
                  <p>Legg til sorter først, så kan du sette sammen pakken.</p>
                ) : (
                  <fieldset className="bonde-innhold">
                    <legend>Plugger av hver sort. 0 betyr at sorten ikke er med.</legend>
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
                    {flere(
                      pakke.innhold.reduce((sum, d) => sum + d.antall, 0),
                      "plugg",
                      "plugger"
                    )}{" "}
                    til sammen
                  </span>
                  <button
                    type="button"
                    className="bonde-tekstknapp"
                    onClick={() => endre("pakker", utkast.pakker.filter((_, j) => j !== i))}
                  >
                    Ta bort pakken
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
          Legg til pakke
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
        {endret && <p className="bonde-ulagret">Du har endringer som ikke er lagret.</p>}
        {venterPaSorter && (
          <p>
            Noen av sortene venter på godkjenning i plantebiblioteket. Du kan sende droppet til godkjenning, men det kan
            ikke legges ut før sortene er godkjent.
          </p>
        )}
        {harAvvistSort && (
          <p>
            Minst én av sortene er ikke godkjent i plantebiblioteket. Ta den bort, ellers kan droppet ikke legges ut.
          </p>
        )}
        <div className="bonde-knapper">
          <button className="knapp konto-kontur" disabled={venter}>
            Lagre utkast
          </button>
          <button type="button" className="knapp konto-kontur" disabled={venter} onClick={forhandsvis}>
            Se forhåndsvisning
          </button>
          <button type="button" className="knapp" disabled={venter} onClick={sendInn}>
            Send til godkjenning
          </button>
        </div>
      </section>
    </form>
  )
}

function Toppbilde(props: { toppbilde: Utkast["toppbilde"]; endre: (bilde: Utkast["toppbilde"]) => void }) {
  const [feil, settFeil] = useState<string | null>(null)
  const [laster, startLast] = useTransition()

  const velg = (e: ChangeEvent<HTMLInputElement>) => {
    const fil = e.target.files?.[0]
    e.target.value = ""
    if (!fil) {
      return
    }
    settFeil(null)
    startLast(async () => {
      const svar = await lastOppBilde(fil)
      if ("feil" in svar) {
        settFeil(svar.feil)
      } else {
        props.endre({ url: svar.url, speilet: props.toppbilde?.speilet ?? false })
      }
    })
  }

  return (
    <div className="bonde-felter">
      {props.toppbilde && (
        <figure className="bonde-toppbilde">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={props.toppbilde.url}
            alt="Bildet i toppen av droppet"
            style={props.toppbilde.speilet ? { transform: "scaleX(-1)" } : undefined}
          />
        </figure>
      )}
      <Linje tittel={props.toppbilde ? "Bytt bildet" : "Velg et bilde"} hjelp="Jpeg, png eller webp, høyst 8 MB.">
        <input type="file" accept={BILDETYPER.join(",")} disabled={laster} onChange={velg} />
      </Linje>
      {laster && <p role="status">Laster opp bildet.</p>}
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
            Speilvend bildet
          </label>
          <button type="button" className="bonde-tekstknapp" onClick={() => props.endre(null)}>
            Fjern bildet
          </button>
        </div>
      )}
    </div>
  )
}
