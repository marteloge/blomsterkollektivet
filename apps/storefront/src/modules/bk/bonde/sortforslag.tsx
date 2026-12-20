"use client"

import { foreslaSort } from "@lib/bk/bonde"
import { Artfakta, Forslagsbilde, Levetid, Sortfakta, Sortforslag, Sortinnsending, Valgbarart } from "@lib/bk/typer"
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
import { Linje } from "./felter"
import { BILDETYPER, lastOppBilde } from "./last-opp-bilde"
import Sokevalg from "./sokevalg"
import { BRUK, FARGEGRUPPER, LEVETID, LYS, MANEDER } from "./tekster"

// SKJEMAET «LEGG TIL EN SORT», i en boks over siden (Marte 2026-12-19). Boksen åpnes fra søknaden og oppsettet,
// som selv er skjemaer, og et skjema kan ikke ligge i et annet. Feltene peker derfor på et skjema som ikke finnes
// (form-attributtet), så de hører ikke til det rundt: de sendes ikke med det, de stopper det ikke når de er tomme,
// og Enter i dem sender det ikke. Feltene kontrolleres i stedet ett og ett når hun trykker «Send forslaget».

// Adressene er små bokstaver, tall og bindestrek, så dette kan ikke være en art.
const NY_ART = "*ny"
const MAKS_BILDER = 10

// Fargen på prikken i hvert fargevalg, så hun kjenner igjen gruppen uten å lese.
const FARGEPRIKK: Record<keyof typeof FARGEGRUPPER, string> = {
  hvit: "#FFFFFF",
  gul: "#F2C94C",
  oransje: "#F2994A",
  rosa: "#F4A6C0",
  rod: "#C0392B",
  lilla: "#8E6BBF",
  bla: "#4A78C2",
  gronn: "#5C9A5C",
  brun: "#8A5A3C",
  svart: "#222222",
}

// Det minste tallet må stå i fra-feltet. Medusa sjekker det også, men da må hun lete etter feltet selv.
const fraTil = (fakta: { hoyde_cm_min: number | null; hoyde_cm_max: number | null }) =>
  fakta.hoyde_cm_min === null || fakta.hoyde_cm_max === null || fakta.hoyde_cm_min <= fakta.hoyde_cm_max

const Utenfor = createContext("")

type Bildeutkast = {
  url: string
  rettighet: Forslagsbilde["rettighet"] | null
  kilde: string
  kreditering: string
  ki_generert: boolean
}

type Props = {
  arter: Valgbarart[]
  // Navnet hun søkte etter uten å finne. Står i navnefeltet fra start.
  navn?: string
  ferdig: (forslag: Sortforslag, innsending: Sortinnsending) => void
  avbryt: () => void
}

