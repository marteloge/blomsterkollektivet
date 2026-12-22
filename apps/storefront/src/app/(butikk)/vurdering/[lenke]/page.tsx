import { hentBondesideOffentlig } from "@lib/bk/api"
import { bondeadresse } from "@lib/bk/nettsted"
import { hentVurdering } from "@lib/bk/vurdering"
import Vurderingsramme from "@modules/bk/vurdering/ramme"
import Vurderingsskjemaet from "@modules/bk/vurdering/skjema"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"

// VURDER KJØPET: /vurdering/<lenke>, lenken i e-posten etter pakken og etter blomstringen (docs/vurderinger.md).
// Lenken er signert og gjelder bare ett kjøp, så siden skal aldri i søk, og ingen lenker herfra sender adressen videre.
// ?stjerner=1–5 kommer fra stjernene i e-posten og velger stjernene på det første kortet.

type Props = { params: Promise<{ lenke: string }>; searchParams: Promise<{ stjerner?: string }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("vurdering")
  return { title: t("meta"), robots: { index: false, follow: false }, referrer: "no-referrer" }
}

export default async function Vurderingsside(props: Props) {
  const [{ lenke }, { stjerner }] = await Promise.all([props.params, props.searchParams])
  const data = await hentVurdering(lenke)
  // En lenke som ikke stemmer (endret, laget av noen andre, eller ikke sendt ennå), finnes ikke: 404 (not-found.tsx).
  if (!data) {
    notFound()
  }
  const bonde = data.bonde ? await hentBondesideOffentlig(data.bonde.handle) : null
  const valgt = Number(stjerner)
  return (
    <Vurderingsramme
      bonde={bonde}
      tilbake={data.bonde ? { href: bondeadresse(data.bonde.handle), tekst: data.bonde.merke } : null}
    >
      <Vurderingsskjemaet
        lenke={lenke}
        data={data}
        startStjerner={Number.isInteger(valgt) && valgt >= 1 && valgt <= 5 ? valgt : null}
      />
    </Vurderingsramme>
  )
}
