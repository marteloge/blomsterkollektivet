"use client"

import { bondeadresse } from "@lib/bk/nettsted"
import { Brett, Dropp, Planlagtbrett } from "@lib/bk/typer"
import Bondemerke, { bondeneI, utsnitt } from "@modules/bk/felles/bondemerke"
import { stor } from "@modules/bk/felles/format"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { CSSProperties, ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import "styles/bondeprofil.css"
import "styles/sluttsalg.css"
import Brettskuff, { Nivaa, Plass } from "./brettskuff"
import { useBrett } from "./bruk-brett"
import Hyller from "./hyller"
import { sendetid } from "./levering"
import Merboks from "./merboks"
import Planflate from "./planflate"
import Planklart from "./planklart"
import { usePlanlagtBrett } from "./planlegg"
import { useLocale } from "next-intl"
import { useDroppTekst } from "./vare"

// banner står over hele siden, for eksempel stripen i bondens forhåndsvisning. Hode og bunn er serverkomponenter,
// så siden gir dem ferdig tegnet.
// plan er brettet hun lagret før droppet åpnet. fraEpost: hun kom fra lenken i e-posten, og brettet hentes fram med en
// gang. innlogget: da trengs ingen e-post for å lagre.
// forhandsvisning: bondens utkast (/forhandsvis/<id>). Det står som «kommer», men bonden skal se hyllene med priser
// og pakker, ikke planflaten.
// bestilling er bestillingen kunden alt har i droppet, når nettleseren husker den og den fortsatt kan legges til på.
// prove: droppet er fra en prøvebonde (lib/bk/prove.ts, regnet ut på serveren). En linje øverst sier at det er en
// prøve av butikken, og frakten og hentingen står ikke som fakta.
type Props = {
  dropp: Dropp
  startbrett: Brett | null
  bestilling?: { nummer: number } | null
  dagerIgjen: number | null
  banner?: ReactNode
  hode: ReactNode
  bunn: ReactNode
  plan?: Planlagtbrett | null
  fraEpost?: boolean
  innlogget?: boolean
  forhandsvisning?: boolean
  prove?: boolean
}

// PLASSEN. Skuffen står i høyre kant eller langs bunnen. Kunden bytter med knappen i skuffen, og valget huskes i nettleseren.
// Uten et lagret valg står skuffen langs bunnen når vinduet er smalere enn 1280 px, for der dekker en skuff i kanten mange kort.
const PLASS = "bk-brett-plass"
const BYTTET = "bk-brett-plass-byttet"
const lesPlass = (): Plass => {
  const lagret = localStorage.getItem(PLASS)
  return lagret === "hoyre" || lagret === "bunn" ? lagret : innerWidth < 1280 ? "bunn" : "hoyre"
}
const folgPlass = (meld: () => void) => {
  addEventListener(BYTTET, meld)
  addEventListener("storage", meld)
  return () => {
    removeEventListener(BYTTET, meld)
    removeEventListener("storage", meld)
  }
}
// Under 900 px er fliken byttet ut med linjen nederst, og skuffen dekker hele skjermen. Samme grense som i stilarket.
const SMAL = "(max-width: 900px)"
const folgSmal = (meld: () => void) => {
  const sporring = matchMedia(SMAL)
  sporring.addEventListener("change", meld)
  return () => sporring.removeEventListener("change", meld)
}

// DROPPSIDEN: toppen med bildet bonden har valgt, hyllene med pakker og sorter, og brettet som en skuff over siden.
// Stilarket styrer skuffen med data-brett og data-plass på <html>.
export default function Droppside(props: Props) {
  const { dropp, startbrett, bestilling, dagerIgjen, banner, hode, bunn, plan = null } = props
  const { fraEpost = false, innlogget = false, forhandsvisning = false, prove = false } = props
  const { t, format, kr } = useDroppTekst()
  const sprak = useLocale()
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long", timeZone: "Europe/Oslo" })
  // Før åpning står både dagen og klokkeslettet: «9. januar kl. 12:00».
  const klokka = (tid: string) =>
    format.dateTime(new Date(tid), {
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Oslo",
    })
  const dag = (tid: string) =>
    format.dateTime(new Date(tid), { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Oslo" })
  const aapent = dropp.kan_bestilles
  // Sluttsalget: etter bestillingsfristen, fram til droppet lukker for pakking. Det som er igjen selges, bindende.
  const slutt = aapent && dropp.fase === "sluttsalg"
  // Før droppet åpner, planlegges brettet på planflaten (planflate.tsx) og lagres med «Lagre brettet» (planlegg.tsx).
  const planlegges = !aapent && !forhandsvisning && (dropp.status === "planlagt" || dropp.status === "kommer")
  // Salget er over: fristen er ute uten sluttsalg (apent, men kan ikke bestilles), bonden pakker, eller alt er sendt.
  // Da står det hva som skjedde i stedet for kjøpet, med «Følg bonden» og «Se andre dropp». Ingen nedtelling.
  const over = !aapent && (dropp.status === "apent" || dropp.status === "pakkes" || dropp.status === "sendt")
  const ekte = useBrett(dropp, startbrett)
  const planlagt = usePlanlagtBrett(planlegges ? plan : null)
  const { brett, antall, venter, endre, nytt } = ekte
  const { feil, lukkFeil } = ekte
  // Det hun velger, legges til på bestillingen hun alt har: brettet er et tillegg, eller blir det når hun legger noe på.
  const tillegg = brett?.tillegg ?? (brett ? null : bestilling) ?? null
  const [nivaa, setNivaa] = useState<Nivaa>("lukket")
  const plass = useSyncExternalStore(folgPlass, lesPlass, (): Plass => "hoyre")
  const smal = useSyncExternalStore(folgSmal, () => matchMedia(SMAL).matches, () => false)
  const [apen, setApen] = useState<string | null>(null)
  // Om nye ruter på brettet skal sprette inn, og hvor mange ganger fliken har dultet.
  const [sprett, setSprett] = useState(true)
  const [dult, setDult] = useState(0)
  const harKommetUt = useRef(false)

  // Når skuffen dekker siden (full, og alltid på mobil), er resten av siden satt ut av spill, og siden bak ruller ikke.
  const dekker = nivaa === "full" || (nivaa === "vanlig" && smal)

  useLayoutEffect(() => {
    return () => {
      const rot = document.documentElement
      delete rot.dataset.brett
      delete rot.dataset.plass
      rot.classList.remove("laast", "harbunnlinje", "kommerut")
    }
  }, [])
  const noe = Object.keys(antall).length > 0
  useLayoutEffect(() => {
    const rot = document.documentElement
    rot.dataset.brett = nivaa
    rot.dataset.plass = plass
    rot.classList.toggle("laast", dekker)
    rot.classList.toggle("harbunnlinje", noe)
  }, [nivaa, plass, dekker, noe])

  const settNivaa = useCallback(
    (nytt: Nivaa) => {
      harKommetUt.current = true
      // Fra stort til vanlig tegnes rutene på nytt, én per sort. Da skal de ikke sprette som om de var nye.
      setSprett(!(nivaa === "full" && nytt === "vanlig"))
      setNivaa(nytt)
    },
    [nivaa]
  )
  // Escape går ett nivå ned: fra full til vanlig, fra vanlig til lukket. Boksen med mer informasjon lukker seg selv.
  useEffect(() => {
    const tast = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !apen && nivaa !== "lukket") {
        settNivaa(nivaa === "full" ? "vanlig" : "lukket")
      }
    }
    document.addEventListener("keydown", tast)
    return () => document.removeEventListener("keydown", tast)
  }, [apen, nivaa, settNivaa])

  const byttPlass = () => {
    localStorage.setItem(PLASS, plass === "bunn" ? "hoyre" : "bunn")
    dispatchEvent(new Event(BYTTET))
  }

  // Skuffen er lukket fra start. Første gang noe legges til på bred skjerm, glir den ut, og pluggen spretter inn når
  // skuffen er på plass (klassen kommerut forsinker spretten). Etter det står skuffen slik kunden setter den.
  // Legges det til noe mens den er lukket, dulter fliken.
  const endreOgVis = (vare_id: string, n: number) => {
    const mer = n > (antall[vare_id] ?? 0)
    endre(vare_id, n)
    setSprett(true)
    if (!mer || nivaa !== "lukket" || smal) {
      return
    }
    if (!harKommetUt.current) {
      harKommetUt.current = true
      const rot = document.documentElement
      rot.classList.add("kommerut")
      setTimeout(() => rot.classList.remove("kommerut"), 1200)
      setNivaa("vanlig")
      return
    }
    setDult((antall) => antall + 1)
  }

  // BRETTET HUN LAGRET, når droppet har åpnet. Fra lenken i e-posten legges det i handlekurven med en gang. Ellers
  // (nettleseren eller kontoen husker det) tilbys det, så lenge brettet er tomt. Linjene er alt kontrollert mot det
  // som er igjen (plan.fjernet sier hva som er borte eller blitt mindre). Adressen mister ?brett etterpå, så en ny
  // lasting ikke legger det inn på nytt.
  const router = useRouter()
  const sti = usePathname()
  // Brettet som ble hentet fram. Det står igjen etter at adressen har mistet ?brett og siden er lest på nytt.
  const [hentet, setHentet] = useState<Planlagtbrett | null>(null)
  const kanHentes = aapent && !!plan && plan.linjer.length + plan.fjernet.length > 0
  const hentFram = useCallback(() => {
    if (!plan) {
      return
    }
    plan.linjer.forEach((linje) => endre(linje.vare_id, linje.antall))
    setHentet(plan)
    setNivaa("vanlig")
    harKommetUt.current = true
  }, [plan, endre])
  const autoHentet = useRef(false)
  useEffect(() => {
    if (kanHentes && fraEpost && !autoHentet.current) {
      autoHentet.current = true
      hentFram()
      router.replace(sti, { scroll: false })
    }
  }, [kanHentes, fraEpost, hentFram, router, sti])
  const tilbyr = kanHentes && !hentet && !fraEpost && !Object.keys(antall).length
  const vist = hentet ?? (tilbyr ? plan : null)

  // RABATTKODEN FRA BONDENS LENKE (…/dropp/<dropp>?kode=KODE). Serveren har sjekket at den hører til droppet
  // (dropp.rabattkode). Nettleseren husker den for denne økten, og ?kode tas bort fra adressen. I sluttsalget legges
  // den på brettet når det har plugger (rabattkode.tsx). Før fristen sier båndet når den begynner å virke.
  const [lenke, setLenke] = useState(dropp.rabattkode)
  const huskKode = `bk-kode-${dropp.handle}`
  useEffect(() => {
    if (dropp.rabattkode) {
      sessionStorage.setItem(huskKode, JSON.stringify(dropp.rabattkode))
      const adresse = new URL(location.href)
      adresse.searchParams.delete("kode")
      router.replace(`${adresse.pathname}${adresse.search}`, { scroll: false })
      return
    }
    const husket = sessionStorage.getItem(huskKode)
    if (husket) {
      setLenke(JSON.parse(husket) as NonNullable<Dropp["rabattkode"]>)
    }
    // Bare når siden åpnes. Etterpå er det brettet som gjelder.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const glemLenke = useCallback(() => {
    sessionStorage.removeItem(huskKode)
    setLenke(null)
  }, [huskKode])

  // Meldingen fra Medusa når en endring ikke gikk, blir borte av seg selv.
  useEffect(() => {
    if (feil) {
      const t = setTimeout(lukkFeil, 7000)
      return () => clearTimeout(t)
    }
  }, [feil, lukkFeil])

  // Pluggene som er med i rabatten, slik brettet ser ut nå. Stigen i boksen merker trinnet man står på.
  const teller = dropp.sorter.reduce((sum, sort) => sum + (sort.med_i_rabatt ? (antall[sort.id] ?? 0) : 0), 0)
  const topp = dropp.toppbilde

  // Ingressen er klippet til to linjer på mobil. «Les mer» viser resten, bare når noe faktisk er klippet.
  const ingressRef = useRef<HTMLParagraphElement>(null)
  const [klippet, setKlippet] = useState(false)
  const [helIngress, setHelIngress] = useState(false)
  useEffect(() => {
    const p = ingressRef.current
    if (!p) {
      return
    }
    const sjekk = () => setKlippet(p.scrollHeight > p.clientHeight + 1)
    const observator = new ResizeObserver(sjekk)
    observator.observe(p)
    return () => observator.disconnect()
  }, [])
  // Knappen forsvinner når hele teksten vises. Fokus flyttes til ingressen, så det ikke faller tilbake til starten av siden.
  useEffect(() => {
    if (helIngress) {
      ingressRef.current?.focus()
    }
  }, [helIngress])

  // FAKTA: fristen, sendingen, frakten og hentingen, som par i <dl>. På stor skjerm står forklaringene (mer) under
  // verdien. På mobil står bare verdiene, to i bredden, og forklaringene står i «Om droppet» lenger ned.
  // Hver leveringsform har sitt eget par og sine egne setninger: sendingen («Sendes» april 2027, med posten), frakten
  // og hentingen, som bare står når droppet har hentesteder. Har bonden skrevet hele setningen selv («Sendes ikke,
  // dette er en prøve»), står den under «Levering» i stedet for etter «Sendes» (levering.ts).
  const tid = sendetid(dropp.sendes, sprak)
  const fakta: { noekkel: string; klasse?: string; dt: ReactNode; dd: string; mer: string[] }[] = []
  // Den fristen som gjelder nå: bestillingsfristen, eller i sluttsalget dagen droppet lukker for pakking.
  if (slutt && dropp.stenger_at && dagerIgjen !== null) {
    fakta.push({
      noekkel: "slutt",
      klasse: "slutt",
      dt: t.rich("sluttsalg.til", { merke: (del) => <span className="sluttmerke">{del}</span> }),
      dd: dato(dropp.stenger_at),
      mer: [t("sluttsalg.sluttsalgMer", { antall: dagerIgjen })],
    })
  } else if (aapent && dropp.frist_at && dagerIgjen !== null) {
    fakta.push({
      noekkel: "frist",
      dt: t("side.bestillInnen"),
      dd: dato(dropp.frist_at),
      mer: [t("sluttsalg.bestillInnenMer", { antall: dagerIgjen })],
    })
  }
  if (!aapent) {
    fakta.push({
      noekkel: "bestilling",
      dt: t("side.bestilling"),
      dd: over
        ? t("side.stengt")
        : dropp.apner_at
          ? t("side.apner", { dato: klokka(dropp.apner_at) })
          : t("side.ikkeApnet"),
      mer: [],
    })
  }
  // Prisen: den laveste per plugg blant sortene. Pakkene har fast pris og står med prisen på kortet.
  if (dropp.sorter.length > 0) {
    fakta.push({
      noekkel: "pris",
      dt: t("side.pris"),
      dd: t("side.fraPris", { pris: kr(Math.min(...dropp.sorter.map((sort) => sort.pris))) }),
      mer: dropp.rabattrinn.length ? [t("side.mengderabatt")] : [],
    })
  }
  fakta.push(
    "egen" in tid
      ? { noekkel: "sendes", dt: t("side.levering"), dd: tid.egen, mer: [] }
      : { noekkel: "sendes", dt: t("side.sendes"), dd: stor(tid.nar), mer: [t("side.medPosten")] }
  )
  if (!prove) {
    fakta.push({
      noekkel: "frakt",
      dt: t("side.frakt"),
      dd: kr(tillegg ? 0 : dropp.frakt),
      mer: [tillegg ? t("tillegg.ingenNyFrakt") : t("side.perBestilling")],
    })
  }
  // Hent selv: kunden velger det i kassen, og henter uten frakt.
  if (!prove && dropp.hentesteder.length > 0) {
    fakta.push({
      noekkel: "hentes",
      dt: t("side.hentes"),
      dd: format.list(
        dropp.hentesteder.map((h) => t("side.hentesSted", { navn: h.navn, poststed: h.poststed })),
        { type: "disjunction" }
      ),
      mer: [t("side.hentesMer")],
    })
  }
  // Taggene kan ikke trykkes. De står som en liten overlinje over navnet, skilt med prikker, ikke som piller.
  const merker = [...dropp.tagger, ...dropp.levering]
  const sending = "egen" in tid ? tid.egen : t("kort.sendes", { nar: tid.nar })
  // Betalingen: kortet trekkes når kunden bestiller. Før fristen kan hun avbestille gratis, i sluttsalget er det bindende.
  const betaling = slutt
    ? t("side.betalerSlutt")
    : dropp.frist_at
      ? t("side.betalerFrist", { dato: dato(dropp.frist_at) })
      : t("side.betalerTekst")
  const hovedbonde = dropp.bonde

  return (
    <div className="droppside">
      {banner}
      {prove && (
        <p className="provestripe" role="note">
          <b>{t("side.prove.merke")}</b> {t("side.prove.tekst")}
        </p>
      )}
      <div inert={dekker}>
        {hode}
      </div>
      <main inert={dekker}>
        {/* TOPPEN. Bildet velger bonden selv for hvert dropp. Det dekker hele toppen, også bak logoen, og er duset ned
            så teksten kan stå oppå. */}
        <section className="dropptopp">
          {topp && (
            <figure className="toppbilde">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={topp.url}
                alt=""
                style={{ "--fokus": topp.fokus ?? undefined, "--speil": topp.speilet ? -1 : undefined } as CSSProperties}
              />
            </figure>
          )}
          <div className="bredde topptekst">
            <Link className="tilbake" href="/dropp">
              <svg viewBox="0 0 32 16" aria-hidden="true">
                <path d="M32 8H2M9 1L2 8l7 7" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <span>{t("side.alleDropp")}</span>
            </Link>
            {/* Hovedbonden først, så medbøndene som selger sammen med hovedbonden. */}
            <div className="droppbondene">
              {bondeneI(dropp).map((b) => (
                <Bondemerke bonde={b} key={b.handle} />
              ))}
            </div>
            {merker.length > 0 && (
              <ul className="overlinje droppmerker" aria-label={t("side.merker")}>
                {merker.map((merke) => (
                  <li key={merke}>{merke}</li>
                ))}
              </ul>
            )}
            <h1>{dropp.navn}</h1>
            <p className="ingress" ref={ingressRef} data-hel={helIngress || undefined} tabIndex={-1}>
              {dropp.ingress}
            </p>
            {klippet && !helIngress && (
              <button type="button" className="heleingress" onClick={() => setHelIngress(true)}>
                <span className="lenke">{t("side.lesMer")}</span>
              </button>
            )}
          </div>
          {topp?.ki_generert && <p className="bildemerke paa-topp">{t("side.kiTopp")}</p>}
        </section>
        <div className="bredde toppfakta">
          <dl className="nokkel">
            {fakta.map((f) => (
              <div key={f.noekkel} className={f.klasse}>
                <dt>{f.dt}</dt>
                <dd>{f.dd}</dd>
                {f.mer.map((m) => (
                  <dd className="mer" key={m}>
                    {m}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
          {/* Bare på mobil: én linje under parene om avbestillingen, som ellers står under fristen. */}
          <div className="faktaunder">
            {aapent && !slutt && dropp.frist_at && <p>{t("side.gratisAvbestilling")}</p>}
          </div>
          {/* SALGET ER OVER: hva som skjedde, og i stedet for kjøpet «Følg bonden» (fylt) og «Se andre dropp». */}
          {over && !forhandsvisning && (
            <div className="droppslutt" role="note">
              <p>
                <b>{t(`side.over.${dropp.status as "apent" | "pakkes" | "sendt"}`)}</b> {t("side.over.tekst")}
              </p>
              <div className="droppvalg">
                {hovedbonde && (
                  <Folgknapp variant="stor" info={{ mal: { type: "bonde", handle: hovedbonde.handle }, navn: hovedbonde.merke }} />
                )}
                <Link className="knapp sekundaer" href="/dropp">
                  {t("side.seAndre")}
                </Link>
              </div>
            </div>
          )}
          {/* FØR ÅPNING UTEN DATO: bonden har ikke satt dagen. Følg bonden, så kommer e-posten når droppet åpner. */}
          {planlegges && !dropp.apner_at && hovedbonde && (
            <div className="droppslutt" role="note">
              <p>
                <b>{t("side.utenDato.tittel")}</b> {t("side.utenDato.tekst")}
              </p>
              <div className="droppvalg">
                <Folgknapp variant="kontur" info={{ mal: { type: "bonde", handle: hovedbonde.handle }, navn: hovedbonde.merke }} />
              </div>
            </div>
          )}
          {/* SLUTTSALGET: det som er igjen selges, og bestillingen er bindende. Med koden fra lenken står det om den er
              lagt på brettet, eller blir det når hun legger noe på. */}
          {slutt && dropp.frist_at && dropp.stenger_at && (
            <div className="sluttband" role="note">
              <span className="sluttmerke">{t("sluttsalg.merke")}</span>
              <b>{t("sluttsalg.tittel", { frist: dato(dropp.frist_at) })}</b>
              <p>{t("sluttsalg.tekst", { stenger: dag(dropp.stenger_at) })}</p>
              {lenke && brett?.rabattkode?.kode === lenke.kode && (
                <p>{t.rich("sluttsalg.kodeLagt", { kode: lenke.kode, prosent: lenke.prosent, b: (del) => <b>{del}</b> })}</p>
              )}
              {lenke && !brett?.plugger && (
                <p>{t.rich("sluttsalg.kodeLegges", { kode: lenke.kode, prosent: lenke.prosent, b: (del) => <b>{del}</b> })}</p>
              )}
            </div>
          )}
          {/* Koden fra lenken før fristen: den legges ikke på, men kunden får vite når den virker. */}
          {aapent && dropp.fase === "ordinaer" && lenke?.virker_fra && dropp.frist_at && (
            <div className="sluttband uten-merke" role="status">
              <b>{t("sluttsalg.kodeForTittel", { kode: lenke.kode, dato: dato(lenke.virker_fra) })}</b>
              <p>{t("sluttsalg.kodeForTekst", { frist: dato(dropp.frist_at) })}</p>
            </div>
          )}
          {/* Det hun velger, er et tillegg til bestillingen hun alt har i droppet (apps/backend/src/lib/tillegg.ts). */}
          {tillegg && (
            <div className="tilleggsnotis" role="note">
              <p>{t.rich("tillegg.notis", { nummer: tillegg.nummer, b: (del) => <b>{del}</b> })}</p>
              {/* Bestillingen nettleseren husker, kan være en annens på en delt maskin. Kontoens egen kan ikke glemmes. */}
              {bestilling && (
                <form method="post" action={`/dropp/${dropp.handle}/ny-bestilling`}>
                  <button>{t("tillegg.ikkeDin")}</button>
                </form>
              )}
            </div>
          )}
          {vist && (
            <div className="planlegg-hentet" role="status">
              <p>
                {hentet ? t("planlegg.hentet") : t("planlegg.tilbud")}
                {tilbyr && (
                  <>
                    {" "}
                    <button type="button" className="lenke" onClick={hentFram}>
                      {t("planlegg.hentFram")}
                    </button>
                  </>
                )}
              </p>
              {vist.fjernet.length > 0 && (
                <ul>
                  {vist.fjernet.map((f) => (
                    <li key={f.navn}>
                      {f.fikk
                        ? t("planlegg.mindre", {
                            navn: f.navn,
                            fikk: t(f.type === "sort" ? "antall.plugger" : "antall.pakker", { antall: f.fikk }),
                            onsket: t(f.type === "sort" ? "antall.plugger" : "antall.pakker", { antall: f.onsket }),
                          })
                        : t("planlegg.borte", { navn: f.navn })}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {planlegges ? (
          <>
            <Planflate dropp={dropp} plan={planlagt} innlogget={innlogget} smal={smal} />
            <Planklart dropp={dropp} antall={planlagt.antall} />
          </>
        ) : (
          <Hyller dropp={dropp} antall={antall} aapent={aapent} slutt={slutt} endre={endreOgVis} apne={setApen} />
        )}

        {/* Bare på mobil: forklaringene til parene øverst, som står uten dem der. */}
        <section className="bredde omdroppet">
          <h2>{t("side.omDroppet")}</h2>
          <dl>
            {fakta
              .filter((f) => f.mer.length)
              .map((f) => (
                <div key={f.noekkel}>
                  <dt>{f.dt}</dt>
                  <dd className="verdi">{f.dd}</dd>
                  {f.mer.map((m) => (
                    <dd key={m}>{m}</dd>
                  ))}
                </div>
              ))}
          </dl>
        </section>

        <section className="bredde praktisk">
          {/* Betalingen gjelder bare så lenge droppet kan bestilles eller kommer. */}
          {!over && (
            <div>
              <h3>{t("side.betalerTittel")}</h3>
              <p>{betaling}</p>
            </div>
          )}
          <div>
            <h3>{sending}</h3>
            {/* Bondens egen setning sier selv hvordan det blir. Ellers: med posten, og henting når det finnes. */}
            {!("egen" in tid) && (
              <p>
                {t("side.sendesTekst")}
                {!prove && dropp.hentesteder.length > 0 && ` ${t("side.ellerHent")}`}
              </p>
            )}
          </div>
          <div>
            <h3>{t("side.pluggTittel")}</h3>
            <p>
              {t("side.pluggTekst")}{" "}
              <Link className="lenke" href="/#plugg">
                {t("side.lesMer")}
              </Link>
            </p>
          </div>
        </section>

        {bondeneI(dropp).map((bonde) => (
          <section className="bredde ombonden" key={bonde.handle}>
            {bonde.bilde && (
              <span className="portrett">
                {/* Den store rammen viser mer av bildet enn det lille merket i toppen. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bonde.bilde}
                  alt={bonde.navn}
                  style={utsnitt(bonde, bonde.bilde_zoom ? Math.max(1, bonde.bilde_zoom / 2) : null)}
                />
              </span>
            )}
            <div>
              <h2>{t("side.fraBonde", { bonde: bonde.merke })}</h2>
              {bonde.omtale && <p>{bonde.omtale}</p>}
              <p className="bp-lenker">
                {bonde.instagram && (
                  <a
                    className="lenke"
                    href={`https://www.instagram.com/${bonde.instagram}/`}
                    target="_blank"
                    rel="noopener"
                  >
                    @{bonde.instagram}
                  </a>
                )}
                {bonde.facebook && (
                  <a className="lenke" href={bonde.facebook} target="_blank" rel="noopener">
                    Facebook
                  </a>
                )}
                {bonde.nettside && (
                  <a className="lenke" href={bonde.nettside} target="_blank" rel="noopener">
                    {new URL(bonde.nettside).host.replace(/^www\./, "")}
                  </a>
                )}
                <Link className="lenke" href={bondeadresse(bonde.handle)}>
                  {t("side.seAltFra", { bonde: bonde.merke })}
                </Link>
              </p>
            </div>
          </section>
        ))}
      </main>
      <div inert={dekker}>
        {bunn}
      </div>

      {aapent && (
        <Brettskuff
          dropp={dropp}
          antall={antall}
          brett={brett}
          venter={venter}
          nivaa={nivaa}
          plass={plass}
          smal={smal}
          settNivaa={settNivaa}
          byttPlass={byttPlass}
          endre={endreOgVis}
          sprett={sprett}
          dult={dult}
          lenke={lenke?.kode ?? null}
          nytt={nytt}
          glemLenke={glemLenke}
        />
      )}
      <Merboks
        dropp={dropp}
        antall={antall}
        aapent={aapent}
        teller={teller}
        apen={apen}
        lukk={() => setApen(null)}
        endre={endreOgVis}
      />
      {feil && (
        <p className="melding" role="alert">
          {feil}
        </p>
      )}
    </div>
  )
}