export default function Sortforslagsskjema({ arter, navn = "", ferdig, avbryt }: Props) {
  const ingen = useId()
  const serieliste = useId()
  const tittel = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const boks = useRef<HTMLFieldSetElement>(null)
  const [art, settArt] = useState("")
  // Det hun søkte etter da hun valgte «Arten finnes ikke i listen». Står i feltet for det latinske navnet fra start.
  const [artsok, settArtsok] = useState("")
  const [bilder, settBilder] = useState<Bildeutkast[]>([])
  const [feil, settFeil] = useState<string | null>(null)
  const [bildefeil, settBildefeil] = useState<string | null>(null)
  const [laster, startLast] = useTransition()
  const [sender, startSend] = useTransition()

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
    const pabegynt =
      bilder.length > 0 ||
      Array.from(boks.current?.elements ?? []).some(
        (felt) =>
          (felt instanceof HTMLInputElement &&
            !["checkbox", "radio", "file"].includes(felt.type) &&
            felt.value !== "" &&
            // Navnet vi selv satte inn fra søket, har hun ikke fylt ut.
            !(felt.name === "fullt_navn" && felt.value === navn)) ||
          (felt instanceof HTMLTextAreaElement && felt.value !== "")
      )
    if (!pabegynt || window.confirm("Vil du lukke uten å sende forslaget? Det du har fylt ut, blir borte.")) {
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
        const svar = await lastOppBilde(fil)
        if ("feil" in svar) {
          settBildefeil(filer.length > 1 ? `${fil.name}: ${svar.feil}` : svar.feil)
        } else {
          settBilder((alle) => [
            ...alle,
            { url: svar.url, rettighet: null, kilde: "", kreditering: "", ki_generert: false },
          ])
        }
      }
      if (bilder.length + filer.length > MAKS_BILDER) {
        settBildefeil(`Du kan legge ved høyst ${MAKS_BILDER} bilder.`)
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
      settFeil("Velg arten sorten hører til. Står den ikke i listen, velger du «Arten finnes ikke i listen».")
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
    const valgte = <T extends string>(navn: string, valg: Record<T, string>) => {
      const pa = new Set(
        Array.from(felter)
          .filter((felt): felt is HTMLInputElement => felt instanceof HTMLInputElement && felt.name === navn && felt.checked)
          .map((felt) => felt.value)
      )
      return (Object.keys(valg) as T[]).filter((verdi) => pa.has(verdi))
    }

    const sort: Sortfakta = {
      fullt_navn: tekst("fullt_navn"),
      serie: tekst("serie") || null,
      farge: tekst("farge"),
      fargegrupper: valgte("fargegrupper", FARGEGRUPPER),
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
    if (sort.fargegrupper.length === 0) {
      settFeil("Velg minst én fargegruppe.")
      return
    }
    if (sort.egenskaper.length > 12 || sort.egenskaper.some((egenskap) => egenskap.length > 40)) {
      settFeil("Skriv høyst 12 egenskaper, og hver av dem med høyst 40 tegn.")
      return
    }
    if (
      sort.blomst_cm_min !== null &&
      sort.blomst_cm_max !== null &&
      sort.blomst_cm_min > sort.blomst_cm_max
    ) {
      settFeil("Den minste blomsten er større enn den største.")
      return
    }
    if (!fraTil(sort)) {
      settFeil("Den laveste høyden på sorten er større enn den høyeste.")
      return
    }

    let ny_art: Artfakta | undefined
    if (art === NY_ART) {
      const levetid = (Object.keys(LEVETID) as Levetid[]).find((verdi) => verdi === tekst("art_levetid"))
      if (!levetid) {
        settFeil("Velg levetiden til arten.")
        return
      }
      ny_art = {
        latinsk_navn: tekst("art_latinsk_navn"),
        norsk_navn: tekst("art_norsk_navn") || null,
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
        settFeil("Den laveste høyden på arten er større enn den høyeste.")
        return
      }
    }

    if (bilder.length === 0) {
      settFeil("Legg ved minst ett bilde av sorten.")
      return
    }
    const ferdigeBilder: Forslagsbilde[] = []
    for (const bilde of bilder) {
      if (!bilde.rettighet) {
        settFeil("Velg for hvert bilde om du har tatt det selv eller har tillatelse til å bruke det.")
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
      const svar = await foreslaSort(innsending)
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
          <h2 id={tittel}>Legg til en sort</h2>
          <button type="button" className="bonde-lukk" aria-label="Lukk" disabled={sender} onClick={lukk}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 4l12 12M16 4 4 16" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {/* Rullingen ligger på en egen ramme. Et fieldset lar seg ikke krympe og rulle i alle nettlesere. */}
        <div className="bonde-dialogkropp">
        <fieldset ref={boks} className="bonde-forslag">
        <p>
          Sorten blir kontrollert før den vises i plantebiblioteket. Du kan bruke den i droppet med en gang. Når den er
          godkjent, kan andre bønder også bruke sorten og bildene.
        </p>

        <fieldset className="bonde-forslagsdel">
          <legend>Planten</legend>
          <Sokevalg
            tittel="Art"
            hjelp="Arten sorten hører til. Skriv det norske eller det latinske navnet, for eksempel sørgeskabiosa."
            plassholder="Søk etter arten"
            form={ingen}
            valg={arter.map((a) => ({
              verdi: a.handle,
              tekst: a.norsk_navn ? `${a.norsk_navn} (${a.latinsk_navn})` : a.latinsk_navn,
              under: a.status === "foreslatt" ? "Venter på godkjenning" : undefined,
            }))}
            annet={{ verdi: NY_ART, tekst: "Arten finnes ikke i listen" }}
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

        {art === NY_ART && (
          <fieldset className="bonde-forslagsdel">
            <legend>Den nye arten</legend>
            <div className="konto-rad">
              <Felt
                tittel="Latinsk navn"
                name="art_latinsk_navn"
                required
                minLength={3}
                maxLength={80}
                defaultValue={artsok}
                placeholder="Scabiosa atropurpurea"
              />
              <Felt tittel="Norsk navn" name="art_norsk_navn" maxLength={80} placeholder="Sørgeskabiosa" />
            </div>
            <Linje tittel="Levetid">
              <select form={ingen} name="art_levetid" required defaultValue="">
                <option value="" disabled>
                  Velg levetid
                </option>
                {Object.entries(LEVETID).map(([verdi, ord]) => (
                  <option key={verdi} value={verdi}>
                    {ord}
                  </option>
                ))}
              </select>
            </Linje>
            <details className="bonde-detaljer">
              <summary>Flere opplysninger om arten</summary>
              <div className="bonde-felter">
                <Avkrysninger tittel="Bruk" name="art_bruk" valg={BRUK} />
                <Avkrysninger tittel="Lys" name="art_lys" valg={LYS} />
                <div className="konto-rad">
                  <Cm tittel="Høyde fra, cm" name="art_hoyde_cm_min" />
                  <Cm tittel="Høyde til, cm" name="art_hoyde_cm_max" />
                </div>
                <Cm tittel="Planteavstand, cm" name="art_planteavstand_cm" />
                <div className="konto-rad">
                  <Maned tittel="Blomstrer fra" name="art_blomstring_fra" />
                  <Maned tittel="Blomstrer til" name="art_blomstring_til" />
                </div>
                <Felt tittel="Herdighet" name="art_herdighet" maxLength={10} hjelp="For flerårige, for eksempel H5." />
                <Tekst tittel="Omtale av arten" name="art_omtale" />
                <Tekst tittel="Dyrkeråd" name="art_dyrkerad" />
              </div>
            </details>
          </fieldset>
        )}

        <fieldset className="bonde-forslagsdel">
          <legend>Sorten</legend>
          <div className="konto-rad">
            <Felt
              tittel="Navnet på sorten"
              name="fullt_navn"
              required
              minLength={2}
              maxLength={80}
              defaultValue={navn}
              placeholder="Banana Scoop"
              hjelp="Hele navnet, med serien."
            />
            <Felt tittel="Fargen med ord" name="farge" required maxLength={60} placeholder="lys gul" />
          </div>
          <Avkrysninger
            tittel="Fargegrupper"
            name="fargegrupper"
            valg={FARGEGRUPPER}
            prikker={FARGEPRIKK}
            hjelp="Velg minst én. Kundene filtrerer på dem i plantebiblioteket."
          />
          <details className="bonde-detaljer">
            <summary>Flere opplysninger om sorten</summary>
            <div className="bonde-felter">
              <Felt tittel="Serie" name="serie" maxLength={60} list={serieliste} placeholder="Scoop" />
              <datalist id={serieliste}>
                {serier.map((serie) => (
                  <option key={serie} value={serie} />
                ))}
              </datalist>
              <div className="konto-rad">
                <Cm tittel="Blomsten fra, cm" name="blomst_cm_min" />
                <Cm tittel="Blomsten til, cm" name="blomst_cm_max" />
              </div>
              <div className="konto-rad">
                <Cm tittel="Høyde fra, cm" name="hoyde_cm_min" />
                <Cm tittel="Høyde til, cm" name="hoyde_cm_max" />
              </div>
              <small className="bonde-hjelp">Høyden fylles bare ut når sorten blir høyere eller lavere enn arten.</small>
              <Felt
                tittel="Egenskaper"
                name="egenskaper"
                maxLength={300}
                hjelp="Skill dem med komma, for eksempel fylt, duft, pollenfri."
              />
              <Tekst tittel="Omtale av sorten" name="omtale" maks={1000} />
            </div>
          </details>
        </fieldset>

        <fieldset className="bonde-forslagsdel">
          <legend>Bilder</legend>
          <p>Legg ved minst ett bilde av sorten.</p>
          <ul className="bonde-forslagsbilder">
            {bilder.map((bilde, i) => (
              <li key={bilde.url} className="bonde-forslagsbilde">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bilde.url} alt={`Bilde ${i + 1} av sorten`} />
                <div className="bonde-felter">
                  <fieldset className="bonde-valg">
                    <legend>Hvem har rettighetene</legend>
                    <label className="bonde-avkryss">
                      <input
                        form={ingen}
                        type="radio"
                        name={`rettighet-${i}`}
                        required
                        checked={bilde.rettighet === "eget"}
                        onChange={() => endreBilde(i, { rettighet: "eget" })}
                      />
                      Jeg har tatt bildet selv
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
                      Jeg har tillatelse til å bruke det
                    </label>
                  </fieldset>
                  {bilde.rettighet === "tillatelse" && (
                    <Linje tittel="Hvem har gitt tillatelsen">
                      <input
                        form={ingen}
                        required
                        maxLength={200}
                        value={bilde.kilde}
                        onChange={(e) => endreBilde(i, { kilde: e.target.value })}
                      />
                    </Linje>
                  )}
                  <Linje tittel="Navnet som skal stå ved bildet">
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
                      Bildet er laget med KI
                    </label>
                    <button
                      type="button"
                      className="bonde-tekstknapp"
                      onClick={() => settBilder((alle) => alle.filter((_, j) => j !== i))}
                    >
                      Ta bort bildet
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
            <strong>{bilder.length ? "Legg til flere bilder" : "Velg bilder"}</strong>
            <small>Slipp bildene her, eller trykk for å velge. Jpeg, png eller webp, høyst 8 MB.</small>
          </label>
          {laster && <p role="status">Laster opp bildene.</p>}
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
              Send forslaget
            </button>
            <button type="button" className="knapp konto-kontur" disabled={sender} onClick={lukk}>
              Avbryt
            </button>
          </div>
        </footer>
      </dialog>
    </Utenfor.Provider>
  )
}

function Felt({
  tittel,
  hjelp,
  ...felt
}: { tittel: string; hjelp?: string; name: string } & InputHTMLAttributes<HTMLInputElement>) {
  const ingen = useContext(Utenfor)
  return (
    <Linje tittel={tittel} hjelp={hjelp}>
      <input form={ingen} {...felt} />
    </Linje>
  )
}

function Cm(props: { tittel: string; name: string }) {
  return <Felt tittel={props.tittel} name={props.name} type="number" inputMode="numeric" min={1} max={1000} step={1} />
}

function Tekst(props: { tittel: string; name: string; maks?: number }) {
  const ingen = useContext(Utenfor)
  return (
    <Linje tittel={props.tittel}>
      <textarea form={ingen} name={props.name} rows={3} maxLength={props.maks ?? 2000} />
    </Linje>
  )
}

function Maned(props: { tittel: string; name: string }) {
  const ingen = useContext(Utenfor)
  return (
    <Linje tittel={props.tittel}>
      <select form={ingen} name={props.name} defaultValue="">
        <option value="">Ikke valgt</option>
        {MANEDER.map((maned, i) => (
          <option key={maned} value={i + 1}>
            {maned}
          </option>
        ))}
      </select>
    </Linje>
  )
}

// Valgene står som piller som fylles når de er valgt. «prikker» gir hver pille en fargeprikk.
function Avkrysninger(props: {
  tittel: string
  name: string
  valg: Record<string, string>
  prikker?: Record<string, string>
  hjelp?: string
}) {
  const ingen = useContext(Utenfor)
  return (
    <fieldset className="bonde-valg">
      <legend>{props.tittel}</legend>
      <div className="bonde-valgliste">
        {Object.entries(props.valg).map(([verdi, ord]) => (
          <label key={verdi} className="bonde-pille">
            <input form={ingen} type="checkbox" name={props.name} value={verdi} />
            {props.prikker && <span className="bonde-prikk" style={{ background: props.prikker[verdi] }} />}
            {ord}
          </label>
        ))}
      </div>
      {props.hjelp && <small className="bonde-hjelp">{props.hjelp}</small>}
    </fieldset>
  )
}
