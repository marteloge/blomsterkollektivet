"use client"

import { lagreProfil, Profilinnsending } from "@lib/bk/bonde"
import { MinBonde } from "@lib/bk/typer"
import Bondemerke, { utsnitt } from "@modules/bk/felles/bondemerke"
import { ChangeEvent, FormEvent, PointerEvent, useRef, useState, useTransition } from "react"
import { Linje } from "./felter"
import { BILDETYPER, lastOppBilde } from "./last-opp-bilde"

// PROFILEN: det kundene ser om bonden, på siden hennes og ved droppene. Alt lagres samlet med én knapp, og bare navn
// og sted må være fylt ut, så hun kan lagre det hun har og fylle ut resten senere. Medusa rydder i det hun skriver,
// og skjemaet viser det som ble lagret.

const TEKSTFELT = [
  "navn", "sted", "omtale", "instagram", "facebook", "nettside",
  "firmanavn", "orgnr", "adresse", "postnummer", "poststed", "epost", "telefon",
] as const
type Tekstfelt = (typeof TEKSTFELT)[number]

type Verdier = { tekst: Record<Tekstfelt, string>; bilde: string | null; fokus: [number, number]; zoom: number }

const fraBonde = (bonde: MinBonde): Verdier => {
  const [x, y] = (bonde.bilde_fokus ?? "50% 50%").split(" ").map((del) => parseFloat(del))
  return {
    tekst: Object.fromEntries(
      // Instagram-navnet vises med @, slik hun er vant til å se det. Medusa tar bort @ igjen.
      TEKSTFELT.map((felt) => [felt, felt === "instagram" && bonde.instagram ? `@${bonde.instagram}` : (bonde[felt] ?? "")])
    ) as Record<Tekstfelt, string>,
    bilde: bonde.bilde,
    fokus: [x, y],
    zoom: bonde.bilde_zoom ?? 1,
  }
}

const somFokus = ([x, y]: [number, number]) => `${Math.round(x)}% ${Math.round(y)}%`
const klem = (tall: number, min: number, maks: number) => Math.min(maks, Math.max(min, tall))
const OMTALE = 600

