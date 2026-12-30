import { BondesideOffentlig } from "@lib/bk/api"
import { Del as Delnavn, DELER } from "@lib/bk/bondeside-typer"
import { absolutt, bondeadresse, droppadresse } from "@lib/bk/nettsted"
import StrukturertData from "@modules/bk/bibliotek/strukturert-data"
import { EPOST } from "@modules/bk/felles/bunn"
import { dagerTil } from "@modules/bk/felles/format"
import Sprakvelger from "@modules/bk/felles/sprakvelger"
import { getFormatter, getLocale, getTranslations } from "next-intl/server"
import Link from "next/link"
import { CSSProperties, Suspense } from "react"
import { kalenderadresse } from "@modules/bk/innebygd/adresser"
import { Agendapunkt, lagAgenda } from "./agenda"
import Besoket from "./besok"
import Bilder from "./bilder"
import Blomstene from "./blomstene"
import Droppene from "./droppene"
import Folg from "./folg"
import { Hoydepunkt } from "./hoydepunkter"
import Kontaktdelen from "./kontakt"
import OmGarden from "./om"
import { qrkode } from "./qr"
import Sesongen from "./sesongen"
import Sideramme from "./sideramme"
import { lagSidedata } from "./sidedata"
import Skjer from "./skjer"
import { skriftvariabler } from "./skrifter"
import Snarvei from "./snarvei"
import { lagSporsmal, Sporsmal } from "./sporsmal"
// Vurderinger (bolk 5): «Hva kundene sier»
import Omtaler from "./omtaler"
import { lagStrukturert } from "./strukturert"
import Tilbudene from "./tilbud"
import { apenNa, erUtgatt, iOslo, middag } from "./tid"
import Topp, { Oppsett } from "./topp"

// BONDENS SIDE: /bonde/<handle>. Siden er hennes egen, den hun deler selv: ingen topp med Blomsterkollektivet, og
// kollektivet står bare i én linje nederst. Delene står i rekkefølgen hun har valgt i admin, uten dem hun har skjult.
// En del uten innhold (ingen bilder, ingen hendelser) vises ikke. Toppen står alltid først, deling og selger sist.
// Omtalene (bolk 5) kan flyttes, men ikke skjules, og står fra den første omtalen. Se docs/design.md, «Bondens side»,
// og design/blaatrykk/bonde.html.

// Delene som kan flyttes, og som tegnes her. Alle utenom omtalene kan også skjules.
type Midtdel = Exclude<Delnavn, "topp" | "folg" | "selger">

const FARGE = /^#[0-9a-f]{6}$/i

// Tittelen i søkeresultatene og på delingskortet: «Blomster i Byen, urban blomsterbonde i Stavanger».
export async function sidetittel(bonde: BondesideOffentlig) {
  const t = await getTranslations("bonde.side")
  const sted = bonde.side.topp.sted || bonde.sted
  const yrke = bonde.side.topp.tittel
  return yrke
    ? t("tittelYrke", { merke: bonde.merke, yrke: yrke.charAt(0).toLocaleLowerCase() + yrke.slice(1), sted })
    : t("tittel", { merke: bonde.merke, sted })
}

