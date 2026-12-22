import { hentBondeSamtaler } from "@lib/bk/samtale"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { ReactNode } from "react"
import Samtaleliste from "./liste"

// BONDENS INNBOKS (/admin/innboks og /admin/innboks/<id>): filteret, søket og listen, og samtalen ved siden av.
// På stor skjerm står listen og samtalen side om side. På mobil er listen én side og samtalen en annen:
// «data-apen» skjuler listen når en samtale er åpen (styles/samtale.css).

export type Filter = { type?: string; ulest?: string; q?: string }

const FILTRE = [
  { navn: "alle", query: {} },
  { navn: "uleste", query: { ulest: "1" } },
  { navn: "ordre", query: { type: "ordre" } },
  { navn: "foresporsel", query: { type: "foresporsel" } },
  { navn: "pamelding", query: { type: "pamelding" } },
  { navn: "kontakt", query: { type: "kontakt" } },
  { navn: "vurdering", query: { type: "vurdering" } },
] as const

const sokestreng = (f: Filter) => {
  const p = new URLSearchParams()
  if (f.type) p.set("type", f.type)
  if (f.ulest) p.set("ulest", "1")
  if (f.q) p.set("q", f.q)
  const s = p.toString()
  return s ? `?${s}` : ""
}

export default async function Innboks({ filter, apen, children }: { filter: Filter; apen?: string; children: ReactNode }) {
  const [t, liste] = await Promise.all([
    getTranslations("admin.innboks"),
    hentBondeSamtaler({ type: filter.type, ulest: filter.ulest === "1", q: filter.q }),
  ])
  const aktiv = FILTRE.find((f) => {
    const q: Record<string, string | undefined> = f.query
    return q.type === filter.type && (q.ulest === "1") === (filter.ulest === "1")
  })?.navn

  return (
    <div className="sa-innboks" data-apen={apen ? "" : undefined}>
      <div className="sa-venstre">
        <h1>
          {t("tittel")}
          {liste && liste.ulest > 0 && <span className="sa-tall">{t("uleste", { antall: liste.ulest })}</span>}
        </h1>
        <nav className="sa-filter" aria-label={t("filter")}>
          {FILTRE.map((f) => (
            <Link key={f.navn} href={`/admin/innboks${sokestreng({ ...f.query, q: filter.q })}`} aria-current={f.navn === aktiv ? "true" : undefined}>
              {t(`filtre.${f.navn}`)}
            </Link>
          ))}
        </nav>
        <form className="sa-sok" action="/admin/innboks" role="search">
          {filter.type && <input type="hidden" name="type" value={filter.type} />}
          {filter.ulest && <input type="hidden" name="ulest" value="1" />}
          <label htmlFor="sa-sok">{t("sok")}</label>
          <input id="sa-sok" type="search" name="q" defaultValue={filter.q} maxLength={100} />
          <button className="knapp konto-kontur">{t("sokKnapp")}</button>
        </form>
        {liste === null ? (
          <p className="konto-feil">{t("gikkIkke")}</p>
        ) : (
          <Samtaleliste samtaler={liste.samtaler} base="/admin/innboks" her={apen} sok={sokestreng(filter)} jeg="bonde" />
        )}
      </div>
      <div className="sa-hoyre">{children}</div>
    </div>
  )
}

export { sokestreng }
