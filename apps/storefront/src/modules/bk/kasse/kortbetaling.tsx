"use client"

import type { Kortfelt, Kortsvar } from "@lib/bk/kasse-typer"
import { fullforKortbetaling, startKortbetaling } from "@lib/bk/kasse"
import { kr } from "@modules/bk/felles/format"
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { type Appearance, loadStripe, type StripeElementLocale } from "@stripe/stripe-js"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react"

// KORTBETALINGEN i kassen (docs/kassedesign.md, «Betalingstrinnet»; skissen design/blaatrykk/kasse-kort.html).
//
// Kortfeltet er Stripes Payment Element, laget uten betaling («deferred intent»), så det vises med en gang og ingen
// betaling lages for den som bare ser på. Apple Pay og Google Pay står som egne valg i feltet når telefonen eller
// nettleseren har dem, og butikkens domene er registrert på bondens konto (docs/betaling-i-kassen.md). Når kunden
// trykker:
//   1. elements.submit() kontrollerer kortfeltet, eller åpner arket til Apple Pay eller Google Pay. Apple krever at
//      arket åpnes rett etter trykket, så ingenting som venter på nettet, må komme foran.
//   2. startKortbetaling: backend kontrollerer brettet og lager betalingen på bondens konto, med summen kunden så.
//      Er summen endret, lages ingenting, og kassen viser den nye summen.
//   3. stripe.confirmPayment reserverer beløpet på kortet. Banken kan vise sin egen kontroll (3D Secure) i en boks
//      over kassen. Må banken sende kunden videre, kommer hun tilbake til /kasse/betalt, som fullfører.
//   4. fullforKortbetaling: brettet blir en ordre, beløpet trekkes, og kunden sendes til kvitteringen. Stopper
//      bestillingen (utsolgt, stengt), har backend kansellert reservasjonen, og ingenting er trukket.
// Knappen sender bare én gang. Et kort kan bare bekreftes én gang hos Stripe, og fullføringen gir samme ordre to ganger.

// Utseendet til feltene, som feltene i trinn 1 (kasse.css). Skriften er systemets: kortfeltet ligger i en ramme fra
// Stripe, og butikkens skrift ligger hos oss. Valgt fane («Kort», «Apple Pay») har svart kant og hvit flate: fylt med
// burgunder lignet den betalknappen (design/runde19/kasse-trinn2-mobil.html). Etikettene står over feltene: inni
// feltene (labels: "floating") la Stripe utløpsdato og sikkerhetskode på hver sin rad på 390 px, og feltet ble 249 px
// høyt mot 167 px.
const UTSEENDE: Appearance = {
  theme: "flat",
  variables: {
    // Følger --kobolt i blaatrykk.css. Stripe leser ikke CSS-variabler, så fargen står her og må byttes sammen med den.
    colorPrimary: "#1746B6",
    colorBackground: "#FFFFFF",
    colorText: "#000000",
    colorDanger: "#B3402E",
    fontFamily: "Manrope, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    fontSizeBase: "16px",
    borderRadius: "999px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { border: "1px solid #c7c7c7", boxShadow: "none" },
    ".Input:focus": { outline: "2px solid #000000", boxShadow: "none" },
    ".Label": { fontWeight: "600", fontSize: "14.5px" },
    ".Tab": { border: "1px solid #c7c7c7", borderRadius: "14px", backgroundColor: "#FFFFFF", boxShadow: "none" },
    ".Tab:hover": { borderColor: "#000000", color: "#000000" },
    ".Tab--selected": { borderColor: "#000000", backgroundColor: "#FFFFFF", color: "#000000", boxShadow: "inset 0 0 0 1px #000000" },
    ".Tab--selected:hover": { borderColor: "#000000", backgroundColor: "#FFFFFF", color: "#000000" },
    ".Tab--selected:focus": { borderColor: "#000000", boxShadow: "inset 0 0 0 1px #000000, 0 0 0 2px #000000" },
    ".TabIcon--selected": { fill: "#000000", color: "#000000" },
    ".TabLabel--selected": { color: "#000000" },
  },
}

