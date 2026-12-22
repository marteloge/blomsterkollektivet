"use client"

import {
  Aspekt,
  Framsvar,
  Gjelder,
  sendVurdering,
  Syn,
  Vurderingsinn,
  Vurderingsskjema,
} from "@lib/bk/vurdering"
import { bondeadresse } from "@lib/bk/nettsted"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import Personvernlenke from "@modules/bk/juss/personvernlenke"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { ChangeEvent, FormEvent, useEffect, useRef, useState, useTransition } from "react"
import { Hake, Las, Stjerne, Stjernerad } from "./stjerne"

// SKJEMAET FRA E-POSTEN (/vurdering/<lenke>), etter design/blaatrykk/vurdering.html. Ett kort per ting hun vurderer:
// stjerner (ekte radioknapper, piltastene virker), hvem som skal se det, tekst og bilder, og en prøve på hvordan
// omtalen blir. Etter pakken: bonden, og «Kom de fint fram?» per sort. Etter blomstringen: ett kort per sort, og en
// sort kan hoppes over. Kvitteringen skiller det som er ute på siden fra det bare bonden ser. Hun kan endre i 14 dager.

const ASPEKTER: Aspekt[] = ["pakking", "levering", "svar"]
const SYN: Syn[] = ["side", "bonde", "begge"]
const FRAM: Framsvar[] = ["fin", "medtatt", "nei"]
const BILDETYPER = ["image/jpeg", "image/png", "image/webp"]
const MAKS_BILDE = 8 * 1024 * 1024
const BILDER_PER_KORT = 6

type Bilde = { id: string; url: string | null; vis: string; laster: boolean }
type Korttilstand = {
  stjerner: number
  syn: Syn
  aspekter: Aspekt[]
  omtale: string
  privat: string
  bilder: Bilde[]
  hoppet: boolean
  mangler: boolean
}
type Kort = Vurderingsskjema["kort"][number]

const nokkel = (k: { type: Gjelder; id: string } | { gjelder_type: Gjelder; gjelder_id: string }) =>
  "type" in k ? `${k.type}:${k.id}` : `${k.gjelder_type}:${k.gjelder_id}`

function startTilstand(data: Vurderingsskjema, startStjerner: number | null) {
  const kort: Record<string, Korttilstand> = {}
  data.kort.forEach((k, i) => {
    const sendt = data.sendt.find((s) => nokkel(s) === nokkel(k))
    kort[nokkel(k)] = sendt
      ? {
          stjerner: sendt.stjerner,
          syn: sendt.syn,
          aspekter: sendt.aspekter,
          omtale: sendt.tekst_offentlig ?? "",
          privat: sendt.tekst_privat ?? "",
          bilder: sendt.bilder.map((url) => ({ id: url, url, vis: url, laster: false })),
          hoppet: false,
          mangler: false,
        }
      : {
          // Stjernene fra e-posten gjelder det første kortet.
          stjerner: i === 0 && startStjerner ? startStjerner : 0,
          syn: "side",
          aspekter: [],
          omtale: "",
          privat: "",
          bilder: [],
          // Har hun sendt før og hoppet over denne, er den fortsatt hoppet over.
          hoppet: data.sendt.length > 0,
          mangler: false,
        }
  })
  const fram: Record<string, { svar: Framsvar | null; tekst: string }> = {}
  for (const s of data.sorter) {
    const f = data.framkomst?.find((x) => x.sort_id === s.id)
    fram[s.id] = { svar: f?.svar ?? null, tekst: f?.tekst ?? "" }
  }
  return { kort, fram }
}

type Props = { lenke: string; data: Vurderingsskjema; startStjerner: number | null }

