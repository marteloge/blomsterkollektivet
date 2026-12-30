"use client"

import { foreslaSort, rettSortforslag } from "@lib/bk/bonde"
import {
  Artfakta,
  Fargegruppe,
  Forslagsbilde,
  Nyanse,
  Sortfakta,
  Sortforslag,
  Sortinnsending,
  Sortretting,
  Valgbarart,
} from "@lib/bk/typer"
import { NYANSENOKLER, NYANSER, nyanserFor } from "@modules/bk/bibliotek/tekster"
import { stor } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import {
  ChangeEvent,
  InputHTMLAttributes,
  KeyboardEvent,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react"
import { flushSync } from "react-dom"
import { Linje } from "./felter"
import { BILDETYPER, lastOppBilde, useBildefeil } from "./last-opp-bilde"
import { fargegrupperAv, somHovedfarge, taBortNyanse, veksleNyanse } from "./nyansevalg"
import Sokevalg from "./sokevalg"
import { BRUK, LEVETID, LYS } from "./tekster"

// SKJEMAET «LEGG TIL EN SORT», i en boks over siden (Marte 2026-12-19). Boksen åpnes fra søknaden og oppsettet,
// som selv er skjemaer, og et skjema kan ikke ligge i et annet. Feltene peker derfor på et skjema som ikke finnes
// (form-attributtet), så de hører ikke til det rundt: de sendes ikke med det, de stopper det ikke når de er tomme,
// og Enter i dem sender det ikke. Feltene kontrolleres i stedet ett og ett når hun trykker «Send forslaget».

// Adressene er små bokstaver, tall og bindestrek, så dette kan ikke være en art.
const NY_ART = "*ny"
const MAKS_BILDER = 10

// Det minste tallet må stå i fra-feltet. Medusa sjekker det også, men da må hun lete etter feltet selv.
const fraTil = (fakta: { hoyde_cm_min: number | null; hoyde_cm_max: number | null }) =>
  fakta.hoyde_cm_min === null || fakta.hoyde_cm_max === null || fakta.hoyde_cm_min <= fakta.hoyde_cm_max

const Utenfor = createContext("")

// Det skjemaet starter med når hun retter et forslag: verdien i hvert felt etter navnet, og valgene i avkrysningene.
type Start = { verdier: Record<string, string>; valgt: Record<string, string[]> }
const Startverdier = createContext<Start>({ verdier: {}, valgt: {} })

const somFelt = (verdi: string | number | null | undefined) => (verdi === null || verdi === undefined ? "" : String(verdi))

function startFra(retting: Sortretting): Start {
  const { sort, art } = retting
  return {
    verdier: {
      fullt_navn: sort.fullt_navn,
      serie: somFelt(sort.serie),
      farge: sort.farge,
      blomst_cm_min: somFelt(sort.blomst_cm_min),
      blomst_cm_max: somFelt(sort.blomst_cm_max),
      hoyde_cm_min: somFelt(sort.hoyde_cm_min),
      hoyde_cm_max: somFelt(sort.hoyde_cm_max),
      egenskaper: sort.egenskaper.join(", "),
      omtale: somFelt(sort.omtale),
      ...(art
        ? {
            art_navn: somFelt(art.navn),
            art_levetid: art.levetid,
            art_hoyde_cm_min: somFelt(art.hoyde_cm_min),
            art_hoyde_cm_max: somFelt(art.hoyde_cm_max),
            art_planteavstand_cm: somFelt(art.planteavstand_cm),
            art_blomstring_fra: somFelt(art.blomstring_fra),
            art_blomstring_til: somFelt(art.blomstring_til),
            art_herdighet: somFelt(art.herdighet),
            art_omtale: somFelt(art.omtale),
            art_dyrkerad: somFelt(art.dyrkerad),
          }
        : {}),
    },
    valgt: { art_bruk: art?.bruk ?? [], art_lys: art?.lys ?? [] },
  }
}

type Bildeutkast = {
  url: string
  rettighet: Forslagsbilde["rettighet"] | null
  kilde: string
  kreditering: string
  ki_generert: boolean
}

// Med «rett» er det et forslag administrator har bedt henne rette. Skjemaet starter med det hun sendte, arten kan
// ikke byttes, og det sendes på nytt i stedet for som et nytt forslag.
type Props = {
  arter: Valgbarart[]
  // Navnet hun søkte etter uten å finne. Står i navnefeltet fra start.
  navn?: string
  rett?: { forslag: Sortforslag; retting: Sortretting }
  ferdig: (forslag: Sortforslag, innsending: Sortinnsending) => void
  avbryt: () => void
}

export default function Sortforslagsskjema({ arter, navn = "", rett, ferdig, avbryt }: Props) {
  const start = rett ? startFra(rett.retting) : { verdier: {}, valgt: {} }
  // Retter hun et forslag fra før nyansene kom, starter hun fra fargegruppene: hver gruppe er selv en nyanse.
  const startnyanser = rett ? nyanserFor(rett.retting.sort) : []
  const [nyanser, settNyanser] = useState<Nyanse[]>(startnyanser)
  const ingen = useId()
  const serieliste = useId()
  const tittel = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const boks = useRef<HTMLFieldSetElement>(null)
  // Når hun retter et forslag med en ny art, er arten «ny» i skjemaet, men det latinske navnet står fast.
  const [art, settArt] = useState(rett ? (rett.retting.art ? NY_ART : rett.forslag.art) : "")
  // Det hun søkte etter da hun valgte «Arten finnes ikke i listen». Står i feltet for det latinske navnet fra start.
  const [artsok, settArtsok] = useState("")
  const [bilder, settBilder] = useState<Bildeutkast[]>(() =>
    (rett?.retting.bilder ?? []).map((bilde) => ({ ...bilde, kilde: bilde.kilde ?? "" }))
  )
  const [feil, settFeil] = useState<string | null>(null)
  const [bildefeil, settBildefeil] = useState<string | null>(null)
  const [laster, startLast] = useTransition()
  const [sender, startSend] = useTransition()
  const t = useTranslations("admin")
  const tf = useTranslations("admin.sortforslag")
  const bildetekst = useBildefeil()

  const serier = arter.find((a) => a.handle === art)?.serier ?? []

  // showModal legger boksen over alt annet og holder tastaturet inne i den. Lukkingen går gjennom «lukk» under,
  // og ikke gjennom close-hendelsen: den kommer også når React rydder opp, og da skal ikke siden rundt få beskjed.
  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) {
      element.showModal()
    }
    return () => element?.close()
  }, [])

  // Har hun fylt ut noe eller lastet opp bilder, spør vi før det blir borte.
  const lukk = () => {
    // Retter hun et forslag, er feltene fylt ut fra før. Da er det bare det hun har endret, som blir borte.
    const pabegynt =
      bilder.length !== (rett?.retting.bilder.length ?? 0) ||
      nyanser.join() !== startnyanser.join() ||
      Array.from(boks.current?.elements ?? []).some(
        (felt) =>
          (felt instanceof HTMLInputElement &&
            !["checkbox", "radio", "file"].includes(felt.type) &&
            felt.value !== (start.verdier[felt.name] ?? "") &&
            // Navnet vi selv satte inn fra søket, har hun ikke fylt ut.
            !(felt.name === "fullt_navn" && felt.value === navn)) ||
          (felt instanceof HTMLTextAreaElement && felt.value !== (start.verdier[felt.name] ?? ""))
      )
    if (!pabegynt || window.confirm(tf("lukkeSporsmal"))) {
      avbryt()
    }
  }

  const endreBilde = (i: number, endring: Partial<Bildeutkast>) =>
    settBilder((alle) => alle.map((bilde, j) => (j === i ? { ...bilde, ...endring } : bilde)))

  const velgBilder = (e: ChangeEvent<HTMLInputElement>) => {
    const filer = Array.from(e.target.files ?? [])
    e.target.value = ""
    if (filer.length === 0) {
      return
    }
    settBildefeil(null)
    startLast(async () => {
      // Ett og ett, så rekkefølgen blir den hun valgte dem i.
      for (const fil of filer.slice(0, MAKS_BILDER - bilder.length)) {
        const svar = await lastOppBilde(fil, bildetekst)
        if ("feil" in svar) {
          settBildefeil(filer.length > 1 ? tf("filfeil", { fil: fil.name, feil: svar.feil }) : svar.feil)
        } else {
          settBilder((alle) => [
            ...alle,
            { url: svar.url, rettighet: null, kilde: "", kreditering: "", ki_generert: false },
          ])
        }
      }
      if (bilder.length + filer.length > MAKS_BILDER) {
        settBildefeil(tf("maksBilder", { maks: MAKS_BILDER }))
      }
    })
  }

  const send = () => {
    const felter = boks.current?.elements
    if (!felter) {
      return
    }
    settFeil(null)
    if (!art) {
      settFeil(tf("feil.velgArt"))
      return
    }
    for (const felt of Array.from(felter)) {
      if (
        (felt instanceof HTMLInputElement || felt instanceof HTMLSelectElement || felt instanceof HTMLTextAreaElement) &&
        !felt.checkValidity()
      ) {
        // Et felt bak «Flere opplysninger» må vises før nettleseren kan peke på det.
        const detaljer = felt.closest("details")
        if (detaljer) {
          detaljer.open = true
        }
        felt.reportValidity()
        return
      }
    }

    const tekst = (navn: string) => {
      const felt = felter.namedItem(navn)
      return felt instanceof HTMLInputElement || felt instanceof HTMLSelectElement || felt instanceof HTMLTextAreaElement
        ? felt.value.trim()
        : ""
    }
    const tall = (navn: string) => (tekst(navn) ? Number(tekst(navn)) : null)
    const valgte = <T extends string>(navn: string, valg: T[]) => {
      const pa = new Set(
        Array.from(felter)
          .filter((felt): felt is HTMLInputElement => felt instanceof HTMLInputElement && felt.name === navn && felt.checked)
          .map((felt) => felt.value)
      )
      return valg.filter((verdi) => pa.has(verdi))
    }

    const sort: Sortfakta = {
      fullt_navn: tekst("fullt_navn"),
      serie: tekst("serie") || null,
      farge: tekst("farge"),
      // Fargegruppene sendes også, så skjemaet virker mot en Medusa fra før nyansene kom.
      fargegrupper: fargegrupperAv(nyanser, (nyanse) => NYANSER[nyanse].gruppe),
      nyanser,
      blomst_cm_min: tall("blomst_cm_min"),
      blomst_cm_max: tall("blomst_cm_max"),
      hoyde_cm_min: tall("hoyde_cm_min"),
      hoyde_cm_max: tall("hoyde_cm_max"),
      egenskaper: tekst("egenskaper")
        .split(",")
        .map((del) => del.trim())
        .filter(Boolean),
      omtale: tekst("omtale") || null,
    }
    if (nyanser.length === 0) {
      settFeil(tf("feil.nyanse"))
      return
    }
    if (sort.egenskaper.length > 12 || sort.egenskaper.some((egenskap) => egenskap.length > 40)) {
      settFeil(tf("feil.egenskaper"))
      return
    }
    if (
      sort.blomst_cm_min !== null &&
      sort.blomst_cm_max !== null &&
      sort.blomst_cm_min > sort.blomst_cm_max
    ) {
      settFeil(tf("feil.blomst"))
      return
    }
    if (!fraTil(sort)) {
      settFeil(tf("feil.hoydeSort"))
      return
    }

    let ny_art: Artfakta | undefined
    if (art === NY_ART) {
      const levetid = LEVETID.find((verdi) => verdi === tekst("art_levetid"))
      if (!levetid) {
        settFeil(tf("feil.levetid"))
        return
      }
      ny_art = {
        // Når hun retter, står det latinske navnet fast og sendes ikke.
        latinsk_navn: rett ? rett.forslag.artsnavn : tekst("art_latinsk_navn"),
        navn: tekst("art_navn") || null,
        levetid,
        bruk: valgte("art_bruk", BRUK),
        lys: valgte("art_lys", LYS),
        hoyde_cm_min: tall("art_hoyde_cm_min"),
        hoyde_cm_max: tall("art_hoyde_cm_max"),
        planteavstand_cm: tall("art_planteavstand_cm"),
        blomstring_fra: tall("art_blomstring_fra"),
        blomstring_til: tall("art_blomstring_til"),
        herdighet: tekst("art_herdighet") || null,
        omtale: tekst("art_omtale") || null,
        dyrkerad: tekst("art_dyrkerad") || null,
      }
      if (!fraTil(ny_art)) {
        settFeil(tf("feil.hoydeArt"))
        return
      }
    }

    if (bilder.length === 0) {
      settFeil(tf("minstEttBilde"))
      return
    }
    const ferdigeBilder: Forslagsbilde[] = []
    for (const bilde of bilder) {
      if (!bilde.rettighet) {
        settFeil(tf("feil.rettighet"))
        return
      }
      ferdigeBilder.push({
        url: bilde.url,
        rettighet: bilde.rettighet,
        kilde: bilde.rettighet === "tillatelse" ? bilde.kilde.trim() : null,
        kreditering: bilde.kreditering.trim(),
        ki_generert: bilde.ki_generert,
      })
    }

    const innsending: Sortinnsending = { ...(ny_art ? { ny_art } : { art }), sort, bilder: ferdigeBilder }
    startSend(async () => {
      let artfakta: Sortretting["art"] = null
      if (ny_art) {
        const { latinsk_navn: _latinsk, ...resten } = ny_art
        artfakta = resten
      }
      const svar = rett
        ? await rettSortforslag(rett.forslag.id, { sort, art: artfakta, bilder: ferdigeBilder })
        : await foreslaSort(innsending)
      if ("feil" in svar) {
        settFeil(svar.feil)
      } else {
        ferdig(svar.forslag, innsending)
      }
    })
  }

  // Enter i et felt skal ikke gjøre noe her. I tekstområdene er det linjeskift.
  const ikkeEnter = (e: KeyboardEvent) => {
    if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
      e.preventDefault()
    }
  }

  return (
    <Utenfor.Provider value={ingen}>
      <Startverdier.Provider value={start}>
      <dialog
        ref={dialog}
        className="bonde-dialog"
        aria-labelledby={tittel}
        onKeyDown={ikkeEnter}
        onCancel={(e) => {
          // Escape. Nettleseren ville lukket boksen uten å spørre.
          e.preventDefault()
          lukk()
        }}
      >
        <header className="bonde-dialoghode">
          <h2 id={tittel}>{rett ? tf("rettTittel") : tf("tittel")}</h2>
          <button type="button" className="bonde-lukk" aria-label={tf("lukk")} disabled={sender} onClick={lukk}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 4l12 12M16 4 4 16" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {/* Rullingen ligger på en egen ramme. Et fieldset lar seg ikke krympe og rulle i alle nettlesere. */}
        <div className="bonde-dialogkropp">
        <fieldset ref={boks} className="bonde-forslag">
        <p>{rett ? tf("rettIngress") : tf("ingress")}</p>
        {rett?.forslag.merknad && (
          <div className="bonde-beskjed" role="note">
            <strong>{tf("beskjed")}</strong>
            <p>{rett.forslag.merknad}</p>
          </div>
        )}

        {rett ? (
          <fieldset className="bonde-forslagsdel">
            <legend>{tf("planten")}</legend>
            <p>
              {tf("art")}: <i lang="la">{rett.forslag.artsnavn}</i>
            </p>
            <small className="bonde-hjelp">{tf("artenStarFast")}</small>
          </fieldset>
        ) : (
        <fieldset className="bonde-forslagsdel">
          <legend>{tf("planten")}</legend>
          <Sokevalg
            tittel={tf("art")}
            hjelp={tf("artHjelp")}
            plassholder={tf("artPlassholder")}
            form={ingen}
            valg={arter.map((a) => ({
              verdi: a.handle,
              tekst: a.navn ? `${a.navn} (${a.latinsk_navn})` : a.latinsk_navn,
              under: a.status === "foreslatt" ? tf("artVenter") : undefined,
            }))}
            annet={{ verdi: NY_ART, tekst: tf("artFinnesIkke") }}
            verdi={art}
            velg={(verdi, sokt) => {
              settArt(verdi)
              settFeil(null)
              if (verdi === NY_ART) {
                settArtsok(sokt)
              }
            }}
          />
        </fieldset>
        )}

        {art === NY_ART && (
          <fieldset className="bonde-forslagsdel">
            <legend>{tf("nyArt")}</legend>
            <div className="konto-rad">
              {!rett && (
                <Felt
                  tittel={tf("latinskNavn")}
                  name="art_latinsk_navn"
                  required
                  minLength={3}
                  maxLength={80}
                  defaultValue={artsok}
                  placeholder="Scabiosa atropurpurea"
                />
              )}
              <Felt tittel={tf("norskNavn")} name="art_navn" maxLength={80} placeholder={tf("norskNavnPlassholder")} />
            </div>
            <Linje tittel={tf("levetid")}>
              <select form={ingen} name="art_levetid" required defaultValue={start.verdier.art_levetid ?? ""}>
                <option value="" disabled>
                  {tf("velgLevetid")}
                </option>
                {LEVETID.map((verdi) => (
                  <option key={verdi} value={verdi}>
                    {t(`levetid.${verdi}`)}
                  </option>
                ))}
              </select>
            </Linje>
            <details className="bonde-detaljer">
              <summary>{tf("flereOmArten")}</summary>
              <div className="bonde-felter">
                <Avkrysninger tittel={tf("bruk")} name="art_bruk" valg={BRUK} ord={(verdi) => t(`bruk.${verdi}`)} />
                <Avkrysninger tittel={tf("lys")} name="art_lys" valg={LYS} ord={(verdi) => t(`lys.${verdi}`)} />
                <div className="konto-rad">
                  <Cm tittel={tf("hoydeFra")} name="art_hoyde_cm_min" />
                  <Cm tittel={tf("hoydeTil")} name="art_hoyde_cm_max" />
                </div>
                <Cm tittel={tf("planteavstand")} name="art_planteavstand_cm" />
                <div className="konto-rad">
                  <Maned tittel={tf("blomstrerFra")} name="art_blomstring_fra" />
                  <Maned tittel={tf("blomstrerTil")} name="art_blomstring_til" />
                </div>
                <Felt tittel={tf("herdighet")} name="art_herdighet" maxLength={10} hjelp={tf("herdighetHjelp")} />
                <Tekst tittel={tf("artOmtale")} name="art_omtale" />
                <Tekst tittel={tf("dyrkerad")} name="art_dyrkerad" />
              </div>
            </details>
          </fieldset>
        )}

        <fieldset className="bonde-forslagsdel">
          <legend>{tf("sorten")}</legend>
          <div className="konto-rad">
            <Felt
              tittel={tf("sortnavn")}
              name="fullt_navn"
              required
              minLength={2}
              maxLength={80}
              defaultValue={navn}
              placeholder="Banana Scoop"
              hjelp={tf("sortnavnHjelp")}
            />
            <Felt tittel={tf("farge")} name="farge" required maxLength={60} placeholder={tf("fargePlassholder")} />
          </div>
          <Nyansevalg valgte={nyanser} endre={settNyanser} />
          <details className="bonde-detaljer">
            <summary>{tf("flereOmSorten")}</summary>
            <div className="bonde-felter">
              <Felt tittel={tf("serie")} name="serie" maxLength={60} list={serieliste} placeholder="Scoop" />
              <datalist id={serieliste}>
                {serier.map((serie) => (
                  <option key={serie} value={serie} />
                ))}
              </datalist>
              <div className="konto-rad">
                <Cm tittel={tf("blomstFra")} name="blomst_cm_min" />
                <Cm tittel={tf("blomstTil")} name="blomst_cm_max" />
              </div>
              <div className="konto-rad">
                <Cm tittel={tf("hoydeFra")} name="hoyde_cm_min" />
                <Cm tittel={tf("hoydeTil")} name="hoyde_cm_max" />
              </div>
              <small className="bonde-hjelp">{tf("hoydeHjelp")}</small>
              <Felt tittel={tf("egenskaper")} name="egenskaper" maxLength={300} hjelp={tf("egenskaperHjelp")} />
              <Tekst tittel={tf("sortOmtale")} name="omtale" maks={1000} />
            </div>
          </details>
        </fieldset>

        <fieldset className="bonde-forslagsdel">
          <legend>{tf("bilder")}</legend>
          <p>{tf("minstEttBilde")}</p>
          <ul className="bonde-forslagsbilder">
            {bilder.map((bilde, i) => (
              <li key={bilde.url} className="bonde-forslagsbilde">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bilde.url} alt={tf("bildeAlt", { nummer: i + 1 })} />
                <div className="bonde-felter">
                  <fieldset className="bonde-valg">
                    <legend>{tf("rettigheter")}</legend>
                    <label className="bonde-avkryss">
                      <input
                        form={ingen}
                        type="radio"
                        name={`rettighet-${i}`}
                        required
                        checked={bilde.rettighet === "eget"}
                        onChange={() => endreBilde(i, { rettighet: "eget" })}
                      />
                      {tf("eget")}
                    </label>
                    <label className="bonde-avkryss">
                      <input
                        form={ingen}
                        type="radio"
                        name={`rettighet-${i}`}
                        required
                        checked={bilde.rettighet === "tillatelse"}
                        onChange={() => endreBilde(i, { rettighet: "tillatelse" })}
                      />
                      {tf("tillatelse")}
                    </label>
                  </fieldset>
                  {bilde.rettighet === "tillatelse" && (
                    <Linje tittel={tf("kilde")}>
                      <input
                        form={ingen}
                        required
                        maxLength={200}
                        value={bilde.kilde}
                        onChange={(e) => endreBilde(i, { kilde: e.target.value })}
                      />
                    </Linje>
                  )}
                  <Linje tittel={tf("kreditering")}>
                    <input
                      form={ingen}
                      required
                      maxLength={80}
                      value={bilde.kreditering}
                      onChange={(e) => endreBilde(i, { kreditering: e.target.value })}
                    />
                  </Linje>
                  <div className="bonde-radvalg">
                    <label className="bonde-avkryss">
                      <input
                        form={ingen}
                        type="checkbox"
                        checked={bilde.ki_generert}
                        onChange={(e) => endreBilde(i, { ki_generert: e.target.checked })}
                      />
                      {tf("ki")}
                    </label>
                    <button
                      type="button"
                      className="bonde-tekstknapp"
                      onClick={() => settBilder((alle) => alle.filter((_, j) => j !== i))}
                    >
                      {tf("taBortBildet")}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {/* Filfeltet dekker hele flaten, så bildene kan både slippes på den og velges ved å trykke. */}
          <label className="bonde-slipp">
            <input
              form={ingen}
              type="file"
              multiple
              accept={BILDETYPER.join(",")}
              disabled={laster || bilder.length >= MAKS_BILDER}
              onChange={velgBilder}
            />
            <strong>{bilder.length ? tf("flereBilder") : tf("velgBilder")}</strong>
            <small>{tf("slipp")}</small>
          </label>
          {laster && <p role="status">{tf("lasterBildene")}</p>}
          {bildefeil && (
            <p className="konto-feil" role="alert">
              {bildefeil}
            </p>
          )}
        </fieldset>

        </fieldset>
        </div>

        <footer className="bonde-dialogbunn">
          {feil && (
            <p className="konto-feil" role="alert">
              {feil}
            </p>
          )}
          <div className="bonde-knapper">
            <button type="button" className="knapp" disabled={sender || laster} onClick={send}>
              {rett ? tf("rettSend") : tf("send")}
            </button>
            <button type="button" className="knapp konto-kontur" disabled={sender} onClick={lukk}>
              {tf("avbryt")}
            </button>
          </div>
        </footer>
      </dialog>
      </Startverdier.Provider>
    </Utenfor.Provider>
  )
}

function Felt({
  tittel,
  hjelp,
  ...felt
}: { tittel: string; hjelp?: string; name: string } & InputHTMLAttributes<HTMLInputElement>) {
  const ingen = useContext(Utenfor)
  const start = useContext(Startverdier)
  return (
    <Linje tittel={tittel} hjelp={hjelp}>
      <input form={ingen} {...felt} defaultValue={start.verdier[felt.name] ?? felt.defaultValue} />
    </Linje>
  )
}

function Cm(props: { tittel: string; name: string }) {
  return <Felt tittel={props.tittel} name={props.name} type="number" inputMode="numeric" min={1} max={1000} step={1} />
}

function Tekst(props: { tittel: string; name: string; maks?: number }) {
  const ingen = useContext(Utenfor)
  const start = useContext(Startverdier)
  return (
    <Linje tittel={props.tittel}>
      <textarea
        form={ingen}
        name={props.name}
        rows={3}
        maxLength={props.maks ?? 2000}
        defaultValue={start.verdier[props.name]}
      />
    </Linje>
  )
}

// Månedene fra formatereren, med stor forbokstav slik de står i en liste.
const MANEDER = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2026, i, 15)))

