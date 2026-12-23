"use client"

import { lagreLevering } from "@lib/bk/kasse"
import type { Kasse } from "@lib/bk/kasse-typer"
import { useTranslations } from "next-intl"
import { FormEvent, useState, useTransition } from "react"

// Første trinn: hvem pluggene skal til. Lagres på brettet i Medusa, og frakten legges på. Går det bra, tegnes
// kassen på nytt med summen. Feilene er Medusas, på kundens språk, og det hun skrev, blir stående.
export default function Leveringsskjema(props: {
  dropp: string
  kunde: Kasse["kunde"]
  forslag: { fornavn: string; etternavn: string }
}) {
  const t = useTranslations("kasse.levering")
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const a = props.kunde.adresse

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const skjema = new FormData(e.currentTarget)
    start(async () => settFeil((await lagreLevering(props.dropp, skjema))?.feil ?? null))
  }

  return (
    <form className="kasse-felter" onSubmit={send}>
      <label className="kasse-felt hel">
        {t("epost")}
        {props.kunde.innlogget ? (
          <>
            <input type="email" value={props.kunde.epost ?? ""} readOnly />
            <small>{t("epostInnlogget")}</small>
          </>
        ) : (
          <input
            type="email"
            name="epost"
            autoComplete="email"
            required
            maxLength={200}
            defaultValue={props.kunde.epost ?? ""}
          />
        )}
      </label>
      <label className="kasse-felt">
        {t("fornavn")}
        <input name="fornavn" autoComplete="given-name" required maxLength={100} defaultValue={a?.fornavn ?? props.forslag.fornavn} />
      </label>
      <label className="kasse-felt">
        {t("etternavn")}
        <input name="etternavn" autoComplete="family-name" required maxLength={100} defaultValue={a?.etternavn ?? props.forslag.etternavn} />
      </label>
      <label className="kasse-felt hel">
        {t("adresse")}
        <input name="adresse" autoComplete="street-address" required maxLength={200} defaultValue={a?.adresse ?? ""} />
      </label>
      <div className="kasse-felt hel kasse-postrad">
        <label className="kasse-felt">
          {t("postnummer")}
          <input
            name="postnummer"
            inputMode="numeric"
            autoComplete="postal-code"
            pattern="[0-9]{4}"
            maxLength={4}
            required
            defaultValue={a?.postnummer ?? ""}
          />
        </label>
        <label className="kasse-felt">
          {t("poststed")}
          <input name="poststed" autoComplete="address-level2" required maxLength={100} defaultValue={a?.poststed ?? ""} />
        </label>
      </div>
      <label className="kasse-felt hel">
        {t("telefon")}
        <input type="tel" name="telefon" autoComplete="tel" maxLength={30} defaultValue={a?.telefon ?? ""} />
        <small>{t("telefonHjelp")}</small>
      </label>
      <label className="kasse-felt hel">
        {t("melding")}
        <textarea name="melding" rows={3} maxLength={500} defaultValue={props.kunde.melding ?? ""} />
        <small>{t("meldingHjelp")}</small>
      </label>
      {/* E-posten om droppet til dem som har bestilt (apps/backend/src/workflows/ordre/kjopervarsel.ts). Den sendes
          bare til den som krysser av her. Ruten står tom til kunden selv sier ja. */}
      <div className="kasse-varselvalg">
        <p>{t("varsel")}</p>
        <label className="kasse-godta">
          <input type="checkbox" name="varsel" defaultChecked={props.kunde.varsel} />
          <span>{t("jaVarsel")}</span>
        </label>
      </div>
      <label className="kasse-felt hel">
        {t("land")}
        <input value={t("norge")} readOnly />
        <small>{t("landHjelp")}</small>
      </label>
      {feil && (
        <p className="kasse-feil hel" role="alert">
          {feil}
        </p>
      )}
      <div className="kasse-felt hel">
        <button className="knapp" disabled={venter}>
          {venter ? t("lagrer") : t("videre")}
        </button>
      </div>
    </form>
  )
}
