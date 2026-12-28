"use client"

import { lagreHentested } from "@lib/bk/henting"
import type { Hentestedvisning } from "@lib/bk/henting-typer"
import { Felt, Skjema } from "@modules/bk/konto/skjema"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useState } from "react"

// «Kunder kan hente hos meg» i ett dropp. Adressen er fylt ut fra profilen første gang. Når noen har valgt stedet, kan
// det ikke slås av, og adressen kan ikke endres: kunden har betalt for å hente der. Merknaden kan alltid endres.
// Medusa holder reglene (apps/backend/src/workflows/dropp/hentested.ts).
export default function Hentestedskjema({ h }: { h: Hentestedvisning }) {
  const t = useTranslations("henting.sted")
  const sted = h.hentested
  const [pa, settPa] = useState(sted?.aktiv ?? false)
  const last = h.valgt > 0
  const adresse = sted ?? h.standard
  const ruter = useRouter()
  // Siden tegnes på nytt når stedet er lagret, så listen over det som skal hentes kommer med en gang stedet finnes.
  const lagre = async (skjema: FormData) => {
    const svar = await lagreHentested(skjema)
    if ("ok" in svar) {
      ruter.refresh()
    }
    return svar
  }

  return (
    <Skjema handling={lagre} knapp={t("lagre")}>
      <input type="hidden" name="dropp" value={h.dropp.handle} />
      <label className="bonde-pille henting-bryter">
        <input type="checkbox" name="aktiv" checked={pa} disabled={last} onChange={(e) => settPa(e.target.checked)} />
        {t("bryter")}
      </label>
      {/* Et sperret felt sendes ikke med skjemaet. Stedet er på, og det skal det fortsatt være. */}
      {last && <input type="hidden" name="aktiv" value="on" />}
      <small className="bonde-hjelp">{last ? t("last", { antall: h.valgt }) : t("hjelp")}</small>
      {pa && (
        <>
          <Felt
            tittel={t("adresse")}
            name="adresse"
            required
            maxLength={200}
            autoComplete="street-address"
            defaultValue={adresse.adresse}
            readOnly={last}
          />
          <Felt
            tittel={t("postnummer")}
            name="postnummer"
            required
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            autoComplete="postal-code"
            defaultValue={adresse.postnummer}
            readOnly={last}
          />
          <Felt
            tittel={t("poststed")}
            name="poststed"
            required
            maxLength={100}
            autoComplete="address-level2"
            defaultValue={adresse.poststed}
            readOnly={last}
          />
          <Felt
            tittel={t("merknad")}
            hjelp={t("merknadHjelp")}
            name="merknad"
            maxLength={200}
            defaultValue={sted?.merknad ?? ""}
          />
          <small className="bonde-hjelp">{t("forplikter")}</small>
        </>
      )}
    </Skjema>
  )
}
