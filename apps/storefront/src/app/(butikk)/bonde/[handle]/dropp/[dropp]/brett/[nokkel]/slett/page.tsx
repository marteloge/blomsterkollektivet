import { hentDropp } from "@lib/bk/api"
import { droppadresse } from "@lib/bk/nettsted"
import { hentPlanlagtBrett, slettPlanlagtBrett } from "@lib/bk/planlagt-brett"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import { bondeneI, merkene } from "@modules/bk/felles/bondemerke"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import "styles/varsler.css"

type Props = {
  params: Promise<{ handle: string; dropp: string; nokkel: string }>
  searchParams: Promise<{ ferdig?: string }>
}

// Ingenting her skal i søkemotorer, og nøkkelen i adressen skal ikke sendes videre til andre nettsteder.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dropp.planlegg.side")
  return { title: t("tittel"), robots: { index: false, follow: false }, referrer: "no-referrer" }
}

// SLETT BRETTET: lenken nederst i e-posten «<dropp> har åpnet, brettet ditt venter». Siden sletter ikke når den
// åpnes: lenkeskannere i e-postprogram åpner lenker på forhånd. Hun trykker «Slett brettet», og raden slettes med
// e-posten (apps/backend/src/workflows/brett/planlagt-brett.ts).
export default async function Slettside(props: Props) {
  const [{ dropp: handle, nokkel: kodet }, { ferdig }] = await Promise.all([props.params, props.searchParams])
  const nokkel = decodeURIComponent(kodet)
  const [dropp, t, format] = await Promise.all([
    hentDropp(handle),
    getTranslations("dropp.planlegg.side"),
    getFormatter(),
  ])
  if (!dropp?.bonde) {
    notFound()
  }
  const til = droppadresse(dropp.bonde.handle, dropp.handle)
  const plan = ferdig === undefined ? await hentPlanlagtBrett(dropp.handle, nokkel) : null

  async function slett() {
    "use server"
    await slettPlanlagtBrett(handle, nokkel)
    redirect("?ferdig")
  }

  return (
    <div className="varsler-side">
      <Hode />
      <main className="bredde">
        <div className="vs vs-ugyldig">
          {ferdig !== undefined ? (
            <>
              <h1>{t("ferdig")}</h1>
              <p role="status">{t("ferdigTekst", { dropp: dropp.navn })}</p>
            </>
          ) : plan ? (
            <>
              <h1>{t("tittel")}</h1>
              <p>{t("tekst", { dropp: dropp.navn, bonde: merkene(format, bondeneI(dropp)) })}</p>
              <form action={slett}>
                <button className="knapp">{t("knapp")}</button>
              </form>
            </>
          ) : (
            <>
              <h1>{t("tittel")}</h1>
              <p>{t("finnesIkke")}</p>
            </>
          )}
          <p>
            <Link className="lenke" href={til}>
              {t("tilbake", { dropp: dropp.navn })}
            </Link>
          </p>
        </div>
      </main>
      <Bunn />
    </div>
  )
}
