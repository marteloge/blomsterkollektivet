import { useTranslations } from "next-intl"
import { createContext, MouseEvent, ReactNode, useContext } from "react"
import { Kanikon, Prikk } from "./fliser"
import { navnPa, Oversetter } from "./tekster"
import { adresse, Filtrering, Gruppe, harValg, MENYGRUPPER, medVerdi, nullstilt, Telling, Utvalg } from "./utvalg"

// VALGENE i menyen, i arket på mobil, raden med det som er valgt, og det tomme resultatet. Hvert valg er en lenke til
// den nye adressen, så alt virker uten JavaScript. Med JavaScript byttes utvalget i nettleseren (ga).

export type Styring = {
  sti: string
  ga: (utvalg: Utvalg, valg?: { erstatt?: boolean; nokkel?: string }) => void
}

export const StyringKontekst = createContext<Styring>({ sti: "/blomst", ga: () => {} })

// En lenke til et annet utvalg. Trykk med Cmd, Ctrl eller Shift åpner adressen som vanlig.
export function Utvalgslenke({
  til,
  nokkel,
  erstatt,
  ...rest
}: { til: Utvalg; nokkel?: string; erstatt?: boolean; children?: ReactNode } & Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
>) {
  const { sti, ga } = useContext(StyringKontekst)
  const trykk = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return
    }
    e.preventDefault()
    ga(til, { erstatt, nokkel })
  }
  return <a {...rest} href={adresse(sti, til)} data-nokkel={nokkel} onClick={trykk} />
}

// Navnet på en verdi i en gruppe, på språket som vises.
export const verdinavn = (t: Oversetter, filtrering: Filtrering, gruppe: Gruppe, verdi: string) => {
  switch (gruppe) {
    case "farge":
      return navnPa(t, "farge", verdi)
    case "levetid":
      return navnPa(t, "levetid", verdi)
    case "kulde":
      return navnPa(t, "kulde", verdi)
    case "bestill":
      return t("kanBestilles")
    case "blomst":
      return t(`utvalg.blomst.${verdi as "liten" | "middels" | "stor"}`)
    case "vaseliv":
      return t(`utvalg.vaseliv.${verdi as "7" | "10"}`)
    default:
      return filtrering.navnPaBonde(verdi)
  }
}

function Valgknapp({
  utvalg,
  gruppe,
  verdi,
  antall,
  pre,
  filtrering,
}: {
  utvalg: Utvalg
  gruppe: Gruppe
  verdi: string
  antall: number
  pre: string
  filtrering: Filtrering
}) {
  const t = useTranslations("bibliotek")
  const pa = (utvalg.valg[gruppe] ?? []).includes(verdi)
  const nokkel = `${pre}-${gruppe}:${verdi}`
  const innhold = (
    <>
      {gruppe === "farge" && <Prikk grupper={[verdi]} />}
      {gruppe === "bestill" && <Kanikon />}
      <span className="vnavn">
        {verdinavn(t, filtrering, gruppe, verdi)}
        {gruppe === "kulde" && <span className="hint"> · {t(`utvalg.kuldehint.${verdi as "hardfor"}`)}</span>}
      </span>
      <small>
        {antall}
        <span className="skjult"> {t("utvalg.sorterSkjult", { antall })}</span>
      </small>
    </>
  )
  // Et valg som gir null treff, kan ikke trykkes og er grått. Et valg som står på, står alltid og kan tas bort, også når
  // kombinasjonen gir null treff. Valgt vises med hake og kontur (.valgknapp i blaatrykk.css).
  if (!pa && antall === 0) {
    return (
      <span className="valgknapp av" aria-disabled="true" data-nokkel={nokkel}>
        {innhold}
      </span>
    )
  }
  return (
    <Utvalgslenke className="valgknapp" til={medVerdi(utvalg, gruppe, verdi)} nokkel={nokkel} aria-current={pa ? "true" : undefined}>
      {innhold}
    </Utvalgslenke>
  )
}

