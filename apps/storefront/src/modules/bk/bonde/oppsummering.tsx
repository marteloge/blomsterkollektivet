import { Utkast } from "@lib/bk/typer"
import { useFormatter, useTranslations } from "next-intl"
import { Sortinfo } from "./oppsett"

// Utkastet slik bonden sendte det til godkjenning, til å lese.
export default function Oppsummering({ utkast, sorter }: { utkast: Utkast; sorter: Record<string, Sortinfo> }) {
  const t = useTranslations("admin.oppsummering")
  const format = useFormatter()
  const navn = (art: string, sort: string) => sorter[`${art}/${sort}`]?.navn ?? sort
  // Kroner uten øre når beløpet er helt, ellers med to desimaler. Valutaen er NOK inntil videre.
  const kr = (belop: number) =>
    format.number(belop, {
      style: "currency",
      currency: "NOK",
      minimumFractionDigits: Number.isInteger(belop) ? 0 : 2,
      maximumFractionDigits: Number.isInteger(belop) ? 0 : 2,
    })
  return (
    <div className="bonde-oppsummering">
      <dl className="bonde-fakta">
        <dt>{t("navn")}</dt>
        <dd>{utkast.navn}</dd>
        {utkast.ingress && (
          <>
            <dt>{t("tekst")}</dt>
            <dd>{utkast.ingress}</dd>
          </>
        )}
        <dt>{t("sendes")}</dt>
        <dd>{utkast.sendes}</dd>
        <dt>{t("frist")}</dt>
        <dd>
          {utkast.frist
            ? format.dateTime(new Date(utkast.frist), { day: "numeric", month: "long" })
            : t("ikkeSatt")}
        </dd>
        <dt>{t("stenger")}</dt>
        <dd>
          {utkast.stenger
            ? format.dateTime(new Date(utkast.stenger), { day: "numeric", month: "long" })
            : t("stengerPaFristen")}
        </dd>
        <dt>{t("selgesI")}</dt>
        <dd>{t("enhet", { antall: utkast.enhet })}</dd>
        <dt>{t("frakt")}</dt>
        <dd>{kr(utkast.frakt)}</dd>
        {utkast.tagger.length > 0 && (
          <>
            <dt>{t("merkelapper")}</dt>
            <dd>{utkast.tagger.join(", ")}</dd>
          </>
        )}
        {utkast.levering.length > 0 && (
          <>
            <dt>{t("levering")}</dt>
            <dd>{utkast.levering.join(", ")}</dd>
          </>
        )}
        {utkast.rabattrinn.length > 0 && (
          <>
            <dt>{t("rabatt")}</dt>
            <dd>{utkast.rabattrinn.map((trinn) => t("rabattrinn", { prosent: trinn.prosent, fra: trinn.fra })).join(", ")}</dd>
          </>
        )}
      </dl>
      <h3>{t("sorter")}</h3>
      {utkast.varer.length === 0 && <p>{t("ingenSorter")}</p>}
      <ul className="bonde-liste">
        {utkast.varer.map((vare) => (
          <li key={`${vare.art}/${vare.sort}`}>
            {t("vare", { navn: navn(vare.art, vare.sort), antall: vare.antall, pris: kr(vare.pris) })}
            {vare.med_i_rabatt ? t("iRabatten") : ""}
            {sorter[`${vare.art}/${vare.sort}`]?.venter && <small className="bonde-venter">{t("venter")}</small>}
            {sorter[`${vare.art}/${vare.sort}`]?.avvist && <small className="bonde-venter">{t("ikkeGodkjent")}</small>}
          </li>
        ))}
      </ul>
      {utkast.pakker.length > 0 && (
        <>
          <h3>{t("pakker")}</h3>
          <ul className="bonde-liste">
            {utkast.pakker.map((pakke, i) => (
              <li key={i}>
                {t("pakke", { navn: pakke.navn, pris: kr(pakke.pris) })}{" "}
                {pakke.innhold.map((del) => t("pakkedel", { antall: del.antall, navn: navn(del.art, del.sort) })).join(", ")}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
