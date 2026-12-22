"use client"

import { useTranslations } from "next-intl"
import { InputHTMLAttributes, ReactNode, useState } from "react"

// Feltene som går igjen i søknaden, oppsettet og forslagene til plantebiblioteket.

export function Linje(props: { tittel: string; hjelp?: string; rad?: boolean; children: ReactNode }) {
  return (
    <label className={props.rad ? "konto-felt bonde-felt-rad" : "konto-felt"}>
      <span>{props.tittel}</span>
      {props.children}
      {props.hjelp && <small>{props.hjelp}</small>}
    </label>
  )
}

// Et tallfelt som lar henne viske ut tallet mens hun skriver, uten at det hopper til 0.
// Null vises som et tomt felt. Ellers ble «6» til «06» når hun skrev i et felt som sto på 0.
// «hele» er for antall: plugger selges ikke i halve.
export function Tall({
  verdi,
  endre,
  hele = false,
  ...felt
}: { verdi: number; endre: (tall: number) => void; hele?: boolean } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
>) {
  const somTekst = (tall: number) => (tall ? String(tall) : "")
  const [tekst, settTekst] = useState(somTekst(verdi))
  const vist = Number(tekst) === verdi ? tekst : somTekst(verdi)
  return (
    <input
      type="number"
      inputMode={hele ? "numeric" : "decimal"}
      step={hele ? 1 : "any"}
      placeholder="0"
      {...felt}
      value={vist}
      onBlur={() => settTekst(somTekst(verdi))}
      onChange={(e) => {
        settTekst(e.target.value)
        const tall = Number(e.target.value)
        endre(Number.isFinite(tall) ? (hele ? Math.round(tall) : tall) : 0)
      }}
    />
  )
}

// «pynt» er for bilder som står ved siden av navnet på en knapp. Da sier navnet alt, og bildet leses ikke opp.
export function Portrett({ url, navn, pynt = false }: { url: string | null; navn: string; pynt?: boolean }) {
  const t = useTranslations("admin.felter")
  return (
    <span className="bonde-portrett">
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={pynt ? "" : t("portrett", { navn })} loading="lazy" />
      )}
    </span>
  )
}

// Krysset som tar noe bort fra en liste. «hva» er det som tas bort, for dem som ikke ser hvilken rad krysset står i.
export function Kryss({ hva, trykk }: { hva: string; trykk: () => void }) {
  const t = useTranslations("admin.felter")
  return (
    <button type="button" className="bonde-kryss" aria-label={t("taBortHva", { hva })} title={t("taBort")} onClick={trykk}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
      </svg>
    </button>
  )
}

// Navnet på en sort i en liste, med merket når sorten ikke er godkjent i plantebiblioteket ennå. En avvist sort
// kan aldri bli med i et dropp, så den får beskjed om å tas bort i stedet for å stå som om den ventet.
// «under» er en linje til, for eksempel arten sorten hører til.
export function Sortnavn(props: { navn: string; venter: boolean; avvist?: boolean; under?: string }) {
  const { navn, venter, avvist, under } = props
  const t = useTranslations("admin.felter")
  return (
    <span className="bonde-treffnavn">
      <strong>{navn}</strong>
      {under && <small className="bonde-under">{under}</small>}
      {venter && <small className="bonde-venter">{t("venter")}</small>}
      {avvist && <small className="bonde-venter">{t("avvist")}</small>}
    </span>
  )
}
