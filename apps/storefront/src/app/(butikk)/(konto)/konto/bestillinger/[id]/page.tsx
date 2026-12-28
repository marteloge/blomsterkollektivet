import { hentDropp, hentKunde } from "@lib/bk/api"
import { hentKvittering, settDroppvarsel } from "@lib/bk/kasse"
import { skrivOmBestilling } from "@lib/bk/samtale"
import Kvittering from "@modules/bk/kasse/kvittering"
import Kontonav from "@modules/bk/ordre/kontonav"
import { statusnokkel } from "@modules/bk/ordre/status"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import "styles/kasse.css"
import "styles/varsler.css"
import "styles/ordre.css"
import "styles/samtale.css"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ordre.meta")
  return { title: t("konto"), robots: { index: false, follow: false } }
}

// ÉN BESTILLING under Min side: status og sporing øverst, og kvitteringen. Kontoen som bestilte, ser den uten nøkkel.
export default async function Bestilling({ params }: Props) {
  const { id } = await params
  const kunde = await hentKunde()
  if (!kunde) {
    redirect(`/logg-inn?neste=${encodeURIComponent(`/konto/bestillinger/${id}`)}`)
  }
  const k = await hentKvittering(id, undefined)
  if (!k) {
    notFound()
  }
  const [dropp, t, ts, tsa] = await Promise.all([
    hentDropp(k.dropp.handle),
    getTranslations("ordre.konto"),
    getTranslations("ordre.status"),
    getTranslations("samtale.knapp"),
  ])
  const navn = [kunde.first_name, kunde.last_name].filter(Boolean).join(" ") || kunde.email

  return (
    <div className="vs">
      <div className="vs-konto">
        <Kontonav navn={navn} her="bestillinger" />
        <div className="innhold">
          <Link className="lenke" href="/konto/bestillinger">
            {t("tilbake")}
          </Link>
          <Kvittering
            k={k}
            dropp={dropp}
            leggTil={`/bestilling/${encodeURIComponent(id)}/legg-til`}
            varsel={settDroppvarsel.bind(null, id, undefined, !k.droppvarsel)}
            status={
              <p className="ordre-status ordre-kunde">
                <span className="ordre-lapp" data-status={k.status}>
                  {ts(statusnokkel(k))}
                </span>
                {k.sporingsnummer && <span>{t("sporing", { nummer: k.sporingsnummer })}</span>}
                {k.selger && (
                  <form action={skrivOmBestilling} className="sa-skrivtil">
                    <input type="hidden" name="ordre" value={k.id} />
                    <input type="hidden" name="konto" value="1" />
                    <button className="knapp sa-kontur">{tsa("tilBonden", { navn: k.selger.merke })}</button>
                  </form>
                )}
              </p>
            }
          />
        </div>
      </div>
    </div>
  )
}
