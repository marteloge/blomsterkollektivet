"use client"

import { lagreLevering } from "@lib/bk/kasse"
import type { Hentested, Kasse } from "@lib/bk/kasse-typer"
import { sendesetning } from "@modules/bk/dropp/levering"
import { kr } from "@modules/bk/felles/format"
import { useLocale, useTranslations } from "next-intl"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { FormEvent, ReactNode, useRef, useState, useTransition } from "react"
import Adressefelt from "./adressefelt"

// Første trinn: hvem pluggene skal til. Lagres på brettet i Medusa, og frakten legges på. Går det bra, tegnes
// kassen på nytt med summen. Feilene er Medusas, på kundens språk, og det hun skrev, blir stående.
//
// Har droppet hentesteder, velger kunden mellom å få det sendt og å hente selv, og da hvor. Ved henting skjules
// adressefeltene: adressen på bestillingen er stedets, satt av Medusa. Valget står også i adressen (?levering=henting),
// så brettet ved siden av viser frakten for valget før det er lagret. Uten hentesteder er skjemaet som før.
// Runde 19 (design/runde19/kasse-trinn1-mobil.html): valget står først, fornavn og etternavn ved siden av hverandre,
// «valgfritt» i etiketten, meldingen til bonden bak en lenke, og ikke noe felt for landet. Landet er Norge, og
// backend setter det (forbered-kasse).
export default function Leveringsskjema(props: {
  dropp: string
  kunde: Kasse["kunde"]
  forslag: { fornavn: string; etternavn: string }
  frakt: number
  sendes: string
  hentesteder: Hentested[]
  // Hentestedet som er lagret på brettet, eller null.
  hentested: string | null
  // Hentestedet som var lagret, finnes ikke lenger. Adressen på brettet er stedets.
  hentingBorte: boolean
  henting: boolean
}) {
  const t = useTranslations("kasse.levering")
  const th = useTranslations("kasse.henting")
  const tk = useTranslations("dropp.kort")
  // «Sendes april 2027», eller bondens egen setning (modules/bk/dropp/levering.ts).
  const sending = sendesetning(props.sendes, useLocale(), (nar) => tk("sendes", { nar }))
  const [feil, settFeil] = useState<string | null>(null)
  const [venter, start] = useTransition()
  const [henting, settHenting] = useState(props.henting && props.hentesteder.length > 0)
  const ruter = useRouter()
  const sti = usePathname()
  const sok = useSearchParams()
  // Adressen kunden skrev sist. Hentet hun forrige gang, er adressen på brettet stedets, og den foreslås ikke. Det
  // gjelder også når stedet er slått av eller tatt ut siden: ellers ville pakken bli sendt til bonden.
  const a = props.hentested || props.hentingBorte ? null : props.kunde.adresse
  const navn = props.kunde.adresse
  // Ett sted er valgt på forhånd. Med flere velger kunden.
  const valgt = props.hentested ?? (props.hentesteder.length === 1 ? props.hentesteder[0].id : null)
  // Et forslag fra adressesøket fyller postnummer og poststed, og kunden går videre til telefonen.
  const postnummer = useRef<HTMLInputElement>(null)
  const poststed = useRef<HTMLInputElement>(null)
  const telefon = useRef<HTMLInputElement>(null)

  const velg = (ny: boolean) => {
    settHenting(ny)
    const neste = new URLSearchParams(sok.toString())
    // Begge valgene står i adressen, så et lagret valg ikke tar over når kunden bytter i «Endre».
    neste.set("levering", ny ? "henting" : "sending")
    const tekst = neste.toString().replace(/=(&|$)/g, "$1")
    ruter.replace(tekst ? `${sti}?${tekst}` : sti, { scroll: false })
  }

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const skjema = new FormData(e.currentTarget)
    start(async () => settFeil((await lagreLevering(props.dropp, skjema))?.feil ?? null))
  }

  const personvern = (del: ReactNode) => (
    <Link className="lenke" href="/personvern" target="_blank">
      {del}
    </Link>
  )
  const valgfritt = (navn: string) => (
    <span>
      {navn} <span className="valgfritt">({t("valgfritt")})</span>
    </span>
  )

  return (
    <form className="kasse-felter" onSubmit={send}>
      {props.hentingBorte && (
        <p className="kasse-feil hel" role="status">
          {th("borte")}
        </p>
      )}
      {props.hentesteder.length > 0 && (
        <fieldset className="kasse-felt hel kasse-levering">
          <legend>{th("hvordan")}</legend>
          <label className="kasse-valg">
            <input type="radio" name="levering" value="sending" checked={!henting} onChange={() => velg(false)} />
            <span>
              <b>{th("sendt")}</b>
              <small>{th("sendtUnder", { sending })}</small>
            </span>
            <span className="belop">{kr(props.frakt)}</span>
          </label>
          <label className="kasse-valg">
            <input type="radio" name="levering" value="henting" checked={henting} onChange={() => velg(true)} />
            <span>
              <b>{th("selv")}</b>
              <small>
                {props.hentesteder.length === 1
                  ? th("selvUnderEtt", { navn: props.hentesteder[0].navn, poststed: props.hentesteder[0].poststed })
                  : th("selvUnder", { antall: props.hentesteder.length })}
              </small>
            </span>
            <span className="belop">{kr(0)}</span>
          </label>
        </fieldset>
      )}
      {henting && (
        <fieldset className="kasse-felt hel kasse-levering">
          <legend>{th("hvor")}</legend>
          {props.hentesteder.map((h) => (
            <label className="kasse-valg" key={h.id}>
              <input type="radio" name="hentested" value={h.id} required defaultChecked={h.id === valgt} />
              <span>
                <b>{h.navn}</b>
                <small>
                  {h.adresse}, {h.postnummer} {h.poststed}
                </small>
                {h.merknad && <small>{h.merknad}</small>}
              </span>
            </label>
          ))}
          <p className="kasse-henteregel">{th("regelKort")}</p>
        </fieldset>
      )}
      <label className="kasse-felt hel">
        {t("epost")}
        {props.kunde.innlogget ? (
          <>
            <input type="email" value={props.kunde.epost ?? ""} readOnly />
            <small>{t("epostInnlogget")}</small>
          </>
        ) : (
          <input
            type="email"
            name="epost"
            autoComplete="email"
            required
            maxLength={200}
            defaultValue={props.kunde.epost ?? ""}
          />
        )}
      </label>
      <label className="kasse-felt">
        {t("fornavn")}
        <input name="fornavn" autoComplete="given-name" required maxLength={100} defaultValue={navn?.fornavn ?? props.forslag.fornavn} />
      </label>
      <label className="kasse-felt">
        {t("etternavn")}
        <input name="etternavn" autoComplete="family-name" required maxLength={100} defaultValue={navn?.etternavn ?? props.forslag.etternavn} />
      </label>
      {!henting && (
        <>
          <Adressefelt
            etikett={t("adresse")}
            startverdi={a?.adresse ?? ""}
            velg={(f) => {
              if (postnummer.current && poststed.current) {
                postnummer.current.value = f.postnummer
                poststed.current.value = f.poststed
              }
              telefon.current?.focus()
            }}
          />
          <div className="kasse-felt hel kasse-postrad">
            <label className="kasse-felt">
              {t("postnummer")}
              <input
                ref={postnummer}
                name="postnummer"
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="[0-9]{4}"
                maxLength={4}
                required
                defaultValue={a?.postnummer ?? ""}
              />
            </label>
            <label className="kasse-felt">
              {t("poststed")}
              <input
                ref={poststed}
                name="poststed"
                autoComplete="address-level2"
                required
                maxLength={100}
                defaultValue={a?.poststed ?? ""}
              />
            </label>
          </div>
          {/* Uten hentesteder står sendetiden ikke i valget over, så den står her. */}
          <p className="kasse-land">
            {props.hentesteder.length > 0 ? t("bareNorge") : t("sendesNorge", { sending })}
          </p>
        </>
      )}
      <label className="kasse-felt hel">
        {valgfritt(t("telefon"))}
        <input ref={telefon} type="tel" name="telefon" autoComplete="tel" maxLength={30} defaultValue={navn?.telefon ?? ""} />
      </label>
      {/* Meldingen til bonden bak en lenke. Står det en melding fra før, er den åpen. */}
      <details className="kasse-ekstra hel" open={!!props.kunde.melding}>
        <summary>{t("meldingApne")}</summary>
        <label className="kasse-felt">
          {valgfritt(t("melding"))}
          <textarea name="melding" rows={3} maxLength={500} defaultValue={props.kunde.melding ?? ""} />
        </label>
      </details>
      {/* E-posten om droppet til dem som har bestilt (apps/backend/src/workflows/ordre/kjopervarsel.ts). Den sendes
          bare til den som krysser av her. Ruten står tom til kunden selv sier ja. Teksten er den samme som kunden sa ja
          til før (DROPPVARSEL_VERSJON i apps/backend/src/lib/kjopervarsel.ts), bare med avkrysningen først. */}
      <label className="kasse-godta kasse-varselvalg">
        <input type="checkbox" name="varsel" defaultChecked={props.kunde.varsel} />
        <span>
          {t("jaVarsel")}
          <small>{t("varsel")}</small>
        </span>
      </label>
      {feil && (
        <p className="kasse-feil hel" role="alert">
          {feil}
        </p>
      )}
      <div className="kasse-felt hel">
        <button className="knapp" disabled={venter}>
          {venter ? t("lagrer") : t("videre")}
        </button>
      </div>
      {/* Hva navnet, adressen og telefonen brukes til. */}
      <p className="kasse-bruk">{henting ? th.rich("bruk", { lenke: personvern }) : t.rich("bruk", { lenke: personvern })}</p>
    </form>
  )
}
