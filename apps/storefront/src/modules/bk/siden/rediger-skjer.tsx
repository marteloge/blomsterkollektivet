"use client"

import type { MinSide } from "@lib/bk/api"
import { Hendelse, HENDELSESTYPER } from "@lib/bk/bondeside-typer"
import { lagreHendelse, slettHendelse, Sidesvar } from "@lib/bk/siden"
import { MinBonde } from "@lib/bk/typer"
import { stor } from "@modules/bk/felles/format"
import { useFormatter, useTranslations } from "next-intl"
import { Fragment, useEffect, useState } from "react"
import { Bildevalg, Felt, fraFokus, Fokusvelger, Merknad, tilFokus, useVerktoy, Valg } from "./felter"
import { Ikon } from "./ikoner"
import Link from "next/link"
import { hendelseside } from "@modules/bk/hendelse/adresser"

// DET SOM SKJER: kurs, dager i hagen, marked. Hver hendelse lagres for seg med en gang («Legg ut» og «Lagre
// hendelsen»), og kan slettes. Datoene fra droppene (åpner og siste dag å bestille) kommer av seg selv.
// Påmelding på siden («her», bolk 4): folk melder seg på rett på siden hennes. Listen står på /admin/pameldinger, og
// her står hvor mange som er påmeldt neste gang.

type Props = {
  // Bondens adresse, til lenken til kurssiden og selvplukksiden.
  handle: string
  hendelser: Hendelse[]
  dropp: MinBonde["dropp"]
  sted: string
  bruk: (svar: Sidesvar) => MinSide | null
  settUlagret: (ulagret: boolean) => void
}

// Hele hendelsen uten id, slik skjemaet holder den.
// pameldte og handle (adressen) settes av serveren og sendes ikke med.
type Skjemadata = Omit<Hendelse, "id" | "pameldte" | "handle">

const iso = (dato: Date) => dato.toLocaleDateString("sv-SE", { timeZone: "Europe/Oslo" })
const dag = (iso: string) => new Date(`${iso}T00:00`)
// Datoen som tekst (YYYY-MM-DD) fra en dato i nettleserens tid, slik dag() lager den.
const somDato = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

// Neste gang hendelsen er, fra og med i dag (YYYY-MM-DD). En hendelse som gjentas, går videre hver uke eller måned
// til siste gang. Null når den er over.
export function nesteGang(h: Pick<Hendelse, "dato" | "gjentas" | "gjentas_til">, idag: string): string | null {
  if (h.dato >= idag) {
    return h.dato
  }
  if (h.gjentas === "nei" || !h.gjentas_til || h.gjentas_til < idag) {
    return null
  }
  const start = dag(h.dato)
  // Høyst fem år med uker. Siste gang er passert lenge før det.
  for (let i = 1; i < 260; i++) {
    const neste = somDato(
      h.gjentas === "uke"
        ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7 * i)
        : new Date(start.getFullYear(), start.getMonth() + i, start.getDate())
    )
    if (neste > h.gjentas_til) {
      return null
    }
    if (neste >= idag) {
      return neste
    }
  }
  return null
}
const MED_PAMELDING: Hendelse["type"][] = ["kurs", "selvplukk", "aapen_hage"]

// Siste gang, når hun velger at hendelsen gjentas: åtte uker etter første gang. Hun retter den selv.
const atteUkerEtter = (dato: string) => {
  const d = dag(dato)
  return somDato(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 56))
}

const tomHendelse = (): Skjemadata => {
  const om14 = new Date()
  om14.setDate(om14.getDate() + 14)
  return {
    type: "kurs",
    tittel: "",
    tekst: null,
    dato: iso(om14),
    fra: "11:00",
    til: "14:00",
    gjentas: "nei",
    gjentas_til: null,
    sted: "hagen",
    sted_tekst: null,
    pris: null,
    plasser: null,
    pamelding: "ingen",
    lenke: null,
    bilde: null,
    bilde_fokus: null,
  }
}

type Rad = { dato: string; tittel: string; linje: string; hendelse?: Hendelse }