export default function Profilskjema({ bonde }: { bonde: MinBonde }) {
  const [verdier, settVerdier] = useState(() => fraBonde(bonde))
  const [lagret, settLagret] = useState(() => JSON.stringify(fraBonde(bonde)))
  const [melding, settMelding] = useState<{ feil: string } | { ok: string } | null>(null)
  const [venter, startVent] = useTransition()
  const endret = JSON.stringify(verdier) !== lagret

  const felt = (navn: Tekstfelt) => ({
    name: navn,
    value: verdier.tekst[navn],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      settVerdier((v) => ({ ...v, tekst: { ...v.tekst, [navn]: e.target.value } })),
  })
  // Felt der stavekontroll og stor forbokstav bare er i veien: brukernavn, adresser og nummer.
  const utenRetting = { autoCapitalize: "none", autoCorrect: "off", spellCheck: false } as const

  const lagre = (e: FormEvent) => {
    e.preventDefault()
    const innsending: Profilinnsending = {
      ...verdier.tekst,
      bilde: verdier.bilde,
      bilde_fokus: verdier.bilde ? somFokus(verdier.fokus) : null,
      bilde_zoom: verdier.bilde ? verdier.zoom : null,
    }
    startVent(async () => {
      const svar = await lagreProfil(innsending)
      settMelding(svar)
      if ("bonde" in svar) {
        const nye = fraBonde(svar.bonde)
        settVerdier(nye)
        settLagret(JSON.stringify(nye))
      }
    })
  }

  return (
    <form className="bp-skjema" onSubmit={lagre}>
      {/* Feltene er låst mens profilen lagres. Svaret fra Medusa fyller skjemaet på nytt, og det hun skrev i
          mellomtiden, ville blitt borte uten at hun fikk vite det. */}
      <fieldset className="bp-alt" disabled={venter}>
      <section>
        <h2>Slik kundene ser deg</h2>
        <div className="bonde-felter">
          <Bildevelger bonde={bonde} verdier={verdier} endre={(endring) => settVerdier((v) => ({ ...v, ...endring }))} />
          <div className="konto-felt">
            <span>Navnet du selger under</span>
            <p className="bp-fast">{bonde.merke}</p>
            <small>Navnet står fast og kan ikke endres.</small>
          </div>
          <div className="konto-rad">
            <Linje tittel="Navnet ditt">
              <input {...felt("navn")} required maxLength={60} autoComplete="name" placeholder="Kari Nordmann" />
            </Linje>
            <Linje tittel="Hvor du holder til">
              <input {...felt("sted")} required maxLength={60} placeholder="Nærbø på Jæren" />
            </Linje>
          </div>
          <Linje
            tittel="Om deg"
            hjelp={`Står på siden din og ved droppene dine. ${verdier.tekst.omtale.length} av ${OMTALE} tegn.`}
          >
            <textarea
              {...felt("omtale")}
              rows={5}
              maxLength={OMTALE}
              placeholder="Jeg dyrker georginer og løvemunn på en liten gård ved sjøen, og sender plugger om våren."
            />
          </Linje>
        </div>
      </section>

      <section>
        <h2>Sosiale medier og nettside</h2>
        <div className="bonde-felter">
          <Linje tittel="Instagram" hjelp="Brukernavnet, eller lim inn adressen til profilen.">
            <input {...felt("instagram")} {...utenRetting} maxLength={200} placeholder="@gardsnavn" />
          </Linje>
          <Linje tittel="Facebook" hjelp="Lim inn adressen til siden, eller skriv navnet på den.">
            <input
              {...felt("facebook")}
              {...utenRetting}
              inputMode="url"
              maxLength={300}
              placeholder="facebook.com/gardsnavn"
            />
          </Linje>
          <Linje tittel="Nettside">
            <input
              {...felt("nettside")}
              {...utenRetting}
              inputMode="url"
              autoComplete="url"
              maxLength={300}
              placeholder="gardsnavn.no"
            />
          </Linje>
        </div>
      </section>

      <section>
        <h2>Selger</h2>
        <p>Kundene handler av deg, ikke av Blomsterkollektivet. Derfor viser butikken hvem selgeren er.</p>
        <div className="bonde-felter">
          <Linje tittel="Navnet på foretaket" hjelp="Slik det står i Enhetsregisteret.">
            <input {...felt("firmanavn")} maxLength={120} autoComplete="organization" placeholder="Nordmann Blomster" />
          </Linje>
          <Linje tittel="Organisasjonsnummer">
            <input {...felt("orgnr")} {...utenRetting} inputMode="numeric" maxLength={30} placeholder="123 456 789" />
          </Linje>
          <Linje tittel="Adresse">
            <input {...felt("adresse")} maxLength={120} autoComplete="street-address" placeholder="Gardsvegen 12" />
          </Linje>
          <div className="konto-rad bp-postrad">
            <Linje tittel="Postnummer">
              <input
                {...felt("postnummer")}
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={10}
                placeholder="4365"
              />
            </Linje>
            <Linje tittel="Poststed">
              <input {...felt("poststed")} maxLength={60} autoComplete="address-level2" placeholder="Nærbø" />
            </Linje>
          </div>
          <Linje tittel="E-post kundene kan skrive til">
            <input
              {...felt("epost")}
              {...utenRetting}
              type="email"
              autoComplete="email"
              maxLength={200}
              placeholder="post@gardsnavn.no"
            />
          </Linje>
          <Linje tittel="Telefon">
            <input {...felt("telefon")} type="tel" autoComplete="tel" maxLength={30} placeholder="912 34 567" />
          </Linje>
        </div>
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
          <button className="knapp" disabled={venter}>
            Lagre profilen
          </button>
        </div>
      </section>
      </fieldset>
    </form>
  )
}

type Bildeprops = {
  bonde: MinBonde
  verdier: Verdier
  endre: (endring: Partial<Pick<Verdier, "bilde" | "fokus" | "zoom">>) => void
}

