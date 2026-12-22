import type { Hvem, Samtale } from "@lib/bk/samtale"
import { useTranslations } from "next-intl"
import { ReactNode } from "react"
import Kontekst from "./kontekst"
import MeldInn from "./meld-inn"
import Meldinger from "./meldinger"
import Oppfrisk from "./oppfrisk"
import Skrivefelt from "./skrivefelt"

// ÉN SAMTALE med konteksten, slik både bonden og kunden ser den. Konteksten står over meldingene på mobil og til
// høyre på stor skjerm (styles/samtale.css). En lukket samtale har ikke skrivefelt, og sier hvorfor.
export default function Samtalevisning(props: {
  samtale: Samtale
  hvem: Hvem
  // Samtalens id, eller nøkkelen når hun kommer fra lenken.
  id: string
  topp?: ReactNode
  // I innboksen er «Innboks» sidens h1, og emnet står under den.
  under?: boolean
  verktoy?: ReactNode
  kontekstHandlinger?: ReactNode
}) {
  const { samtale, hvem, id } = props
  const t = useTranslations("samtale")
  const jeg = hvem === "bonde" ? "bonde" : "kunde"
  const motpart = jeg === "bonde" ? samtale.kunde_navn : samtale.bonde.navn
  const Tittel = props.under ? "h2" : "h1"

  return (
    <div className="sa-samtale">
      <Oppfrisk />
      <div className="sa-hoved">
        <header className="sa-hode">
          {props.topp}
          <Tittel>{samtale.emne}</Tittel>
          <p className="sa-med">
            {t("med", { navn: motpart })} · {t(`type.${samtale.type}`)}
          </p>
        </header>
        {samtale.kontekst && (
          <div className="sa-kontekstplass">
            <Kontekst kontekst={samtale.kontekst} hvem={hvem} handlinger={props.kontekstHandlinger} />
          </div>
        )}
        <Meldinger samtale={samtale} jeg={jeg} />
        {samtale.status === "lukket" ? (
          <p className="sa-stengt" role="status">
            {jeg === "kunde"
              ? t("lukket.kunde", { navn: samtale.bonde.navn })
              : samtale.lukket_av === "admin"
                ? t("lukket.bondeAdmin")
                : samtale.lukket_av === "kunde"
                  ? t("lukket.bondeKunde")
                  : t("lukket.bonde")}
          </p>
        ) : (
          <Skrivefelt hvem={hvem} id={id} til={motpart} />
        )}
        <div className="sa-verktoy">
          {props.verktoy}
          <MeldInn hvem={hvem} id={id} meldt={samtale.meldt} />
        </div>
      </div>
    </div>
  )
}
