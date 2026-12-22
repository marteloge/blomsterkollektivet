"use client"

import { Del } from "@lib/bk/bondeside-typer"
import { useTranslations } from "next-intl"
import { Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react"
import { Ikon } from "./ikoner"

// FORHÅNDSVISNINGEN: bondens side (/bonde/<bonde>?utkast=1) i en ramme, med utkastet hennes. Rammen lastes på nytt hver
// gang Medusa har lagret noe (versjon), og står der den stod. Siden er på samme adresse som admin, så redigeringen kan
// rulle til en del og ramme den inn.
// På datamaskin tegnes siden 1280 punkter bred og skaleres ned, eller 390 punkter bred som på en telefon.
// På mobil fyller den hele skjermen bak «Forhåndsvis».

export type Forhand = { se: (del: Del, ramm?: boolean) => void }

type Props = {
  ref: Ref<Forhand>
  handle: string
  adresse: string
  versjon: number
  visning: "data" | "mobil"
  settVisning: (visning: "data" | "mobil") => void
  mobil: boolean
  apen: boolean
  lukk: () => void
  ulagret: boolean
}

// Der delen står på bondens side.
const velger = (del: Del) => (del === "topp" ? "#topp, .gardtopp" : del === "selger" ? "#selger, #folg .selger" : `#${del}`)

const STIL = `.bk-markert { outline: 3px solid #1F4332 !important; outline-offset: 10px; border-radius: 18px; transition: outline-color .6s ease; }
.bk-markert.bk-ut { outline-color: transparent !important; }`

export default function Forhandsvisning({ ref, handle, adresse, versjon, visning, settVisning, mobil, apen, lukk, ulagret }: Props) {
  const t = useTranslations("admin.siden.forhand")
  const ramme = useRef<HTMLIFrameElement>(null)
  const skjerm = useRef<HTMLDivElement>(null)
  const rull = useRef(0)
  const vent = useRef<{ del: Del; ramm: boolean } | null>(null)
  const markTid = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sti = `/bonde/${encodeURIComponent(handle)}?utkast=1`

  const se = (del: Del, ramm = true) => {
    const doc = ramme.current?.contentDocument
    const vindu = ramme.current?.contentWindow
    const el = doc?.querySelector<HTMLElement>(velger(del))
    if (!doc || !vindu || !el || doc.readyState !== "complete") {
      // Siden er ikke ferdig lastet. Den ruller dit når den er det.
      vent.current = { del, ramm }
      return
    }
    const rolig = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const topp = del === "topp" ? 0 : el.getBoundingClientRect().top + vindu.scrollY - 90
    vindu.scrollTo({ top: Math.max(0, topp), behavior: rolig ? "auto" : "smooth" })
    if (!ramm) {
      return
    }
    doc.querySelectorAll(".bk-markert").forEach((x) => x.classList.remove("bk-markert", "bk-ut"))
    el.classList.add("bk-markert")
    clearTimeout(markTid.current)
    markTid.current = setTimeout(() => {
      el.classList.add("bk-ut")
      setTimeout(() => el.classList.remove("bk-markert", "bk-ut"), 700)
    }, 1500)
  }
  useImperativeHandle(ref, () => ({ se }))

  // Lastes på nytt når utkastet eller noe annet er lagret. Første gang har rammen allerede riktig adresse.
  useEffect(() => {
    const vindu = ramme.current?.contentWindow
    if (versjon === 0 || !vindu) {
      return
    }
    try {
      rull.current = vindu.scrollY
      vindu.location.reload()
    } catch {
      ramme.current!.src = sti
    }
  }, [versjon, sti])

  const lastet = () => {
    const doc = ramme.current?.contentDocument
    const vindu = ramme.current?.contentWindow
    if (!doc || !vindu) {
      return
    }
    const stil = doc.createElement("style")
    stil.textContent = STIL
    doc.head.append(stil)
    // Lenker ut av siden åpnes i en ny fane, så redigeringen blir stående. Klikket fanges før siden selv får det;
    // lenkene endres ikke, for siden er ikke ferdig hydrert når rammen er lastet.
    doc.addEventListener(
      "click",
      (ev) => {
        const a = (ev.target as Element).closest?.("a[href]") as HTMLAnchorElement | null
        if (!a || a.getAttribute("href")!.startsWith("#") || a.href.startsWith("mailto:") || a.href.startsWith("tel:")) {
          return
        }
        ev.preventDefault()
        ev.stopPropagation()
        window.open(a.href, "_blank", "noopener")
      },
      true
    )
    vindu.scrollTo(0, rull.current)
    if (vent.current) {
      const { del, ramm } = vent.current
      vent.current = null
      se(del, ramm)
    }
  }

  // Størrelsen på siden i rammen følger ruten og valget mellom datamaskin og mobil.
  useLayoutEffect(() => {
    const s = skjerm.current
    const r = ramme.current
    if (!s || !r) {
      return
    }
    const skaler = () => {
      const W = s.clientWidth
      const H = s.clientHeight
      const stil = r.style
      if (mobil) {
        Object.assign(stil, { width: `${W}px`, height: `${H}px`, left: "0", top: "0", transform: "none" })
        return
      }
      if (visning === "mobil") {
        const h = Math.min(H - 48, 844)
        Object.assign(stil, {
          width: "390px",
          height: `${h}px`,
          left: `${(W - 390) / 2}px`,
          top: `${(H - h) / 2}px`,
          transform: "none",
        })
        return
      }
      const k = W / 1280
      Object.assign(stil, { width: "1280px", height: `${H / k}px`, left: "0", top: "0", transform: `scale(${k})` })
    }
    skaler()
    const observator = new ResizeObserver(skaler)
    observator.observe(s)
    return () => observator.disconnect()
  }, [visning, mobil, apen])

  const vert = adresse.replace(/^https?:\/\//, "").split("/")[0]
  return (
    <section className={`hoyre${apen ? " apen" : ""}`} id="siden-hoyre" aria-labelledby="siden-forhandtittel">
      <div className="forhandtopp">
        <button type="button" className="lukkforhand" onClick={lukk}>
          <Ikon.tilbake />
          {t("tilbake")}
        </button>
        <h2 id="siden-forhandtittel">{t("tittel")}</h2>
        <span className="levende">{ulagret ? t("medEndringer") : t("somUte")}</span>
        <div className="vippe" role="group" aria-label={t("visSom")}>
          <button type="button" aria-pressed={visning === "data"} onClick={() => settVisning("data")}>
            <Ikon.data />
            {t("datamaskin")}
          </button>
          <button type="button" aria-pressed={visning === "mobil"} onClick={() => settVisning("mobil")}>
            <Ikon.mobil />
            {t("mobil")}
          </button>
        </div>
        <a className="apnelenke" href={`/bonde/${encodeURIComponent(handle)}`} target="_blank" rel="noopener">
          {t("apne")}
          <Ikon.ut />
          <span className="visuelt-skjult"> {t("nyFane")}</span>
        </a>
      </div>
      <div className="vindu">
        <div className="vindulinje" aria-hidden="true">
          <span className="prikker">
            <i />
            <i />
            <i />
          </span>
          <span className="adressefelt">
            {vert}/<b>bonde/{handle}</b>
          </span>
        </div>
        <div className={`skjerm${!mobil && visning === "mobil" ? " mobil" : ""}`} ref={skjerm}>
          <iframe ref={ramme} src={sti} title={t("ramme")} onLoad={lastet} />
        </div>
      </div>
    </section>
  )
}