export default function RedigerSkjer({ handle, hendelser, dropp, sted, bruk, settUlagret }: Props) {
  const t = useTranslations("admin.siden.skjer")
  const th = useTranslations("hendelse.admin")
  const tp = useTranslations("pamelding.redigering")
  const format = useFormatter()
  const { spor, beskjed } = useVerktoy()
  const [skjema, settSkjema] = useState<{ id: string | null; data: Skjemadata; start: string } | null>(null)
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, settVenter] = useState(false)
  const idag = iso(new Date())

  const ulagret = !!skjema && JSON.stringify(skjema.data) !== skjema.start
  useEffect(() => settUlagret(ulagret), [ulagret, settUlagret])

  const kl = (tid: string) => tid.replace(/^0/, "").replace(":00", "").replace(":", ".")
  const nar = (h: Pick<Hendelse, "dato" | "fra" | "til" | "gjentas" | "gjentas_til">) => {
    const ukedag = format.dateTime(dag(h.dato), { weekday: "long" })
    const tid = h.fra && h.til ? ` ${t("kl", { fra: kl(h.fra), til: kl(h.til) })}` : ""
    const til = h.gjentas_til ? format.dateTime(dag(h.gjentas_til), { day: "numeric", month: "long" }) : ""
    if (h.gjentas === "uke" && til) {
      return t("nar.uke", { ukedag, tid, til })
    }
    if (h.gjentas === "maned" && til) {
      return t("nar.maned", { tid, til })
    }
    return `${stor(ukedag)}${tid}`
  }

  const fraDropp: Rad[] = dropp.flatMap((d) => [
    ...(d.apner_at && (d.status === "planlagt" || d.status === "kommer")
      ? [{ dato: iso(new Date(d.apner_at)), tittel: t("droppApner", { navn: d.navn }), linje: t("fraDroppet") }]
      : []),
    ...(d.frist_at && d.status !== "sendt"
      ? [{ dato: iso(new Date(d.frist_at)), tittel: t("droppFrist", { navn: d.navn }), linje: t("tilMidnatt") }]
      : []),
  ])
  // Hendelser som gjentas, står på datoen for neste gang.
  const egne = hendelser.map((h) => {
    const neste = nesteGang(h, idag)
    return { dato: neste ?? h.dato, over: !neste, tittel: h.tittel, linje: [nar(h), h.pris].filter(Boolean).join(" · "), hendelse: h }
  })
  const kommende: Rad[] = [...egne.filter((r) => !r.over), ...fraDropp.filter((r) => r.dato >= idag)].sort((a, b) =>
    a.dato.localeCompare(b.dato)
  )
  const tidligere: Rad[] = egne.filter((r) => r.over).sort((a, b) => b.dato.localeCompare(a.dato))

  const apne = (id: string | null, data: Skjemadata) => {
    settFeil(null)
    settSkjema({ id, data, start: JSON.stringify(data) })
  }
  const endre = (endring: Partial<Skjemadata>) =>
    settSkjema((s) => (s ? { ...s, data: { ...s.data, ...endring } } : s))

  // Plassene som er tatt fra i dag og fremover. De påmeldte får e-post når hendelsen slettes eller tiden endres.
  const pameldteFremover = (h: Hendelse) =>
    Object.entries(h.pameldte ?? {})
      .filter(([dato]) => dato >= idag)
      .reduce((sum, [, antall]) => sum + antall, 0)

  const lagre = async () => {
    if (!skjema) {
      return
    }
    const h = skjema.data
    if (!h.tittel.trim()) {
      settFeil(t("manglerTittel"))
      document.getElementById("siden-hendelse-tittel")?.focus()
      return
    }
    const lagretHendelse = skjema.id ? hendelser.find((x) => x.id === skjema.id) : undefined
    const tidEndret =
      !!lagretHendelse &&
      (["dato", "fra", "til", "gjentas", "gjentas_til"] as const).some(
        (felt) => (lagretHendelse[felt] ?? null) !== ((h.gjentas === "nei" && felt === "gjentas_til" ? null : h[felt]) ?? null)
      )
    const antall = lagretHendelse && tidEndret ? pameldteFremover(lagretHendelse) : 0
    if (antall && !(await spor(tp("flyttTittel"), tp("flyttTekst", { antall }), tp("flyttKnapp")))) {
      return
    }
    settVenter(true)
    const data: Skjemadata = {
      ...h,
      tittel: h.tittel.trim(),
      gjentas_til: h.gjentas === "nei" ? null : h.gjentas_til,
      sted_tekst: h.sted === "annet" ? h.sted_tekst : null,
      lenke: h.pamelding === "lenke" ? h.lenke : null,
    }
    const side = bruk(await lagreHendelse(skjema.id, data))
    settVenter(false)
    if (side) {
      settSkjema(null)
      beskjed(skjema.id ? t("lagret", { tittel: data.tittel }) : t("lagtUt", { tittel: data.tittel }))
    }
  }

  const slett = async (h: Hendelse) => {
    const antall = pameldteFremover(h)
    const tekst = t("slettTekst", { tittel: h.tittel })
    if (!(await spor(t("slettTittel"), antall ? `${tekst} ${tp("slettAdvarsel", { antall })}` : tekst, t("slett")))) {
      return
    }
    if (bruk(await slettHendelse(h.id))) {
      beskjed(t("slettet", { tittel: h.tittel }))
    }
  }

  const liste = (rader: Rad[]) => {
    let mnd = ""
    return (
      <ol className="hendelser">
        {rader.map((r, i) => {
          const d = dag(r.dato)
          const denne = format.dateTime(d, { month: "long", year: "numeric" })
          const hode = denne !== mnd ? (mnd = denne) : null
          const h = r.hendelse
          // Kurset og selvplukken har egne sider så lenge de ikke er passert.
          const side = h && r.dato >= idag ? hendelseside(handle, h) : null
          return (
            <Fragment key={h?.id ?? `${r.dato}-${i}`}>
              {hode ? <li className="mnd">{hode}</li> : null}
              <li className={`hendelse${h ? "" : " fradropp"}`}>
                <div className="dato">
                  <b>{d.getDate()}</b>
                  <span>{format.dateTime(d, { month: "short" }).replace(".", "")}</span>
                </div>
                <div>
                  <h4>
                    {h ? <span className="typelapp">{t(`typer.${h.type}`)}</span> : null}
                    {r.tittel}
                  </h4>
                  <p>{r.linje}</p>
                  {side ? (
                    <p className="pameldte">
                      {th("adresse")}: <code>{side}</code>
                      {" · "}
                      <a href={side} target="_blank" rel="noopener">
                        {th("seSiden")}
                      </a>
                    </p>
                  ) : null}
                  {h?.pamelding === "her" ? (
                    <p className="pameldte">
                      {h.plasser
                        ? tp("tatt", { tatt: h.pameldte[r.dato] ?? 0, plasser: h.plasser })
                        : tp("tattUten", { tatt: h.pameldte[r.dato] ?? 0 })}
                      {" · "}
                      <Link href={`/admin/pameldinger#${h.id}`}>{tp("sePameldinger")}</Link>
                    </p>
                  ) : null}
                </div>
                {h ? (
                  <div className="knapperad">
                    <button
                      type="button"
                      className="ikonknapp"
                      aria-label={t("endreNavn", { tittel: h.tittel })}
                      onClick={() => {
                        const { id, pameldte: _pameldte, handle: _handle, ...data } = h
                        apne(id, data)
                      }}
                    >
                      <Ikon.blyant />
                    </button>
                    <button
                      type="button"
                      className="ikonknapp"
                      aria-label={t("slettNavn", { tittel: h.tittel })}
                      onClick={() => slett(h)}
                    >
                      <Ikon.soppel />
                    </button>
                  </div>
                ) : (
                  <span className="fralapp">{t("fraDroppet")}</span>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    )
  }

  if (skjema) {
    const h = skjema.data
    const pamelding = MED_PAMELDING.includes(h.type)
    return (
      <div className="skjema">
        <h3 className="smatittel">{skjema.id ? t("endre") : t("ny")}</h3>
        <fieldset>
          <legend>{t("hvaSlags")}</legend>
          <Valg
            navn="siden-type"
            verdi={h.type}
            sett={(type) =>
              endre({
                type,
                pamelding: h.pamelding === "her" && !MED_PAMELDING.includes(type) ? "ingen" : h.pamelding,
              })
            }
            valg={HENDELSESTYPER.map((type) => ({ verdi: type, tekst: t(`typer.${type}`) }))}
          />
        </fieldset>
        <Felt
          id="siden-hendelse-tittel"
          etikett={t("tittel")}
          verdi={h.tittel}
          sett={(tittel) => {
            settFeil(null)
            endre({ tittel })
          }}
          maks={60}
          plass={t("tittelPlass")}
          feil={feil ?? undefined}
        />
        <div className="tre">
          <Felt etikett={t("dato")} type="date" verdi={h.dato} sett={(dato) => dato && endre({ dato })} />
          <Felt etikett={t("fra")} type="time" verdi={h.fra ?? ""} sett={(fra) => endre({ fra: fra || null })} />
          <Felt etikett={t("til")} type="time" verdi={h.til ?? ""} sett={(til) => endre({ til: til || null })} />
        </div>
        <fieldset>
          <legend>{t("gjentas")}</legend>
          <Valg
            navn="siden-gjentas"
            verdi={h.gjentas}
            sett={(gjentas) =>
              endre({ gjentas, gjentas_til: gjentas === "nei" ? null : (h.gjentas_til ?? atteUkerEtter(h.dato)) })
            }
            valg={[
              { verdi: "nei", tekst: t("gjentasNei") },
              { verdi: "uke", tekst: t("gjentasUke") },
              { verdi: "maned", tekst: t("gjentasManed") },
            ]}
          />
        </fieldset>
        {h.gjentas !== "nei" ? (
          <Felt
            etikett={t("sisteGang")}
            type="date"
            verdi={h.gjentas_til ?? ""}
            sett={(gjentas_til) => endre({ gjentas_til: gjentas_til || null })}
          />
        ) : null}
        <fieldset>
          <legend>{t("sted")}</legend>
          <Valg
            navn="siden-sted"
            verdi={h.sted}
            sett={(s) => endre({ sted: s })}
            valg={[
              { verdi: "hagen", tekst: t("hagen") },
              { verdi: "annet", tekst: t("annetSted") },
            ]}
          />
        </fieldset>
        {h.sted === "annet" ? (
          <Felt
            etikett={t("hvor")}
            verdi={h.sted_tekst ?? ""}
            sett={(s) => endre({ sted_tekst: s || null })}
            maks={80}
            plass={t("hvorPlass")}
          />
        ) : (
          <p className="hjelp stedhjelp">{t("hagenHjelp", { sted })}</p>
        )}
        <div className="to">
          <Felt etikett={t("pris")} verdi={h.pris ?? ""} sett={(pris) => endre({ pris: pris || null })} maks={40} plass={t("prisPlass")} />
          <Felt
            etikett={t("plasser")}
            type="number"
            verdi={h.plasser === null ? "" : String(h.plasser)}
            sett={(p) => endre({ plasser: p === "" ? null : Math.max(1, Math.round(Number(p))) || null })}
            plass={t("plasserPlass")}
          />
        </div>
        <fieldset>
          <legend>{t("pamelding")}</legend>
          <Valg
            navn="siden-pamelding"
            verdi={h.pamelding}
            sett={(p) => endre({ pamelding: p })}
            valg={[
              { verdi: "ingen", tekst: t("pameldingIngen") },
              { verdi: "lenke", tekst: t("pameldingLenke") },
              ...(pamelding ? [{ verdi: "her" as const, tekst: t("pameldingHer") }] : []),
            ]}
          />
          {pamelding && h.pamelding === "her" ? (
            <p className="hjelp" id="siden-pamher">
              {tp("herHjelp")} {tp("plasserHjelp")}
            </p>
          ) : null}
        </fieldset>
        {h.pamelding === "lenke" ? (
          <Felt
            etikett={t("lenke")}
            type="url"
            verdi={h.lenke ?? ""}
            sett={(lenke) => endre({ lenke: lenke || null })}
            plass="https://"
            auto="url"
          />
        ) : null}
        <Felt
          etikett={t("tekst")}
          verdi={h.tekst ?? ""}
          sett={(tekst) => endre({ tekst: tekst || null })}
          maks={160}
          rader={3}
          hjelp={t("tekstHjelp")}
        />
        <div className="felt">
          <span className="etikett">{t("bildet")}</span>
          <Bildevalg
            valgt={h.bilde}
            velg={(bilde) => endre({ bilde, bilde_fokus: h.bilde === bilde ? h.bilde_fokus : "50% 50%" })}
            etikett={t("bildetTil")}
          />
          {h.bilde ? (
            <div className="bildefelt">
              <Fokusvelger
                fil={h.bilde}
                fokus={fraFokus(h.bilde_fokus)}
                sett={(f) => endre({ bilde_fokus: tilFokus(f) })}
                etikett={t("midten")}
              />
              <button type="button" className="lenkeknapp dus" onClick={() => endre({ bilde: null, bilde_fokus: null })}>
                {t("fjernBilde")}
              </button>
            </div>
          ) : null}
        </div>
        <div className="knapperad">
          <button type="button" className="knapp liten" onClick={lagre} disabled={venter}>
            {skjema.id ? t("lagreHendelsen") : t("leggUt")}
          </button>
          <button type="button" className="lenkeknapp" onClick={() => settSkjema(null)}>
            {t("avbryt")}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <p>
        <button type="button" className="knapp liten" onClick={() => apne(null, tomHendelse())}>
          {t("nyHendelse")}
        </button>
      </p>
      {kommende.length ? liste(kommende) : <Merknad>{t("ingen")}</Merknad>}
      <p className="hjelp">{t("droppHjelp")}</p>
      {tidligere.length ? (
        <>
          <h3 className="smatittel">{t("tidligere")}</h3>
          {liste(tidligere)}
        </>
      ) : null}
    </>
  )
}
