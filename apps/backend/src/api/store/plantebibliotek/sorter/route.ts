import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { z } from "@medusajs/framework/zod"
import { lesNavnevisning } from "../../../../lib/navnevisning"
import { nyanserFor } from "../../../../lib/nyanser"
import { BRUK, FARGEGRUPPER, LEVETIDER } from "../../../../modules/plantebibliotek/models/felles"

// GET /store/plantebibliotek/sorter
// Søk og filter i plantebiblioteket. Svarer med godkjente sorter, hvor mange som traff, og hva man kan snevre inn på.
//   q        fritekst: sortsnavn, serie, latinsk eller norsk artsnavn, farge
//   farge    én eller flere fargegrupper, skilt med komma. Treffer sorter som har minst én av dem
//   levetid  ettarig, toarig eller flerarig
//   bruk     én eller flere, skilt med komma
//   serie    serienavnet, «Focal Scoop»
//   art      artens adresse, «scabiosa-atropurpurea»
//   limit, offset

const liste = <T extends readonly [string, ...string[]]>(verdier: T) =>
  z.preprocess((v) => (typeof v === "string" && v ? v.split(",") : undefined), z.array(z.enum(verdier)).optional())

const sporring = z.object({
  q: z.string().trim().max(100).optional(),
  farge: liste(FARGEGRUPPER),
  bruk: liste(BRUK),
  levetid: z.enum(LEVETIDER).optional(),
  serie: z.string().max(100).optional(),
  art: z.string().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).default(0),
})

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svar = sporring.safeParse(req.query)
  if (!svar.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      svar.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")
    )
  }
  const { q, farge, bruk, levetid, serie, art, limit, offset } = svar.data
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  // Søket gir treffene i riktig rekkefølge. Selve sortene leses fra databasen etterpå, så svaret har samme form
  // som resten av biblioteket og ikke følger feltene i indeksen. (Søket legger feltene indeksen holder i
  // search_result.hits, ikke i data.)
  const sok = (feilstavet: boolean) =>
    query.search({
      entity: "plantesort",
      fields: ["id"],
      filters: {
        ...(q ? { q } : {}),
        ...(farge ? { fargegrupper: { $overlaps: farge } } : {}),
        ...(bruk ? { bruk: { $overlaps: bruk } } : {}),
        ...(levetid ? { levetid } : {}),
        ...(serie ? { serie } : {}),
        ...(art ? { art_handle: art } : {}),
      },
      // Uten søkeord står sortene alfabetisk. Med søkeord står beste treff først.
      pagination: { skip: offset, take: limit, ...(q ? {} : { order: { fullt_navn: "ASC" } }) },
      search_options: {
        facets: ["fargegrupper", "levetid", "bruk", "serie"],
        // Det siste ordet treffer også som begynnelsen på et ord, så «ban» finner Banana mens man skriver.
        ...(q ? { match_strategy: "last" as const, typo_tolerance: feilstavet } : {}),
      },
    })
  let { search_result } = await sok(false)
  // Feilstavinger tåles bare når ingenting traff ellers: «bananna» finner Banana. Var det alltid på, traff «rosa»
  // alle skabiosaene, fordi ordet ligner på slutten av «sørgeskabiosa».
  if (q && search_result.metadata.count === 0) {
    search_result = (await sok(true)).search_result
  }

  const ids = search_result.hits.map((treff) => treff.id)
  const { data } = ids.length
    ? await query.graph({
        entity: "plantesort",
        fields: [
          "id", "handle", "navn", "fullt_navn", "farge", "fargegrupper", "nyanser", "blomst_cm_min", "blomst_cm_max",
          "egenskaper",
          // Id-ene på arten og slekten trengs for å finne oversettelsene av navnene.
          "art.id", "art.handle", "art.latinsk_navn", "art.navn", "art.levetid",
          "art.slekt.id", "art.slekt.handle", "art.slekt.navn", "art.slekt.latinsk_navn",
          "serie.handle", "serie.navn",
          "bilder.url", "bilder.rolle", "bilder.alt", "bilder.kreditering", "bilder.rettighet", "bilder.ki_generert",
          "bilder.rekkefolge", "bilder.status",
        ],
        filters: { id: ids },
      }, { locale: req.locale })
    : { data: [] }
  const etterId = new Map(data.map((sort) => [sort.id, sort]))
  // Arts- og slektsnavnet og fargen på kundens språk, eller det latinske navnet og null (lib/navnevisning.ts).
  const vis = await lesNavnevisning(req.scope, req.locale, data.flatMap((sort) => [sort.id, sort.art.id, sort.art.slekt.id]))

  res.json({
    sorter: ids.flatMap((id) => {
      const sort = etterId.get(id)
      return sort
        ? [
            {
              ...sort,
              farge: vis.farge(sort),
              nyanser: nyanserFor(sort),
              art: { ...sort.art, ...vis.navn(sort.art), slekt: { ...sort.art.slekt, ...vis.navn(sort.art.slekt) } },
              bilder: sort.bilder.filter((bilde) => bilde?.status === "godkjent"),
            },
          ]
        : []
    }),
    count: search_result.metadata.count,
    offset,
    limit,
    facets: search_result.facets,
  })
}
