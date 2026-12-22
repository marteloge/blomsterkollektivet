"use client"

import type { Blomsterkort, Lagringsdel, MinSide } from "@lib/bk/api"
import { Bondesideinnhold, Del, DELER, FORSTE_DEL, Sidedeler, SISTE_DELER } from "@lib/bk/bondeside-typer"
import {
  lagreDel,
  lagreDeler,
  lagreGardsbilde,
  lagreSideutkast,
  Sidesvar,
  tomSideutkast,
} from "@lib/bk/siden"
import { PRO_DELER, Sideniva } from "@lib/bk/niva"
import { MinBonde } from "@lib/bk/typer"
import { lastOppBilde, useBildefeil } from "@modules/bk/bonde/last-opp-bilde"
import { stor } from "@modules/bk/felles/format"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import Deleliste, { Rad } from "./deleliste"
import { flyttI } from "./dra"
import { Verktoy, VerktoyKontekst } from "./felter"
import Forhandsvisning, { Forhand } from "./forhandsvisning"
import { Ikon } from "./ikoner"
import { Kommende } from "@lib/bk/kommende"
import Kommer from "./kommer"
import Proboks from "./proboks"
import RedigerBesok from "./rediger-besok"
import RedigerBilder, { Bildeutkast } from "./rediger-bilder"
import RedigerBlomstene from "./rediger-blomstene"
import RedigerKontakt from "./rediger-kontakt"
import { Kopier, LesDropp, LesFolg, LesOmtaler, LesSelger } from "./rediger-les"
import RedigerOm from "./rediger-om"
import RedigerSesongen from "./rediger-sesongen"
import RedigerSkjer, { nesteGang } from "./rediger-skjer"
import RedigerSporsmal from "./rediger-sporsmal"
import RedigerTilbud from "./rediger-tilbud"
import RedigerTopp from "./rediger-topp"
import RedigerUtseende from "./rediger-utseende"
import { SKRIFTNAVN, SKRIFTVARIABEL } from "./tema"

// SIDEN DIN: bondens redigering av sin egne side (/admin/siden), etter skissen design/blaatrykk/bakrommet-siden.html.
// Til venstre: Utseende og delene av siden i samme rekkefølge som på siden, eller redigeringen av én del. Til høyre:
// siden slik kundene ser den, med endringene før de er lagret.
//
// Tre måter å lagre på:
//   - Brytere og rekkefølge lagres med en gang, og kan angres.
//   - Det hun skriver i en del, går inn i utkastet. Utkastet sendes til Medusa 600 ms etter siste endring, og
//     forhåndsvisningen lastes på nytt med det. Kundene ser det først når hun trykker «Lagre» i delen.
//   - Hendelsene og gårdsbildene er egne ting i Medusa. En hendelse legges ut eller slettes med en gang, og bilder
//     lastes opp, slettes og flyttes med en gang. Albumet, teksten og midten av bildene lagres med «Lagre».
// På mobil er listen hele siden, en del åpnes over hele skjermen, og forhåndsvisningen ligger bak «Forhåndsvis».

type Aktiv = Del | "utseende"

const LAGRBARE: Lagringsdel[] = ["utseende", "topp", "tilbud", "blomstene", "sesongen", "om", "besok", "kontakt", "sporsmal"]
const erLagrbar = (id: Aktiv): id is Lagringsdel => (LAGRBARE as string[]).includes(id)
// Delene uten «Lagre»: de fylles ut av seg selv, eller lagres med en gang.
const UTEN_LAGRE: Aktiv[] = ["dropp", "omtaler", "folg", "selger", "skjer"]
const LAST: Del[] = [FORSTE_DEL, ...SISTE_DELER]
const STANDARDREKKE = DELER.filter((del) => !LAST.includes(del))

