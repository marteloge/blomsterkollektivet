import type { MedusaContainer } from "@medusajs/framework/types"
import type { Invitasjonsrad, Vurderingsrad } from "../../modules/vurdering/service"
import { tekst } from "../tekster"
import { adminEposter, adminLenke, butikkLenke, locale, sendEpost, sendTilAdminFeed } from "../varsel"
import { lagLenke, lesOrdreForVurdering, type Sortinfo, type Vurderingsbonde } from "../vurdering"
import { ADMIN_FORDI, avsnitt, beskjed, bunn, dokument, ikkeSvar, knapp, ruter, tittel, topp } from "./oppsett"
import { fraBonden, KOLLEKTIVET, lesBondetema } from "./tema"

// E-POSTENE OM VURDERINGER (docs/vurderinger.md, skissene nederst i design/blaatrykk/vurdering.html): spørsmålet etter
// pakken og etter blomstringen til kunden (på språket kunden handlet på), beskjed til bonden om nye vurderinger og om
// det bonden har meldt (på bondens språk), svar fra bonden til kunden, og meldingen til oss (på norsk).
// Faste tekster i oppsettet alle e-postene har (src/lib/epost/oppsett.ts), som escaper alt kunder og bønder har
// skrevet. Det kunden får, er i bondens tema og fra bonden. Kundens e-post sendes aldri til bonden: svar på
// vurderingen går gjennom oss, og bonden ser bare kundens adresse hvis kunden selv svarer på e-posten.

const hilsen = (sprak: string, fornavn: string | null) =>
  fornavn ? tekst(sprak, "epost.vurdering.hei", { navn: fornavn }) : tekst(sprak, "epost.hei")

const maned = (sprak: string, m: number) =>
  new Intl.DateTimeFormat(locale(sprak), { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m - 1, 15)))

// SPØRSMÅLET. Etter pakken: stjernene er lenker som åpner skjemaet med stjernene valgt. Etter blomstringen: sortene
// med blomstringstiden. Begge har knappen, hvorfor kunden får e-posten, og avmeldingen.
export async function sendInvitasjon(
  container: MedusaContainer,
  inv: Invitasjonsrad,
  bonde: Vurderingsbonde,
  sorter: Sortinfo[]
) {
  const sprak = inv.sprak
  const t = (nokkel: Parameters<typeof tekst>[1], verdier?: Record<string, string | number>) => tekst(sprak, nokkel, verdier)
  const lenke = lagLenke(container, inv)
  const side = butikkLenke(container, `/vurdering/${lenke}`)
  const verdier = { merke: bonde.merke, navn: bonde.navn, dropp: inv.kildenavn }
  const pakke = inv.runde === "pakke"
  // Hentet kunden selv, sier spørsmålet ikke at pakken ble sendt.
  const hentet = pakke && inv.kilde_type === "ordre" && !!(await lesOrdreForVurdering(container, inv.kilde_id))?.henting
  const emne = pakke ? t("epost.vurdering.pakke.emne", verdier) : t("epost.vurdering.blomstring.emne", verdier)
  const innledning = pakke
    ? t(hentet ? "epost.vurdering.pakke.tekstHenting" : "epost.vurdering.pakke.tekst", verdier)
    : t("epost.vurdering.blomstring.tekst", verdier)
  const lest = await lesBondetema(container, { id: bonde.id })
  const epost = dokument(lest?.tema ?? KOLLEKTIVET, { sprak, emne, forhandstekst: innledning }, [
    topp(),
    tittel({ tittel: pakke ? t("epost.vurdering.pakke.tittel") : t("epost.vurdering.blomstring.tittel") }),
    avsnitt([hilsen(sprak, inv.fornavn), innledning]),
    ...(pakke
      ? [
          avsnitt([t("epost.vurdering.pakke.stjerner")]),
          ruter(
            [1, 2, 3, 4, 5].map((n) => ({
              href: `${side}?stjerner=${n}`,
              tegn: "★",
              etikett: t("epost.vurdering.pakke.stjerne", { antall: n }),
            }))
          ),
          knapp({ href: side, tekst: t("epost.vurdering.pakke.knapp") }),
          avsnitt([t("epost.vurdering.pakke.dempet", verdier)], { dempet: true }),
        ]
      : [
          avsnitt(
            sorter.map((s) =>
              s.blomstring_fra && s.blomstring_til
                ? t("epost.vurdering.blomstring.blomstrer", {
                    sort: s.navn,
                    fra: maned(sprak, s.blomstring_fra),
                    til: maned(sprak, s.blomstring_til),
                  })
                : s.navn
            )
          ),
          knapp({ href: side, tekst: t("epost.vurdering.blomstring.knapp") }),
          avsnitt([t("epost.vurdering.blomstring.dempet")], { dempet: true }),
        ]),
    bunn({
      // Avmeldingen står i et eget avsnitt med tekst foran lenken, så setningen om svar står mellom dem.
      fordi: [
        [t("epost.vurdering.hvorfor", verdier), ...(pakke ? [] : [t("epost.vurdering.siste")])].join(" "),
        ikkeSvar(sprak, bonde.merke, lest?.kontakt ?? null),
        [
          `${t("epost.vurdering.avmeld")} `,
          { href: butikkLenke(container, `/vurdering/${lenke}/av`), tekst: t("epost.vurdering.avmeldLenke") },
        ],
      ],
      signatur: t("epost.bunn.signatur"),
    }),
  ])
  await sendEpost(container, `vurdering (${inv.runde})`, {
    til: [inv.epost],
    emne,
    ...epost,
    ...fraBonden(sprak, bonde),
  })
}

