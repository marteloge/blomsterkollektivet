import { Kartbonde } from "@lib/bk/kart-typer"
import { bondeadresse } from "@lib/bk/nettsted"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { Folgknapp } from "@modules/bk/folg/folgknapp"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { CSSProperties } from "react"

// DE ANDRE TILSTANDENE på «Alle dropp» (design/runde17/dropp-ny-mal.js): ingen dropp passer valgene, ingen dropp
// i det hele tatt, og bare ett dropp. Påmeldingen er nyhetsbrevet på forsiden, som sier fra når et dropp åpner, og
// følgingen er den samme knappen som på bondens side.

// Ingen dropp passer valgene: midtstilt, uten tegning. Forslagene tar bort ett valg og sier hvor mange man da får.
export async function Tomtresultat({
  forslag,
  fjernAlle,
}: {
  forslag: { navn: string; antall: number; href: string }[]
  fjernAlle: string
}) {
  const t = await getTranslations("dropp.liste")
  return (
    <div className="tomtresultat">
      <h2>{t("tom.tittel")}</h2>
      {forslag.length > 0 && (
        <>
          <p>{t("tom.taBort")}</p>
          <ul>
            {forslag.map((f) => (
              <li key={f.href}>
                <Link className="valgpille" href={f.href} scroll={false}>
                  {t("tom.uten", { navn: f.navn })}
                  <small>
                    {f.antall}
                    <span className="skjult"> {t("filter.droppord", { antall: f.antall })}</span>
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <p>
        <Link className="fjernalle" href={fjernAlle} scroll={false}>
          {t("filter.fjernAlle")}
        </Link>
      </p>
    </div>
  )
}

// Ingen dropp er ute: tegningene, nyhetsbrevet, og bøndene man kan følge for å få e-post når de åpner et dropp.
export async function Ingendropp({ bonder }: { bonder: Kartbonde[] }) {
  const t = await getTranslations("dropp.liste.ingen")
  return (
    <article className="vindu ingenvindu" aria-labelledby="ingen-tittel">
      <div className="tegninger" aria-hidden="true">
        {(["kosmos", "skabiosa", "knopp"] as const).map((motiv) => (
          <span
            key={motiv}
            className={`tegning t-${motiv}`}
            style={{ "--motiv": `url("/blaatrykk/blomster/${motiv}.svg")` } as CSSProperties}
          />
        ))}
      </div>
      <div className="vinduinn">
        <h2 id="ingen-tittel">{t("tittel")}</h2>
        <p className="vingress">{t("tekst")}</p>
        <p className="ingenvalg">
          <Link className="knapp" href="/#nyhetsbrev">
            {t("brev")}
          </Link>
        </p>
        {bonder.length > 0 && (
          <>
            <p className="folgtittel">{t("folg")}</p>
            <ul className="folgliste">
              {bonder.map((bonde) => (
                <li key={bonde.handle}>
                  <span className="portrett">
                    {bonde.bilde ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={bonde.bilde} alt="" loading="lazy" style={utsnitt(bonde)} />
                    ) : (
                      <span aria-hidden="true">{bonde.merke.charAt(0)}</span>
                    )}
                  </span>
                  <span>
                    <Link href={bondeadresse(bonde.handle)}>
                      <b>{bonde.merke}</b>
                    </Link>
                    {bonde.sted}
                  </span>
                  <Folgknapp variant="liten" info={{ mal: { type: "bonde", handle: bonde.handle }, navn: bonde.merke }} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </article>
  )
}

// Bare ett dropp: en smal linje under, så siden ikke slutter brått.
export async function Nestedropp() {
  const t = await getTranslations("dropp.liste.neste")
  return (
    <div className="nestedropp">
      <p>
        <b>{t("tittel")}</b> {t("tekst")}
      </p>
      <Link className="knapp" href="/#nyhetsbrev">
        {t("knapp")}
      </Link>
    </div>
  )
}