// Alle gruppene som kan snevre inn noe. pre skiller samme valg i menyen og arket, så fokus finner tilbake.
export function Grupper({
  utvalg,
  tall,
  filtrering,
  pre,
}: {
  utvalg: Utvalg
  tall: Telling
  filtrering: Filtrering
  pre: string
}) {
  const t = useTranslations("bibliotek")
  return (
    <div className="grupper">
      {filtrering.synligeGrupper(utvalg, tall).map((gruppe) => (
        <div className={`gruppe g-${gruppe}`} role="group" aria-labelledby={`${pre}-${gruppe}`} key={gruppe}>
          <p className="gtittel" id={`${pre}-${gruppe}`}>
            {t(`utvalg.gruppe.${gruppe as Exclude<Gruppe, "art">}`)}
          </p>
          {/* Fargefilteret teller annerledes enn overskriftene i listen (TELLEREGLENE i utvalg.ts). Det står her. */}
          {gruppe === "farge" && <p className="gforklaring">{t("utvalg.fargetelling")}</p>}
          <div className="gvalg">
            {(tall.finnes[gruppe] ?? []).map((verdi) => (
              <Valgknapp
                key={verdi}
                utvalg={utvalg}
                gruppe={gruppe}
                verdi={verdi}
                antall={tall.antall[gruppe]?.[verdi] ?? 0}
                pre={pre}
                filtrering={filtrering}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// Det som er valgt, som piller med kontur og kryss, og «Fjern alle».
export function Valgte({ utvalg, filtrering }: { utvalg: Utvalg; filtrering: Filtrering }) {
  const t = useTranslations("bibliotek")
  if (!harValg(utvalg)) {
    return null
  }
  return (
    <div className="valgte">
      <span className="skjult">{t("utvalg.valgtNa")}</span>
      {utvalg.q && (
        <Utvalgslenke
          className="valgt"
          til={{ ...utvalg, q: "", sort: null }}
          nokkel="fjern-q"
          aria-label={t("utvalg.fjernSok", { q: utvalg.q })}
        >
          «{utvalg.q}»<i aria-hidden="true" />
        </Utvalgslenke>
      )}
      {MENYGRUPPER.flatMap((gruppe) =>
        (utvalg.valg[gruppe] ?? []).map((verdi) => {
          const navn = verdinavn(t, filtrering, gruppe, verdi)
          return (
            <Utvalgslenke
              key={`${gruppe}:${verdi}`}
              className="valgt"
              til={medVerdi(utvalg, gruppe, verdi)}
              nokkel={`fjern-${gruppe}:${verdi}`}
              aria-label={t("utvalg.fjern", { navn })}
            >
              {gruppe === "farge" && <Prikk grupper={[verdi]} />}
              {navn}
              <i aria-hidden="true" />
            </Utvalgslenke>
          )
        })
      )}
      <Utvalgslenke className="fjernalle" til={nullstilt(utvalg)} nokkel="fjernalle">
        {t("utvalg.fjernAlle")}
      </Utvalgslenke>
    </div>
  )
}

// Ingen treff: midt i området der blomstene ellers står, med forslag om hva som kan tas bort, og én knapp som viser
// alle sortene igjen. Ingen tegning.
export function Tomt({ utvalg, filtrering }: { utvalg: Utvalg; filtrering: Filtrering }) {
  const t = useTranslations("bibliotek")
  const forslag: { navn: string; til: Utvalg }[] = []
  if (utvalg.q) {
    forslag.push({ navn: t("utvalg.utenSok", { q: utvalg.q }), til: { ...utvalg, q: "", sort: null } })
  }
  for (const gruppe of MENYGRUPPER) {
    for (const verdi of utvalg.valg[gruppe] ?? []) {
      forslag.push({
        // Bondens merke er et egennavn og beholder store bokstaver: «Uten Testgården», men «Uten rosa».
        navn: t("utvalg.uten", {
          navn: gruppe === "bonde" ? verdinavn(t, filtrering, gruppe, verdi) : verdinavn(t, filtrering, gruppe, verdi).toLocaleLowerCase(),
        }),
        til: medVerdi(utvalg, gruppe, verdi),
      })
    }
  }
  const med = forslag
    .map((del) => ({ ...del, antall: filtrering.treff(del.til).length }))
    .filter((del) => del.antall > 0)
  // Setningen om søket står bare når søket alene ikke finner noe. Finner det noe, er det valgene som tar alt bort.
  const sokFinnerIngen = Boolean(utvalg.q) && filtrering.treff({ ...nullstilt(utvalg), q: utvalg.q }).length === 0
  return (
    <div className="tomt">
      <h2 className="tomttittel">{t("utvalg.ingenPasser")}</h2>
      <p>{sokFinnerIngen ? t("utvalg.ingenPasserSok", { q: utvalg.q }) : t("utvalg.ingenPasserValg")}</p>
      {/* Med bare ett valg er «uten det» det samme som «Vis alle» under, så forslagene står bare ved to eller flere. */}
      {med.length > 0 && forslag.length > 1 && (
        <>
          <p>{t("utvalg.taBort")}</p>
          <ul>
            {med.map((del) => (
              <li key={del.navn}>
                <Utvalgslenke className="valgknapp" til={del.til}>
                  {del.navn}
                  <small>{del.antall}</small>
                </Utvalgslenke>
              </li>
            ))}
          </ul>
        </>
      )}
      {harValg(utvalg) && (
        <Utvalgslenke className="knapp" til={nullstilt(utvalg)} nokkel="tomt-alle">
          {t("utvalg.visAlle", { antall: filtrering.treff(nullstilt(utvalg)).length })}
        </Utvalgslenke>
      )}
    </div>
  )
}

// Fargene som en rad med valg over blomstene på mobil, i samme form som filtrene: prikken, navnet, og hake og kontur
// når fargen er valgt.
export function Fargerad({ utvalg, tall }: { utvalg: Utvalg; tall: Telling }) {
  const t = useTranslations("bibliotek")
  const farger = tall.finnes.farge ?? []
  if (farger.length < 2 && !utvalg.valg.farge?.length) {
    return null
  }
  return (
    <div className="fargerad" role="group" aria-label={t("utvalg.gruppe.farge")}>
      {farger.map((verdi) => {
        const antall = tall.antall.farge?.[verdi] ?? 0
        const pa = (utvalg.valg.farge ?? []).includes(verdi)
        const innhold = (
          <>
            <Prikk grupper={[verdi]} />
            <span className="vnavn">{navnPa(t, "farge", verdi)}</span>
            <small>
              {antall}
              <span className="skjult"> {t("utvalg.sorterSkjult", { antall })}</span>
            </small>
          </>
        )
        return !pa && antall === 0 ? (
          <span key={verdi} className="valgknapp fargevalg av" aria-disabled="true">
            {innhold}
          </span>
        ) : (
          <Utvalgslenke
            key={verdi}
            className="valgknapp fargevalg"
            til={medVerdi(utvalg, "farge", verdi)}
            nokkel={`rad-farge:${verdi}`}
            aria-current={pa ? "true" : undefined}
          >
            {innhold}
          </Utvalgslenke>
        )
      })}
    </div>
  )
}
