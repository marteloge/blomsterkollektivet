"use client"

import { svarPaForesporsel, type Foresporsel } from "@lib/bk/ki"
import { useTranslations } from "next-intl"
import { FormEvent, useState } from "react"

// SAMTYKKET (/admin/koble-til): tilgangene KI-tjenesten ba om, gruppert, med de vanlige krysset av. Tilgangene med
// personopplysninger om kundene (ordre:les) står for seg, med en advarsel, og må krysses av særskilt
// (docs/api-og-mcp.md, «Personvern»). Godkjenn sender henne tilbake til KI-tjenesten med koden, Avvis med et nei.

// «side:les» blir «side_les», for punktum og kolon kan ikke stå i nøklene til tekstene.
const tekstnokkel = (tilgang: string) => tilgang.replace(":", "_")
const gruppe = (tilgang: string) => tilgang.split(":")[0]

type Props = { foresporsel: Foresporsel; premium: boolean; persontilganger: string[] }

export default function Samtykke({ foresporsel, premium, persontilganger }: Props) {
  const t = useTranslations("admin.ki.samtykke")
  const tg = useTranslations("admin.ki.grupper")
  const ta = useTranslations("admin.api.tilganger")
  const vanlige = foresporsel.tilganger.filter((tilgang) => !persontilganger.includes(tilgang))
  const person = foresporsel.tilganger.filter((tilgang) => persontilganger.includes(tilgang))
  const grupper = [...new Set(vanlige.map(gruppe))]
  const [valgt, settValgt] = useState<string[]>(vanlige)
  const [feil, settFeil] = useState<string | null>(null)
  const [opptatt, settOpptatt] = useState<"godkjenn" | "avvis" | null>(null)
  const [sender, settSender] = useState(false)

  const veksle = (tilgang: string) =>
    settValgt((forrige) =>
      forrige.includes(tilgang) ? forrige.filter((t) => t !== tilgang) : [...forrige, tilgang]
    )

  const svar = async (hva: "godkjenn" | "avvis") => {
    if (hva === "godkjenn" && !valgt.length) {
      settFeil(t("velgMinst"))
      return
    }
    settFeil(null)
    settOpptatt(hva)
    const resultat = await svarPaForesporsel(foresporsel.id, hva, hva === "godkjenn" ? valgt : [])
    if ("feil" in resultat) {
      settFeil(resultat.feil)
      settOpptatt(null)
      return
    }
    settSender(true)
    window.location.assign(resultat.adresse)
  }

  const godkjenn = (e: FormEvent) => {
    e.preventDefault()
    void svar("godkjenn")
  }

  if (sender) {
    return (
      <p className="apin-ok" role="status">
        {t("sender")}
      </p>
    )
  }

  const valg = (tilgang: string) => (
    <label key={tilgang} className="apin-valg">
      <input
        type="checkbox"
        checked={valgt.includes(tilgang)}
        disabled={!premium}
        onChange={() => veksle(tilgang)}
      />
      <span>
        <code>{tilgang}</code> {ta(tekstnokkel(tilgang))}
      </span>
    </label>
  )

  return (
    <form className="apin-skjema ki-samtykke" onSubmit={godkjenn} noValidate>
      {premium && (
        <fieldset className="apin-tilganger">
          <legend>{t("tilganger", { navn: foresporsel.klient.navn })}</legend>
          {grupper.map((navn) => (
            <div key={navn} className="apin-gruppe">
              <h3>{tg(navn)}</h3>
              {vanlige.filter((tilgang) => gruppe(tilgang) === navn).map(valg)}
            </div>
          ))}
        </fieldset>
      )}
      {premium && person.length > 0 && (
        <fieldset className="apin-ordre ki-person">
          <legend>{t("person.tittel")}</legend>
          <p>{t("person.advarsel", { navn: foresporsel.klient.navn })}</p>
          {person.map(valg)}
        </fieldset>
      )}
      {premium && <p className="apin-liten">{t("loggen")}</p>}
      {feil && (
        <p className="apin-feil" role="alert">
          {feil}
        </p>
      )}
      <div className="apin-rad">
        {premium && (
          <button type="submit" className="knapp" disabled={opptatt !== null}>
            {opptatt === "godkjenn" ? t("sender") : t("godkjenn")}
          </button>
        )}
        <button
          type="button"
          className="knapp kontur"
          disabled={opptatt !== null}
          onClick={() => void svar("avvis")}
        >
          {t("avvis")}
        </button>
      </div>
    </form>
  )
}