// Til bonden: noen har vurdert kjøpet. Hvor mange omtaler som er på siden, og hvor mange som er bare til bonden.
// Teksten står i innboksen, ikke i e-posten.
export async function sendNyVurderingTilBonden(
  container: MedusaContainer,
  bonde: Vurderingsbonde,
  inv: Invitasjonsrad,
  rader: Vurderingsrad[]
) {
  if (!bonde.eposter.length || !rader.length) {
    return
  }
  const sprak = bonde.sprak
  const omtaler = rader.filter((r) => r.syn !== "bonde").length
  const privat = rader.filter((r) => r.syn !== "side").length + (inv.framkomst ? 1 : 0)
  const emne = tekst(sprak, "epost.vurdering.bonde.emne", { navn: rader[0].visningsnavn, dropp: inv.kildenavn })
  await sendEpost(container, "ny vurdering til bonden", {
    til: bonde.eposter,
    emne,
    ...beskjed(KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [
        ...(omtaler ? [tekst(sprak, "epost.vurdering.bonde.omtaler", { antall: omtaler })] : []),
        ...(privat ? [tekst(sprak, "epost.vurdering.bonde.privat", { antall: privat })] : []),
        tekst(sprak, "epost.vurdering.bonde.regel"),
      ],
      knapp: { href: butikkLenke(container, "/admin/vurderinger"), tekst: tekst(sprak, "epost.vurdering.bonde.lenke") },
      fordi: [tekst(sprak, "epost.bunn.bonde")],
    }),
  })
}

// Til kunden: bonden har svart. Et svar under omtalen står på siden. Et svar på en tilbakemelding går bare på e-post.
export async function sendSvarTilKunden(
  container: MedusaContainer,
  data: { inv: Invitasjonsrad; vurdering: Vurderingsrad; bonde: Vurderingsbonde; tekst: string; offentlig: boolean }
) {
  const { inv, vurdering, bonde, offentlig } = data
  const sprak = inv.sprak
  const gjelder = vurdering.gjelder_type === "bonde" ? bonde.merke : vurdering.gjelder_navn
  const emne = offentlig
    ? tekst(sprak, "epost.vurdering.svar.emne", { merke: bonde.merke })
    : tekst(sprak, "epost.vurdering.epostsvar.emne", { merke: bonde.merke })
  const lest = await lesBondetema(container, { id: bonde.id })
  await sendEpost(container, offentlig ? "svar på omtale" : "svar på tilbakemelding", {
    til: [inv.epost],
    emne,
    ...beskjed(lest?.tema ?? KOLLEKTIVET, {
      sprak,
      emne,
      tekster: [
        offentlig
          ? tekst(sprak, "epost.vurdering.svar.tekst", { navn: bonde.navn, gjelder })
          : tekst(sprak, "epost.vurdering.epostsvar.tekst", { navn: bonde.navn, gjelder }),
      ],
      sitat: { tekster: [data.tekst], signatur: bonde.navn },
      knapp: offentlig
        ? { href: butikkLenke(container, `/bonde/${bonde.handle}#omtaler`), tekst: tekst(sprak, "epost.vurdering.svar.lenke") }
        : {
            href: butikkLenke(container, `/bonde/${bonde.handle}#kontakt`),
            tekst: tekst(sprak, "epost.vurdering.epostsvar.lenke", { merke: bonde.merke }),
          },
      etter: offentlig ? [] : [tekst(sprak, "epost.vurdering.epostsvar.gjennom", { merke: bonde.merke })],
      fordi: [tekst(sprak, "epost.vurdering.fordiSvar", { merke: bonde.merke })],
      ikkeSvar: ikkeSvar(sprak, bonde.merke, lest?.kontakt ?? null),
    }),
    ...fraBonden(sprak, bonde),
  })
}