const STRIPESPRAK: Record<string, StripeElementLocale> = { nb: "nb", sv: "sv", da: "da", en: "en" }

// Navnet og adressen sendes med kortet til bondens konto hos Stripe. Dem får bonden uansett på pakkelisten. E-posten
// sendes ikke: vilkårene lover at bonden ikke får den.
// Adressen er null når kunden henter selv: adressen på brettet er da hentestedets, og den er ikke kortadressen hennes.
type Kunde = { navn: string; adresse: string | null; postnummer: string | null; poststed: string | null }

// Det som står i meldingen over knappen. Hver sier om noe er trukket.
type Melding =
  | { type: "avvist"; stripe: string | null }
  | { type: "bank" }
  | { type: "vilkar"; tekst: string }
  | { type: "ukjent" }
  | { type: "lasting" }
  | (Extract<Kortsvar, { feil: string }> & { type: "stopp" })

type Props = {
  dropp: string
  // Stien til kassen. Banken sender kunden tilbake til <sti>/betalt.
  kassesti: string
  droppsti: string
  kort: Kortfelt
  total: number
  merke: string
  sprak: string
  kunde: Kunde
  kanBestilles: boolean
  vilkar: ReactNode
  // Kunden er sendt tilbake fra banken (/kasse/betalt): «avbrutt» eller «stoppet».
  retur: string | null
}

export default function Kortbetaling(props: Props) {
  const { kort } = props
  // Stripe.js lastes én gang per konto. Betalingen ligger på bondens konto, så Stripe.js må vite hvilken.
  const stripe = useMemo(
    () => loadStripe(kort.nokkel, { stripeAccount: kort.konto, locale: STRIPESPRAK[props.sprak] ?? "auto" }),
    [kort.nokkel, kort.konto, props.sprak]
  )
  return (
    <Elements
      stripe={stripe}
      options={{
        mode: "payment",
        amount: kort.belop_ore,
        currency: "nok",
        captureMethod: "manual",
        // Det samme som betalingen på serveren sier (allowed_payment_method_types i stripe-betaling/service.ts).
        allowedPaymentMethodTypes: ["card"],
        appearance: UTSEENDE,
        locale: STRIPESPRAK[props.sprak] ?? "auto",
      }}
    >
      <Skjema {...props} />
    </Elements>
  )
}

