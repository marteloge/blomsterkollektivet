import type { Context, InferTypeOf } from "@medusajs/framework/types"
import type { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import Pamelding from "./models/pamelding"

export type Pameldingsrad = InferTypeOf<typeof Pamelding>
export type NyPamelding = Omit<
  Pameldingsrad,
  "id" | "status" | "avmeldt_at" | "avmeldt_av" | "avmeldt_grunn" | "paminnelse_sendt_at" | "created_at" | "updated_at" | "deleted_at"
>

// Plassene som er tatt per hendelse og gang: { [hendelse_id]: { [dato]: antall } }.
export type Telling = Record<string, Record<string, number>>

export type Pameldingsutfall =
  | { ok: true; pamelding: Pameldingsrad; tatt: number }
  | { ok: false; grunn: "fullt"; ledige: number }
  | { ok: false; grunn: "allerede" }

class PameldingService extends MedusaService({ Pamelding }) {
  // Melder på, bare hvis det er plass. To som melder seg på samtidig, skal ikke begge få den siste plassen. Derfor
  // tas en lås i databasen for denne hendelsen og gangen før plassene telles, og den holdes til påmeldingen er lagret.
  // plasser null er ingen grense.
  @InjectManager()
  async meldPa(
    data: NyPamelding,
    plasser: number | null,
    @MedusaContext() sharedContext: Context = {},
  ): Promise<Pameldingsutfall> {
    return await this.meldPa_(data, plasser, sharedContext)
  }

  @InjectTransactionManager()
  protected async meldPa_(
    data: NyPamelding,
    plasser: number | null,
    @MedusaContext() sharedContext: Context = {},
  ): Promise<Pameldingsutfall> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    await manager.execute(`SELECT pg_advisory_xact_lock(hashtext(?))`, [`pamelding:${data.hendelse_id}:${data.dato}`])
    const rader: { epost: string; antall: number }[] = await manager.execute(
      `SELECT epost, antall FROM pamelding
       WHERE deleted_at IS NULL AND status = 'pameldt' AND hendelse_id = ? AND dato = ?`,
      [data.hendelse_id, data.dato],
    )
    if (rader.some((r) => r.epost === data.epost)) {
      return { ok: false, grunn: "allerede" }
    }
    const tatt = rader.reduce((sum, r) => sum + Number(r.antall), 0)
    if (plasser !== null && tatt + data.antall > plasser) {
      return { ok: false, grunn: "fullt", ledige: Math.max(0, plasser - tatt) }
    }
    const pamelding = await this.createPameldings(data, sharedContext)
    return { ok: true, pamelding, tatt: tatt + data.antall }
  }

  // Plassene som er tatt, summert i databasen, for hendelsene som er bedt om.
  @InjectManager()
  async tellPlasser(hendelse_ider: string[], @MedusaContext() sharedContext: Context = {}): Promise<Telling> {
    const telling: Telling = Object.fromEntries(hendelse_ider.map((id) => [id, {}]))
    if (!hendelse_ider.length) {
      return telling
    }
    const manager = sharedContext.manager as SqlEntityManager
    const rader: { hendelse_id: string; dato: string; antall: string }[] = await manager.execute(
      `SELECT hendelse_id, dato, sum(antall) AS antall FROM pamelding
       WHERE deleted_at IS NULL AND status = 'pameldt' AND hendelse_id IN (?) GROUP BY hendelse_id, dato`,
      [hendelse_ider],
    )
    for (const rad of rader) {
      telling[rad.hendelse_id][rad.dato] = Number(rad.antall)
    }
    return telling
  }

  // Tar påminnelsene som skal sendes: setter paminnelse_sendt_at på dem som ikke har den, og gir id-ene tilbake.
  // Går jobben to ganger samtidig, får bare den ene hver påmelding, så ingen får påminnelsen to ganger.
  @InjectManager()
  async taPaminnelser(ider: string[], @MedusaContext() sharedContext: Context = {}): Promise<string[]> {
    return await this.taPaminnelser_(ider, sharedContext)
  }

  @InjectTransactionManager()
  protected async taPaminnelser_(ider: string[], @MedusaContext() sharedContext: Context = {}): Promise<string[]> {
    if (!ider.length) {
      return []
    }
    const manager = sharedContext.transactionManager as SqlEntityManager
    const rader: { id: string }[] = await manager.execute(
      `UPDATE pamelding SET paminnelse_sendt_at = now(), updated_at = now()
       WHERE id IN (?) AND paminnelse_sendt_at IS NULL AND status = 'pameldt' AND deleted_at IS NULL RETURNING id`,
      [ider],
    )
    return rader.map((r) => r.id)
  }
}

export default PameldingService