// Delene som er endret i utkastet, og nøkkelen som sier om utkastet hos Medusa er det samme.
const endredeDeler = (lagret: Bondesideinnhold, utkast: Bondesideinnhold) =>
  LAGRBARE.filter((del) => JSON.stringify(utkast[del]) !== JSON.stringify(lagret[del]))
const utkastnokkel = (lagret: Bondesideinnhold, utkast: Bondesideinnhold) =>
  JSON.stringify(endredeDeler(lagret, utkast).map((del) => [del, utkast[del]]))

const MOBIL = "(max-width: 900px)"
const lyttMobil = (endret: () => void) => {
  const mq = window.matchMedia(MOBIL)
  mq.addEventListener("change", endret)
  return () => mq.removeEventListener("change", endret)
}

// folgere: hvor mange som følger henne, vist ved adressen. Null når tallet ikke kunne hentes.
type Props = { start: MinSide; bonde: MinBonde; adresse: string; folgere: number | null }

export default function Sideredigering({ start, bonde, adresse, folgere }: Props) {
  const t = useTranslations("admin.siden")
  const tf = useTranslations("admin.folgere")
  const format = useFormatter()
  const bildefeil = useBildefeil()
  const mobil = useSyncExternalStore(lyttMobil, () => window.matchMedia(MOBIL).matches, () => false)

  const [lagret, settLagret] = useState(start.side)
  const [utkast, settUtkast] = useState<Bondesideinnhold>(() => ({ ...(start.utkast ?? start.side), deler: start.side.deler }))
  const [hendelser, settHendelser] = useState(start.hendelser)
  const [gardsbilder, settGardsbilder] = useState(start.gardsbilder)
  const [kort, settKort] = useState(() => new Map(start.blomstene.map((b) => [b.id, b])))
  const [bildeutkast, settBildeutkast] = useState<Bildeutkast>({})
  const [skjerUlagret, settSkjerUlagret] = useState(false)
  const [opplastet, settOpplastet] = useState<string[]>([])
  const [aktiv, settAktiv] = useState<Aktiv | null>(null)
  const [versjon, settVersjon] = useState(0)
  const [visning, settVisning] = useState<"data" | "mobil">("data")
  const [forhandApen, settForhandApen] = useState(false)
  const [venter, settVenter] = useState(false)
  const [melding, settMelding] = useState<{ tekst: string; angre?: () => void; nr: number } | null>(null)
  const [sporsmal, settSporsmal] = useState<{ tittel: string; tekst: string; ja: string; svar: (ja: boolean) => void } | null>(
    null
  )
  const [vistKommer, settVistKommer] = useState<{ id: Kommende; nr: number } | null>(null)
  const [niva, settNiva] = useState<Sideniva>(start.niva)
  // Det hun trykket på da Pro-boksen ble åpnet. undefined: boksen er lukket.
  const [proHva, settProHva] = useState<string | null | undefined>(undefined)
  const forhand = useRef<Forhand>(null)
  const venstre = useRef<HTMLDivElement>(null)
  const listeRull = useRef(0)
  const sistSendt = useRef(utkastnokkel(start.side, utkast))
  const sporreboks = useRef<HTMLDialogElement>(null)
  const meldingTid = useRef<ReturnType<typeof setTimeout>>(undefined)

  const navn = useCallback(
    (del: Aktiv) => (del === "tilbud" ? t("del.tilbud.navn", { merke: bonde.merke }) : t(`del.${del}.navn`)),
    [t, bonde.merke]
  )

  // ---------- BESKJEDEN og SPØRREBOKSEN ----------
  const beskjed = useCallback((tekst: string, angre?: () => void) => {
    clearTimeout(meldingTid.current)
    settMelding({ tekst, angre, nr: Date.now() })
    meldingTid.current = setTimeout(() => settMelding(null), angre ? 7000 : 4500)
  }, [])
  const spor = useCallback((tittel: string, tekst: string, ja: string) => {
    const { promise, resolve } = Promise.withResolvers<boolean>()
    settSporsmal({ tittel, tekst, ja, svar: resolve })
    return promise
  }, [])
  useEffect(() => {
    const boks = sporreboks.current
    if (sporsmal && boks && !boks.open) {
      boks.returnValue = ""
      boks.showModal()
    }
  }, [sporsmal])

  // Svaret fra Medusa er hele siden slik den står nå. Forhåndsvisningen lastes på nytt med den.
  const bruk = useCallback(
    (svar: Sidesvar): MinSide | null => {
      if ("feil" in svar) {
        beskjed(svar.feil)
        return null
      }
      const s = svar.side
      settLagret(s.side)
      settHendelser(s.hendelser)
      settGardsbilder(s.gardsbilder)
      settKort((k) => new Map([...k, ...s.blomstene.map((b): [string, Blomsterkort] => [b.id, b])]))
      settNiva(s.niva)
      settVersjon((v) => v + 1)
      return s
    },
    [beskjed]
  )

  // ---------- UTKASTET til forhåndsvisningen ----------
  useEffect(() => {
    const nokkel = utkastnokkel(lagret, utkast)
    if (nokkel === sistSendt.current) {
      return
    }
    const tid = setTimeout(async () => {
      sistSendt.current = nokkel
      const endret = endredeDeler(lagret, utkast)
      const svar = endret.length
        ? await lagreSideutkast(Object.fromEntries(endret.map((del) => [del, utkast[del]])))
        : await tomSideutkast()
      if ("feil" in svar) {
        sistSendt.current = ""
        beskjed(svar.feil)
        return
      }
      settVersjon((v) => v + 1)
    }, 600)
    return () => clearTimeout(tid)
  }, [lagret, utkast, beskjed])

  const ulagret = (id: Aktiv) =>
    erLagrbar(id)
      ? JSON.stringify(utkast[id]) !== JSON.stringify(lagret[id])
      : id === "bilder"
        ? Object.keys(bildeutkast).length > 0
        : id === "skjer" && skjerUlagret
  const noeUlagret = LAGRBARE.some(ulagret) || Object.keys(bildeutkast).length > 0

  // ---------- BILDENE hun kan velge mellom ----------
  const mine = useMemo(() => {
    const topp = utkast.topp
    const filer = [
      ...opplastet,
      ...gardsbilder.map((b) => b.fil),
      bonde.bilde,
      topp.bilde?.fil,
      topp.lapp?.fil,
      topp.bredt?.fil,
      ...topp.bilder3.map((b) => b.fil),
      utkast.om.bilde1?.fil,
      utkast.om.bilde2?.fil,
      ...utkast.tilbud.map((tb) => tb.bilde),
      ...hendelser.map((h) => h.bilde),
    ]
    return [...new Set(filer.filter((f): f is string => !!f))]
  }, [opplastet, gardsbilder, bonde.bilde, utkast.topp, utkast.om, utkast.tilbud, hendelser])

  const verktoy: Verktoy = useMemo(
    () => ({
      mine,
      spor,
      beskjed,
      lastOpp: async (fil: File) => {
        const svar = await lastOppBilde(fil, bildefeil)
        if ("feil" in svar) {
          beskjed(svar.feil)
          return null
        }
        settOpplastet((o) => [svar.url, ...o])
        return svar.url
      },
    }),
    [mine, spor, beskjed, bildefeil]
  )

  // ---------- RADENE i lista ----------
  const deler = lagret.deler
  const album = [...new Set(gardsbilder.map((b) => b.album).filter(Boolean))]
  const idag = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" })
  const kommende = hendelser
    .map((h) => nesteGang(h, idag))
    .filter((dato): dato is string => !!dato)
    .sort()
  const u = utkast
  const TOM: Partial<Record<Del, boolean>> = {
    tilbud: !u.tilbud.some((tb) => tb.pa),
    bilder: gardsbilder.length === 0,
    blomstene: u.blomstene.length === 0,
    sesongen: !u.sesongen.some((s) => s.mnd.some(Boolean)),
    om: !u.om.sitat.trim() && !u.om.tekst.trim(),
    besok: u.besok.steder.length === 0,
  }
  const maneder = u.sesongen.flatMap((s) => s.mnd.flatMap((pa, i) => (pa ? [i] : [])))
  const mndnavn = (i: number) => format.dateTime(new Date(2026, i, 15), { month: "long" })
  const status = (del: Del): string => {
    switch (del) {
      case "topp":
        return t("status.topp", {
          antall: ["dropp", "skjer", "besok", "blomstene", ...album.map((a) => `album:${a}`)].filter(
            (k) => u.topp.snarveier[k] !== false
          ).length,
        })
      case "tilbud":
        return t("status.tilbud", { antall: u.tilbud.filter((tb) => tb.pa).length })
      case "bilder":
        return t("status.bilder", { antall: gardsbilder.length, album: album.length })
      case "skjer":
        return kommende.length
          ? t("status.skjer", {
              antall: kommende.length,
              dato: format.dateTime(new Date(`${kommende[0]}T00:00`), { day: "numeric", month: "long" }),
            })
          : t("status.skjerIngen")
      case "dropp":
        return t("status.dropp", { antall: bonde.dropp.length })
      case "blomstene":
        return t("status.blomstene", { antall: u.blomstene.length })
      case "sesongen":
        return maneder.length
          ? t("status.sesongen", {
              antall: u.sesongen.filter((s) => s.mnd.some(Boolean)).length,
              fra: mndnavn(Math.min(...maneder)),
              til: mndnavn(Math.max(...maneder)),
            })
          : t("status.sesongenIngen")
      case "om":
        return stor(
          [
            u.om.sitat.trim() && t("status.sitat"),
            u.om.tekst.trim() && t("status.tekst"),
            t("status.fakta", { antall: u.om.fakta.filter((f) => f.verdi.trim()).length }),
          ]
            .filter(Boolean)
            .join(", ")
        )
      case "besok":
        return t("status.besok", { antall: u.besok.steder.length, adresse: u.besok.adresse })
      case "kontakt":
        return [
          t("status.kontakt", { antall: u.kontakt.emner.filter((e) => e.pa).length }),
          u.kontakt.vis_telefon && t("status.telefon"),
          u.kontakt.vis_epost && t("status.epost"),
        ]
          .filter(Boolean)
          .join(", ")
      case "sporsmal":
        return t("status.sporsmal", { antall: u.sporsmal.egne.length })
      default:
        return t(`status.${del}`)
    }
  }
  // Uten Pro står Pro-delene ikke på siden, og de er låst i lista.
  const proLast = !niva.tilganger.pro_deler
  const proDeler: readonly Del[] = PRO_DELER
  const rader = Object.fromEntries(
    DELER.map((del): [Del, Rad] => {
      const tom = !!TOM[del]
      const s = status(del)
      return [
        del,
        {
          status:
            proLast && proDeler.includes(del)
              ? t("status.pro")
              : deler.skjult.includes(del)
                ? t("status.skjult", { status: s })
                : tom
                  ? t("status.tom")
                  : s,
          tom,
          ulagret: ulagret(del),
        },
      ]
    })
  ) as Record<Del, Rad>

  // ---------- FORHÅNDSVISNINGEN ----------
  const seDel = (del: Del, ramm = true) => {
    if (!deler.skjult.includes(del)) {
      forhand.current?.se(del, ramm)
    }
  }

  // ---------- BRYTERE OG REKKEFØLGE: lagres med en gang, og kan angres ----------
  const lagreRekke = async (ny: Sidedeler, forrige: Sidedeler, tekst: string, kanAngre: boolean) => {
    settLagret((l) => ({ ...l, deler: ny }))
    const svar = await lagreDeler(ny)
    if ("feil" in svar) {
      settLagret((l) => ({ ...l, deler: forrige }))
      beskjed(svar.feil)
      return
    }
    bruk(svar)
    beskjed(tekst, kanAngre ? () => lagreRekke(forrige, ny, t("beskjed.angret"), false) : undefined)
  }
  const veksle = (del: Del) => {
    const vis = deler.skjult.includes(del)
    const ny = { ...deler, skjult: vis ? deler.skjult.filter((d) => d !== del) : [...deler.skjult, del] }
    lagreRekke(ny, deler, vis ? t("beskjed.vist", { del: navn(del) }) : t("beskjed.skjult", { del: navn(del) }), true)
  }
  const midt = deler.rekkefolge.filter((del) => !LAST.includes(del))
  const flytt = (del: Del, til: number) => {
    const nyMidt = flyttI(midt, midt.indexOf(del), til)
    const ny = { ...deler, rekkefolge: [FORSTE_DEL, ...nyMidt, ...SISTE_DELER] }
    lagreRekke(ny, deler, t("beskjed.flyttet", { del: navn(del), plass: til + 2, antall: DELER.length }), true)
  }
  const tilbakestill = () => {
    if (midt.join() === STANDARDREKKE.join()) {
      beskjed(t("beskjed.alleredeStandard"))
      return
    }
    lagreRekke({ ...deler, rekkefolge: [...DELER] }, deler, t("beskjed.tilbakestilt"), true)
  }

  // ---------- REDIGERINGEN av én del ----------
  const apne = (id: Aktiv) => {
    listeRull.current = venstre.current?.scrollTop ?? 0
    settAktiv(id)
    seDel(id === "utseende" ? "topp" : id)
  }
  useEffect(() => {
    if (!aktiv) {
      return
    }
    if (venstre.current && !mobil) {
      venstre.current.scrollTop = 0
    }
    document.getElementById("siden-redtittel")?.focus()
  }, [aktiv, mobil])

  const forkast = (id: Aktiv) => {
    if (erLagrbar(id)) {
      settUtkast((x) => ({ ...x, [id]: lagret[id] }))
    }
    if (id === "bilder") {
      settBildeutkast({})
    }
  }
  const lukk = async () => {
    if (!aktiv) {
      return
    }
    if (ulagret(aktiv)) {
      if (!(await spor(t("forkast.tittel"), t("forkast.tekst", { del: navn(aktiv) }), t("forkast.ja")))) {
        return false
      }
      forkast(aktiv)
    }
    const id = aktiv
    settAktiv(null)
    settSkjerUlagret(false)
    requestAnimationFrame(() => {
      if (venstre.current) {
        venstre.current.scrollTop = listeRull.current
      }
      const knapp =
        id === "utseende"
          ? document.getElementById("siden-utseendekort")
          : document.querySelector<HTMLElement>(`.deler [data-id="${id}"] .delknapp`)
      knapp?.focus()
    })
    return true
  }

  const lagre = async () => {
    if (!aktiv) {
      return
    }
    settVenter(true)
    if (aktiv === "bilder") {
      for (const [id, endring] of Object.entries(bildeutkast)) {
        const side = bruk(await lagreGardsbilde(id, endring))
        if (!side) {
          settVenter(false)
          return
        }
        settBildeutkast((b) => {
          const rest = { ...b }
          delete rest[id]
          return rest
        })
      }
    } else if (erLagrbar(aktiv)) {
      const del = aktiv
      const side = bruk(await lagreDel(del, utkast[del]))
      if (!side) {
        settVenter(false)
        return
      }
      // Medusa kan ha ryddet i det hun skrev. Utkastet får det som ble lagret, og Medusa har allerede tatt delen ut av
      // utkastet sitt, så det trengs ikke sendes på nytt.
      const nyttUtkast = { ...utkast, [del]: side.side[del] }
      settUtkast(nyttUtkast)
      sistSendt.current = utkastnokkel(side.side, nyttUtkast)
    }
    settVenter(false)
    beskjed(t("beskjed.lagret"))
  }

  const angre = () => {
    if (aktiv) {
      forkast(aktiv)
      beskjed(t("beskjed.forkastet"))
    }
  }

  const visKommer = async (id: Kommende) => {
    if ((await lukk()) !== false) {
      settVistKommer({ id, nr: Date.now() })
    }
  }

  // Escape: lukker forhåndsvisningen på mobil, så redigeringen. Menyen i lista lukker seg selv først.
  useEffect(() => {
    const escape = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || sporreboks.current?.open) {
        return
      }
      if (forhandApen) {
        settForhandApen(false)
        document.getElementById("siden-forhandsvis")?.focus()
        return
      }
      if (aktiv && !(ev.target as HTMLElement).closest("input, textarea, select")) {
        lukk()
      }
    }
    document.addEventListener("keydown", escape)
    return () => document.removeEventListener("keydown", escape)
  })

  // På mobil ruller ikke siden bak redigeringen eller forhåndsvisningen.
  useEffect(() => {
    document.body.classList.toggle("laast-rulling", mobil && (forhandApen || !!aktiv))
    return () => document.body.classList.remove("laast-rulling")
  }, [mobil, forhandApen, aktiv])

  const sett = <D extends Lagringsdel>(del: D) => (verdi: Bondesideinnhold[D]) => settUtkast((x) => ({ ...x, [del]: verdi }))
  const blomsterkort = useMemo(
    () => u.blomstene.map((id) => kort.get(id)).filter((b): b is Blomsterkort => !!b),
    [u.blomstene, kort]
  )
  const leggTilKort = useCallback(
    // Kortene fra Medusa vet om sorten er i et dropp. De fra søket legges bare til når de mangler.
    (nye: Blomsterkort[]) =>
      settKort((k) => (nye.every((b) => k.has(b.id)) ? k : new Map([...nye.map((b): [string, Blomsterkort] => [b.id, b]), ...k]))),
    []
  )

  const redigering = () => {
    switch (aktiv) {
      case "utseende":
        return (
          <RedigerUtseende
            verdi={u.utseende}
            sett={sett("utseende")}
            merke={bonde.merke}
            egneFarger={niva.tilganger.egne_farger}
            oppgrader={() => settProHva(t("pro.egneFarger"))}
          />
        )
      case "topp":
        return <RedigerTopp verdi={u.topp} sett={sett("topp")} merke={bonde.merke} album={album} />
      case "tilbud":
        return <RedigerTilbud verdi={u.tilbud} sett={sett("tilbud")} visKommer={visKommer} />
      case "bilder":
        return (
          <RedigerBilder bilder={gardsbilder} utkast={bildeutkast} settUtkast={settBildeutkast} bruk={bruk} mobil={mobil} />
        )
      case "skjer":
        return (
          <RedigerSkjer
            handle={bonde.handle}
            hendelser={hendelser}
            dropp={bonde.dropp}
            sted={u.topp.sted || bonde.sted}
            bruk={bruk}
            settUlagret={settSkjerUlagret}
          />
        )
      case "dropp":
        return <LesDropp dropp={bonde.dropp} />
      case "blomstene":
        return <RedigerBlomstene verdi={u.blomstene} sett={sett("blomstene")} kort={kort} leggTil={leggTilKort} />
      case "sesongen":
        return <RedigerSesongen verdi={u.sesongen} sett={sett("sesongen")} blomstene={blomsterkort} />
      case "om":
        return <RedigerOm verdi={u.om} sett={sett("om")} />
      case "besok":
        return (
          <RedigerBesok
            verdi={u.besok}
            sett={sett("besok")}
            sted={u.topp.sted || bonde.sted}
            lagret={lagret.besok.adresse}
          />
        )
      case "omtaler":
        return <LesOmtaler />
      case "kontakt":
        return <RedigerKontakt verdi={u.kontakt} sett={sett("kontakt")} telefon={bonde.telefon} epost={bonde.epost} />
      case "sporsmal":
        return <RedigerSporsmal verdi={u.sporsmal} sett={sett("sporsmal")} merke={bonde.merke} />
      case "folg":
        return <LesFolg adresse={adresse} />
      case "selger":
        return <LesSelger bonde={bonde} />
      default:
        return null
    }
  }

  const proveStil = {
    "--pbunn": u.utseende.farger.bunn,
    "--ptittel": u.utseende.farger.tittel,
    "--pfont": SKRIFTVARIABEL[u.utseende.skrift],
  } as CSSProperties
  const aktivUlagret = aktiv ? ulagret(aktiv) : false
  const lasGrunn = aktiv && aktiv !== "utseende" && LAST.includes(aktiv) ? ` ${t(`las.${aktiv}`)}.` : ""

  return (
    <VerktoyKontekst.Provider value={verktoy}>
      <div className="siden">
        <div className="arbeid">
          <div className="venstre" ref={venstre}>
            <div className="listevisning">
              <div className="sidetopp">
                <h1>{t("tittel")}</h1>
                <p className="sideingress">{t("ingress")}</p>
                <Kopier adresse={adresse} />
                {folgere !== null && <p className="folgertall">{tf("antall", { antall: folgere })}</p>}
                <p className="planlinje">
                  {niva.niva === "gratis" ? (
                    <>
                      <span>{t("pro.gratis")}</span>
                      <Link className="lenke" href="/admin/abonnement">
                        {t("pro.seHva")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="promerke">{niva.niva === "premium" ? "Premium" : "Pro"}</span>
                      <span>
                        {niva.provetid_til
                          ? t("pro.harProve", {
                              dato: format.dateTime(new Date(niva.provetid_til), { day: "numeric", month: "long" }),
                            })
                          : t("pro.har", { niva: niva.niva })}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="listehode">
                <h2>{t("utseende.tittel")}</h2>
              </div>
              <button
                type="button"
                className="utseendekort"
                id="siden-utseendekort"
                aria-describedby="siden-utseendestatus"
                onClick={() => apne("utseende")}
              >
                <span className="prove" style={proveStil} aria-hidden="true">
                  <b>Aa</b>
                </span>
                <span className="tekst">
                  <b>{navn("utseende")}</b>
                  <span className="status" id="siden-utseendestatus">
                    {u.utseende.tema === "egen" ? t("utseende.egne") : t(`utseende.tema.${u.utseende.tema}`)} ·{" "}
                    {t(`utseende.skrifter.${u.utseende.skrift}`)} ({SKRIFTNAVN[u.utseende.skrift]})
                  </span>
                  {ulagret("utseende") ? <span className="ulagret">{t("ulagret")}</span> : null}
                </span>
                <span className="endre" aria-hidden="true">
                  {t("endre")}
                </span>
              </button>

              <div className="listehode">
                <h2 id="siden-delertittel">{t("liste.tittel")}</h2>
                <p>{t("liste.dra")}</p>
              </div>
              <Deleliste
                deler={deler}
                rader={rader}
                navn={navn}
                proDeler={proDeler}
                proLast={proLast}
                oppgrader={(del) => settProHva(navn(del))}
                aktiv={aktiv}
                mobil={mobil}
                apne={apne}
                veksle={veksle}
                flytt={flytt}
                se={(del) => {
                  if (mobil) {
                    settForhandApen(true)
                  }
                  seDel(del)
                }}
              />
              <div className="listebunn">
                <button type="button" className="lenkeknapp" onClick={tilbakestill}>
                  {t("liste.tilbakestill")}
                </button>
              </div>
              <p className="forklaring">
                <b>{t("forklaring.tittel")}</b> {t("forklaring.tekst")}
              </p>

              <Kommer vist={vistKommer} start={start.onsker} />
            </div>

            {aktiv ? (
              <section className="redigerer" aria-labelledby="siden-redtittel">
                <div className="redtopp">
                  <button type="button" className="tilbakeknapp" onClick={lukk}>
                    <Ikon.tilbake />
                    {t("tilbake")}
                  </button>
                  {aktivUlagret ? <span className="ulagret">{t("ulagret")}</span> : null}
                </div>
                <div className="redtittel">
                  <h2 id="siden-redtittel" tabIndex={-1}>
                    {navn(aktiv)}
                  </h2>
                  <p>
                    {t(`del.${aktiv}.om`)}
                    {lasGrunn}
                  </p>
                </div>
                <div className="redinnhold">{redigering()}</div>
                {UTEN_LAGRE.includes(aktiv) ? null : (
                  <div className="redbunn">
                    <p>{t("redmerk")}</p>
                    <button type="button" className="knapp" onClick={lagre} disabled={!aktivUlagret || venter}>
                      {venter ? t("lagrer") : t("lagre")}
                    </button>
                    {aktivUlagret ? (
                      <button type="button" className="lenkeknapp" onClick={angre}>
                        {t("angre")}
                      </button>
                    ) : null}
                  </div>
                )}
              </section>
            ) : null}
          </div>

          <Forhandsvisning
            ref={forhand}
            handle={bonde.handle}
            adresse={adresse}
            versjon={versjon}
            visning={visning}
            settVisning={(v) => {
              settVisning(v)
              if (aktiv && aktiv !== "utseende") {
                setTimeout(() => seDel(aktiv, false), 60)
              }
            }}
            mobil={mobil}
            apen={forhandApen}
            lukk={() => {
              settForhandApen(false)
              document.getElementById("siden-forhandsvis")?.focus()
            }}
            ulagret={noeUlagret}
          />
        </div>

        <button
          type="button"
          className="forhandsvis"
          id="siden-forhandsvis"
          aria-controls="siden-hoyre"
          aria-expanded={forhandApen}
          onClick={() => {
            settForhandApen(true)
            if (aktiv && aktiv !== "utseende") {
              seDel(aktiv, false)
            }
          }}
        >
          <Ikon.oye />
          {t("forhandsvis")}
        </button>

        <div className={`beskjed${melding ? "" : " borte"}`} role="status" aria-live="polite">
          <span>{melding?.tekst}</span>
          {melding?.angre ? (
            <button
              type="button"
              onClick={() => {
                const gjor = melding.angre!
                settMelding(null)
                gjor()
              }}
            >
              {t("angreKort")}
            </button>
          ) : null}
        </div>

        <Proboks
          hva={proHva}
          niva={niva}
          lukk={() => settProHva(undefined)}
          fikkPro={(ny) => {
            settNiva(ny)
            settVersjon((v) => v + 1)
            beskjed(
              ny.provetid_til
                ? t("pro.fikkProve", {
                    dato: format.dateTime(new Date(ny.provetid_til), { day: "numeric", month: "long", year: "numeric" }),
                  })
                : t("pro.har", { niva: ny.niva })
            )
          }}
        />

        <dialog
          className="sporreboks"
          ref={sporreboks}
          aria-labelledby="siden-sportittel"
          aria-describedby="siden-sportekst"
          onClose={(e) => {
            sporsmal?.svar(e.currentTarget.returnValue === "ja")
            settSporsmal(null)
          }}
        >
          <form method="dialog">
            <h2 id="siden-sportittel">{sporsmal?.tittel}</h2>
            <p id="siden-sportekst">{sporsmal?.tekst}</p>
            <div className="knapperad">
              <button className="knapp" value="ja">
                {sporsmal?.ja}
              </button>
              <button className="knapp kontur" value="nei" autoFocus>
                {t("avbryt")}
              </button>
            </div>
          </form>
        </dialog>
      </div>
    </VerktoyKontekst.Provider>
  )
}
