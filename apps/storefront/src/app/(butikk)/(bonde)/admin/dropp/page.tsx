import { hentSoknader } from "@lib/bk/api"
import { hentFolgertall } from "@lib/bk/folging"
import { settDroppstatus } from "@lib/bk/bonde"
import { hentMedbondeDropp } from "@lib/bk/fordeling"
import { krevBonde } from "@modules/bk/bonde/vakt"
import { utsnitt } from "@modules/bk/felles/bondemerke"
import { Skjema } from "@modules/bk/konto/skjema"
import { Metadata } from "next"
import { getFormatter, getTranslations } from "next-intl/server"
import Link from "next/link"
import "styles/bondeprofil.css"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.meta")
  return { title: t("droppene") }
}

// Droppene hennes, og søknadene og utkastene som ikke er lagt ut ennå.
export default async function Bondeside() {
  const bonde = await krevBonde("/admin/dropp")
  const [t, format] = await Promise.all([getTranslations("admin"), getFormatter()])
  const tb = await getTranslations("ordre.bonde")
  // Medbønder og fordeling: droppene til andre der hun er medbonde, og lenken til fordelingen.
  const [tf, th, medbondeDropp] = await Promise.all([getTranslations("fordeling"), getTranslations("henting"), hentMedbondeDropp()])
  // Tallene om følgerne er en ekstra: går de ikke å hente, vises oversikten uten dem.
  const [soknaderAlle, folgertall] = await Promise.all([hentSoknader(), hentFolgertall().catch(() => null)])
  const soknader = (soknaderAlle ?? []).filter((soknad) => soknad.status !== "lagt_ut")
  const varslet = new Map(folgertall?.dropp.map((d) => [d.handle, d.varslet]))
  const dato = (tid: string) => format.dateTime(new Date(tid), { day: "numeric", month: "long" })
  // Det kundene savner når det mangler: et ansikt, noen ord om henne, og hvem de handler av.
  const mangel = (["bilde", "omtale", "firmanavn", "orgnr", "epost"] as const)
    .filter((felt) => !bonde[felt])
    .map((felt) => t(`droppene.mangel.${felt}`))

  return (
    <div className="bonde-oversikt">
      <header className="bonde-topp">
        <div className="bp-kort">
          <span className="bp-portrett">
            {bonde.bilde && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bonde.bilde} alt="" style={utsnitt(bonde)} />
            )}
          </span>
          <div>
            <h1>{bonde.merke}</h1>
            <p className="konto-ingress">
              {bonde.navn}, {bonde.sted}
            </p>
            {folgertall && (
              <p className="bp-folgere">
                <b>{t("folgere.antall", { antall: folgertall.folgere })}</b> {t("folgere.forklaring")}
              </p>
            )}
            <Link className="lenke" href="/admin/profil">
              {t("droppene.endreProfilen")}
            </Link>
            {mangel.length > 0 && (
              <p className="bp-mangler">
                {t("droppene.profilenMangler", { deler: format.list(mangel, { type: "conjunction" }) })}
              </p>
            )}
          </div>
        </div>
        <Link className="knapp" href="/admin/dropp/ny">
          {t("droppene.sokOmNytt")}
        </Link>
      </header>

      <section>
        <h2>{t("droppene.droppeneDine")}</h2>
        {bonde.dropp.length === 0 && <p className="bonde-tomt">{t("droppene.ingenDropp")}</p>}
        <ul className="bonde-rader">
          {bonde.dropp.map((dropp) => (
            <li key={dropp.handle} className="bonde-rad">
              <div className="bonde-radtekst">
                <h3>{dropp.navn}</h3>
                <p>
                  {dropp.frist_at
                    ? t("droppene.fristOgSendes", { dato: dato(dropp.frist_at), nar: dropp.sendes.toLowerCase() })
                    : t("droppene.sendes", { nar: dropp.sendes.toLowerCase() })}
                </p>
                {varslet.get(dropp.handle) != null && (
                  <p className="bonde-neste">{t("folgere.fikkBeskjed", { antall: varslet.get(dropp.handle) ?? 0 })}</p>
                )}
              </div>
              <span className="bonde-lapp" data-status={dropp.status}>
                {t(`droppstatus.${dropp.status}`)}
              </span>
              <div className="bonde-radknapper">
                <Link className="bonde-tekstknapp" href={`/dropp/${dropp.handle}`}>
                  {t("droppene.seIButikken")}
                </Link>
                {/* Bestillingene i droppet (Kasse) */}
                {dropp.status !== "planlagt" && (
                  <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}/ordre`}>
                    {tb("bestillinger")}
                  </Link>
                )}
                {/* Medbønder og fordeling av salget */}
                <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}/fordeling`}>
                  {tf("lenke")}
                </Link>
                {/* Hent selv: hentestedet hennes i droppet, og det som skal hentes der */}
                <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}/henting`}>
                  {th("lenke")}
                </Link>
                {/* Endre et dropp som er lagt ut (DroppEtterpaa) */}
                {(dropp.status === "planlagt" || dropp.status === "kommer" || dropp.status === "apent") && (
                  <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}`}>
                    {t("dropp.endre.endre")}
                  </Link>
                )}
                {(dropp.status === "kommer" || dropp.status === "apent") && (
                  <span className="bonde-kort-skjema">
                    <Skjema
                      handling={settDroppstatus}
                      knapp={dropp.status === "kommer" ? t("droppene.apne") : t("droppene.steng")}
                      kontur={dropp.status === "apent"}
                    >
                      <input type="hidden" name="handle" value={dropp.handle} />
                      <input type="hidden" name="status" value={dropp.status === "kommer" ? "apent" : "kommer"} />
                    </Skjema>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Droppene til andre der hun er medbonde. Hun legger inn og endrer sine egne sorter, og ser rapporten. */}
      {medbondeDropp.length > 0 && (
        <section>
          <h2>{tf("oversikt.tittel")}</h2>
          <ul className="bonde-rader">
            {medbondeDropp.map((dropp) => (
              <li key={dropp.handle} className="bonde-rad">
                <div className="bonde-radtekst">
                  <h3>{dropp.navn}</h3>
                  {dropp.hovedbonde && <p>{tf("oversikt.fra", { merke: dropp.hovedbonde.merke })}</p>}
                </div>
                <span className="bonde-lapp" data-status={dropp.status}>
                  {t(`droppstatus.${dropp.status}`)}
                </span>
                <div className="bonde-radknapper">
                  <Link className="bonde-tekstknapp" href={`/dropp/${dropp.handle}`}>
                    {t("droppene.seIButikken")}
                  </Link>
                  {/* Sortene hennes i droppet, mens det kan endres (ENDRES_I i apps/backend/src/lib/droppendring.ts) */}
                  {(dropp.status === "planlagt" || dropp.status === "kommer" || dropp.status === "apent") && (
                    <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}`}>
                      {tf("oversikt.leggInn")}
                    </Link>
                  )}
                  <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}/fordeling`}>
                    {tf("lenke")}
                  </Link>
                  <Link className="bonde-tekstknapp" href={`/admin/dropp/${dropp.handle}/henting`}>
                    {th("lenke")}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>{t("droppene.soknaderOgUtkast")}</h2>
        {soknader.length === 0 && <p className="bonde-tomt">{t("droppene.ingenSoknader")}</p>}
        <ul className="bonde-rader">
          {soknader.map((soknad) => (
            <li key={soknad.id} className="bonde-rad">
              <div className="bonde-radtekst">
                <h3>{soknad.navn}</h3>
                <p>{t("droppene.sendes", { nar: soknad.sendes.toLowerCase() })}</p>
                {/* Hva som skjer nå, og hva hun selv skal gjøre. Statusen alene sier ikke hvem som har ballen. */}
                <p className="bonde-neste">{t(`droppene.neste.${soknad.status}`)}</p>
              </div>
              <span className="bonde-lapp" data-status={soknad.status}>
                {t(`soknadsstatus.${soknad.status}`)}
              </span>
              <div className="bonde-radknapper">
                {/* Søknaden skal rettes: det er hun som har ballen (DroppEtterpaa) */}
                <Link
                  className={
                    soknad.status === "utkast" || soknad.status === "rettes"
                      ? "knapp bonde-liten"
                      : "knapp konto-kontur bonde-liten"
                  }
                  href={`/admin/dropp/${soknad.id}`}
                >
                  {soknad.status === "utkast"
                    ? t("droppene.fortsett")
                    : soknad.status === "rettes"
                      ? t("dropp.rett.tittel")
                      : t("droppene.apneSoknad")}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
