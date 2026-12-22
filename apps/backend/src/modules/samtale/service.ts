import type { Context, InferTypeOf } from "@medusajs/framework/types"
import type { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import type { Avsender } from "./models/felles"
import Melding from "./models/melding"
import Samtale from "./models/samtale"

export type Samtalerad = InferTypeOf<typeof Samtale>
export type Meldingsrad = InferTypeOf<typeof Melding>

export type NySamtale = Pick<
  Samtalerad,
  "bonde_id" | "type" | "kontekst_id" | "emne" | "kunde_customer_id" | "kunde_epost" | "kunde_navn" | "kunde_sprak" | "kunde_telefon" | "nokkel"
>

// Valgene når en samtale lages:
// - bonden_varslet: bonden har alt fått e-post om det samme (forespørselen, påmeldingen, kontaktskjemaet, vurderingen).
//   varslet_bonde_at settes da til tiden på den første meldingen, etter at den er lagret, så jobben ikke sender den
//   på nytt (den sender bare meldinger som er nyere).
// - synlig: samtalen står i listene selv uten meldinger (en forespørsel uten tekst). Ellers er en tom samtale skjult
//   (sist_melding_at null) til noen skriver.
// - ulest_bonde: uleste for bonden, når det ikke bare er den første meldingen fra kunden (en ny forespørsel uten tekst,
//   eller en gammel forespørsel hun alt har lest).
// - tid: når samtalen og den første meldingen skjedde, når den lages i ettertid (src/migration-scripts).
export type Lagevalg = { bonden_varslet?: boolean; synlig?: boolean; ulest_bonde?: number; tid?: Date }

export type NyMelding = {
  fra: Avsender
  tekst: string | null
  system_nokkel?: string | null
  system_verdier?: Record<string, string | number> | null
}

export type Meldingsutfall = { ok: true; melding: Meldingsrad } | { ok: false; grunn: "fantIkke" | "lukket" }

// Kolonnen som teller uleste og den som sier når mottakeren sist fikk e-post. Faste navn, aldri fra brukeren.
const ULEST = { bonde: "ulest_bonde", kunde: "ulest_kunde" } as const
const VARSLET = { bonde: "varslet_bonde_at", kunde: "varslet_kunde_at" } as const

class SamtaleService extends MedusaService({ Samtale, Melding }) {
  // Finner samtalen om en ting (bonde, type og kontekst), eller lager den, med første melding når den finnes. To kall
  // samtidig skal ikke gi to samtaler. Derfor tas en lås i databasen for tingen før det letes, og den holdes til
  // samtalen er lagret. Uten kontekst (kontaktskjemaet) lages alltid en ny.
  @InjectManager()
  async finnEllerLag(
    data: NySamtale,
    forste: NyMelding | null,
    valg: Lagevalg = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{ samtale: Samtalerad; ny: boolean }> {
    return await this.finnEllerLag_(data, forste, valg, sharedContext)
  }

  @InjectTransactionManager()
  protected async finnEllerLag_(
    data: NySamtale,
    forste: NyMelding | null,
    valg: Lagevalg = {},
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{ samtale: Samtalerad; ny: boolean }> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    if (data.kontekst_id) {
      await manager.execute(`SELECT pg_advisory_xact_lock(hashtext(?))`, [
        `samtale:${data.bonde_id}:${data.type}:${data.kontekst_id}`,
      ])
      const [finnes] = await this.listSamtales(
        { bonde_id: data.bonde_id, type: data.type, kontekst_id: data.kontekst_id },
        { take: 1 },
        sharedContext
      )
      if (finnes) {
        return { samtale: finnes, ny: false }
      }
    }
    const tid = valg.tid ?? new Date()
    // created_at er ikke med i typene Medusa lager, men lagres når den er satt. Den settes her, så samtalen, den første
    // meldingen og varselet får nøyaktig samme tid, også når samtalen lages i ettertid.
    const rad = {
      ...data,
      sist_melding_at: forste || valg.synlig ? tid : null,
      ulest_bonde: valg.ulest_bonde ?? (forste?.fra === "kunde" ? 1 : 0),
      ulest_kunde: forste?.fra === "bonde" ? 1 : 0,
      varslet_bonde_at: valg.bonden_varslet ? tid : null,
      created_at: tid,
    }
    const samtale = await this.createSamtales(rad, sharedContext)
    if (forste) {
      const melding = { ...forste, samtale_id: samtale.id, created_at: tid }
      await this.createMeldings(melding, sharedContext)
    }
    return { samtale: await this.retrieveSamtale(samtale.id, {}, sharedContext), ny: true }
  }

  // Legger til en melding. Raden låses først, så en samtale som lukkes samtidig ikke får en melding etterpå, og
  // tellerne økes i databasen, så to meldinger samtidig begge blir talt. En lukket samtale tar bare imot systemlinjer.
  // Systemlinjer gjør ingen ulest: e-posten om det samme sendes for seg.
  @InjectManager()
  async leggTilMelding(
    samtale_id: string,
    data: NyMelding,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<Meldingsutfall> {
    return await this.leggTilMelding_(samtale_id, data, sharedContext)
  }

  @InjectTransactionManager()
  protected async leggTilMelding_(
    samtale_id: string,
    data: NyMelding,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<Meldingsutfall> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const [rad]: { status: string }[] = await manager.execute(
      `SELECT status FROM samtale WHERE id = ? AND deleted_at IS NULL FOR UPDATE`,
      [samtale_id]
    )
    if (!rad) {
      return { ok: false, grunn: "fantIkke" }
    }
    if (rad.status === "lukket" && data.fra !== "system") {
      return { ok: false, grunn: "lukket" }
    }
    // Tiden settes her, så samtalen og meldingen får nøyaktig den samme.
    const na = new Date()
    const ny = { ...data, samtale_id, created_at: na }
    const melding = await this.createMeldings(ny, sharedContext)
    const teller = data.fra === "kunde" ? `, ${ULEST.bonde} = ${ULEST.bonde} + 1` : data.fra === "bonde" ? `, ${ULEST.kunde} = ${ULEST.kunde} + 1` : ""
    await manager.execute(`UPDATE samtale SET sist_melding_at = ?, updated_at = now()${teller} WHERE id = ?`, [
      na,
      samtale_id,
    ])
    // Lest på nytt, så tidspunktene databasen satte, er med.
    return { ok: true, melding: await this.retrieveMelding(melding.id, {}, sharedContext) }
  }

  // Tar en melding bort igjen når resten av arbeidsflyten feilet, og teller den ikke lenger som ulest.
  @InjectManager()
  async fjernMelding(melding_id: string, @MedusaContext() sharedContext: Context = {}) {
    await this.fjernMelding_(melding_id, sharedContext)
  }

  @InjectTransactionManager()
  protected async fjernMelding_(melding_id: string, @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const [m]: { samtale_id: string; fra: Avsender }[] = await manager.execute(
      `SELECT samtale_id, fra FROM melding WHERE id = ?`,
      [melding_id]
    )
    if (!m) {
      return
    }
    await this.deleteMeldings(melding_id, sharedContext)
    if (m.fra !== "system") {
      const kolonne = m.fra === "kunde" ? ULEST.bonde : ULEST.kunde
      await manager.execute(`UPDATE samtale SET ${kolonne} = GREATEST(0, ${kolonne} - 1) WHERE id = ?`, [m.samtale_id])
    }
  }

  // Den siste meldingen i hver samtale, til utdraget i listene. Én spørring uansett hvor mange.
  @InjectManager()
  async lesSiste(
    samtale_ider: string[],
    @MedusaContext() sharedContext: Context = {}
  ): Promise<Map<string, Pick<Meldingsrad, "fra" | "tekst" | "system_nokkel" | "system_verdier">>> {
    if (!samtale_ider.length) {
      return new Map()
    }
    const manager = sharedContext.manager as SqlEntityManager
    const rader: { samtale_id: string; fra: Avsender; tekst: string | null; system_nokkel: string | null; system_verdier: Record<string, unknown> | null }[] =
      await manager.execute(
        `SELECT DISTINCT ON (samtale_id) samtale_id, fra, tekst, system_nokkel, system_verdier FROM melding
         WHERE samtale_id IN (?) AND deleted_at IS NULL ORDER BY samtale_id, created_at DESC, id DESC`,
        [samtale_ider]
      )
    return new Map(rader.map(({ samtale_id, ...m }) => [samtale_id, m]))
  }

  // Tar samtalene som skal ha e-post nå: mottakeren har uleste meldinger og har ikke fått e-post det siste kvarteret.
  // varslet_*_at settes før e-posten sendes, og den forrige verdien gis tilbake, så bare meldingene etter den er nye.
  // Går jobben to ganger samtidig, får bare den ene hver samtale (SKIP LOCKED), så ingen får to e-poster.
  @InjectManager()
  async taVarsler(
    hvem: "bonde" | "kunde",
    minutter: number,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{ id: string; forrige: Date | null }[]> {
    return await this.taVarsler_(hvem, minutter, sharedContext)
  }

  @InjectTransactionManager()
  protected async taVarsler_(
    hvem: "bonde" | "kunde",
    minutter: number,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<{ id: string; forrige: Date | null }[]> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const varslet = VARSLET[hvem]
    return await manager.execute(
      `WITH valgt AS (
         SELECT id, ${varslet} AS forrige FROM samtale
         WHERE deleted_at IS NULL AND ${ULEST[hvem]} > 0
           AND (${varslet} IS NULL OR ${varslet} < now() - make_interval(mins => ?))
         FOR UPDATE SKIP LOCKED
       )
       UPDATE samtale s SET ${varslet} = now() FROM valgt WHERE s.id = valgt.id RETURNING s.id, valgt.forrige`,
      [minutter]
    )
  }

  // Sletter samtalene med siste melding før grensen, med meldingene, og tomme samtaler laget før grensen. Gir hvor mange.
  @InjectManager()
  async slettEldreEnn(grense: Date, @MedusaContext() sharedContext: Context = {}) {
    const gamle = await this.listSamtales(
      { $or: [{ sist_melding_at: { $lt: grense } }, { sist_melding_at: null, created_at: { $lt: grense } }] },
      { select: ["id"] },
      sharedContext
    )
    if (gamle.length) {
      await this.deleteSamtales(
        gamle.map((s) => s.id),
        sharedContext
      )
    }
    return gamle.length
  }
}

export default SamtaleService