function Skjema(props: Props) {
  const t = useTranslations("kasse.betaling")
  const tv = useTranslations("kasse.vilkar")
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  const [lastet, settLastet] = useState(false)
  const [tilstand, settTilstand] = useState<"klar" | "betaler" | "banken" | "fullforer">("klar")
  const [melding, settMelding] = useState<Melding | null>(
    props.retur === "avbrutt"
      ? { type: "bank" }
      : props.retur === "stoppet"
        ? { type: "stopp", feil: "", kode: "stoppet", reservert: true }
        : null
  )
  const sendt = useRef(false)
  const sperret = melding?.type === "stopp" && melding.kode !== "endret"
  const kan = props.kanBestilles && lastet && !!stripe && !!elements && !sperret
  const opptatt = tilstand !== "klar"

  // Banken bruker mer enn noen sekunder: da er det trolig bankens egen kontroll som vises.
  useEffect(() => {
    if (tilstand !== "betaler") {
      return
    }
    const tid = setTimeout(() => settTilstand((na) => (na === "betaler" ? "banken" : na)), 4000)
    return () => clearTimeout(tid)
  }, [tilstand])

  const stopp = (svar: Extract<Kortsvar, { feil: string }>) => {
    settMelding({ ...svar, type: "stopp" })
    settTilstand("klar")
    sendt.current = false
    // Summen, brettet og om droppet er åpent, tegnes på nytt. Kortet blir stående i feltet.
    router.refresh()
  }

  const fullfor = async () => {
    settTilstand("fullforer")
    // Går det bra, sendes kunden til kvitteringen, og det kommer ikke noe svar hit.
    const svar = await fullforKortbetaling(props.dropp)
    if (svar && "feil" in svar) {
      stopp(svar)
    }
  }

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (sendt.current || !kan || !stripe || !elements) {
      return
    }
    const vilkar = new FormData(e.currentTarget).get("vilkar") === "ja"
    if (!vilkar) {
      settMelding({ type: "vilkar", tekst: tv("godta") })
      return
    }
    sendt.current = true
    settMelding(null)
    try {
      // Arket til Apple Pay eller Google Pay står åpent her til kunden har godkjent. Knappen sier «Betaler» først
      // etterpå, så den ikke sier «Venter på banken» mens kunden ser på arket.
      const kontroll = await elements.submit()
      if (kontroll.error) {
        // Stripe viser feilen under feltet, eller kunden lukket arket. Ingenting er sendt.
        sendt.current = false
        return
      }
      settTilstand("betaler")
      const start = await startKortbetaling(props.dropp, props.kort.belop_ore, true)
      if ("feil" in start) {
        stopp(start)
        return
      }
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret: start.client_secret,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}${props.kassesti}/betalt`,
          payment_method_data: {
            // Adressefeltene er slått av i kortfeltet, så Stripe krever alle feltene her. Ved henting er bare landet
            // kjent, og resten er null.
            billing_details: {
              name: props.kunde.navn,
              address: {
                country: "NO",
                postal_code: props.kunde.postnummer,
                line1: props.kunde.adresse,
                city: props.kunde.poststed,
                line2: props.kunde.adresse === null ? null : "",
                state: props.kunde.adresse === null ? null : "",
              },
            },
          },
        },
      })
      if (error) {
        if (error.type !== "card_error" && error.type !== "validation_error") {
          console.error("Stripe svarte uventet", error.type, error.code, error.message)
        }
        // Et nytt trykk på en betaling som alt er reservert (to faner): bestillingen gjøres ferdig.
        if (error.code === "payment_intent_unexpected_state" && error.payment_intent?.status === "requires_capture") {
          return await fullfor()
        }
        settMelding(
          error.code === "payment_intent_authentication_failure"
            ? { type: "bank" }
            : error.type === "card_error" || error.type === "validation_error"
              ? { type: "avvist", stripe: error.message ?? null }
              : { type: "ukjent" }
        )
        settTilstand("klar")
        sendt.current = false
        return
      }
      if (paymentIntent?.status === "requires_capture" || paymentIntent?.status === "succeeded") {
        return await fullfor()
      }
      settMelding({ type: "ukjent" })
      settTilstand("klar")
      sendt.current = false
    } catch (feil) {
      // redirect() fra serveren er ikke en feil: Next sender kunden til kvitteringen.
      if (feil instanceof Error && feil.message === "NEXT_REDIRECT") {
        throw feil
      }
      console.error("Kortbetalingen feilet", feil)
      settMelding({ type: "ukjent" })
      settTilstand("klar")
      sendt.current = false
    }
  }

  const knapp = !props.kanBestilles
    ? t("stengtKnapp")
    : tilstand === "betaler"
      ? t("betaler")
      : tilstand === "banken"
        ? t("venterBank")
        : tilstand === "fullforer"
          ? t("fullforer")
          : t("knapp", { sum: kr(props.total) })

  return (
    <form onSubmit={send} className={`kasse-kortbetaling${opptatt ? " betaler" : ""}`}>
      {props.kort.test && (
        <div className="kasse-testband" role="note">
          <b>{t("testTittel")}</b>
          <span>{t("testTekst")}</span>
        </div>
      )}
      <div className="kasse-kortfelt" aria-label={t("kortfelt")} aria-busy={!lastet}>
        {!lastet && melding?.type !== "lasting" && (
          <div className="kasse-kortfelt-laster" aria-hidden="true">
            <span className="hel" />
            <span />
            <span />
          </div>
        )}
        <PaymentElement
          options={{
            layout: "tabs",
            // Navnet og adressen er fylt ut i trinn 1, og sendes med når kortet bekreftes. E-posten står på «auto»:
            // med «never» krever Stripe at vi sender den, og et kort trenger den ikke, så feltet vises ikke.
            fields: { billingDetails: { name: "never", address: "never" } },
            // Kort, Apple Pay og Google Pay (docs/betaling-i-kassen.md). Ikke Link: den lagrer kortet hos Stripe.
            wallets: { applePay: "auto", googlePay: "auto", link: "never" },
            terms: { card: "never" },
          }}
          onReady={() => settLastet(true)}
          onLoadError={() => settMelding({ type: "lasting" })}
        />
      </div>
      <p className="kasse-kortkilde">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="3" y="7" width="10" height="7" rx="1.5" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
        </svg>
        {t("sikker")}
      </p>
      {props.vilkar}
      {melding && <Meldingen melding={melding} merke={props.merke} droppsti={props.droppsti} />}
      <div className="kasse-betal">
        <label className="kasse-godta">
          <input type="checkbox" name="vilkar" value="ja" required disabled={!props.kanBestilles || opptatt} />
          <span>{tv("godta")}</span>
        </label>
        <button className={`knapp${opptatt ? " venter" : ""}`} disabled={!kan || opptatt} aria-busy={opptatt}>
          {opptatt && <span className="kasse-snurr" aria-hidden="true" />}
          {knapp}
        </button>
      </div>
      {/* Når kortet trekkes, og at beløpet står med bondens navn (docs/kasse.md: teksten ved knappen sier når). */}
      {props.kanBestilles && <p className="kasse-trekkes">{opptatt ? t("ikkeLukk") : t("trekkes")}</p>}
    </form>
  )
}

function Meldingen({ melding, merke, droppsti }: { melding: Melding; merke: string; droppsti: string }) {
  const t = useTranslations("kasse.betaling.feil")
  const tb = useTranslations("kasse.brett")
  if (melding.type === "vilkar") {
    return (
      <p className="kasse-feil" role="alert">
        {melding.tekst}
      </p>
    )
  }
  const [tittel, tekst, ekstra]: [string, string | null, ReactNode] =
    melding.type === "avvist"
      ? [t("avvistTittel"), melding.stripe ? `${melding.stripe} ${t("avvist")}` : t("avvist"), null]
      : melding.type === "bank"
        ? [t("bankTittel"), t("bank"), null]
        : melding.type === "lasting"
          ? [t("lasting"), null, null]
          : melding.type === "ukjent"
            ? [t("ukjentTittel"), t("ukjent"), null]
            : melding.kode === "endret"
              ? [melding.sum !== undefined ? t("endretTittel", { sum: kr(melding.sum) }) : melding.feil, t("endret"), null]
              : melding.kode === "stengt"
                ? [t("stengtTittel"), t("stengt"), null]
                : melding.kode === "ikke_klar"
                  ? [t("ikkeKlarTittel", { merke }), t("ikkeKlar"), null]
                  : [
                      melding.feil || t("ikkeTrukket"),
                      melding.feil ? (melding.reservert ? t("utsolgt") : t("ikkeTrukket")) : null,
                      <a key="endre" className="lenke" href={droppsti}>
                        {tb("endre")}
                      </a>,
                    ]
  const reservert = melding.type === "stopp" && melding.reservert && melding.kode !== "endret"
  return (
    <div className="kasse-melding" role="alert">
      <b>{tittel}</b>
      {tekst && <p>{tekst}</p>}
      {reservert && <p>{t("reservert")}</p>}
      {ekstra && <p>{ekstra}</p>}
    </div>
  )
}
