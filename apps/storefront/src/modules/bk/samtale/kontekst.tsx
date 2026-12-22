import type { Hvem, Kontekst as KontekstData } from "@lib/bk/samtale"
import { kr } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { ReactNode } from "react"

// KONTEKSTEN ved siden av samtalen: det samtalen gjelder. Bonden ser adressen og telefonen til kunden og lenken til
// pakkelisten. Kunden ser sin egen bestilling. «handlinger» er knappene under, som godta og avslå for en forespørsel.
export default function Kontekst({
  kontekst,
  hvem,
  handlinger,
}: {
  kontekst: KontekstData
  hvem: Hvem
  handlinger?: ReactNode
}) {
  const t = useTranslations("samtale.kontekst")
  const ts = useTranslations("ordre.status")
  const tf = useTranslations("foresporsel")
  const format = useFormatter()
  const dato = (d: string) => format.dateTime(new Date(d), { day: "numeric", month: "long", year: "numeric" })
  let tittel = ""
  let rader: [string, ReactNode][] = []
  let lenke: { href: string; tekst: string } | null = null
  let tekst: string | null = null

  switch (kontekst.type) {
    case "ordre": {
      tittel = t("ordre", { nummer: kontekst.nummer })
      rader = [
        [t("dropp"), kontekst.dropp.navn],
        [t("bestilt"), dato(kontekst.dato)],
        [t("status"), ts.has(kontekst.status) ? ts(kontekst.status) : kontekst.status],
        [
          t("varer"),
          <ul key="v" className="sa-varer">
            {kontekst.linjer.map((l, i) => (
              <li key={i}>
                {l.antall} × {l.navn}
              </li>
            ))}
          </ul>,
        ],
        [t("sum"), kr(kontekst.sum)],
      ]
      if (kontekst.sporingsnummer) rader.push([t("sporing"), kontekst.sporingsnummer])
      if (kontekst.adresse) rader.push([t("adresse"), kontekst.adresse])
      if (kontekst.telefon) rader.push([t("telefon"), <a key="t" className="lenke" href={`tel:${kontekst.telefon.replace(/\s/g, "")}`}>{kontekst.telefon}</a>])
      // Bestillingen på Min side krever innlogging, så den som kom fra lenken i e-posten får ingen lenke dit.
      lenke =
        hvem === "bonde"
          ? { href: `/admin/dropp/${kontekst.dropp.handle}/ordre`, tekst: t("pakkelisten") }
          : hvem === "kunde" && kontekst.id
            ? { href: `/konto/bestillinger/${kontekst.id}`, tekst: t("bestillingen") }
            : null
      break
    }
    case "foresporsel": {
      const f = kontekst
      tittel = `${t("foresporsel")}: ${tf(`anledning.${f.anledning}`)}`
      rader = (
        [
          [tf("sammendrag.nar"), f.fleksibel ? tf("sammendrag.fleksibel") : f.dato ? format.dateTime(new Date(`${f.dato}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : ""],
          [tf("sammendrag.hvor"), [f.sted, f.levering.map((l) => tf(`levering.${l}`).toLowerCase()).join(", ")].filter(Boolean).join(", ")],
          [tf("sammendrag.hva"), f.produkter.map((p) => tf(`produkt.${p}`)).join(", ")],
          [tf("sammendrag.farger"), f.farger.map((x) => tf(`farge.${x}`)).join(", ")],
          [tf("sammendrag.blomster"), f.blomster.map((b) => (b === "overrask" ? tf("overrask") : b)).join(", ")],
          [tf("sammendrag.budsjett"), f.budsjett ? tf(`budsjett.${f.budsjett}`) : ""],
          [tf("sammendrag.usproytet"), f.usproytet ? tf("sammendrag.ja") : ""],
          [t("status"), f.status ? t(`foresporselstatus.${f.status}`) : ""],
          [t("telefon"), f.telefon ?? ""],
          [t("andre"), f.andre === undefined ? "" : t("andreAntall", { antall: f.andre })],
        ] as [string, string][]
      ).filter(([, v]) => v)
      break
    }
    case "pamelding": {
      const h = kontekst.hendelse
      tittel = h.tittel
      const tid = [h.fra, h.til].filter(Boolean).join("–")
      rader = [
        [t("nar"), [dato(h.dato), tid].filter(Boolean).join(", ")],
        [t("plasser"), String(kontekst.plasser)],
        [t("status"), t.has(`pameldingstatus.${kontekst.status}`) ? t(`pameldingstatus.${kontekst.status}`) : kontekst.status],
      ]
      break
    }
    case "kontakt": {
      tittel = t("kontakt")
      if (kontekst.telefon) rader.push([t("telefon"), kontekst.telefon])
      break
    }
    case "vurdering": {
      tittel = t("vurdering")
      rader = [
        [
          t("stjerner"),
          <span key="s" role="img" aria-label={t("stjernerAv", { antall: kontekst.stjerner })}>
            {"★".repeat(kontekst.stjerner)}
            <span aria-hidden="true" className="sa-dempet">{"★".repeat(Math.max(0, 5 - kontekst.stjerner))}</span>
          </span>,
        ],
        [t("gjelder"), kontekst.gjelder],
      ]
      tekst = kontekst.tekst
      break
    }
  }

  return (
    <aside className="sa-kontekst" aria-label={t("tittel")}>
      <h2>{tittel}</h2>
      {rader.length > 0 && (
        <dl>
          {rader.map(([n, v]) => (
            <div key={n}>
              <dt>{n}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {tekst && <p className="sa-sitat">{tekst}</p>}
      {lenke && (
        <Link className="lenke" href={lenke.href}>
          {lenke.tekst}
        </Link>
      )}
      {handlinger}
    </aside>
  )
}
