import type { Kasse } from "@lib/bk/kasse-typer"
import { droppadresse } from "@lib/bk/nettsted"
import type { Dropp } from "@lib/bk/typer"
import { KasseRabattkode } from "@modules/bk/dropp/rabattkode"
import { kr, stor } from "@modules/bk/felles/format"
import { merkene } from "@modules/bk/felles/bondemerke"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import { hoderPaBrett, Selger } from "./felles"

// BRETTET i kassen: rundene med blomsterhodene, linjene og summen, som skuffen på droppsiden.
// Før adressen er lagt inn, står frakten fra droppet og summen brettet har. Etterpå er alt Medusas sum for
// handlekurven, med frakten lagt på og merverdiavgiften som er med. Ingenting regnes ut her.
// henting: kunden har valgt å hente selv i skjemaet. redigerer: skjemaet står åpent (første gang, eller «Endre»).
// Da følger frakten og summen valget i skjemaet før det er lagret: 0 kr ved henting, droppets frakt ved sending.
export default function Kassebrett({
  kasse,
  dropp,
  henting = false,
  redigerer = false,
}: {
  kasse: Kasse
  dropp: Dropp
  henting?: boolean
  redigerer?: boolean
}) {
  const t = useTranslations("kasse")
  const td = useTranslations("dropp")
  const format = useFormatter()
  const { brett, sum, klar } = kasse
  // Droppet er fra alle bøndene i det. Selgeren, som står under, er hovedbonden alene.
  const fra = merkene(format, [...(kasse.selger ? [kasse.selger] : []), ...kasse.dropp.medbonder])
  const hoder = hoderPaBrett(dropp, brett.linjer)
  // Rutene fylles opp til hele rader, så brettet ser ut som et brett.
  const tomme = (6 - (hoder.length % 6)) % 6
  const varer = klar ? sum.varer : brett.sum
  // Mengderabatten og rabattkoden hver for seg. Begge er Medusas beløp på linjene, de samme før og etter adressen.
  const rabatt = brett.rabatt.belop
  const kode = brett.rabattkode
  // Valget i skjemaet gjelder til det er lagret. Ellers er det Medusas sum for det som er lagret.
  const fraSkjema = redigerer && !kasse.tillegg
  const hentes = fraSkjema ? henting : !!(kasse.henting || kasse.tillegg?.henting)
  const frakt = fraSkjema ? (henting ? 0 : kasse.dropp.frakt) : klar ? sum.frakt : brett.frakt
  // Varene etter rabatt, uten frakt, så frakten for valget kan legges til.
  const utenFrakt = klar ? sum.total - sum.frakt : brett.a_betale - (brett.linjer.length ? brett.frakt : 0)
  const total = fraSkjema ? Math.round((utenFrakt + (brett.linjer.length ? frakt : 0)) * 100) / 100 : klar ? sum.total : brett.a_betale
  const hva = [
    brett.plugger && td("antall.plugger", { antall: brett.plugger }),
    brett.pakker && td("antall.pakker", { antall: brett.pakker }),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <aside className="kasse-brett" aria-labelledby="kassebrett">
      <h2 id="kassebrett">{t("brett.tittel")}</h2>
      <p className="kasse-fra">{t("brett.fra", { dropp: kasse.dropp.navn, merke: fra })}</p>
      {hoder.length > 0 && (
        <div className="rute" aria-hidden="true">
          {hoder.map(({ sort, n }) => (
            <span className="hull fylt" key={sort.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {sort.portrett && <img src={sort.portrett.url} alt="" />}
              <b>{n}</b>
            </span>
          ))}
          {Array.from({ length: tomme }, (_, i) => (
            <span className="hull" key={`tom-${i}`} />
          ))}
        </div>
      )}
      <ul className="linjer">
        {brett.linjer.map((linje) => {
          const navn =
            linje.type === "pakke"
              ? dropp.pakker.find((p) => p.id === linje.vare_id)?.navn
              : dropp.sorter.find((s) => s.id === linje.vare_id)?.fullt_navn
          return (
            <li key={linje.vare_id}>
              <span>
                <b>{navn}</b>
                {linje.type === "pakke"
                  ? t("brett.pakke", { antall: linje.antall, plugger: linje.plugger })
                  : td("antall.plugger", { antall: linje.antall })}
              </span>
              <span className="belop">{kr(linje.sum)}</span>
            </li>
          )
        })}
      </ul>
      <dl className="sum kasse-sum">
        <div>
          <dt>{stor(hva)}</dt>
          <dd>{kr(varer)}</dd>
        </div>
        {rabatt > 0 && (
          <div className="spart">
            <dt>
              <em className="pst">{td("antall.minusProsent", { prosent: brett.rabatt.prosent })}</em>{" "}
              {td("brett.duHar", { antall: brett.rabatt.teller })}
            </dt>
            <dd>−{kr(rabatt)}</dd>
          </div>
        )}
        {kode && kode.belop > 0 && (
          <div className="spart">
            <dt>
              <em className="pst">{td("antall.minusProsent", { prosent: kode.prosent })}</em>{" "}
              {td("sluttsalg.kode.linje", { kode: kode.kode })}
              <small>{td("sluttsalg.kode.under")}</small>
            </dt>
            <dd>−{kr(kode.belop)}</dd>
          </div>
        )}
        <div>
          <dt>{hentes ? t("brett.henting") : t("brett.frakt")}</dt>
          <dd>{kr(frakt)}</dd>
        </div>
      </dl>
      <dl className="sum kasse-betale">
        <div className="alt">
          <dt>{t("brett.aBetale")}</dt>
          <dd>{kr(total)}</dd>
        </div>
      </dl>
      {/* Merverdiavgiften står bare når selgeren er registrert i Merverdiavgiftsregisteret. */}
      {klar && kasse.selger?.mva_registrert && <span className="kasse-mva">{t("brett.mva", { belop: kr(sum.mva) })}</span>}
      {/* Rabattkoden, bare i sluttsalget. Samme felt som i brettet på droppsiden. */}
      <KasseRabattkode dropp={kasse.dropp.handle} brett={brett} />
      <Link className="lenke kasse-endre" href={droppadresse(kasse.selger?.handle, kasse.dropp.handle)}>
        {t("brett.endre")}
      </Link>
      {kasse.selger && <Selger selger={{ ...kasse.selger, sted: kasse.selger.poststed || kasse.selger.sted }} />}
    </aside>
  )
}
