import { hentDropp, hentKunde } from "@lib/bk/api"
import { hentBrett } from "@lib/bk/brett"
import { hentApenBestilling } from "@lib/bk/kasse"
import { absolutt, bondeadresse, droppadresse, NETTSTED, sidedata } from "@lib/bk/nettsted"
import { hentPlanlagtBrett } from "@lib/bk/planlagt-brett"
import { erProvedropp } from "@lib/bk/prove"
import { Dropp } from "@lib/bk/typer"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { sendesetning } from "@modules/bk/dropp/levering"
import Droppside from "@modules/bk/dropp/droppside"
import { bondeneI } from "@modules/bk/felles/bondemerke"
import Bunn from "@modules/bk/felles/bunn"
import { dagerTil } from "@modules/bk/felles/format"
import Hode from "@modules/bk/felles/hode"
import { Metadata } from "next"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import { notFound, permanentRedirect } from "next/navigation"

type Props = {
  params: Promise<{ handle: string; dropp: string }>
  // brett: nøkkelen fra e-posten «<dropp> har åpnet, brettet ditt venter». Da hentes brettet hun lagret fram.
  // kode: rabattkoden fra bondens lenke. Den legges på brettet i sluttsalget (modules/bk/dropp/rabattkode.tsx).
  searchParams: Promise<{ brett?: string; kode?: string }>
}

// Droppet ligger under bonden sin. Står en annen bonde i adressen (hun har byttet navn), sendes kunden til riktig.
async function finnDroppet({ params }: Pick<Props, "params">, kode?: string) {
  const { handle, dropp: droppHandle } = await params
  const dropp = await hentDropp(droppHandle, kode)
  if (!dropp?.bonde) {
    notFound()
  }
  if (dropp.bonde.handle !== handle) {
    permanentRedirect(`${droppadresse(dropp.bonde.handle, dropp.handle)}${kode ? `?kode=${encodeURIComponent(kode)}` : ""}`)
  }
  return { ...dropp, bonde: dropp.bonde }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dropp = await finnDroppet({ params })
  const [t, tk, format, sprak] = await Promise.all([
    getTranslations("dropp.meta"),
    getTranslations("dropp.kort"),
    getFormatter(),
    getLocale(),
  ])
  // «Scoop fra Blom i vase og Blomster i Byen» når droppet har medbønder.
  const bonder = format.list(bondeneI(dropp).map((bonde) => bonde.merke), { type: "conjunction" })
  const tittel = t("tittelMedBonde", { navn: dropp.navn, bonde: bonder })
  // «Sendes april 2027», eller bondens egen setning (modules/bk/dropp/levering.ts).
  const sending = sendesetning(dropp.sendes, sprak, (nar) => tk("sendes", { nar }))
  return sidedata({
    tittel,
    beskrivelse: dropp.ingress || t("beskrivelse", { tittel, sending }),
    sti: droppadresse(dropp.bonde.handle, dropp.handle),
    // Delingsbildet lages av opengraph-image.tsx ved siden av denne filen.
    bilde: null,
  })
}

// STRUKTURERTE DATA (docs/sidekart.md, «Søkemotorer og KI-tjenester»): en Product per sort med Offer, og
// BreadcrumbList Blomsterkollektivet › bonden › droppet. Mens droppet tar imot bestillinger eller kommer, er tilbudet
// en forhåndsbestilling (PreOrder) med fristen som priceValidUntil. Når det pakkes eller er sendt, og når en sort er
// borte, er det SoldOut. Siden blir stående.
function strukturert(dropp: Dropp & { bonde: NonNullable<Dropp["bonde"]> }) {
  const url = absolutt(droppadresse(dropp.bonde.handle, dropp.handle))
  const ferdig = dropp.status === "pakkes" || dropp.status === "sendt"
  const selger = { "@type": "Organization", name: dropp.bonde.merke, url: absolutt(bondeadresse(dropp.bonde.handle)) }
  return {
    "@graph": [
      ...dropp.sorter.map((sort) => ({
        "@type": "Product",
        name: sort.fullt_navn,
        description: [sort.serie, sort.farge].filter(Boolean).join(" · ") || undefined,
        ...(sort.portrett ? { image: absolutt(sort.portrett.url) } : {}),
        url,
        offers: {
          "@type": "Offer",
          url,
          price: sort.pris,
          priceCurrency: "NOK",
          availability:
            ferdig || sort.igjen < sort.enhet ? "https://schema.org/SoldOut" : "https://schema.org/PreOrder",
          ...(dropp.frist_at ? { priceValidUntil: dropp.frist_at.slice(0, 10) } : {}),
          seller: selger,
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: { "@type": "MonetaryAmount", value: dropp.frakt, currency: "NOK" },
            shippingDestination: { "@type": "DefinedRegion", addressCountry: "NO" },
          },
        },
      })),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: NETTSTED, item: absolutt("/") },
          { "@type": "ListItem", position: 2, name: dropp.bonde.merke, item: absolutt(bondeadresse(dropp.bonde.handle)) },
          { "@type": "ListItem", position: 3, name: dropp.navn, item: url },
        ],
      },
    ],
  }
}

// Droppsiden: hit kommer man fra «Gå til droppet» på forsiden og bondens side. Man legger ferdige pakker og
// enkeltsorter på brettet. Før droppet åpner, kan brettet planlegges og lagres.
export default async function Side({ params, searchParams }: Props) {
  const { brett: nokkel, kode } = await searchParams
  const dropp = await finnDroppet({ params }, typeof kode === "string" ? kode : undefined)
  const planlegges = dropp.status === "planlagt" || dropp.status === "kommer"
  const [brett, plan, kunde, bestilling] = await Promise.all([
    hentBrett(dropp.handle),
    planlegges || dropp.kan_bestilles ? hentPlanlagtBrett(dropp.handle, nokkel) : null,
    planlegges ? hentKunde() : null,
    dropp.kan_bestilles ? hentApenBestilling(dropp.handle) : null,
  ])
  return (
    <>
      <Droppside
        dropp={dropp}
        hode={<Hode />}
        bunn={<Bunn />}
        startbrett={brett}
        bestilling={bestilling}
        plan={plan}
        fraEpost={!!nokkel && !!plan}
        innlogget={!!kunde}
        // Prøvebønder (lib/bk/prove.ts) leses bare på serveren. Siden får svaret og sier øverst at det er en prøve.
        prove={erProvedropp(dropp)}
        // Regnes ut her, så serveren og nettleseren viser samme tall. I sluttsalget er det dagene til droppet lukker.
        dagerIgjen={
          dropp.fase === "sluttsalg" && dropp.stenger_at
            ? dagerTil(dropp.stenger_at)
            : dropp.frist_at
              ? dagerTil(dropp.frist_at)
              : null
        }
      />
      <StrukturertData data={strukturert(dropp)} />
    </>
  )
}
