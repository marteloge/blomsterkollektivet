import type { Context } from "@medusajs/framework/types"
import type { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import { InjectManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import Abonnent from "./models/abonnent"
import type { Mottakerstatus } from "./models/felles"
import Folging from "./models/folging"
import Mottaker from "./models/mottaker"
import Samtykke from "./models/samtykke"
import Utsending from "./models/utsending"
import Webhookhendelse from "./models/webhookhendelse"
import Kontokobling from "./models/kontokobling"

export type Telling = Record<string, Partial<Record<Mottakerstatus, number>>>

class FolgingService extends MedusaService({ Abonnent, Folging, Samtykke, Utsending, Mottaker, Webhookhendelse, Kontokobling }) {
  // Antall mottakere per status for hver utsending. Telles i databasen, så en utsending til tusenvis ikke må leses inn.
  @InjectManager()
  async tellMottakere(utsending_ider: string[], @MedusaContext() sharedContext: Context = {}): Promise<Telling> {
    const telling: Telling = Object.fromEntries(utsending_ider.map((id) => [id, {}]))
    if (!utsending_ider.length) {
      return telling
    }
    const manager = sharedContext.manager as SqlEntityManager
    const rader: { utsending_id: string; status: Mottakerstatus; antall: string }[] = await manager.execute(
      `SELECT utsending_id, status, count(*) AS antall FROM mottaker
       WHERE deleted_at IS NULL AND utsending_id IN (${utsending_ider.map(() => "?").join(", ")})
       GROUP BY utsending_id, status`,
      utsending_ider
    )
    for (const rad of rader) {
      telling[rad.utsending_id][rad.status] = Number(rad.antall)
    }
    return telling
  }

  // Antall aktive følgere av et mål, uten å lese radene.
  @InjectManager()
  async tellFolgere(mal_type: string, mal_id: string, @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.manager as SqlEntityManager
    const [rad]: { antall: string }[] = await manager.execute(
      `SELECT count(*) AS antall FROM folging
       WHERE deleted_at IS NULL AND avsluttet_at IS NULL AND mal_type = ? AND mal_id = ?`,
      [mal_type, mal_id]
    )
    return Number(rad?.antall ?? 0)
  }
}

export default FolgingService
