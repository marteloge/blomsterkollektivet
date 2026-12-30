import { hentBonder } from "@lib/bk/api"
import { NETTSTED, sidedata } from "@lib/bk/nettsted"
import { erProvebonde } from "@lib/bk/prove"
import Brodsmuler from "@modules/bk/bibliotek/brodsmuler"
import Bondeliste from "@modules/bk/felles/bondeliste"
import Bunn from "@modules/bk/felles/bunn"
import Hode from "@modules/bk/felles/hode"
import KommerKort from "@modules/bk/felles/kommer-kort"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/bibliotek.css"
import "styles/kommer.css"
import "styles/om.css"

// «Om oss»: hva Blomsterkollektivet er, hva som kommer, og bøndene som selger her. Ingen navngitte personer, bare bøndene slik de står i butikken.
export async function generateMetadata(): Promise<Metadata> {
  const [t, felles] = await Promise.all([getTranslations("om"), getTranslations("felles")])
  return sidedata({ tittel: felles("omOss"), beskrivelse: t("beskrivelse"), sti: "/om-oss", bilde: null })
}

export default async function OmOss() {
  const [alle, t, felles] = await Promise.all([hentBonder(), getTranslations("om"), getTranslations("felles")])
  // En prøvebonde (lib/bk/prove.ts) er ikke en av bøndene som selger her.
  const bonder = alle.filter((bonde) => !erProvebonde(bonde.handle))

  return (
    <>
      <Hode />
      <main className="bredde om-oss">
        <Brodsmuler
          ledd={[
            { navn: NETTSTED, sti: "/" },
            { navn: felles("omOss"), sti: "/om-oss" },
          ]}
        />
        <h1>{t("tittel")}</h1>
        <p className="inn">{t("inn")}</p>

        <section className="kommer">
          <h2>{t("kommerTittel")}</h2>
          <p className="under">{t("kommerUnder")}</p>
          <KommerKort />
        </section>

        {bonder.length > 0 && (
          <section className="del">
            <h2>{t("bondene")}</h2>
            <Bondeliste bonder={bonder} />
          </section>
        )}

        <section className="del">
          <h2>{t("driverTittel")}</h2>
          <p>{t("driverTekst")}</p>
          {/* Hva bonden kan selge når, står her og ikke under kortene: det er henne det gjelder. */}
          <dl className="plan">
            <div>
              <dt>{t("i2027")}</dt>
              <dd>{t("i2027Tekst")}</dd>
            </div>
            <div>
              <dt>{t("senere")}</dt>
              <dd>{t("senereTekst")}</dd>
            </div>
          </dl>
          <Link className="knapp" href="/konto/bli-bonde">
            {t("sok")}
          </Link>
        </section>

        <section className="del">
          <h2>{t("brevTittel")}</h2>
          <p>{t("brevTekst")}</p>
          {/* Én fylt knapp på siden (søknaden). Nyhetsbrevet er det rolige alternativet. */}
          <Link className="knapp sekundaer" href="/#nyhetsbrev">
            {t("meldPa")}
          </Link>
        </section>
      </main>
      <Bunn />
    </>
  )
}
