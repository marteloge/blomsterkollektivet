import type { Context } from "@medusajs/framework/types"
import type { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import OauthForesporsel from "./models/foresporsel"
import OauthKlient from "./models/klient"
import OauthKode from "./models/kode"
import OauthTilkobling from "./models/tilkobling"
import OauthToken from "./models/token"

export type TattKode = {
  id: string
  tilkobling_id: string
  klient_id: string
  redirect_uri: string
  code_challenge: string
  resource: string
  tilganger: string[]
  expires: Date
}

export type TattFornying = {
  id: string
  tilkobling_id: string
  klient_id: string
  familie: string
  resource: string
  tilganger: string[]
  expires: Date
}

// Resultatet av å ta en kode eller et fornyingstoken: tatt nå, brukt fra før (gjenbrukt, med familien som skal
// trekkes tilbake), eller ukjent.
export type Tatt<T> = { tatt: T } | { gjenbrukt: string } | { ukjent: true }

class OauthService extends MedusaService({
  OauthKlient,
  OauthForesporsel,
  OauthTilkobling,
  OauthKode,
  OauthToken,
}) {
  // Tar en autorisasjonskode. UPDATE ... WHERE brukt_at IS NULL gjør at bare ett av to samtidige kall får den.
  @InjectManager()
  async taKode(hash: string, @MedusaContext() sharedContext: Context = {}): Promise<Tatt<TattKode>> {
    return await this.taKode_(hash, sharedContext)
  }

  @InjectTransactionManager()
  protected async taKode_(hash: string, @MedusaContext() sharedContext: Context = {}): Promise<Tatt<TattKode>> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const tatt: TattKode[] = await manager.execute(
      `UPDATE oauth_kode SET brukt_at = now(), updated_at = now()
       WHERE hash = ? AND brukt_at IS NULL AND deleted_at IS NULL
       RETURNING id, tilkobling_id, klient_id, redirect_uri, code_challenge, resource, tilganger, expires`,
      [hash]
    )
    if (tatt.length) {
      return { tatt: tatt[0] }
    }
    const brukt: { id: string }[] = await manager.execute(
      `SELECT id FROM oauth_kode WHERE hash = ? AND deleted_at IS NULL`,
      [hash]
    )
    return brukt.length ? { gjenbrukt: brukt[0].id } : { ukjent: true }
  }

  // Tar et fornyingstoken, på samme måte. Det gamle merkes som brukt og står igjen til det går ut, så et nytt forsøk
  // med det samme tokenet blir oppdaget.
  @InjectManager()
  async taFornying(hash: string, @MedusaContext() sharedContext: Context = {}): Promise<Tatt<TattFornying>> {
    return await this.taFornying_(hash, sharedContext)
  }

  @InjectTransactionManager()
  protected async taFornying_(
    hash: string,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<Tatt<TattFornying>> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const tatt: TattFornying[] = await manager.execute(
      `UPDATE oauth_token SET brukt_at = now(), updated_at = now()
       WHERE hash = ? AND type = 'fornying' AND brukt_at IS NULL AND deleted_at IS NULL
       RETURNING id, tilkobling_id, klient_id, familie, resource, tilganger, expires`,
      [hash]
    )
    if (tatt.length) {
      return { tatt: tatt[0] }
    }
    const brukt: { familie: string }[] = await manager.execute(
      `SELECT familie FROM oauth_token WHERE hash = ? AND type = 'fornying' AND deleted_at IS NULL`,
      [hash]
    )
    return brukt.length ? { gjenbrukt: brukt[0].familie } : { ukjent: true }
  }

  // Tar forespørselen bonden svarer på. Bare én gang, og bare før den går ut.
  @InjectManager()
  async taForesporsel(id: string, @MedusaContext() sharedContext: Context = {}) {
    return await this.taForesporsel_(id, sharedContext)
  }

  @InjectTransactionManager()
  protected async taForesporsel_(id: string, @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const tatt: { id: string }[] = await manager.execute(
      `UPDATE oauth_foresporsel SET brukt_at = now(), updated_at = now()
       WHERE id = ? AND brukt_at IS NULL AND expires > now() AND deleted_at IS NULL
       RETURNING id`,
      [id]
    )
    return tatt.length > 0
  }

  // Sletter det som er gått ut: forespørsler, koder og tokens. Brukte koder og fornyingstokens står til de går ut,
  // så gjenbruk blir oppdaget så lenge det har noe å si.
  @InjectManager()
  async ryddUtlopte(@MedusaContext() sharedContext: Context = {}) {
    return await this.ryddUtlopte_(sharedContext)
  }

  @InjectTransactionManager()
  protected async ryddUtlopte_(@MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.transactionManager as SqlEntityManager
    await manager.execute(`DELETE FROM oauth_foresporsel WHERE expires < now()`)
    await manager.execute(`DELETE FROM oauth_kode WHERE expires < now()`)
    await manager.execute(`DELETE FROM oauth_token WHERE expires < now()`)
    // Klienter fra dynamisk registrering som aldri ble koblet til noe, etter 30 dager. Hvem som helst kan registrere
    // en klient, så uten dette vokser tabellen.
    await manager.execute(
      `DELETE FROM oauth_klient k WHERE k.type = 'dcr' AND k.created_at < now() - interval '30 days'
       AND NOT EXISTS (SELECT 1 FROM oauth_tilkobling t WHERE t.klient_id = k.id)`
    )
  }
}

export default OauthService
