import { hentSamtale, svarForesporsel } from "@lib/bk/samtale"
import { krevBonde } from "@modules/bk/bonde/vakt"
import Innboks, { sokestreng, type Filter } from "@modules/bk/samtale/innboks"
import Statusknapp from "@modules/bk/samtale/status-knapp"
import Samtalevisning from "@modules/bk/samtale/visning"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import { notFound } from "next/navigation"
import "styles/samtale.css"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Filter> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("innboks") }
}

// ÉN SAMTALE i innboksen. Å åpne den merker den som lest. Konteksten har godta og avslå for en forespørsel.
export default async function Samtaleside({ params, searchParams }: Props) {
  const { id } = await params
  await krevBonde(`/admin/innboks/${id}`)
  const [filter, samtale, t] = await Promise.all([searchParams, hentSamtale("bonde", id), getTranslations("admin.innboks")])
  if (!samtale) {
    notFound()
  }
  const k = samtale.kontekst
  return (
    <Innboks filter={filter} apen={id}>
      <Samtalevisning
        samtale={samtale}
        hvem="bonde"
        under
        id={id}
        topp={
          <Link className="lenke sa-tilbake" href={`/admin/innboks${sokestreng(filter)}`}>
            {t("tilbake")}
          </Link>
        }
        kontekstHandlinger={
          k?.type === "foresporsel" && k.id && k.status !== "avslatt" ? (
            <form action={svarForesporsel} className="sa-knapper">
              <input type="hidden" name="mottaker" value={k.id} />
              {k.status !== "svart" && (
                <button className="knapp" name="handling" value="godta">
                  {t("godta")}
                </button>
              )}
              <button className="knapp konto-kontur" name="handling" value="avsla">
                {t("avsla")}
              </button>
              <small>{t("avslaHjelp")}</small>
            </form>
          ) : undefined
        }
        verktoy={
          samtale.status === "apen" ? (
            <Statusknapp id={id} handling="lukk" tekst={t("lukk")} />
          ) : samtale.lukket_av === "bonde" ? (
            // Bare det hun lukket selv, kan hun åpne igjen.
            <Statusknapp id={id} handling="apne" tekst={t("apne")} />
          ) : undefined
        }
      />
    </Innboks>
  )
}