export default async function Bondesiden({ bonde }: { bonde: BondesideOffentlig }) {
  const sprak = await getLocale()
  const t = await getTranslations("bonde")
  const format = await getFormatter()
  const na = iOslo()
  const data = lagSidedata(bonde, na, sprak)
  const { side, sted, portrett } = data
  const sti = bondeadresse(bonde.handle)
  const url = absolutt(sti)
  const visning = url.replace(/^https?:\/\//, "").replace(/\/$/, "")
  const qr = await qrkode(url)
  const qrfil = `${bonde.handle}-qr.svg`
  const tittel = await sidetittel(bonde)

  const steder = side.besok.steder.filter((s) => !erUtgatt(s, na))
  const agenda = await lagAgenda(bonde.hendelser, bonde.dropp, {
    stedsnavn: sted,
    merke: bonde.merke,
    na,
    handle: bonde.handle,
  })
  const tilbud = side.tilbud.filter((x) => x.pa)
  const apentDropp = bonde.dropp.find((d) => d.status === "apent")
  // Bildene i rekkefølgen bonden har satt i admin. Albumene kommer i den rekkefølgen de første bildene deres har.
  const seriebilder = [...bonde.gardsbilder]
    .sort((a, b) => a.rekkefolge - b.rekkefolge)
    .map((b) => ({ fil: b.fil, album: b.album, tekst: b.tekst, fokus: b.fokus }))

  const harInnhold: Record<Midtdel, boolean> = {
    tilbud: tilbud.length > 0,
    bilder: bonde.gardsbilder.length > 0,
    skjer: agenda.length > 0,
    dropp: bonde.dropp.length > 0,
    blomstene: bonde.blomstene.length > 0,
    sesongen: side.sesongen.some((r) => r.mnd.some(Boolean)),
    om: !!(side.om.sitat || side.om.tekst || side.om.bilde1 || side.om.bilde2 || side.om.fakta.length),
    besok: steder.length > 0 || !!side.besok.avtale,
    kontakt: true,
    sporsmal: true,
    // Vurderinger (bolk 5): fra den første omtalen.
    omtaler: bonde.omtaler.antall > 0,
  }
  const skjult = new Set<Delnavn>(side.deler.skjult)
  // Omtalene kan ikke skjules (ALLTID_SYNLIG), selv om de skulle stå i listen over skjulte.
  skjult.delete("omtaler")
  const midt = side.deler.rekkefolge.filter(
    (d): d is Midtdel => d in harInnhold && DELER.includes(d) && !skjult.has(d) && harInnhold[d as Midtdel]
  )
  const viste = new Set<string>(midt)
  const sporsmal = viste.has("sporsmal") ? await lagSporsmal(data, agenda, viste.has("besok") ? steder : []) : []

  // Toppen faller tilbake til et oppsett som har bildene det trenger.
  const valgt = side.topp.oppsett
  const oppsett: Oppsett =
    valgt === "bredt" && !side.topp.bredt ? (portrett ? "bue" : "logo") : valgt === "bue" && !portrett ? "logo" : valgt

  // Høydepunktene. Bonden kan slå av hvert av dem under «Toppen» (topp.snarveier). Det som mangler, er på.
  const pa = (nokkel: string) => side.topp.snarveier[nokkel] !== false
  const albumer = [...new Set(seriebilder.map((b) => b.album))]
  const blomstbilde = bonde.blomstene.find((b) => b.portrett)?.portrett
  const forste = agenda[0]
  const apentNa = steder.some((s) => apenNa(s, na))

  // NESTE HENDELSE (Svev): én rad øverst med dato og handling. Før stod samme dropp tre steder: knappen «Se åpent
  // dropp», linjen «Neste: …» og høydepunktet. Et åpent dropp går først, med fristen. Ellers det første som skjer, eller
  // det neste droppet når «Det skjer» er skjult. Det raden viser, står ikke igjen som høydepunkt.
  const visDropp = viste.has("dropp")
  const apent = visDropp ? apentDropp : undefined
  // Punktene fra et dropp har id-en «dropp-<handle>-frist», «-stenger» eller «-apner» (agenda.ts).
  const fraDroppet = (p: Agendapunkt | undefined, handle: string) =>
    !!p && ["frist", "stenger", "apner"].some((hva) => p.id === `dropp-${handle}-${hva}`)
  const nestePunkt = apent
    ? agenda.find((p) => fraDroppet(p, apent.handle))
    : viste.has("skjer")
      ? forste
      : visDropp
        ? agenda.find((p) => p.type === "dropp")
        : undefined
  const handling = apent
    ? { tekst: t("topp.seApentDropp"), til: "#dropp" }
    : nestePunkt && nestePunkt.type !== "dropp"
      ? { tekst: t("topp.seSkjer"), til: "#skjer" }
      : visDropp
        ? { tekst: t("topp.seDroppene"), til: "#dropp" }
        : viste.has("kontakt")
          ? { tekst: t("topp.taKontakt"), til: "#kontakt" }
          : null
  const neste = handling && {
    handling,
    dato: nestePunkt ? { iso: nestePunkt.dato, dag: nestePunkt.dag, maned: nestePunkt.maned } : null,
    tittel: nestePunkt?.tittel ?? (apent ? t("deling.apentDropp", { navn: apent.navn }) : null),
    meta: nestePunkt ? [nestePunkt.omDager, nestePunkt.nar].filter(Boolean).join(" · ") : null,
  }

  const hoydepunkter: Hoydepunkt[] = [
    ...(visDropp && pa("dropp")
      ? bonde.dropp
          .filter((d) => d.handle !== apent?.handle && !fraDroppet(nestePunkt, d.handle))
          .map((d) => {
            const hode = d.hoder.find((h) => h.portrett)?.portrett
            return {
              nokkel: `dropp-${d.handle}`,
              navn: d.navn,
              til: "#dropp",
              bilde: hode ? { src: hode.url, hode: true } : undefined,
              ring: d.status === "apent" ? ("apent" as const) : ("snart" as const),
              lapp: d.status === "apent" ? t("topp.apent") : t("topp.snart"),
            }
          })
      : []),
    ...(viste.has("skjer") && forste && forste !== nestePunkt && pa("skjer")
      ? [
          {
            nokkel: "skjer",
            navn: t("topp.detSkjer"),
            til: "#skjer",
            blad: { maned: format.dateTime(middag(forste.dato), { month: "short" }).replace(".", ""), dag: forste.dag },
          },
        ]
      : []),
    ...albumer
      .filter((a) => pa(`album:${a}`))
      .map((a) => {
        const b = seriebilder.find((x) => x.album === a)!
        return {
          nokkel: `album:${a}`,
          navn: a,
          album: a,
          bilde: { src: b.fil, fokus: b.fokus ?? undefined, hode: false },
        }
      }),
    ...(viste.has("besok") && steder.length > 0 && pa("besok")
      ? [
          {
            nokkel: "besok",
            navn: t("topp.besok"),
            til: "#besok",
            klokke: true,
            ...(apentNa ? { ring: "apent" as const, lapp: t("topp.apent") } : {}),
          },
        ]
      : []),
    ...(viste.has("blomstene") && pa("blomstene")
      ? [
          {
            nokkel: "blomstene",
            navn: t("topp.blomstene"),
            til: "#blomstene",
            bilde: blomstbilde ? { src: blomstbilde, hode: true } : undefined,
          },
        ]
      : []),
  ]

  // Fargene bonden har valgt, rett på rotelementet. Bare gyldige hex-farger slipper gjennom til stilen.
  const farger = side.utseende.farger
  const stil = Object.fromEntries(
    (
      [
        ["--bunn", farger.bunn],
        ["--kort", farger.kort],
        ["--tittelfarge", farger.tittel],
        ["--knapp", farger.knapp],
        ["--blekk", farger.blekk],
      ] as const
    ).filter(([, farge]) => FARGE.test(farge))
  ) as CSSProperties

  const del = (d: Midtdel) => {
    switch (d) {
      case "tilbud":
        return <Tilbudene key={d} data={data} agenda={agenda} viste={viste} />
      case "bilder":
        return <Bilder key={d} merke={bonde.merke} bilder={seriebilder} />
      case "skjer":
        return <Skjer key={d} punkter={agenda} kalender={kalenderadresse(bonde.handle)} />
      case "dropp":
        return <Droppene key={d} bonde={bonde.handle} merke={bonde.merke} navn={bonde.navn} dropp={bonde.dropp} />
      case "blomstene":
        return <Blomstene key={d} navn={bonde.navn} blomster={bonde.blomstene} />
      case "sesongen":
        return (
          <Sesongen
            key={d}
            sted={sted}
            navn={bonde.navn}
            rader={side.sesongen}
            blomster={bonde.blomstene}
            maned={Number(na.dato.slice(5, 7)) - 1}
          />
        )
      case "om":
        return <OmGarden key={d} om={side.om} navn={bonde.navn} instagram={bonde.instagram} />
      case "besok":
        return (
          <Besoket
            key={d}
            besok={side.besok}
            steder={steder}
            na={na}
            sprak={sprak}
            stedsnavn={sted}
            navn={bonde.navn}
            epost={side.kontakt.vis_epost ? bonde.epost : null}
            bilde={side.om.bilde2 ?? side.topp.lapp}
          />
        )
      case "kontakt":
        return (
          <Kontaktdelen
            key={d}
            handle={bonde.handle}
            navn={bonde.navn}
            kontakt={side.kontakt}
            instagram={bonde.instagram}
            epost={bonde.epost}
            telefon={side.kontakt.vis_telefon ? bonde.telefon : null}
          />
        )
      case "sporsmal":
        return <Sporsmal key={d} merke={bonde.merke} par={sporsmal} />
      // Vurderinger (bolk 5)
      case "omtaler":
        return <Omtaler key={d} omtaler={bonde.omtaler} merke={bonde.merke} navn={bonde.navn} />
    }
  }

  return (
    <div
      className={`gard ${skriftvariabler}`}
      data-tema={side.utseende.tema}
      data-skrift={side.utseende.skrift}
      data-topp={oppsett}
      style={stil}
    >
      <Sideramme
        merke={bonde.merke}
        portrett={portrett}
        bilder={seriebilder}
        deling={{
          url,
          visning,
          qr,
          qrfil,
          merke: bonde.merke,
          tekst: data.ingress || tittel,
          kort: {
            bilde: portrett?.src ?? null,
            fokus: portrett?.fokus,
            sted: [side.topp.tittel, sted].filter(Boolean).join(" · "),
            lapp: apentDropp ? t("deling.apentDropp", { navn: apentDropp.navn }) : null,
            overskrift: tittel,
            vert: new URL(url).host,
          },
        }}
      >
        <main>
          <Topp data={data} oppsett={oppsett} neste={neste} hoydepunkter={hoydepunkter} />
          <Snarvei
            merke={bonde.merke}
            lenker={midt.map((d) => ({ id: d, tekst: t(`deler.${d}`) }))}
            stripe={
              apentDropp && viste.has("dropp")
                ? {
                    tittel: t("dropp.stripe", { navn: apentDropp.navn }),
                    // I sluttsalget gjelder dagen droppet lukker for pakking, ikke bestillingsfristen.
                    tekst:
                      apentDropp.fase === "sluttsalg" && apentDropp.stenger_at
                        ? t("dropp.sluttsalgTil", {
                            dato: format.dateTime(new Date(apentDropp.stenger_at), { day: "numeric", month: "long" }),
                          })
                        : apentDropp.frist_at
                          ? t("dropp.igjen", { dager: dagerTil(apentDropp.frist_at) })
                          : null,
                    // Er bonden medbonde, ligger droppet under hovedbonden.
                    href: droppadresse(apentDropp.bonde?.handle ?? bonde.handle, apentDropp.handle),
                  }
                : null
            }
          />
          {midt.map(del)}
          <Folg bonde={bonde} visning={visning} qr={qr} qrfil={qrfil} />
        </main>

        <div className="gardslutt">
          <footer className="bredde gardbunn">
            <p className="bunnnavn">{bonde.merke}</p>
            <p className="laget">
              {t.rich("bunn.laget", {
                nettsted: (tekst) => <Link href="/">{tekst}</Link>,
                lenke: (tekst) => (
                  <a className="lenke" href={`mailto:${EPOST}`}>
                    {tekst}
                  </a>
                ),
              })}
            </p>
            <Suspense>
              <Sprakvelger />
            </Suspense>
          </footer>
        </div>
      </Sideramme>

      <StrukturertData
        data={lagStrukturert({
          data,
          sti,
          tittel,
          tilbud: viste.has("tilbud") ? tilbud.map((x) => ({ ...x, navn: x.navn || t(`tilbud.navn.${x.id}`) })) : [],
          steder: viste.has("besok") ? steder : [],
          hendelser: viste.has("skjer") ? bonde.hendelser : [],
          sporsmal,
          // Vurderinger (bolk 5): bare når omtalene står på siden.
          omtaler: viste.has("omtaler") ? bonde.omtaler : null,
        })}
      />
    </div>
  )
}
