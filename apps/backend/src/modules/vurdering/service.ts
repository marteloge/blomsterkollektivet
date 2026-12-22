import type { Context, InferTypeOf } from "@medusajs/framework/types"
import type { SqlEntityManager } from "@medusajs/framework/mikro-orm/postgresql"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import Vurdering from "./models/vurdering"
import VurderingAvmelding from "./models/vurdering-avmelding"
import VurderingInvitasjon from "./models/vurdering-invitasjon"
import VurderingMelding from "./models/vurdering-melding"
import VurderingSnitt from "./models/vurdering-snitt"
import VurderingSvar from "./models/vurdering-svar"

export type Vurderingsrad = InferTypeOf<typeof Vurdering>
export type Invitasjonsrad = InferTypeOf<typeof VurderingInvitasjon>
export type NyVurdering = Omit<
  Vurderingsrad,
  "id" | "status" | "fjernet_grunn" | "fjernet_at" | "endret_at" | "lest_at" | "created_at" | "updated_at" | "deleted_at"
>
export type Snittnokkel = { gjelder_type: "bonde" | "sort"; gjelder_id: string }

class VurderingService extends MedusaService({
  Vurdering,
  VurderingInvitasjon,
  VurderingSvar,
  VurderingMelding,
  VurderingSnitt,
  VurderingAvmelding,
}) {
  // Tar invitasjonene som skal sendes nå: setter sendt_at og fristen for lenken på dem som ikke er sendt, og gir
  // id-ene tilbake. Går jobben to ganger samtidig, får bare den ene hver invitasjon, så ingen får e-posten to ganger.
  @InjectManager()
  async taInvitasjoner(na: Date, dager: number, @MedusaContext() sharedContext: Context = {}): Promise<string[]> {
    return await this.taInvitasjoner_(na, dager, sharedContext)
  }

  @InjectTransactionManager()
  protected async taInvitasjoner_(
    na: Date,
    dager: number,
    @MedusaContext() sharedContext: Context = {}
  ): Promise<string[]> {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const rader: { id: string }[] = await manager.execute(
      `UPDATE vurdering_invitasjon
       SET sendt_at = ?, utloper_at = ?::timestamptz + make_interval(days => ?), updated_at = now()
       WHERE sendes_at <= ? AND sendt_at IS NULL AND deleted_at IS NULL RETURNING id`,
      [na, na, dager, na]
    )
    return rader.map((r) => r.id)
  }

  // Lagrer det hun sendte med én lenke, i én transaksjon: nye kort lages, kort hun har sendt før, endres. Et kort hun
  // har sendt før og nå hopper over, slettes. Et kort Marte har fjernet, står som det er. Gir kortene slik de ble.
  @InjectManager()
  async lagreSvar(
    invitasjon_id: string,
    kort: NyVurdering[],
    framkomst: Record<string, unknown>[] | null,
    na: Date,
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.lagreSvar_(invitasjon_id, kort, framkomst, na, sharedContext)
  }

  @InjectTransactionManager()
  protected async lagreSvar_(
    invitasjon_id: string,
    kort: NyVurdering[],
    framkomst: Record<string, unknown>[] | null,
    na: Date,
    @MedusaContext() sharedContext: Context = {}
  ) {
    const manager = sharedContext.transactionManager as SqlEntityManager
    // To innsendinger samtidig fra samme lenke skal ikke begge lage kortene.
    await manager.execute(`SELECT pg_advisory_xact_lock(hashtext(?))`, [`vurdering:${invitasjon_id}`])
    const [invitasjon] = await this.listVurderingInvitasjons({ id: invitasjon_id }, {}, sharedContext)
    const for_ = await this.listVurderings({ invitasjon_id }, {}, sharedContext)
    const nokkel = (r: { gjelder_type: string; gjelder_id: string }) => `${r.gjelder_type}:${r.gjelder_id}`
    const gamle = new Map(for_.map((r) => [nokkel(r), r]))
    const nye = new Set(kort.map(nokkel))
    const slett = for_.filter((r) => !nye.has(nokkel(r)) && r.status !== "fjernet").map((r) => r.id)
    if (slett.length) {
      await this.deleteVurderings(slett, sharedContext)
    }
    const endres = kort.flatMap((k) => {
      const g = gamle.get(nokkel(k))
      return g && g.status !== "fjernet" ? [{ ...k, id: g.id, endret_at: na }] : []
    })
    const lages = kort.filter((k) => !gamle.has(nokkel(k)))
    if (endres.length) {
      await this.updateVurderings(endres, sharedContext)
    }
    if (lages.length) {
      await this.createVurderings(lages, sharedContext)
    }
    await this.updateVurderingInvitasjons(
      { id: invitasjon_id, svart_at: invitasjon.svart_at ?? na, framkomst: framkomst as unknown as Record<string, unknown> },
      sharedContext
    )
    return {
      forste: !invitasjon.svart_at,
      // Det som var der før, så snittet kan regnes om også for det som er slettet eller flyttet.
      for: for_,
      rader: await this.listVurderings({ invitasjon_id }, {}, sharedContext),
    }
  }

  // Regner ut snittet og fordelingen på nytt for bøndene og sortene, av omtalene som står på siden.
  @InjectManager()
  async regnSnitt(nokler: Snittnokkel[], @MedusaContext() sharedContext: Context = {}) {
    return await this.regnSnitt_(nokler, sharedContext)
  }

  @InjectTransactionManager()
  protected async regnSnitt_(nokler: Snittnokkel[], @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.transactionManager as SqlEntityManager
    const unike = [...new Map(nokler.map((n) => [`${n.gjelder_type}:${n.gjelder_id}`, n])).values()]
    for (const n of unike) {
      await manager.execute(`SELECT pg_advisory_xact_lock(hashtext(?))`, [`vurdering_snitt:${n.gjelder_type}:${n.gjelder_id}`])
      const kolonne = n.gjelder_type === "bonde" ? "bonde_id = ?" : "gjelder_type = 'sort' AND gjelder_id = ?"
      const rader: { stjerner: number; antall: string }[] = await manager.execute(
        `SELECT stjerner, count(*) AS antall FROM vurdering
         WHERE deleted_at IS NULL AND status IN ('synlig', 'meldt') AND syn IN ('side', 'begge') AND ${kolonne}
         GROUP BY stjerner`,
        [n.gjelder_id]
      )
      const fordeling: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 }
      for (const r of rader) {
        fordeling[String(r.stjerner)] = Number(r.antall)
      }
      const antall = Object.values(fordeling).reduce((a, b) => a + b, 0)
      const sum = Object.entries(fordeling).reduce((a, [s, v]) => a + Number(s) * v, 0)
      const [finnes] = await this.listVurderingSnitts(n, {}, sharedContext)
      if (finnes) {
        await this.updateVurderingSnitts({ id: finnes.id, antall, sum, fordeling }, sharedContext)
      } else {
        await this.createVurderingSnitts({ ...n, antall, sum, fordeling }, sharedContext)
      }
    }
  }

  // Legger et opplastet bilde til invitasjonen, så lenge den har plass. Gir false når taket er nådd.
  @InjectManager()
  async leggTilBilde(id: string, url: string, maks: number, @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.manager as SqlEntityManager
    const rader: { id: string }[] = await manager.execute(
      `UPDATE vurdering_invitasjon SET bilder = array_append(bilder, ?), updated_at = now()
       WHERE id = ? AND cardinality(bilder) < ? AND deleted_at IS NULL RETURNING id`,
      [url, id, maks]
    )
    return rader.length > 0
  }

  // Omtalene på siden til bonden per type, til filteret over omtalene.
  @InjectManager()
  async tellOmtaler(bonde_id: string, @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.manager as SqlEntityManager
    const rader: { gjelder_type: string; antall: string }[] = await manager.execute(
      `SELECT gjelder_type, count(*) AS antall FROM vurdering
       WHERE deleted_at IS NULL AND bonde_id = ? AND status IN ('synlig', 'meldt') AND syn IN ('side', 'begge')
       GROUP BY gjelder_type`,
      [bonde_id]
    )
    const telling: Record<string, number> = { sort: 0, bonde: 0, kurs: 0, hendelse: 0 }
    for (const r of rader) {
      telling[r.gjelder_type] = Number(r.antall)
    }
    return telling
  }

  // PERSONVERN: tilbakemeldingene bare bonden ser, og «Kom de fint fram?», slettes to år etter at de ble skrevet.
  @InjectManager()
  async ryddGamle(grense: Date, @MedusaContext() sharedContext: Context = {}) {
    const manager = sharedContext.manager as SqlEntityManager
    await manager.execute(
      `UPDATE vurdering SET tekst_privat = NULL, updated_at = now()
       WHERE tekst_privat IS NOT NULL AND created_at < ? AND deleted_at IS NULL`,
      [grense]
    )
    await manager.execute(
      `UPDATE vurdering_svar SET tekst = '', updated_at = now()
       WHERE offentlig = false AND tekst <> '' AND created_at < ? AND deleted_at IS NULL`,
      [grense]
    )
    await manager.execute(
      `UPDATE vurdering_invitasjon SET framkomst = NULL, updated_at = now()
       WHERE framkomst IS NOT NULL AND svart_at < ? AND deleted_at IS NULL`,
      [grense]
    )
  }
}

export default VurderingService