function Maned(props: { tittel: string; name: string }) {
  const ingen = useContext(Utenfor)
  const start = useContext(Startverdier)
  const t = useTranslations("admin.sortforslag")
  const format = useFormatter()
  return (
    <Linje tittel={props.tittel}>
      <select form={ingen} name={props.name} defaultValue={start.verdier[props.name] ?? ""}>
        <option value="">{t("ikkeValgt")}</option>
        {MANEDER.map((maned, i) => (
          <option key={i} value={i + 1}>
            {stor(format.dateTime(maned, { month: "long" }))}
          </option>
        ))}
      </select>
    </Linje>
  )
}

// Valgene står som piller som fylles når de er valgt.
function Avkrysninger<T extends string>(props: {
  tittel: string
  name: string
  valg: T[]
  ord: (verdi: T) => string
  hjelp?: string
}) {
  const ingen = useContext(Utenfor)
  const start = useContext(Startverdier)
  return (
    <fieldset className="bonde-valg">
      <legend>{props.tittel}</legend>
      <div className="bonde-valgliste">
        {props.valg.map((verdi) => (
          <label key={verdi} className="bonde-pille">
            <input
              form={ingen}
              type="checkbox"
              name={props.name}
              value={verdi}
              defaultChecked={start.valgt[props.name]?.includes(verdi)}
            />
            {props.ord(verdi)}
          </label>
        ))}
      </div>
      {props.hjelp && <small className="bonde-hjelp">{props.hjelp}</small>}
    </fieldset>
  )
}

