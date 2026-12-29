import type { Kasse } from "@lib/bk/kasse-typer"
import { droppadresse } from "@lib/bk/nettsted"
import type { Dropp } from "@lib/bk/typer"
import { KasseRabattkode } from "@modules/bk/dropp/rabattkode"
import { sortlinjenavn } from "@modules/bk/dropp/vare"
import { kr, stor } from "@modules/bk/felles/format"
import { merkene } from "@modules/bk/felles/bondemerke"
import { useFormatter, useTranslations } from "next-intl"
import Link from "next/link"
import Brettlinje from "./brettlinje"
import { hoderPaBrett } from "./felles"

// Summen brettet og betalingen viser. Før adressen er lagt inn, står frakten fra droppet og summen brettet har.
// Etterpå er alt Medusas sum for handlekurven, med frakten lagt på og merverdiavgiften som er med. Ingenting regnes
// ut her, bortsett fra frakten for valget i skjemaet før det er lagret: 0 kr ved henting, droppets frakt ved sending.
// henting: kunden har valgt å hente selv i skjemaet. redigerer: skjemaet står åpent (første gang, eller «Endre»).
function summen(kasse: Kasse, henting: boolean, redigerer: boolean) {
  const { brett, sum, klar } = kasse
  const fraSkjema = redigerer && !kasse.tillegg
  const frakt = fraSkjema ? (henting ? 0 : kasse.dropp.frakt) : klar ? sum.frakt : brett.frakt
  // Varene etter rabatt, uten frakt, så frakten for valget kan legges til.
  const utenFrakt = klar ? sum.total - sum.frakt : brett.a_betale - (brett.linjer.length ? brett.frakt : 0)
  return {
    varer: klar ? sum.varer : brett.sum,
    // Mengderabatten og rabattkoden hver for seg. Begge er Medusas beløp på linjene, de samme før og etter adressen.
    rabatt: brett.rabatt.belop,
    kode: brett.rabattkode,
    hentes: fraSkjema ? henting : !!(kasse.henting || kasse.tillegg?.henting),
    frakt,
    total: fraSkjema ? Math.round((utenFrakt + (brett.linjer.length ? frakt : 0)) * 100) / 100 : klar ? sum.total : brett.a_betale,
  }
}

function linjenavn(dropp: Dropp, linje: Kasse["brett"]["linjer"][number]) {
  if (linje.type === "pakke") {
    return dropp.pakker.find((p) => p.id === linje.vare_id)?.navn
  }
  const sort = dropp.sorter.find((s) => s.id === linje.vare_id)
  return sort && sortlinjenavn(dropp, sort)
}

// Rabattlinjene, frakten og «Å betale». Felles for brettet og summen over betalingsknappen.
function Sumlinjer({ kasse, henting, redigerer }: { kasse: Kasse; henting: boolean; redigerer: boolean }) {
  const t = useTranslations("kasse")
  const td = useTranslations("dropp")
  const { rabatt, kode, hentes, frakt, total } = summen(kasse, henting, redigerer)
  return (
    <>
      <dl className="sum kasse-sum">
        {rabatt > 0 && (
          <div className="spart">
            <dt>
              <em className="pst">{td("antall.minusProsent", { prosent: kasse.brett.rabatt.prosent })}</em>{" "}
              {td("brett.duHar", { antall: kasse.brett.rabatt.teller })}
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
      {kasse.klar && kasse.selger?.mva_registrert && <span className="kasse-mva">{t("brett.mva", { belop: kr(kasse.sum.mva) })}</span>}
    </>
  )
}

// Summen øverst i «Dette sier du ja til», rett over avkrysningen og knappen: hver linje, frakten og hva som skal
// betales. Bare på mobil. På stor skjerm står den samme summen i brettet til høyre (kasse.css).
export function Summen({ kasse, dropp }: { kasse: Kasse; dropp: Dropp }) {
  const td = useTranslations("dropp")
  const t = useTranslations("kasse")
  return (
    <div className="kasse-summen">
      <ul className="linjer">
        {kasse.brett.linjer.map((linje) => (
          <li key={linje.vare_id}>
            <span>
              {linjenavn(dropp, linje)},{" "}
              {linje.type === "pakke"
                ? t("brett.pakke", { antall: linje.antall, plugger: linje.plugger })
                : td("antall.plugger", { antall: linje.antall })}
            </span>
            <span className="belop">{kr(linje.sum)}</span>
          </li>
        ))}
      </ul>
      <Sumlinjer kasse={kasse} henting={false} redigerer={false} />
    </div>
  )
}

// BRETTET i kassen: rundene med blomsterhodene, linjene og summen, som skuffen på droppsiden. På stor skjerm står
// det i høyre kolonne. På mobil er det én linje øverst, som åpnes med et trykk (brettlinje.tsx).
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
  const { brett } = kasse
  // Droppet er fra alle bøndene i det.
  const fra = merkene(format, [...(kasse.selger ? [kasse.selger] : []), ...kasse.dropp.medbonder])
  const hoder = hoderPaBrett(dropp, brett.linjer)
  // Rutene fylles opp til hele rader, så brettet ser ut som et brett.
  const tomme = (6 - (hoder.length % 6)) % 6
  const { varer, total } = summen(kasse, henting, redigerer)
  const hva = [
    brett.plugger && td("antall.plugger", { antall: brett.plugger }),
    brett.pakker && td("antall.pakker", { antall: brett.pakker }),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <aside className="kasse-brett" aria-labelledby="kassebrett">
      <Brettlinje
        vis={t("brett.vis")}
        skjul={t("brett.skjul")}
        linje={
          <>
            {hoder.length > 0 && (
              <span className="kasse-hoder" aria-hidden="true">
                {hoder.slice(0, 3).map(({ sort }) =>
                  // eslint-disable-next-line @next/next/no-img-element
                  sort.portrett ? <img key={sort.id} src={sort.portrett.url} alt="" /> : null
                )}
              </span>
            )}
            <span className="kasse-hva">
              <b>{t("brett.linje", { hva, merke: fra })}</b>
              <small>{t("brett.linjeSum", { dropp: kasse.dropp.navn, sum: kr(total) })}</small>
            </span>
          </>
        }
      >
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
          {brett.linjer.map((linje) => (
            <li key={linje.vare_id}>
              <span>
                <b>{linjenavn(dropp, linje)}</b>
                {linje.type === "pakke"
                  ? t("brett.pakke", { antall: linje.antall, plugger: linje.plugger })
                  : td("antall.plugger", { antall: linje.antall })}
              </span>
              <span className="belop">{kr(linje.sum)}</span>
            </li>
          ))}
        </ul>
        <dl className="sum kasse-sum kasse-varer">
          <div>
            <dt>{stor(hva)}</dt>
            <dd>{kr(varer)}</dd>
          </div>
        </dl>
        <Sumlinjer kasse={kasse} henting={henting} redigerer={redigerer} />
        {/* Rabattkoden, bare i sluttsalget. Samme felt som i brettet på droppsiden. */}
        <KasseRabattkode dropp={kasse.dropp.handle} brett={brett} />
        <Link className="lenke kasse-endre" href={droppadresse(kasse.selger?.handle, kasse.dropp.handle)}>
          {t("brett.endre")}
        </Link>
      </Brettlinje>
    </aside>
  )
}
