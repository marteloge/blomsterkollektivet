"use client"

import { lagreUtkast, sendTilGodkjenning, sokISorter } from "@lib/bk/bonde"
import { Sorttreff, Utkast } from "@lib/bk/typer"
import { bildeMedRolle } from "@modules/bk/bibliotek/tekster"
import { flere } from "@modules/bk/felles/format"
import { ChangeEvent, FormEvent, InputHTMLAttributes, ReactNode, useState, useTransition } from "react"

// OPPSETTET: bonden redigerer hele utkastet her i nettleseren og lagrer alt samlet. Medusa kontrollerer det som lagres.

// Navn og portrett for en sort, etter «art/sort». Utkastet har bare adressene.
export type Sortinfo = { navn: string; portrett: string | null }

type Props = { id: string; nokkel: string; start: Utkast; sorter: Record<string, Sortinfo> }

const TYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS = 8 * 1024 * 1024

const nokkelFor = (del: { art: string; sort: string }) => `${del.art}/${del.sort}`
const liste = (tekst: string) =>
  tekst
    .split(",")
    .map((del) => del.trim())
    .filter(Boolean)

export default function Oppsett({ id, nokkel, start, sorter: startsorter }: Props) {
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
  const leggTil = (treff: Sorttreff) => {
    const ny = { art: treff.art.handle, sort: treff.handle }
    if (utkast.varer.some((vare) => nokkelFor(vare) === nokkelFor(ny))) {
      return
    }
    settSorter((s) => ({
      ...s,
      [nokkelFor(ny)]: { navn: treff.fullt_navn, portrett: bildeMedRolle(treff.bilder, "portrett")?.url ?? null },
    }))
    endre("varer", [...utkast.varer, { ...ny, pris: 0, antall: 0, med_i_rabatt: true }])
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
        <Sortsok valgt={new Set(utkast.varer.map(nokkelFor))} leggTil={leggTil} />
        {utkast.varer.length === 0 && <p>Ingen sorter er valgt ennå.</p>}
        <ul className="bonde-sorter">
          {utkast.varer.map((vare, i) => {
            const info = sorter[nokkelFor(vare)]
            return (
              <li key={nokkelFor(vare)} className="bonde-kort">
                <div className="bonde-sorthode">
                  <Portrett url={info?.portrett ?? null} navn={info?.navn ?? vare.sort} />
                  <strong>{info?.navn ?? vare.sort}</strong>
                </div>
                <div className="konto-rad">
                  <Linje tittel="Pris per plugg i kroner">
                    <Tall verdi={vare.pris} min={0} endre={(tall) => endreVare(i, { pris: tall })} />
                  </Linje>
                  <Linje tittel="Plugger du har">
                    <Tall verdi={vare.antall} min={0} hele endre={(tall) => endreVare(i, { antall: tall })} />
                  </Linje>
                </div>
                <div className="bonde-radvalg">
                  <label className="bonde-avkryss">
                    <input
                      type="checkbox"
                      checked={vare.med_i_rabatt}
                      onChange={(e) => endreVare(i, { med_i_rabatt: e.target.checked })}
                    />
                    Med i rabatten
                  </label>
                  <button type="button" className="bonde-tekstknapp" onClick={() => taBort(i)}>
                    Ta bort
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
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

function Linje(props: { tittel: string; hjelp?: string; rad?: boolean; children: ReactNode }) {
  return (
    <label className={props.rad ? "konto-felt bonde-felt-rad" : "konto-felt"}>
      <span>{props.tittel}</span>
      {props.children}
      {props.hjelp && <small>{props.hjelp}</small>}
    </label>
  )
}

// Et tallfelt som lar henne viske ut tallet mens hun skriver, uten at det hopper til 0.
// Null vises som et tomt felt. Ellers ble «6» til «06» når hun skrev i et felt som sto på 0.
// «hele» er for antall: plugger selges ikke i halve.
function Tall({
  verdi,
  endre,
  hele = false,
  ...felt
}: { verdi: number; endre: (tall: number) => void; hele?: boolean } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
>) {
  const somTekst = (tall: number) => (tall ? String(tall) : "")
  const [tekst, settTekst] = useState(somTekst(verdi))
  const vist = Number(tekst) === verdi ? tekst : somTekst(verdi)
  return (
    <input
      type="number"
      inputMode={hele ? "numeric" : "decimal"}
      step={hele ? 1 : "any"}
      placeholder="0"
      {...felt}
      value={vist}
      onBlur={() => settTekst(somTekst(verdi))}
      onChange={(e) => {
        settTekst(e.target.value)
        const tall = Number(e.target.value)
        endre(Number.isFinite(tall) ? (hele ? Math.round(tall) : tall) : 0)
      }}
    />
  )
}

function Portrett({ url, navn }: { url: string | null; navn: string }) {
  return (
    <span className="bonde-portrett">
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`Blomsterhodet til ${navn}`} loading="lazy" />
      )}
    </span>
  )
}

function Sortsok(props: { valgt: Set<string>; leggTil: (treff: Sorttreff) => void }) {
  const [q, settQ] = useState("")
  const [treff, settTreff] = useState<Sorttreff[] | null>(null)
  const [soker, startSok] = useTransition()

  const sok = () => startSok(async () => settTreff(await sokISorter(q)))

  return (
    <div className="bonde-sok">
      <div className="bonde-sokefelt">
        <Linje tittel="Søk i plantebiblioteket">
          <input
            type="search"
            value={q}
            maxLength={100}
            onChange={(e) => settQ(e.target.value)}
            onKeyDown={(e) => {
              // Enter søker i stedet for å lagre hele utkastet.
              if (e.key === "Enter") {
                e.preventDefault()
                sok()
              }
            }}
          />
        </Linje>
        <button type="button" className="knapp konto-kontur" disabled={soker || !q.trim()} onClick={sok}>
          Søk
        </button>
      </div>
      {treff && treff.length === 0 && <p>Fant ingen sorter.</p>}
      {treff && treff.length > 0 && (
        <ul className="bonde-treff">
          {treff.map((sort) => {
            const nokkel = `${sort.art.handle}/${sort.handle}`
            return (
              <li key={nokkel} className="bonde-kort">
                <Portrett url={bildeMedRolle(sort.bilder, "portrett")?.url ?? null} navn={sort.fullt_navn} />
                <span className="bonde-treffnavn">{sort.fullt_navn}</span>
                {props.valgt.has(nokkel) ? (
                  <span className="bonde-valgt">Lagt til</span>
                ) : (
                  <button type="button" className="bonde-tekstknapp" onClick={() => props.leggTil(sort)}>
                    Legg til
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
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
    if (!TYPER.includes(fil.type)) {
      settFeil("Bildet må være jpeg, png eller webp.")
      return
    }
    if (fil.size > MAKS) {
      settFeil("Bildet kan være høyst 8 MB.")
      return
    }
    settFeil(null)
    startLast(async () => {
      const skjema = new FormData()
      skjema.append("fil", fil)
      try {
        const svar = await fetch("/bonde/bilde", { method: "POST", body: skjema })
        const data: { url?: string; feil?: string } = await svar.json()
        if (data.url) {
          props.endre({ url: data.url, speilet: props.toppbilde?.speilet ?? false })
        } else {
          settFeil(data.feil ?? "Bildet ble ikke lastet opp. Prøv igjen.")
        }
      } catch {
        settFeil("Bildet ble ikke lastet opp. Prøv igjen.")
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
        <input type="file" accept={TYPER.join(",")} disabled={laster} onChange={velg} />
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