// Til oss: bonden har meldt en omtale. E-post til administratorene og et varsel under bjella i Medusa admin.
export async function sendMeldtTilAdmin(
  container: MedusaContainer,
  data: { bonde: Vurderingsbonde; vurdering: Vurderingsrad; grunn: string; tekst: string | null }
) {
  const { bonde, vurdering } = data
  const grunn = tekst("nb", `epost.vurdering.grunn.${data.grunn}` as Parameters<typeof tekst>[1])
  const linje = tekst("nb", "epost.vurdering.meldt.tekst", { merke: bonde.merke, navn: vurdering.visningsnavn, grunn })
  const emne = tekst("nb", "epost.vurdering.meldt.emne", { merke: bonde.merke })
  await sendTilAdminFeed(container, "meldt omtale", { tittel: emne, tekst: linje })
  await sendEpost(container, "meldt omtale", {
    til: await adminEposter(container),
    emne,
    ...beskjed(KOLLEKTIVET, {
      sprak: "nb",
      emne,
      tekster: [
        linje,
        ...(data.tekst ? [tekst("nb", "epost.vurdering.meldt.bonden", { tekst: data.tekst })] : []),
      ],
      boks: { tekster: [tekst("nb", "epost.vurdering.meldt.omtalen", { tekst: vurdering.tekst_offentlig ?? "" })] },
      knapp: { href: adminLenke(container, "/vurderinger"), tekst: tekst("nb", "epost.vurdering.meldt.lenke") },
      fordi: [ADMIN_FORDI],
    }),
  })
}

// Til bonden når vi har sett på det bonden meldte, og til kunden når omtalen er fjernet.
export async function sendBehandlet(
  container: MedusaContainer,
  data: {
    bonde: Vurderingsbonde
    vurdering: Vurderingsrad
    inv: Invitasjonsrad | null
    fjernet: boolean
    grunn: string | null
  }
) {
  const { bonde, vurdering, inv, fjernet, grunn } = data
  if (bonde.eposter.length) {
    const sprak = bonde.sprak
    const emne = tekst(sprak, "epost.vurdering.behandlet.emne")
    await sendEpost(container, "meldt omtale behandlet", {
      til: bonde.eposter,
      emne,
      ...beskjed(KOLLEKTIVET, {
        sprak,
        emne,
        tekster: [
          tekst(sprak, fjernet ? "epost.vurdering.behandlet.fjernet" : "epost.vurdering.behandlet.beholdt", {
            navn: vurdering.visningsnavn,
          }),
          ...(grunn ? [tekst(sprak, "epost.vurdering.behandlet.begrunnelse", { grunn })] : []),
        ],
        knapp: { href: butikkLenke(container, "/admin/vurderinger"), tekst: tekst(sprak, "epost.vurdering.bonde.lenke") },
        fordi: [tekst(sprak, "epost.bunn.bonde")],
      }),
    })
  }
  if (fjernet && inv) {
    const sprak = inv.sprak
    const gjelder = vurdering.gjelder_type === "bonde" ? bonde.merke : vurdering.gjelder_navn
    const emne = tekst(sprak, "epost.vurdering.fjernet.emne")
    await sendEpost(container, "omtale fjernet", {
      til: [inv.epost],
      emne,
      // Det er vi som har fjernet omtalen, så den er fra oss, i vårt utseende.
      ...beskjed(KOLLEKTIVET, {
        sprak,
        emne,
        tekster: [
          tekst(sprak, "epost.vurdering.fjernet.tekst", { gjelder, merke: bonde.merke }),
          ...(grunn ? [tekst(sprak, "epost.vurdering.behandlet.begrunnelse", { grunn })] : []),
        ],
        knapp: {
          href: butikkLenke(container, `/bonde/${bonde.handle}#omtaler`),
          tekst: tekst(sprak, "epost.vurdering.fjernet.lenke", { merke: bonde.merke }),
        },
        fordi: [tekst(sprak, "epost.vurdering.fordiSvar", { merke: bonde.merke })],
      }),
    })
  }
}