export default function Vurderingsskjemaet({ lenke, data: forste, startStjerner }: Props) {
  const t = useTranslations("vurdering")
  const format = useFormatter()
  const [data, settData] = useState(forste)
  const [start] = useState(() => startTilstand(forste, startStjerner))
  const [kort, settKort] = useState(start.kort)
  const [fram, settFram] = useState(start.fram)
  const [fornavn, settFornavn] = useState(forste.fornavn)
  const [sted, settSted] = useState(forste.sted)
  const [navnApen, settNavnApen] = useState(false)
  const [utkast, settUtkast] = useState({ fornavn: forste.fornavn, sted: forste.sted })
  const [visning, settVisning] = useState<"skjema" | "kvittering">(forste.sendt.length ? "kvittering" : "skjema")
  const [feilsum, settFeilsum] = useState("")
  const [bildefeil, settBildefeil] = useState<Record<string, string>>({})
  const [sender, startSending] = useTransition()
  const kvittTittel = useRef<HTMLHeadingElement>(null)
  const tittel = useRef<HTMLHeadingElement>(null)
  const forsteGang = useRef(true)

  useEffect(() => {
    if (forsteGang.current) {
      forsteGang.current = false
      return
    }
    if (visning === "kvittering") {
      kvittTittel.current?.scrollIntoView({ block: "start" })
      kvittTittel.current?.focus({ preventScroll: true })
    } else {
      tittel.current?.scrollIntoView({ block: "start" })
      tittel.current?.focus({ preventScroll: true })
    }
  }, [visning])

  const bonde = data.bonde
  const bondenavn = bonde?.navn ?? ""
  const merke = bonde?.merke ?? ""
  const navn = sted ? `${fornavn}, ${sted}` : fornavn
  const kilde = t("kilde.ordre", { navn: data.kildenavn })
  const kanEndre = data.status === "ny" || data.status === "endre"

  const endre = (k: string, endring: Partial<Korttilstand>) =>
    settKort((alle) => ({ ...alle, [k]: { ...alle[k], ...endring } }))

  // Bytter hun mellom «Del på siden» og «Bare til bonden», følger teksten med til feltet som vises.
  const velgSyn = (k: string, syn: Syn) => {
    const n = kort[k]
    const flytt =
      syn === "bonde" && !n.privat
        ? { privat: n.omtale, omtale: "" }
        : syn === "side" && !n.omtale
          ? { omtale: n.privat, privat: "" }
          : {}
    endre(k, { syn, ...flytt })
  }

  const lapptekst = (k: Kort, aspekter: Aspekt[]) => {
    if (k.type === "bonde") {
      return aspekter.length
        ? `${t("lapp.bonde")}: ${aspekter.map((a) => t(`aspekter.${a}`).toLocaleLowerCase()).join(", ")}`
        : t("lapp.bonde")
    }
    return `${t(`lapp.${k.type}`)}: ${k.navn}`
  }

  // BILDENE: lastes opp med en gang, gjennom butikken (/vurdering/<lenke>/bilde), og vises mens de lastes.
  const leggTilBilder = async (k: string, e: ChangeEvent<HTMLInputElement>) => {
    const filer = [...(e.target.files ?? [])].slice(0, BILDER_PER_KORT - kort[k].bilder.length)
    e.target.value = ""
    settBildefeil((f) => ({ ...f, [k]: "" }))
    for (const fil of filer) {
      if (!BILDETYPER.includes(fil.type)) {
        settBildefeil((f) => ({ ...f, [k]: t("bilder.feilType") }))
        continue
      }
      if (fil.size > MAKS_BILDE) {
        settBildefeil((f) => ({ ...f, [k]: t("bilder.forStort") }))
        continue
      }
      const id = `${Date.now()}-${Math.random()}`
      const vis = URL.createObjectURL(fil)
      settKort((alle) => ({
        ...alle,
        [k]: { ...alle[k], bilder: [...alle[k].bilder, { id, url: null, vis, laster: true }] },
      }))
      const skjema = new FormData()
      skjema.append("fil", fil)
      let url: string | null = null
      let feil: string = t("bilder.mislyktes")
      try {
        const svar = await fetch(`/vurdering/${encodeURIComponent(lenke)}/bilde`, { method: "POST", body: skjema })
        const json: { url?: string; feil?: string } = await svar.json()
        url = json.url ?? null
        feil = json.feil ?? feil
      } catch {
        url = null
      }
      settKort((alle) => ({
        ...alle,
        [k]: {
          ...alle[k],
          bilder: url
            ? alle[k].bilder.map((b) => (b.id === id ? { ...b, url, laster: false } : b))
            : alle[k].bilder.filter((b) => b.id !== id),
        },
      }))
      if (!url) {
        settBildefeil((f) => ({ ...f, [k]: feil }))
      }
    }
  }

  const fjernBilde = (k: string, id: string) =>
    endre(k, { bilder: kort[k].bilder.filter((b) => b.id !== id) })

  const send = (e: FormEvent) => {
    e.preventDefault()
    const med = data.kort.filter((k) => !kort[nokkel(k)].hoppet)
    const mangler = med.filter((k) => !kort[nokkel(k)].stjerner)
    settKort((alle) =>
      Object.fromEntries(
        Object.entries(alle).map(([k, v]) => [k, { ...v, mangler: mangler.some((m) => nokkel(m) === k) }])
      )
    )
    if (mangler.length) {
      settFeilsum(mangler.length === 1 ? t("feil.mangler1", { navn: mangler[0].navn }) : t("feil.mangler", { antall: mangler.length }))
      document.querySelector<HTMLInputElement>(`[name="stjerner-${nokkel(mangler[0])}"]`)?.focus()
      return
    }
    if (!med.length) {
      settFeilsum(t("feil.alleHoppet"))
      return
    }
    if (!fornavn.trim()) {
      settFeilsum(t("feil.manglerNavn"))
      return
    }
    if (med.some((k) => kort[nokkel(k)].bilder.some((b) => b.laster))) {
      settFeilsum(t("feil.venter"))
      return
    }
    settFeilsum("")
    const inn: Vurderingsinn = {
      fornavn: fornavn.trim(),
      sted: sted.trim(),
      kort: med.map((k) => {
        const n = kort[nokkel(k)]
        return {
          gjelder_type: k.type,
          gjelder_id: k.id,
          stjerner: n.stjerner,
          syn: n.syn,
          aspekter: k.type === "bonde" ? n.aspekter : [],
          tekst_offentlig: n.syn !== "bonde" ? n.omtale.trim() || undefined : undefined,
          tekst_privat: n.syn !== "side" ? n.privat.trim() || undefined : undefined,
          bilder: n.bilder.flatMap((b) => (b.url ? [b.url] : [])),
        }
      }),
      framkomst: data.sorter.flatMap((s) => {
        const f = fram[s.id]
        return f?.svar ? [{ sort_id: s.id, svar: f.svar, tekst: f.svar === "fin" ? undefined : f.tekst.trim() || undefined }] : []
      }),
    }
    startSending(async () => {
      const svar = await sendVurdering(lenke, inn)
      if ("feil" in svar) {
        settFeilsum(svar.feil)
        return
      }
      settData(svar.vurdering)
      settVisning("kvittering")
    })
  }

  const frist = data.frist
    ? format.dateTime(new Date(data.frist), { day: "numeric", month: "long", year: "numeric" })
    : ""

  // PRØVEN: slik omtalen står på siden til bonden.
  const prove = (k: Kort, stjerner: number, tekst: string, bilder: string[], aspekter: Aspekt[], svar?: string | null) => (
    <article className="omtaleprove">
      <div className="provetopp">
        <Stjernerad antall={stjerner} etikett={t("stjerner", { antall: stjerner })} klasse="provestjerner" />
        <b>{navn}</b>
      </div>
      <p className="provelapp">{lapptekst(k, aspekter)}</p>
      <p className="proveekte">
        <Hake />
        {kilde}
      </p>
      <p className={`provetekst${tekst ? "" : " tom"}`}>{tekst || t("tomTekst")}</p>
      {!!bilder.length && (
        <div className="provebilder">
          {bilder.map((b) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={b} src={b} alt="" />
          ))}
        </div>
      )}
      {svar && (
        <div className="svarprove">
          <b>{t("kvitt.svarFra", { navn: bondenavn })}</b>
          <p>{svar}</p>
        </div>
      )}
    </article>
  )

  const topp = (
    <div className="vtopp">
      {bonde && (
        <div className="bondelapp">
          {bonde.bilde && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
          )}
          <span>
            <b>{bonde.merke}</b>
            {[bonde.navn, bonde.sted].filter(Boolean).join(", ")}
          </span>
        </div>
      )}
      <h1 id="tittel" tabIndex={-1} ref={tittel}>
        {t(data.runde === "pakke" ? "pakke.tittel" : "blomstring.tittel")}
      </h1>
      <p className="vingress">
        {t(data.runde === "pakke" ? "pakke.ingress" : "blomstring.ingress", { dropp: data.kildenavn })}
      </p>
      <p className="ektelinje">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z" />
          <path d="M8.8 12.2l2.2 2.2 4.4-4.6" />
        </svg>
        <span>{t.rich("ekte", { kilde, b: (x) => <b>{x}</b> })}</span>
      </p>
    </div>
  )

  if (visning === "kvittering") {
    const sendt = data.sendt
    const kortFor = (s: (typeof sendt)[number]) => data.kort.find((k) => nokkel(k) === nokkel(s))
    const offentlige = sendt.filter((s) => s.syn !== "bonde" && s.status !== "fjernet")
    const tilBonden = sendt.filter((s) => s.syn !== "side")
    const hoppet = data.kort.filter((k) => !sendt.some((s) => nokkel(s) === nokkel(k)))
    const framrader = (data.framkomst ?? []).map(
      (f) => `${f.navn}: ${t(`fram.${f.svar}`).toLocaleLowerCase()}${f.tekst ? `. «${f.tekst}»` : ""}`
    )
    return (
      <>
        {topp}
        <section className="kvittering" aria-labelledby="kvittittel">
          <svg className="kvitthake" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="24" cy="24" r="20" />
            <path d="M15 24.5l6 6 12-13" />
          </svg>
          <h2 id="kvittittel" tabIndex={-1} ref={kvittTittel}>
            {t("kvitt.tittel", { navn: fornavn })}
          </h2>
          <p className="kvittingress">
            {offentlige.length
              ? t("kvitt.ute", { antall: offentlige.length, merke, navn })
              : t("kvitt.bareBonden", { navn: bondenavn })}
          </p>
          {data.status === "lest" && <p className="vbeskjed">{t("lest")}</p>}
          {!!offentlige.length && (
            <div className="kvittdel">
              <h3>{t("kvitt.offentligTittel", { merke })}</h3>
              <p className="kvitthjelp">{t("kvitt.offentligHjelp", { navn: bondenavn })}</p>
              <ul>
                {offentlige.map((s) => {
                  const k = kortFor(s)
                  return k ? (
                    <li key={nokkel(s)}>{prove(k, s.stjerner, s.tekst_offentlig ?? "", s.bilder, s.aspekter, s.svar)}</li>
                  ) : null
                })}
              </ul>
            </div>
          )}
          {sendt
            .filter((s) => s.status === "fjernet")
            .map((s) => (
              <p key={nokkel(s)} className="fjernetlapp">
                {kortFor(s)?.navn}: {t("kvitt.fjernet", { grunn: s.fjernet_grunn ?? "" })}
              </p>
            ))}
          {(!!tilBonden.length || !!framrader.length) && (
            <div className="kvittdel privat">
              <h3>{t("kvitt.privatTittel", { navn: bondenavn })}</h3>
              <p className="kvitthjelp">{t("kvitt.privatHjelp")}</p>
              <ul>
                {tilBonden.map((s) => {
                  const k = kortFor(s)
                  return k ? (
                    <li key={nokkel(s)}>
                      <b>{lapptekst(k, s.aspekter)}</b>
                      {s.syn === "bonde" ? ` · ${t("stjerner", { antall: s.stjerner })}` : ""}
                      <p>{s.tekst_privat || t("kvitt.ingenTekst")}</p>
                      {s.syn === "bonde" && !!s.bilder.length && (
                        <p className="kvittsma">{t("kvitt.antallBilder", { antall: s.bilder.length })}</p>
                      )}
                    </li>
                  ) : null
                })}
                {!!framrader.length && (
                  <li>
                    <b>{t("kvitt.framTittel")}</b>
                    {framrader.map((r) => (
                      <p key={r}>{r}</p>
                    ))}
                  </li>
                )}
              </ul>
            </div>
          )}
          {!!hoppet.length && data.runde === "blomstring" && (
            <p className="kvitthoppet">{t("kvitt.hoppetOver", { navn: hoppet.map((k) => k.navn).join(", ") })}</p>
          )}
          {data.status === "endre" && (
            <p className="kvittregel">{t.rich("kvitt.regel", { frist, b: (x) => <b>{x}</b> })}</p>
          )}
          {data.runde === "pakke" && <p className="kvittneste">{t("pakke.neste")}</p>}
          <div className="kvittknapper">
            {data.status === "endre" && (
              <button type="button" className="knapp kontur" onClick={() => settVisning("skjema")}>
                {t("kvitt.endre")}
              </button>
            )}
            {bonde && (
              <Link className="lenke" href={bondeadresse(bonde.handle)}>
                {t("kvitt.tilSiden", { merke })}
              </Link>
            )}
          </div>
        </section>
      </>
    )
  }

  if (!kanEndre) {
    return (
      <>
        {topp}
        <p className="vbeskjed">{t("utlopt")}</p>
      </>
    )
  }

  return (
    <>
      {topp}
      <div className="navnlinje">
        <p>
          {t.rich("navnlinje", { navn, b: (x) => <b>{x}</b> })}{" "}
          <button
            type="button"
            className="lenkeknapp"
            aria-expanded={navnApen}
            aria-controls="navnskjema"
            onClick={() => {
              settUtkast({ fornavn, sted })
              settNavnApen(!navnApen)
            }}
          >
            {t("endreNavn")}
          </button>
        </p>
        <div className="navnskjema" id="navnskjema" hidden={!navnApen}>
          <div>
            <label htmlFor="fornavn">{t("fornavn")}</label>
            <input
              className="felt"
              id="fornavn"
              autoComplete="given-name"
              maxLength={40}
              value={utkast.fornavn}
              onChange={(e) => settUtkast({ ...utkast, fornavn: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="sted">{t("sted")}</label>
            <input
              className="felt"
              id="sted"
              autoComplete="address-level2"
              maxLength={60}
              value={utkast.sted}
              onChange={(e) => settUtkast({ ...utkast, sted: e.target.value })}
            />
          </div>
          <button
            type="button"
            className="knapp"
            onClick={() => {
              settFornavn(utkast.fornavn.trim().split(/\s+/)[0] || fornavn)
              settSted(utkast.sted.trim())
              settNavnApen(false)
            }}
          >
            {t("bruk")}
          </button>
        </div>
      </div>

      <form onSubmit={send} noValidate>
        <div id="kortene">
          {data.kort.map((k) => {
            const id = nokkel(k)
            const n = kort[id]
            const domid = id.replace(/[^a-zA-Z0-9_-]/g, "-")
            const offentlig = n.syn !== "bonde"
            const sendt = data.sendt.find((s) => nokkel(s) === id)
            const fjernet = sendt?.status === "fjernet"
            const meta =
              k.type === "sort" && k.blomstring?.fra && k.blomstring.til
                ? t("blomstrer", {
                    fra: format.dateTime(new Date(Date.UTC(2026, k.blomstring.fra - 1, 15)), { month: "long" }),
                    til: format.dateTime(new Date(Date.UTC(2026, k.blomstring.til - 1, 15)), { month: "long" }),
                  })
                : k.type === "bonde"
                  ? [bonde?.navn, bonde?.sted].filter(Boolean).join(", ")
                  : ""
            return (
              <fieldset
                key={id}
                className={`vkort${n.mangler ? " mangler" : ""}${n.hoppet ? " hoppet-over" : ""}`}
                aria-labelledby={`navn-${domid}`}
              >
                <div className="vkorthode">
                  <span className={`vbilde${k.type === "bonde" ? " rund" : ""}`}>
                    {k.bilde && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={k.bilde} alt="" style={k.type === "bonde" && bonde ? utsnitt(bonde) : undefined} />
                    )}
                  </span>
                  <div className="vnavn">
                    <span className="vlapp">{t(`lapp.${k.type}`)}</span>
                    <h2 id={`navn-${domid}`}>{k.navn}</h2>
                    {meta && <p className="vmeta">{meta}</p>}
                  </div>
                  {k.type === "sort" && !fjernet && (
                    <button
                      type="button"
                      className="hoppknapp"
                      aria-pressed={n.hoppet}
                      aria-controls={`kropp-${domid}`}
                      onClick={() => endre(id, { hoppet: !n.hoppet, mangler: false })}
                    >
                      {n.hoppet ? t("taMed") : t("hopp")}
                    </button>
                  )}
                </div>
                {fjernet ? (
                  <p className="fjernetlapp">{t("kvitt.fjernet", { grunn: sendt?.fjernet_grunn ?? "" })}</p>
                ) : (
                  <>
                    <p className="hoppet" hidden={!n.hoppet}>
                      {t("hoppet")}
                    </p>
                    <div className="vkropp" id={`kropp-${domid}`} hidden={n.hoppet}>
                      <fieldset className="stjernegruppe" aria-describedby={`ord-${domid}`}>
                        <legend>{t(`sporsmal.${k.type}`, { navn: bondenavn })}</legend>
                        <div className="stjernelinje">
                          <div className="stjernevalg">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <label key={s}>
                                <input
                                  type="radio"
                                  name={`stjerner-${id}`}
                                  value={s}
                                  checked={n.stjerner === s}
                                  onChange={() => endre(id, { stjerner: s, mangler: false })}
                                />
                                <Stjerne />
                                <span className="visuelt-skjult">
                                  {t("stjerneValg", { antall: s, ord: t(`ord.${s}` as "ord.1").toLocaleLowerCase() })}
                                </span>
                              </label>
                            ))}
                          </div>
                          <span className="stjerneord" id={`ord-${domid}`} aria-live="polite">
                            {n.stjerner ? t(`ord.${n.stjerner}` as "ord.1") : ""}
                          </span>
                        </div>
                        {n.mangler && <p className="kortfeil">{t("velgStjerner")}</p>}
                      </fieldset>
                      {k.type === "bonde" && (
                        <fieldset className="aspekter">
                          <legend>
                            {t("aspekter.tittel")} <small>{t("aspekter.hjelp")}</small>
                          </legend>
                          <div className="brikkerad">
                            {ASPEKTER.map((a) => (
                              <label key={a} className="aspekt">
                                <input
                                  type="checkbox"
                                  checked={n.aspekter.includes(a)}
                                  onChange={(e) =>
                                    endre(id, {
                                      aspekter: e.target.checked
                                        ? ASPEKTER.filter((x) => x === a || n.aspekter.includes(x))
                                        : n.aspekter.filter((x) => x !== a),
                                    })
                                  }
                                />
                                <span>{t(`aspekter.${a}`)}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}
                      <fieldset className="synlighet">
                        <legend>{t("syn.tittel")}</legend>
                        <div className="synvalg">
                          {SYN.map((s) => (
                            <label key={s}>
                              <input
                                type="radio"
                                name={`syn-${id}`}
                                value={s}
                                checked={n.syn === s}
                                onChange={() => velgSyn(id, s)}
                              />
                              <span>
                                <b>{t(`syn.${s}`)}</b>
                                <small>{t(`syn.${s}Hjelp`, { navn: bondenavn })}</small>
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      <div className="tekster">
                        {n.syn !== "bonde" && (
                          <div className="tekstfelt offentlig">
                            <label htmlFor={`omtale-${domid}`}>
                              {t("omtale")} <small>{t("omtaleHjelp")}</small>
                            </label>
                            <textarea
                              id={`omtale-${domid}`}
                              rows={4}
                              maxLength={1000}
                              placeholder={t(`plass.${k.type}`)}
                              value={n.omtale}
                              onChange={(e) => endre(id, { omtale: e.target.value })}
                            />
                          </div>
                        )}
                        {n.syn !== "side" && (
                          <div className="tekstfelt privat">
                            <label htmlFor={`privat-${domid}`}>
                              {t("privat", { navn: bondenavn })} <small>{t("privatHjelp")}</small>
                            </label>
                            <textarea
                              id={`privat-${domid}`}
                              rows={3}
                              maxLength={1000}
                              placeholder={t("privatPlass", { navn: bondenavn })}
                              value={n.privat}
                              onChange={(e) => endre(id, { privat: e.target.value })}
                            />
                          </div>
                        )}
                      </div>
                      <div className="bildeinn">
                        <input
                          type="file"
                          className="filvelger visuelt-skjult"
                          id={`bilder-${domid}`}
                          accept={BILDETYPER.join(",")}
                          multiple
                          disabled={n.bilder.length >= BILDER_PER_KORT}
                          onChange={(e) => leggTilBilder(id, e)}
                        />
                        <label htmlFor={`bilder-${domid}`} className="bildeknapp">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="5" width="18" height="15" rx="3" />
                            <circle cx="12" cy="12.5" r="3.5" />
                            <path d="M8.5 5l1.5-2h4l1.5 2" />
                          </svg>
                          {t("bilder.knapp")}
                        </label>
                        <span className="bildehjelp">
                          {t("bilder.hjelp")}{" "}
                          {offentlig ? t("bilder.offentlig") : t("bilder.privat", { navn: bondenavn })}
                        </span>
                        {bildefeil[id] && (
                          <p className="bildefeil" role="alert">
                            {bildefeil[id]}
                          </p>
                        )}
                        <ul className="bildeliste" aria-label={t("bilder.liste")}>
                          {n.bilder.map((b, i) => (
                            <li key={b.id} className={b.laster ? "laster" : undefined}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={b.vis} alt={b.laster ? t("bilder.laster") : ""} />
                              <button
                                type="button"
                                className="fjern"
                                aria-label={t("bilder.fjern", { nr: i + 1 })}
                                onClick={() => fjernBilde(id, b.id)}
                              >
                                ×
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="slikvises" aria-label={t("slikVises")}>
                        {offentlig ? (
                          <>
                            <p className="slikvisestittel">{t("slikVises")}</p>
                            {prove(k, n.stjerner, n.omtale.trim(), n.bilder.map((b) => b.vis), n.aspekter)}
                          </>
                        ) : (
                          <p className="baremarte">
                            <Las />
                            {t("bareBondenSer", { navn: bondenavn })}
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </fieldset>
            )
          })}
        </div>

        {data.runde === "pakke" && data.sorter.length > 0 && (
          <fieldset className="framkomst">
            <legend>
              <span className="vlapp">{t("fram.lapp")}</span>
              <span className="framtittel">{t("fram.tittel")}</span>
            </legend>
            <p className="framhjelp">{t("fram.hjelp", { navn: bondenavn })}</p>
            <ul id="framliste">
              {data.sorter.map((s) => {
                const f = fram[s.id]
                return (
                  <li key={s.id} className="framrad">
                    {s.bilde ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.bilde} alt="" />
                    ) : (
                      <span />
                    )}
                    <fieldset>
                      <legend>{s.navn}</legend>
                      <div className="framvalg">
                        {FRAM.map((v) => (
                          <label key={v}>
                            <input
                              type="radio"
                              name={`fram-${s.id}`}
                              value={v}
                              checked={f.svar === v}
                              onChange={() => settFram({ ...fram, [s.id]: { ...f, svar: v } })}
                            />
                            <span>{t(`fram.${v}`)}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="framgalt" hidden={!f.svar || f.svar === "fin"}>
                      <label htmlFor={`galt-${s.id}`}>
                        {t("fram.galt")} <small>{t("fram.valgfritt")}</small>
                      </label>
                      <input
                        className="felt"
                        id={`galt-${s.id}`}
                        maxLength={300}
                        placeholder={t("fram.galtPlass")}
                        value={f.tekst}
                        onChange={(e) => settFram({ ...fram, [s.id]: { ...f, tekst: e.target.value } })}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </fieldset>
        )}

        <div className="sendrad">
          <div className="feilsum" role="alert">
            {feilsum}
          </div>
          <button className="knapp" disabled={sender}>
            {sender ? t("sender") : data.sendt.length ? t("lagre") : t("send")}
          </button>
          <p>
            {t("endreFrist")} <Personvernlenke />
          </p>
        </div>
      </form>
    </>
  )
}
