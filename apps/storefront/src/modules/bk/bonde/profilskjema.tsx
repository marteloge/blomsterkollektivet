"use client"

import { lagreProfil, Profilinnsending } from "@lib/bk/bonde"
import { MinBonde } from "@lib/bk/typer"
import Bondemerke, { utsnitt } from "@modules/bk/felles/bondemerke"
import { useTranslations } from "next-intl"
import { ChangeEvent, FormEvent, PointerEvent, useRef, useState, useTransition } from "react"
import { Linje } from "./felter"
import { BILDETYPER, lastOppBilde, useBildefeil } from "./last-opp-bilde"

// PROFILEN: det kundene ser om bonden, på siden hennes og ved droppene. Alt lagres samlet med én knapp, og bare navn
// og sted må være fylt ut, så hun kan lagre det hun har og fylle ut resten senere. Medusa rydder i det hun skriver,
// og skjemaet viser det som ble lagret.

const TEKSTFELT = [
  "navn", "sted", "omtale", "instagram", "facebook", "nettside",
  "firmanavn", "orgnr", "adresse", "postnummer", "poststed", "epost", "telefon",
] as const
type Tekstfelt = (typeof TEKSTFELT)[number]

type Verdier = {
  tekst: Record<Tekstfelt, string>
  bilde: string | null
  fokus: [number, number]
  zoom: number
  mva: boolean
}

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
    mva: bonde.mva_registrert,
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
  const t = useTranslations("admin")
  const tp = useTranslations("admin.profilskjema")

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
      mva_registrert: verdier.mva,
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
        <h2>{tp("slikSerDeg")}</h2>
        <div className="bonde-felter">
          <Bildevelger bonde={bonde} verdier={verdier} endre={(endring) => settVerdier((v) => ({ ...v, ...endring }))} />
          <div className="konto-felt">
            <span>{tp("merke")}</span>
            <p className="bp-fast">{bonde.merke}</p>
            <small>{tp("merkeFast")}</small>
          </div>
          <div className="konto-rad">
            <Linje tittel={tp("navn")}>
              <input {...felt("navn")} required maxLength={60} autoComplete="name" placeholder={tp("navnPlassholder")} />
            </Linje>
            <Linje tittel={tp("sted")}>
              <input {...felt("sted")} required maxLength={60} placeholder={tp("stedPlassholder")} />
            </Linje>
          </div>
          <Linje tittel={tp("omDeg")} hjelp={tp("omDegHjelp", { antall: verdier.tekst.omtale.length, maks: OMTALE })}>
            <textarea {...felt("omtale")} rows={5} maxLength={OMTALE} placeholder={tp("omDegPlassholder")} />
          </Linje>
        </div>
      </section>

      <section>
        <h2>{tp("sosiale")}</h2>
        <div className="bonde-felter">
          <Linje tittel="Instagram" hjelp={tp("instagramHjelp")}>
            <input {...felt("instagram")} {...utenRetting} maxLength={200} placeholder={tp("instagramPlassholder")} />
          </Linje>
          <Linje tittel="Facebook" hjelp={tp("facebookHjelp")}>
            <input
              {...felt("facebook")}
              {...utenRetting}
              inputMode="url"
              maxLength={300}
              placeholder={tp("facebookPlassholder")}
            />
          </Linje>
          <Linje tittel={tp("nettside")}>
            <input
              {...felt("nettside")}
              {...utenRetting}
              inputMode="url"
              autoComplete="url"
              maxLength={300}
              placeholder={tp("nettsidePlassholder")}
            />
          </Linje>
        </div>
      </section>

      <section>
        <h2>{tp("selger")}</h2>
        <p>{tp("selgerTekst")}</p>
        <div className="bonde-felter">
          <Linje tittel={tp("firmanavn")} hjelp={tp("firmanavnHjelp")}>
            <input
              {...felt("firmanavn")}
              maxLength={120}
              autoComplete="organization"
              placeholder={tp("firmanavnPlassholder")}
            />
          </Linje>
          <Linje tittel={tp("orgnr")}>
            <input
              {...felt("orgnr")}
              {...utenRetting}
              inputMode="numeric"
              maxLength={30}
              placeholder={tp("orgnrPlassholder")}
            />
          </Linje>
          {/* Merverdiavgiften står på kvitteringen bare når foretaket er registrert. Prisene endres ikke. */}
          <label className="bonde-pille bp-bryter">
            <input
              type="checkbox"
              name="mva_registrert"
              checked={verdier.mva}
              onChange={(e) => settVerdier((v) => ({ ...v, mva: e.target.checked }))}
            />
            {tp("mva")}
          </label>
          <small className="bonde-hjelp">{tp("mvaHjelp")}</small>
          <Linje tittel={tp("adresse")}>
            <input
              {...felt("adresse")}
              maxLength={120}
              autoComplete="street-address"
              placeholder={tp("adressePlassholder")}
            />
          </Linje>
          <div className="konto-rad bp-postrad">
            <Linje tittel={tp("postnummer")}>
              <input
                {...felt("postnummer")}
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={10}
                placeholder={tp("postnummerPlassholder")}
              />
            </Linje>
            <Linje tittel={tp("poststed")}>
              <input
                {...felt("poststed")}
                maxLength={60}
                autoComplete="address-level2"
                placeholder={tp("poststedPlassholder")}
              />
            </Linje>
          </div>
          <Linje tittel={tp("epost")}>
            <input
              {...felt("epost")}
              {...utenRetting}
              type="email"
              autoComplete="email"
              maxLength={200}
              placeholder={tp("epostPlassholder")}
            />
          </Linje>
          <Linje tittel={tp("telefon")}>
            <input
              {...felt("telefon")}
              type="tel"
              autoComplete="tel"
              maxLength={30}
              placeholder={tp("telefonPlassholder")}
            />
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
        {endret && <p className="bonde-ulagret">{t("ulagret")}</p>}
        <div className="bonde-knapper">
          <button className="knapp" disabled={venter}>
            {tp("lagre")}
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
  const t = useTranslations("admin")
  const bildefeil = useBildefeil()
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
      const svar = await lastOppBilde(fil, bildefeil)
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
          <img ref={bilde} src={verdier.bilde} alt={t("profilskjema.bildeAlt")} draggable={false} style={utsnitt(vist)} />
        )}
      </div>

      <div className="bp-bildevalg">
        <Linje tittel={verdier.bilde ? t("bilde.bytt") : t("bilde.velg")} hjelp={t("bilde.hjelp")}>
          <input type="file" accept={BILDETYPER.join(",")} disabled={laster} onChange={velg} />
        </Linje>
        {laster && <p role="status">{t("bilde.laster")}</p>}
        {feil && (
          <p className="konto-feil" role="alert">
            {feil}
          </p>
        )}
        {verdier.bilde && (
          <>
            <p className="bp-hjelp">{t("profilskjema.bildeHjelp")}</p>
            <label className="bp-glider">
              <span>{t("profilskjema.zoom")}</span>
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
              <span>{t("profilskjema.sidelengs")}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(fokus[0])}
                onChange={(e) => endre({ fokus: [Number(e.target.value), fokus[1]] })}
              />
            </label>
            <label className="bp-glider">
              <span>{t("profilskjema.oppOgNed")}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(fokus[1])}
                onChange={(e) => endre({ fokus: [fokus[0], Number(e.target.value)] })}
              />
            </label>
            <div className="bp-smalt">
              <small>{t("profilskjema.slikStarDu")}</small>
              <Bondemerke bonde={vist} />
            </div>
            <button type="button" className="bonde-tekstknapp" onClick={() => endre({ bilde: null })}>
              {t("bilde.fjern")}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