// PORTRETTET i den runde rammen, slik butikken viser det. Hun velger utsnittet ved å trykke på det som skal være
// midt i bildet, eller ved å dra bildet. Glidebrytere gjør det samme fra tastaturet.
function Bildevelger({ bonde, verdier, endre }: Bildeprops) {
  const [feil, settFeil] = useState<string | null>(null)
  const [laster, startLast] = useTransition()
  const ramme = useRef<HTMLDivElement>(null)
  const bilde = useRef<HTMLImageElement>(null)
  const dra = useRef<{ x: number; y: number; fokus: [number, number]; flyttet: boolean } | null>(null)
  const { fokus, zoom } = verdier
  // Bonden slik hun blir vist med utsnittet hun har valgt nå. Det er den samme tegningen som butikken bruker.
  const vist = { ...bonde, bilde: verdier.bilde, bilde_fokus: somFokus(fokus), bilde_zoom: zoom }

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
        endre({ bilde: svar.url, fokus: [50, 50], zoom: 1 })
      }
    })
  }

  // Bildet fyller rammen (object-fit: cover) og forstørres rundt fokuspunktet. Med object-position p står punktet p
  // i bildet på p i rammen. Punktet i i bildet står da på f = p * S + zoom * W * (i - p) i rammen, der S er rammen
  // og W bildet slik det er tegnet før zoom. Dra og trykk regner ut fra det.
  const maal = () => {
    const r = ramme.current?.getBoundingClientRect()
    const b = bilde.current
    if (!r || !b?.naturalWidth) {
      return null
    }
    const skala = r.width / Math.min(b.naturalWidth, b.naturalHeight)
    return { r, S: r.width, W: b.naturalWidth * skala, H: b.naturalHeight * skala }
  }

  const ned = (e: PointerEvent<HTMLDivElement>) => {
    if (!verdier.bilde) {
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    dra.current = { x: e.clientX, y: e.clientY, fokus, flyttet: false }
  }

  const flytt = (e: PointerEvent<HTMLDivElement>) => {
    const start = dra.current
    const m = maal()
    if (!start || !m) {
      return
    }
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    // Et lite skjelv i fingeren er et trykk, ikke et drag.
    if (!start.flyttet && Math.hypot(dx, dy) < 5) {
      return
    }
    start.flyttet = true
    // Bildet følger fingeren. Langs en side der bildet ikke er større enn rammen, er det ingenting å flytte.
    const langs = (fra: number, d: number, bredde: number) =>
      zoom * bredde > m.S ? klem(fra - (d / (zoom * bredde - m.S)) * 100, 0, 100) : fra
    endre({ fokus: [langs(start.fokus[0], dx, m.W), langs(start.fokus[1], dy, m.H)] })
  }

  const opp = (e: PointerEvent<HTMLDivElement>) => {
    const start = dra.current
    dra.current = null
    const m = maal()
    if (!start || start.flyttet || !m) {
      return
    }
    // Et trykk: punktet i bildet under fingeren flyttes så nær midten av rammen som det går. Langs en side der det
    // ikke er noe å flytte, blir punktet likevel fokus, så det er det zoomen går mot.
    const punkt = (prosent: number, f: number, bredde: number) => {
      const p = prosent / 100
      const i = p + (f - p * m.S) / (zoom * bredde)
      const slakk = zoom * bredde - m.S
      return klem((slakk > 0 ? (zoom * bredde * i - m.S / 2) / slakk : i) * 100, 0, 100)
    }
    endre({ fokus: [punkt(fokus[0], e.clientX - m.r.left, m.W), punkt(fokus[1], e.clientY - m.r.top, m.H)] })
  }

  return (
    <div className="bp-bilde">
      <div
        ref={ramme}
        className="bp-ramme"
        data-tom={verdier.bilde ? undefined : ""}
        onPointerDown={ned}
        onPointerMove={flytt}
        onPointerUp={opp}
        onPointerCancel={() => (dra.current = null)}
      >
        {verdier.bilde && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={bilde} src={verdier.bilde} alt="Bildet ditt" draggable={false} style={utsnitt(vist)} />
        )}
      </div>

      <div className="bp-bildevalg">
        <Linje tittel={verdier.bilde ? "Bytt bildet" : "Velg et bilde"} hjelp="Jpeg, png eller webp, høyst 8 MB.">
          <input type="file" accept={BILDETYPER.join(",")} disabled={laster} onChange={velg} />
        </Linje>
        {laster && <p role="status">Laster opp bildet.</p>}
        {feil && (
          <p className="konto-feil" role="alert">
            {feil}
          </p>
        )}
        {verdier.bilde && (
          <>
            <p className="bp-hjelp">Trykk på det som skal stå midt i rammen, eller dra i bildet.</p>
            <label className="bp-glider">
              <span>Zoom</span>
              <input
                type="range"
                min={1}
                max={4}
                step={0.05}
                value={zoom}
                onChange={(e) => endre({ zoom: Number(e.target.value) })}
              />
            </label>
            <label className="bp-glider">
              <span>Sidelengs</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(fokus[0])}
                onChange={(e) => endre({ fokus: [Number(e.target.value), fokus[1]] })}
              />
            </label>
            <label className="bp-glider">
              <span>Opp og ned</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(fokus[1])}
                onChange={(e) => endre({ fokus: [fokus[0], Number(e.target.value)] })}
              />
            </label>
            <div className="bp-smalt">
              <small>Slik står du ved droppene dine:</small>
              <Bondemerke bonde={vist} />
            </div>
            <button type="button" className="bonde-tekstknapp" onClick={() => endre({ bilde: null })}>
              Fjern bildet
            </button>
          </>
        )}
      </div>
    </div>
  )
}