// Paletten gruppe for gruppe, i rekkefølgen NYANSER står i.
const NYANSEGRUPPER: { gruppe: Fargegruppe; nyanser: Nyanse[] }[] = []
for (const nyanse of NYANSENOKLER) {
  const { gruppe } = NYANSER[nyanse]
  const siste = NYANSEGRUPPER[NYANSEGRUPPER.length - 1]
  if (siste?.gruppe === gruppe) {
    siste.nyanser.push(nyanse)
  } else {
    NYANSEGRUPPER.push({ gruppe, nyanser: [nyanse] })
  }
}

const Hake = () => (
  <svg className="bonde-hake" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// Fargene på sorten (Marte 2026-12-30). Hun krysser av nyansene i paletten, og de havner i listen over i den
// rekkefølgen hun trykket. Den første er hovedfargen. I listen kan hver tas bort eller gjøres til hovedfarge med ett
// trykk. Avkrysningsrutene og knappene er vanlige skjemaelementer, så alt går med tastaturet. At en nyanse er valgt,
// vises med en hake i tillegg til fyllet, og hovedfargen med ordet «Hovedfarge».
function Nyansevalg({ valgte, endre }: { valgte: Nyanse[]; endre: (nyanser: Nyanse[]) => void }) {
  const ingen = useContext(Utenfor)
  const tb = useTranslations("bibliotek")
  const tf = useTranslations("admin.sortforslag")
  const id = useId()
  // Knappen hun trykket på, forsvinner eller flytter seg. Listen tegnes på nytt med en gang (flushSync), og fokuset
  // flyttes til elementet med nøkkelen «fokus» etterpå, så det ikke havner øverst i boksen.
  const elementer = useRef(new Map<string, HTMLElement>())
  const [melding, settMelding] = useState("")
  const endreOgFlytt = (nyanser: Nyanse[], fokus: string) => {
    flushSync(() => endre(nyanser))
    elementer.current.get(fokus)?.focus()
  }
  const navn = (nyanse: Nyanse) => tb(`verdi.nyanse.${nyanse}`)
  const husk = (nokkel: string) => (element: HTMLElement | null) => {
    if (element) {
      elementer.current.set(nokkel, element)
    } else {
      elementer.current.delete(nokkel)
    }
  }

  return (
    <fieldset className="bonde-valg bonde-nyansevalg">
      <legend>{tf("nyanser")}</legend>
      <small className="bonde-hjelp">{tf("nyanserHjelp")}</small>
      <div className="bonde-valgtenyanser">
        <span id={`${id}-valgte`} className="bonde-nyanseoverskrift">
          {tf("valgteNyanser")}
        </span>
        {valgte.length ? (
          <ol aria-labelledby={`${id}-valgte`}>
            {valgte.map((nyanse, i) => (
              <li key={nyanse} className={i === 0 ? "bonde-hovednyanse" : undefined}>
                <span className="bonde-prikk" style={{ background: NYANSER[nyanse].hex }} aria-hidden="true" />
                <span className="bonde-nyansenavn">{navn(nyanse)}</span>
                {i === 0 ? (
                  <span className="bonde-hovedmerke">{tf("hovedfarge")}</span>
                ) : (
                  <button
                    type="button"
                    className="bonde-tekstknapp"
                    aria-label={tf("gjorTilHovedfargeNavn", { navn: navn(nyanse) })}
                    onClick={() => {
                      settMelding(tf("erHovedfarge", { navn: navn(nyanse) }))
                      endreOgFlytt(somHovedfarge(valgte, nyanse), `liste-${nyanse}`)
                    }}
                  >
                    {tf("gjorTilHovedfarge")}
                  </button>
                )}
                <button
                  ref={husk(`liste-${nyanse}`)}
                  type="button"
                  className="bonde-nyansekryss"
                  aria-label={tf("taBortNyanse", { navn: navn(nyanse) })}
                  onClick={() => {
                    settMelding("")
                    endreOgFlytt(taBortNyanse(valgte, nyanse), `palett-${nyanse}`)
                  }}
                >
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p>{tf("ingenNyanser")}</p>
        )}
      </div>
      <div className="bonde-palett">
        {NYANSEGRUPPER.map(({ gruppe, nyanser }) => (
          <div key={gruppe} className="bonde-nyansegruppe" role="group" aria-labelledby={`${id}-${gruppe}`}>
            <span id={`${id}-${gruppe}`} className="bonde-gruppenavn">
              {tb(`verdi.farge.${gruppe}`)}
            </span>
            <div className="bonde-valgliste">
              {nyanser.map((nyanse) => {
                const pa = valgte.includes(nyanse)
                return (
                  <label key={nyanse} className="bonde-pille">
                    <input
                      ref={husk(`palett-${nyanse}`)}
                      form={ingen}
                      type="checkbox"
                      checked={pa}
                      onChange={() => {
                        endre(veksleNyanse(valgte, nyanse))
                        settMelding("")
                      }}
                    />
                    <span className="bonde-prikk" style={{ background: NYANSER[nyanse].hex }} aria-hidden="true" />
                    {navn(nyanse)}
                    {pa && <Hake />}
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="bonde-skjult" role="status">
        {melding}
      </p>
    </fieldset>
  )
}
