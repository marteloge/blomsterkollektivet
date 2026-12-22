import { randomUUID } from "node:crypto"
import type { Context } from "@medusajs/framework/types"
import type { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import ApiNokkel from "./models/api-nokkel"
import Endringslogg from "./models/endringslogg"
import Idempotens from "./models/idempotens"
import VenterBekreftelse from "./models/venter-bekreftelse"

export type Idempotensrad = {
  id: string
  foresporsel_hash: string
  status: number | null
  response: unknown
}

// Et døgn holder for et dobbelt trykk og for en jobb som prøver igjen etter en feil.
const GJELDER = 24 * 60 * 60 * 1000

class BondeapiService extends MedusaService({ ApiNokkel, Endringslogg, Idempotens, VenterBekreftelse }) {
  // Tar en Idempotency-Key. ny: raden er laget nå, og kallet skal kjøres. Ellers gis raden som fantes: med svaret
  // når kallet er ferdig, uten (status null) når det fortsatt pågår. Gamle rader for samme key slettes først.
  // Unik indeks på (nokkel_id, key) gjør at bare ett av to samtidige kall får lage raden.
  @InjectManager()
  async taIdempotens(
    nokkel_id: string,
    key: string,
    foresporsel_hash: string,
    @MedusaContext() sharedContext: Context = {},
  ): Promise<{ ny: boolean; rad: Idempotensrad }> {
    return await this.taIdempotens_(nokkel_id, key, foresporsel_hash, sharedContext)
  }

  @InjectTransactionManager()
  protected async taIdempotens_(
    nokkel_id: string,
    key: string,
    foresporsel_hash: string,
    @MedusaContext() sharedContext: Context = {},
  ): Promise<{ ny: boolean; rad: Idempotensrad }> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    await manager.execute(`DELETE FROM idempotens WHERE nokkel_id = ? AND key = ? AND expires < now()`, [nokkel_id, key])
    const id = `idem_${randomUUID().replace(/-/g, "")}`
    const laget: Idempotensrad[] = await manager.execute(
      `INSERT INTO idempotens (id, nokkel_id, key, foresporsel_hash, status, response, expires, created_at, updated_at)
       VALUES (?, ?, ?, ?, NULL, NULL, ?, now(), now())
       ON CONFLICT (nokkel_id, key) WHERE deleted_at IS NULL DO NOTHING
       RETURNING id, foresporsel_hash, status, response`,
      [id, nokkel_id, key, foresporsel_hash, new Date(Date.now() + GJELDER)],
    )
    if (laget.length) {
      return { ny: true, rad: laget[0] }
    }
    const [rad]: Idempotensrad[] = await manager.execute(
      `SELECT id, foresporsel_hash, status, response FROM idempotens WHERE nokkel_id = ? AND key = ? AND deleted_at IS NULL`,
      [nokkel_id, key],
    )
    return { ny: false, rad }
  }
}

export default BondeapiService
