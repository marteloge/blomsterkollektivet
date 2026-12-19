import { Utkast } from "@lib/bk/typer"
import { dato, flere, kr } from "@modules/bk/felles/format"
import { Sortinfo } from "./oppsett"

// Utkastet slik bonden sendte det til godkjenning, til å lese.
export default function Oppsummering({ utkast, sorter }: { utkast: Utkast; sorter: Record<string, Sortinfo> }) {
  const navn = (art: string, sort: string) => sorter[`${art}/${sort}`]?.navn ?? sort
  return (
    <div className="bonde-oppsummering">
      <dl className="bonde-fakta">
        <dt>Navn</dt>
        <dd>{utkast.navn}</dd>
        {utkast.ingress && (
          <>
            <dt>Tekst</dt>
            <dd>{utkast.ingress}</dd>
          </>
        )}
        <dt>Sendes</dt>
        <dd>{utkast.sendes}</dd>
        <dt>Bestillingsfrist</dt>
        <dd>{utkast.frist ? dato(utkast.frist) : "Ikke satt"}</dd>
        <dt>Selges i</dt>
        <dd>{flere(utkast.enhet, "plugg", "plugger")} av samme sort</dd>
        <dt>Frakt</dt>
        <dd>{kr(utkast.frakt)}</dd>
        {utkast.tagger.length > 0 && (
          <>
            <dt>Merkelapper</dt>
            <dd>{utkast.tagger.join(", ")}</dd>
          </>
        )}
        {utkast.levering.length > 0 && (
          <>
            <dt>Levering</dt>
            <dd>{utkast.levering.join(", ")}</dd>
          </>
        )}
        {utkast.rabattrinn.length > 0 && (
          <>
            <dt>Rabatt</dt>
            <dd>
              {utkast.rabattrinn.map((trinn) => `${trinn.prosent} % fra ${trinn.fra} plugger`).join(", ")}
            </dd>
          </>
        )}
      </dl>
      <h3>Sorter</h3>
      {utkast.varer.length === 0 && <p>Ingen sorter.</p>}
      <ul className="bonde-liste">
        {utkast.varer.map((vare) => (
          <li key={`${vare.art}/${vare.sort}`}>
            {navn(vare.art, vare.sort)}: {flere(vare.antall, "plugg", "plugger")}, {kr(vare.pris)} per plugg
            {vare.med_i_rabatt ? ", med i rabatten" : ""}
            {sorter[`${vare.art}/${vare.sort}`]?.venter && <small className="bonde-venter">Venter på godkjenning</small>}
            {sorter[`${vare.art}/${vare.sort}`]?.avvist && <small className="bonde-venter">Ikke godkjent</small>}
          </li>
        ))}
      </ul>
      {utkast.pakker.length > 0 && (
        <>
          <h3>Pakker</h3>
          <ul className="bonde-liste">
            {utkast.pakker.map((pakke, i) => (
              <li key={i}>
                {pakke.navn}, {kr(pakke.pris)}:{" "}
                {pakke.innhold.map((del) => `${del.antall} ${navn(del.art, del.sort)}`).join(", ")}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
