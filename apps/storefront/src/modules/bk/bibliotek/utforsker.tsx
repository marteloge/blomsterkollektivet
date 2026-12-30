"use client"

import { Visningsnavn } from "@lib/bk/typer"
import { Folgeinfo, Folgknapp } from "@modules/bk/folg/folgknapp"
import { useTranslations } from "next-intl"
import {
  CSSProperties,
  FormEvent,
  MouseEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { flushSync } from "react-dom"
import Detalj from "./detalj"
import { Fargerad, Grupper, StyringKontekst, Tomt, Utvalgslenke, Valgte } from "./filtergrupper"
import { Plantenavn, Treffliste } from "./fliser"
import { animer, maal, rolig, stopp, VARIGHET } from "./flyt"
import { FARGER, KULDE, LEVETIDER, NYANSENOKLER } from "./tekster"
import {
  adresse,
  antallValgt,
  Bibliotekssort,
  fargerekke,
  GRUPPER,
  harValg,
  Husket,
  KAPSEL_MENY,
  KAPSEL_VISNING,
  lagFiltrering,
  lesHusket,
  kjentSort,
  lesUtvalg,
  nullstilt,
  ordne,
  sortnokkel,
  utenGruppe,
  Utvalg,
  Visning,
} from "./utvalg"

// UTFORSKEREN: oversikten over sortene på /blomst og på slektssiden. Toppen med overskriften, søket, knappen for
// filtrene, antallet og «Skjul navn», menyen til venstre (stor skjerm), blomstene, panelet for den valgte sorten til
// høyre, og på mobil linjen nederst som trekkes opp til arket med filtrene. Tjeneren tegner første visning ut fra
// adressen. Etterpå filtreres det her, adressen følger med (history), og blomstene glir til sin nye plass (flyt.ts).

export type Fane = { handle: string; navn: string; latinsk: boolean; under: string; latinsk_navn: string; antall: number }

export type Slekthode = {
  navn: string
  // Det latinske navnet når overskriften er et norsk navn.
  latinsk: string | null
  merker: string[]
  // Med én art: arten og livssyklusen ved navnet, og ingen faner.
  artlinje: { art: Visningsnavn; under: string } | null
  faner: Fane[]
  folg: Folgeinfo
}

type Props = {
  sorter: Bibliotekssort[]
  start: Utvalg
  husket: Husket
  sti: string
  slekt: Slekthode | null
}

type Menyvalg = "standard" | "apen" | "lukket"

const useMedia = (sporring: string) =>
  useSyncExternalStore(
    (endret) => {
      const liste = matchMedia(sporring)
      liste.addEventListener("change", endret)
      return () => liste.removeEventListener("change", endret)
    },
    () => matchMedia(sporring).matches,
    () => false
  )

// Bare sidene under /blomst trenger valget, så kapselen sendes ikke med til resten av butikken.
const husk = (navn: string, verdi: string) => {
  document.cookie = `${navn}=${verdi}; path=/blomst; max-age=31536000; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`
}

const FOKUSERBAR = "a[href], button:not([disabled]), input:not([disabled]), [tabindex='0']"

export default function Utforsker({ sorter, start, husket, sti, slekt }: Props) {
  const t = useTranslations("bibliotek")
  // Utgangspunktet. Tilbake fra en annen side (sorten, droppene) gjenoppretter Next siden slik den ble hentet første
  // gang, med det første utvalget i start og kapslene slik de var da. Adressen og kapslene er fasiten, så i nettleseren
  // leses de herfra. Ved første visning er de det samme som tjeneren leste, så tegningen blir lik (ingen hydreringsfeil).
  // Den valgte sorten står som nøkkelen (sortnokkel), også når adressen er en lenke fra før nøkkelen kom.
  const [forste] = useState(() => {
    if (typeof window === "undefined") {
      return { utvalg: { ...start, sort: kjentSort(sorter, start.sort) }, husket }
    }
    const kaker = Object.fromEntries(document.cookie.split("; ").map((kake) => kake.split("=") as [string, string]))
    const lest = lesUtvalg(Object.fromEntries(new URLSearchParams(location.search)))
    return {
      utvalg: { ...lest, sort: kjentSort(sorter, lest.sort) },
      husket: lesHusket(kaker[KAPSEL_VISNING], kaker[KAPSEL_MENY]),
    }
  })
  const [utvalg, settUtvalgState] = useState(forste.utvalg)
  const utvalgNa = useRef(forste.utvalg)
  const settUtvalg = (ny: Utvalg) => {
    utvalgNa.current = ny
    settUtvalgState(ny)
  }
  const [visSort, settVisSort] = useState(forste.utvalg.sort)
  const [panelUt, settPanelUt] = useState<number | null>(null)
  const [husketVisning, settHusketVisning] = useState(forste.husket.visning)
  const husketMeny = forste.husket.meny
  const [menyvalg, settMenyvalg] = useState<Menyvalg>("standard")
  const [arkApen, settArkApen] = useState(false)
  const [sok, settSok] = useState(forste.utvalg.q)

  const bred = useMedia("(min-width: 1200px)")
  const smal = useMedia("(max-width: 900px)")
  const menyApen = menyvalg === "apen" || (menyvalg === "standard" && bred && husketMeny !== "lukket")

  const rot = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const ark = useRef<HTMLElement>(null)
  const linje = useRef<HTMLButtonElement>(null)
  const menyOpner = useRef<string | null>(null)
  const fokusForArk = useRef<HTMLElement | null>(null)
  const lukkeTid = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Om panelet står på et punkt i historikken som ble lagt til da det ble åpnet (se ga).
  const panelPunkt = useRef(false)
  // Var siste handling et trykk (ikke en tast)? Da skal fokus som settes fra skriptet, ikke se valgt ut.
  const pekerSist = useRef(false)

  const ordbok = useMemo(
    () => ({
      farge: Object.fromEntries(FARGER.map((farge) => [farge, t(`verdi.farge.${farge as "hvit"}`)])),
      nyanse: Object.fromEntries(NYANSENOKLER.map((nyanse) => [nyanse, t(`verdi.nyanse.${nyanse}`)])),
      levetid: Object.fromEntries(LEVETIDER.map((levetid) => [levetid, t(`verdi.levetid.${levetid as "ettarig"}`)])),
      kulde: Object.fromEntries(KULDE.map((kulde) => [kulde, t(`verdi.kulde.${kulde as "hardfor"}`)])),
    }),
    [t]
  )
  const filtrering = useMemo(() => lagFiltrering(sorter, ordbok), [sorter, ordbok])
  const farger = useMemo(() => fargerekke(utvalg), [utvalg])
  const liste = useMemo(() => ordne(filtrering.treff(utvalg), farger), [filtrering, utvalg, farger])
  const tall = useMemo(() => filtrering.telling(utvalg), [filtrering, utvalg])
  const visning: Visning = utvalg.visning ?? husketVisning ?? "navn"
  const valgt = visSort ? sorter.find((sort) => sortnokkel(sort) === visSort) ?? null : null
  const harvalg = Boolean(utvalg.sort && valgt && utvalg.sort === sortnokkel(valgt))
  const antallTekst =
    liste.length === sorter.length
      ? t("antallSorter", { antall: sorter.length })
      : t("utvalg.antallAv", { antall: liste.length, total: sorter.length })

  // Endringen skjer med en gang i DOM-en (flushSync), mellom målingen før og animasjonen etter.
  const flyt = (endre: () => void) => {
    const foer = rot.current ? maal(rot.current) : null
    flushSync(endre)
    if (foer && rot.current) {
      animer(rot.current, foer)
    } else {
      stopp()
    }
  }

  // Fokus står der det sto. Var elementet borte (et valg som ble fjernet), går det til samme valg et annet sted, til
  // det neste valgte eller til overskriften.
  const finnFokus = (nokkel: string | undefined) => {
    if (!nokkel || (document.activeElement && document.activeElement !== document.body)) {
      return
    }
    const igjen =
      rot.current?.querySelector<HTMLElement>(`[data-nokkel="${CSS.escape(nokkel)}"]`) ??
      (nokkel.startsWith("fjern") ? rot.current?.querySelector<HTMLElement>(".valgt, .fjernalle") : null) ??
      rot.current?.querySelector<HTMLElement>("h1")
    if (igjen?.matches("h1")) {
      igjen.tabIndex = -1
    }
    igjen?.focus({ preventScroll: true })
  }

  const overModus = () => innerWidth < 1200

  const settMeny = (apen: boolean, { fokus = true, lagre = true } = {}) => {
    flyt(() => settMenyvalg(apen ? "apen" : "lukket"))
    if (lagre) {
      husk(KAPSEL_MENY, apen ? "apen" : "lukket")
    }
    if (!fokus) {
      return
    }
    if (apen) {
      document.getElementById("bib-menytittel")?.focus({ preventScroll: true })
    } else {
      const knapp =
        (menyOpner.current && rot.current?.querySelector<HTMLElement>(`[data-nokkel="${menyOpner.current}"]`)) ||
        rot.current?.querySelector<HTMLElement>("[data-menyknapp]")
      knapp?.focus({ preventScroll: true })
    }
  }

  // Bytter til et nytt utvalg: panelet åpnes, byttes eller lukkes, og blomstene glir.
  const vis = (onsket: Utvalg, nokkel?: string) => {
    const forrige = utvalgNa.current
    const fokus = nokkel ?? (document.activeElement as HTMLElement | null)?.dataset?.nokkel
    // Sorten kan komme fra adressen (tilbake i historikken), også fra en lenke fra før nøkkelen kom.
    const ny = { ...onsket, sort: kjentSort(sorter, onsket.sort) }
    const finnes = ny.sort !== null
    const apner = finnes && !forrige.sort
    const bytter = finnes && Boolean(forrige.sort) && forrige.sort !== ny.sort
    const lukker = !finnes && Boolean(forrige.sort)
    const erSmal = matchMedia("(max-width: 900px)").matches
    if (ny.visning && ny.visning !== forrige.visning) {
      husk(KAPSEL_VISNING, ny.visning)
      settHusketVisning(ny.visning)
    }
    clearTimeout(lukkeTid.current)
    // Panelet tegnes først lukket, så det har noe å gli fra. Så får scenen panelspalten, og blomstene glir i samme bevegelse.
    if (apner) {
      flushSync(() => {
        settVisSort(ny.sort)
        settPanelUt(null)
      })
      void panel.current?.offsetWidth
    }
    // Panelet legger seg oppå høyre kant der det sto, og glir ut, mens blomstene glir inn på plassen det hadde.
    const topp =
      lukker && !erSmal && panel.current && scene.current
        ? panel.current.getBoundingClientRect().top - scene.current.getBoundingClientRect().top
        : null
    flyt(() => {
      settUtvalg(ny)
      if (bytter) {
        settVisSort(ny.sort)
      }
      if (lukker) {
        settPanelUt(topp)
      }
      // Flyter menyen over blomstene, lukkes den når en sort velges, så menyen og panelet ikke dekker hver sin halvdel.
      if (apner && !erSmal && overModus() && menyApen) {
        settMenyvalg("lukket")
      }
    })
    if (lukker) {
      lukkeTid.current = setTimeout(
        () => {
          if (!utvalgNa.current.sort) {
            settVisSort(null)
            settPanelUt(null)
          }
        },
        rolig() ? 0 : VARIGHET
      )
      // Fokus går tilbake til flisen, for tastaturet og skjermleseren. Ble panelet lukket med et trykk, merkes flisen
      // stille, så den ikke ser valgt ut (stilarket), til fokus går videre.
      const flis = forrige.sort
        ? rot.current?.querySelector<HTMLElement>(`.treffene [data-sort="${CSS.escape(forrige.sort)}"]`)
        : null
      if (flis) {
        if (pekerSist.current) {
          flis.dataset.stille = ""
          flis.addEventListener("blur", () => delete flis.dataset.stille, { once: true })
        }
        flis.focus({ preventScroll: true })
      }
      return
    }
    if (apner || bytter) {
      document.getElementById("dnavn")?.focus({ preventScroll: true })
      const s = scene.current
      if (apner && s && !erSmal && s.getBoundingClientRect().top > innerHeight * 0.6) {
        s.scrollIntoView({ behavior: rolig() ? "instant" : "smooth", block: "start" })
      }
      return
    }
    finnFokus(fokus)
  }

  // Er panelet åpnet med et nytt punkt i historikken, lukkes det ved å gå tilbake dit man var. Ellers ville
  // tilbakeknappen åpne sorten kunden nettopp lukket. Ble det åpnet fra adressen, erstattes punktet.
  const ga = (ny: Utvalg, { erstatt = false, nokkel }: { erstatt?: boolean; nokkel?: string } = {}) => {
    const forrige = utvalgNa.current
    const lukkerBare = Boolean(forrige.sort) && !ny.sort && adresse(sti, { ...forrige, sort: null }) === adresse(sti, ny)
    if (lukkerBare && panelPunkt.current) {
      panelPunkt.current = false
      // Tilbakeknappens hendelse (popstate) viser utvalget uten panelet.
      history.back()
      return
    }
    history[erstatt || lukkerBare ? "replaceState" : "pushState"](null, "", adresse(sti, ny))
    panelPunkt.current = Boolean(ny.sort) && (forrige.sort ? panelPunkt.current && erstatt : !erstatt)
    vis(ny, nokkel)
  }
  useEffect(() => {
    const peker = () => {
      pekerSist.current = true
    }
    const tast = () => {
      pekerSist.current = false
    }
    addEventListener("pointerdown", peker, true)
    addEventListener("keydown", tast, true)
    return () => {
      removeEventListener("pointerdown", peker, true)
      removeEventListener("keydown", tast, true)
    }
  }, [])
  // Lyttere som legges på én gang, bruker alltid den nyeste versjonen.
  const siste = useRef({ ga, vis, settMeny })
  useEffect(() => {
    siste.current = { ga, vis, settMeny }
  })

  // Står ikke visningen i adressen, brukes den kunden valgte sist. Den skrives inn i adressen, så lenken kan deles.
  useEffect(() => {
    if (!forste.utvalg.visning && forste.husket.visning === "hoder") {
      const ny = { ...utvalgNa.current, visning: forste.husket.visning }
      utvalgNa.current = ny
      settUtvalgState(ny)
      history.replaceState(history.state, "", adresse(sti, ny))
    }
    // Bare når siden monteres.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Tilbake- og fremknappen.
  useEffect(() => {
    const tilbake = () => {
      if (location.pathname !== sti) {
        return
      }
      const ny = lesUtvalg(Object.fromEntries(new URLSearchParams(location.search)))
      // Et punkt man går til med tilbake- eller fremknappen, er ikke et panel åpnet her.
      panelPunkt.current = false
      settSok(ny.q)
      siste.current.vis(ny)
    }
    addEventListener("popstate", tilbake)
    return () => removeEventListener("popstate", tilbake)
  }, [sti])

  // SØKET: den første bokstaven gir et nytt punkt i historikken, resten erstatter det.
  useEffect(() => {
    const q = sok.trim()
    if (q === utvalgNa.current.q) {
      return
    }
    const tid = setTimeout(() => siste.current.ga({ ...utvalgNa.current, q, sort: null }, { erstatt: Boolean(utvalgNa.current.q) }), 200)
    return () => clearTimeout(tid)
  }, [sok])
  const sendSok = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = sok.trim()
    if (q !== utvalg.q) {
      ga({ ...utvalg, q, sort: null }, { erstatt: Boolean(utvalg.q) })
    }
  }

  // Samme funksjon hele tiden, så flisene som ikke endres, ikke tegnes på nytt.
  const velgSort = useCallback((nokkel: string, e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }
    e.preventDefault()
    const na = utvalgNa.current
    if (na.sort === nokkel) {
      siste.current.ga({ ...na, sort: null })
    } else {
      siste.current.ga({ ...na, sort: nokkel }, { erstatt: Boolean(na.sort) })
    }
  }, [])

  // Sorten før eller etter den valgte i listen som vises, rundt i ring.
  const nabo = (retning: 1 | -1): Utvalg => {
    const i = liste.findIndex((sort) => sortnokkel(sort) === utvalg.sort)
    return liste.length ? { ...utvalg, sort: sortnokkel(liste[(i + retning + liste.length) % liste.length]) } : utvalg
  }
  const bla = (retning: 1 | -1) => ga(nabo(retning), { erstatt: true })
  const lukkValg = useCallback(() => siste.current.ga({ ...utvalgNa.current, sort: null }), [])

  // ARKET på mobil. Valgene gjelder med en gang. «Vis …» lukker arket.
  const apneArk = () => {
    fokusForArk.current = document.activeElement as HTMLElement | null
    settArkApen(true)
  }
  const lukkArk = () => {
    settArkApen(false)
    const tilbake = fokusForArk.current
    fokusForArk.current = null
    ;(tilbake && tilbake !== document.body && tilbake.isConnected ? tilbake : linje.current)?.focus({ preventScroll: true })
  }
  // Dra i linjen: arket følger fingeren, og slippes det mer enn 40 piksler opp (eller 60 ned), åpnes eller lukkes det.
  const dra = useRef<{ y: number; dy: number; apen: boolean; lukket: number } | null>(null)
  const draFlyttet = useRef(false)
  const draStart = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !ark.current) {
      return
    }
    dra.current = { y: e.clientY, dy: 0, apen: arkApen, lukket: ark.current.offsetHeight - e.currentTarget.offsetHeight }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const draFlytt = (e: PointerEvent<HTMLButtonElement>) => {
    const d = dra.current
    if (!d || !ark.current) {
      return
    }
    d.dy = e.clientY - d.y
    if (Math.abs(d.dy) < 6) {
      return
    }
    ark.current.classList.add("drar")
    const y = d.apen ? Math.max(0, d.dy) : Math.max(0, d.lukket + Math.min(0, d.dy))
    ark.current.style.transform = `translateY(${y}px)`
  }
  const slipp = () => {
    const d = dra.current
    dra.current = null
    if (!d || !ark.current) {
      return
    }
    ark.current.classList.remove("drar")
    ark.current.style.transform = ""
    if (Math.abs(d.dy) < 6) {
      return
    }
    draFlyttet.current = true
    if (!d.apen && d.dy < -40) {
      apneArk()
    } else if (d.apen && d.dy > 60) {
      lukkArk()
    }
  }
  const trykkLinje = () => {
    if (draFlyttet.current) {
      draFlyttet.current = false
      return
    }
    if (arkApen) {
      lukkArk()
    } else {
      apneArk()
    }
  }

  // Mens et ark er oppe på mobil, står siden bak stille: den låses der den er, og slippes på samme sted når arket
  // lukkes, uansett hvordan (knappen, Escape, tilbakeknappen). overflow: hidden alene holder ikke siden i Safari.
  const laast = arkApen || (smal && harvalg)
  useEffect(() => {
    if (!laast) {
      return
    }
    const y = scrollY
    const stil = document.body.style
    const for_ = { position: stil.position, top: stil.top, width: stil.width }
    Object.assign(stil, { position: "fixed", top: `-${y}px`, width: "100%" })
    return () => {
      Object.assign(stil, for_)
      scrollTo({ top: y, behavior: "instant" })
    }
  }, [laast])

  // TASTATUR: Escape lukker det øverste som er åpent. Piltastene blar i den valgte sorten. Tab blir i arkene på mobil.
  const tilstand = useRef({ arkApen, menyApen, smal, harvalg })
  useEffect(() => {
    tilstand.current = { arkApen, menyApen, smal, harvalg }
  })
  const lukkArkRef = useRef(lukkArk)
  const blaRef = useRef(bla)
  useEffect(() => {
    lukkArkRef.current = lukkArk
    blaRef.current = bla
  })
  useEffect(() => {
    const tast = (e: KeyboardEvent) => {
      const na = tilstand.current
      // En dialog over siden (Følg) tar Escape selv.
      if (document.querySelector("dialog[open]")) {
        return
      }
      const aktiv = document.activeElement
      if (e.key === "Escape") {
        if (na.arkApen) {
          lukkArkRef.current()
        } else if (na.menyApen && !na.smal && (aktiv?.closest("#bib-meny") || !na.harvalg)) {
          siste.current.settMeny(false)
        } else if (na.harvalg) {
          lukkValg()
        }
        return
      }
      if (
        (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
        aktiv?.closest(".panel") &&
        !aktiv.matches("input, textarea, select")
      ) {
        e.preventDefault()
        blaRef.current(e.key === "ArrowLeft" ? -1 : 1)
        return
      }
      if (e.key !== "Tab") {
        return
      }
      const felle = na.arkApen ? ark.current : na.smal && na.harvalg ? panel.current : null
      if (!felle) {
        return
      }
      const mulige = [...felle.querySelectorAll<HTMLElement>(FOKUSERBAR)].filter((el) => el.offsetParent)
      if (!mulige.length) {
        return
      }
      const forste = mulige[0]
      const sist = mulige[mulige.length - 1]
      if (!felle.contains(aktiv)) {
        e.preventDefault()
        forste.focus()
      } else if (e.shiftKey && aktiv === forste) {
        e.preventDefault()
        sist.focus()
      } else if (!e.shiftKey && aktiv === sist) {
        e.preventDefault()
        forste.focus()
      }
    }
    document.addEventListener("keydown", tast)
    return () => document.removeEventListener("keydown", tast)
  }, [lukkValg])

  // Flyter menyen over blomstene, lukker et trykk utenfor den. Trykket gjør det det ellers skulle.
  useEffect(() => {
    if (!menyApen) {
      return
    }
    const utenfor = (e: globalThis.MouseEvent) => {
      const mal = e.target as Element | null
      if (!overModus() || matchMedia("(max-width: 900px)").matches || mal?.closest("#bib-meny, [data-menyknapp]")) {
        return
      }
      siste.current.settMeny(false, { fokus: false, lagre: false })
    }
    document.addEventListener("click", utenfor)
    return () => document.removeEventListener("click", utenfor)
  }, [menyApen])

  const n = antallValgt(utvalg)
  // «Filtre» er ikke sidens hovedhandling, så den er en kontur (.knapp.sekundaer). Åpen meny: konturen får flaten.
  const menyknapp = (nokkel: string) => (
    <button
      type="button"
      className="knapp sekundaer menyknapp"
      aria-expanded={menyApen}
      aria-controls="bib-meny"
      data-menyknapp
      data-nokkel={nokkel}
      onClick={() => {
        menyOpner.current = nokkel
        settMeny(!menyApen)
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      {t("utvalg.filtre")}
      {n > 0 && (
        <b className="merketall">
          {n}
          <span className="skjult"> {t("utvalg.valgt", { antall: n })}</span>
        </b>
      )}
    </button>
  )

  // «Skjul navn» og «Vis navn», som i designmalen: begge de gamle visningene viste frilagte blomster (utvalg.ts).
  // En lenke, så valget står i adressen og virker uten JavaScript.
  const visbryter = (
    <Utvalgslenke
      className="lenke visbryter"
      til={{ ...utvalg, visning: visning === "hoder" ? "navn" : "hoder", sort: null }}
      nokkel="visning"
    >
      {visning === "hoder" ? t("utvalg.visNavn") : t("utvalg.skjulNavn")}
    </Utvalgslenke>
  )
  const visrad = (
    <div className="visrad">
      <p className="antall" role="status">
        {antallTekst}
      </p>
      {visbryter}
    </div>
  )

  // Søket står to steder, og stilen viser ett av dem (bibliotek-oversikt.css): øverst i spalten med filtrene når den
  // står åpen på stor skjerm, ellers i raden over blomstene. Samme tekst i begge (sok), hver sin id for etiketten.
  const sokefelt = (id: string, klasse: string) => (
    <form className={klasse} role="search" method="get" action={sti} onSubmit={sendSok}>
      <label className="skjult" htmlFor={id}>
        {t("sok.etikett")}
      </label>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <input
        id={id}
        name="q"
        type="search"
        value={sok}
        onChange={(e) => settSok(e.target.value)}
        placeholder={t("sok.plassholder")}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
      {GRUPPER.filter((gruppe) => utvalg.valg[gruppe]?.length).map((gruppe) => (
        <input key={gruppe} type="hidden" name={gruppe} value={utvalg.valg[gruppe]?.join(",")} />
      ))}
      {utvalg.visning && <input type="hidden" name="visning" value={utvalg.visning} />}
      <button type="submit" className="skjult">
        {t("sok.knapp")}
      </button>
    </form>
  )

  const fane = slekt && slekt.faner.length > 1 ? slekt.faner.find((del) => del.handle === utvalg.valg.art?.[0]) : null

  return (
    <StyringKontekst.Provider value={{ sti, ga }}>
      <div
        ref={rot}
        className={`utforsker${arkApen ? " arkapent" : ""}${smal && harvalg ? " valgapent" : ""}`}
        data-meny={menyvalg}
        data-husket={husketMeny ?? undefined}
        data-visning={visning}
      >
        {slekt ? (
          <header className="bredde sl1">
            <div className="slnavn">
              <h1 lang={slekt.latinsk ? undefined : "la"}>{slekt.navn}</h1>
              {slekt.latinsk && (
                <p className="art">
                  <i lang="la">{slekt.latinsk}</i>
                </p>
              )}
              {slekt.artlinje && (
                <p className="art">
                  <Plantenavn navn={slekt.artlinje.art} /> · {slekt.artlinje.under}
                </p>
              )}
            </div>
            <p className="slmerker">{slekt.merker.join(" · ")}</p>
            <div className="sokerad">
              <span className="slfolg">
                <Folgknapp variant="liten" info={slekt.folg} />
              </span>
              {menyknapp("menyknapp-topp")}
            </div>
            {visrad}
          </header>
        ) : (
          <>
            {/* Sidenavnet står ikke på siden (Marte 2026-12-30): menyen sier hvor man er. Skjermlesere og søk får det.
                Det står utenfor raden under, for den skjules når søket står i spalten. */}
            <h1 className="skjult">{t("tittel")}</h1>
            <div className="bredde topp1">
              <div className="sokerad">
                {sokefelt("bib-q", "sok")}
                {menyknapp("menyknapp-topp")}
              </div>
              {visrad}
            </div>
          </>
        )}

        <div className="bredde arbeid">
          <aside className="filtermeny" id="bib-meny" aria-labelledby="bib-menytittel">
            {!slekt && sokefelt("bib-q-meny", "sok menysok")}
            <div className="menytopp">
              <h2 id="bib-menytittel" tabIndex={-1}>
                {t("utvalg.filtre")}
              </h2>
              <p className="antall">{antallTekst}</p>
              <button type="button" className="rund lukk" onClick={() => settMeny(false)} aria-label={t("utvalg.lukkFiltre")} />
            </div>
            <div className="menyrull">
              <Grupper utvalg={utvalg} tall={tall} filtrering={filtrering} pre="m" />
            </div>
            <div className="menyfot">
              {harValg(utvalg) ? (
                <Utvalgslenke className="fjernalle" til={nullstilt(utvalg)} nokkel="m-fjernalle">
                  {t("utvalg.fjernAlle")}
                </Utvalgslenke>
              ) : (
                <span className="dus">{t("utvalg.ingentingValgt")}</span>
              )}
            </div>
          </aside>

          <div className="arbeidinn">
            {/* Antallet og «Skjul navn» over blomstene når raden over er borte, altså når søket står i spalten. */}
            {!slekt && <div className="arbeidtopp">{visrad}</div>}
            {slekt && slekt.faner.length > 1 && (
              <div className="fanerad">
                <nav className="faner artfaner" aria-label={t("slekt.artene")}>
                  <Utvalgslenke
                    className="valgknapp fane"
                    til={utenGruppe(utvalg, "art")}
                    nokkel="fane:alle"
                    aria-current={!fane ? "true" : undefined}
                  >
                    <span className="fanetekst">
                      <span>
                        {t("utvalg.alle")} <small>{sorter.length}</small>
                      </span>
                    </span>
                  </Utvalgslenke>
                  {slekt.faner.map((del) => (
                    <Utvalgslenke
                      key={del.handle}
                      className="valgknapp fane"
                      til={{ ...utvalg, valg: { ...utvalg.valg, art: [del.handle] }, sort: null }}
                      nokkel={`fane:${del.handle}`}
                      aria-current={fane?.handle === del.handle ? "true" : undefined}
                    >
                      <span className="fanetekst">
                        <span>
                          {del.latinsk ? <i lang="la">{del.navn}</i> : del.navn} <small>{del.antall}</small>
                        </span>
                        <small className="fliv">{del.under}</small>
                      </span>
                    </Utvalgslenke>
                  ))}
                </nav>
                {fane && (
                  <p className="artlinje">
                    {/* Står det latinske navnet alt i fanen, står det ikke her igjen. */}
                    {!fane.latinsk && (
                      <>
                        <i lang="la">{fane.latinsk_navn}</i> ·{" "}
                      </>
                    )}
                    {fane.under}
                  </p>
                )}
              </div>
            )}
            <div className="mobilfarger">
              <Fargerad utvalg={utvalg} tall={tall} />
            </div>
            <div className="valgtrad">
              <Valgte utvalg={utvalg} filtrering={filtrering} />
            </div>
            <div ref={scene} className={harvalg ? "treffscene harvalg" : "treffscene"}>
              <div className="treffene">
                {liste.length ? (
                  <Treffliste
                    liste={liste}
                    visning={visning}
                    velg={{ velg: velgSort, valgt: harvalg ? utvalg.sort : null }}
                    farger={farger}
                  />
                ) : (
                  <Tomt utvalg={utvalg} filtrering={filtrering} />
                )}
              </div>
              <aside
                ref={panel}
                className={panelUt !== null ? "panel ut" : "panel"}
                style={panelUt !== null ? ({ top: `${panelUt}px` } as CSSProperties) : undefined}
                aria-labelledby="dnavn"
                role={smal ? "dialog" : undefined}
                aria-modal={smal && harvalg ? true : undefined}
                hidden={!valgt}
              >
                {valgt && (
                  <div className="dinn" key={sortnokkel(valgt)}>
                    <Detalj
                      sort={valgt}
                      nr={liste.findIndex((sort) => sort === valgt) + 1}
                      antall={liste.length}
                      forrige={nabo(-1)}
                      neste={nabo(1)}
                      lukk={{ ...utvalg, sort: null }}
                    />
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>

        <div className="arkbak" hidden={!arkApen} onClick={lukkArk} />
        <section
          ref={ark}
          className={arkApen ? "filterark apen" : "filterark"}
          aria-labelledby="bib-linjetekst"
          role={arkApen ? "dialog" : undefined}
          aria-modal={arkApen || undefined}
        >
          <button
            ref={linje}
            type="button"
            className="arklinje"
            aria-expanded={arkApen}
            aria-controls="bib-arkinnhold"
            onClick={trykkLinje}
            onPointerDown={draStart}
            onPointerMove={draFlytt}
            onPointerUp={slipp}
            onPointerCancel={slipp}
          >
            <span className="grep" aria-hidden="true" />
            <span className="lt" id="bib-linjetekst">
              <b>{t("utvalg.filtre")}</b>
              {n > 0 && ` · ${t("utvalg.antallValgt", { antall: n })}`} · {t("antallSorter", { antall: liste.length })}
            </span>
            <span className="pilopp" aria-hidden="true" />
          </button>
          <div className="arkinnhold" id="bib-arkinnhold" inert={!arkApen}>
            {/* Arket finnes bare på mobil (og bare med JavaScript), så valgene tegnes ikke to ganger på stor skjerm. */}
            <div className="ark-rull">{smal && <Grupper utvalg={utvalg} tall={tall} filtrering={filtrering} pre="a" />}</div>
            <div className="ark-fot">
              {harValg(utvalg) ? (
                <Utvalgslenke className="lenke" til={nullstilt(utvalg)} nokkel="a-fjernalle">
                  {t("utvalg.fjernAlle")}
                </Utvalgslenke>
              ) : (
                <span className="lenke av" aria-disabled="true">
                  {t("utvalg.fjernAlle")}
                </span>
              )}
              <button type="button" className="knapp" onClick={lukkArk}>
                {liste.length ? t("utvalg.vis", { antall: liste.length }) : t("utvalg.ingenPasser")}
              </button>
            </div>
          </div>
        </section>
        <div className="bakteppe" hidden={!(smal && harvalg)} onClick={lukkValg} />
      </div>
    </StyringKontekst.Provider>
  )
}
