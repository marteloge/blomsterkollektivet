import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { lesKildenavn, lesMal } from "../../../../lib/folging"
import { folgingene, grunnerI } from "../../../../workflows/folging/felles"

// GET /admin/utsendinger/sok?epost=
// Det Marte trenger når en kunde spør: hva adressen følger, samtykkene, og hver e-post den har fått eller ikke fått,
// med grunnen («følger Skabiosa») og hva som skjedde. Er adressen ikke skrevet helt, kommer adressene som ligner.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const tjeneste = folgingene(req.scope)
  const sok = String(req.query.epost ?? "").trim().toLowerCase()
  if (!sok) {
    res.json({ abonnent: null, treff: [] })
    return
  }
  const [abonnent] = await tjeneste.listAbonnents({ epost: sok }, { take: 1 })
  if (!abonnent) {
    const lignende = await tjeneste.listAbonnents(
      { epost: { $ilike: `%${sok.replace(/[%_\\]/g, "\\$&")}%` } },
      { select: ["epost"], take: 20, order: { epost: "ASC" } }
    )
    res.json({ abonnent: null, treff: lignende.map((a) => a.epost) })
    return
  }
  const [folginger, samtykker, mottakere, { data: kontoer }] = await Promise.all([
    tjeneste.listFolgings({ abonnent_id: abonnent.id }, { take: null, order: { created_at: "ASC" } }),
    tjeneste.listSamtykkes({ abonnent_id: abonnent.id }, { take: null, order: { created_at: "DESC" } }),
    tjeneste.listMottakers(
      { abonnent_id: abonnent.id },
      { relations: ["utsending"], take: 200, order: { created_at: "DESC" } }
    ),
    req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
      entity: "abonnent",
      fields: ["customer.id", "customer.email"],
      filters: { id: abonnent.id },
    }),
  ])
  const mal = await lesMal(req.scope, [...folginger, ...mottakere.flatMap((m) => grunnerI(m.grunn))])
  const malnavn = (m: { mal_type: string; mal_id: string | null }) =>
    m.mal_type === "nyhetsbrev" ? "Nyhetsbrevet" : `${mal(m)?.navn ?? "(tatt bort)"} (${m.mal_type})`
  const kilde = await lesKildenavn(req.scope, mottakere.map((m) => m.utsending))
  res.json({
    abonnent: {
      id: abonnent.id,
      epost: abonnent.epost,
      sprak: abonnent.sprak,
      takt: abonnent.takt,
      hvem: abonnent.hvem,
      stoppet_at: abonnent.stoppet_at,
      pause_til: abonnent.pause_til,
      sperret_at: abonnent.sperret_at,
      sperregrunn: abonnent.sperregrunn,
      created_at: abonnent.created_at,
      konto: kontoer[0]?.customer ? { id: kontoer[0].customer.id, epost: kontoer[0].customer.email } : null,
      folginger: folginger.map((f) => ({
        id: f.id,
        hva: malnavn(f),
        valg: f.valg,
        kilde: f.kilde,
        created_at: f.created_at,
        avsluttet_at: f.avsluttet_at,
      })),
      samtykker: samtykker.map((s) => ({
        ja: s.ja,
        tekst: s.tekst,
        kilde: s.kilde,
        grunn: s.grunn,
        created_at: s.created_at,
      })),
      mottakere: mottakere.map((m) => ({
        id: m.id,
        type: m.utsending.type,
        kilde: kilde(m.utsending),
        grunn: grunnerI(m.grunn).map(malnavn),
        status: m.status,
        merknad: m.merknad,
        forsok: m.forsok,
        planlagt_at: m.planlagt_at,
        sendt_at: m.sendt_at,
        created_at: m.created_at,
      })),
    },
    treff: [],
  })
}
