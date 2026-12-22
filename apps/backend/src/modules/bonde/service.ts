import type { Context, InferTypeOf, ModulesSdkTypes } from "@medusajs/framework/types"
import { InjectManager, InjectTransactionManager, MedusaContext, MedusaService } from "@medusajs/framework/utils"
import Abonnement from "./models/abonnement"
import Bonde from "./models/bonde"
import Bondeside from "./models/bondeside"
import Gardsbilde from "./models/gardsbilde"
import Hendelse from "./models/hendelse"
import Onske from "./models/onske"

type Bondesiderad = InferTypeOf<typeof Bondeside>

class BondeService extends MedusaService({ Bonde, Bondeside, Hendelse, Gardsbilde, Abonnement, Onske }) {
  protected bondesideService_: ModulesSdkTypes.IMedusaInternalService<Bondesiderad>

  constructor(container: { bondesideService: ModulesSdkTypes.IMedusaInternalService<Bondesiderad> }) {
    super(...arguments)
    this.bondesideService_ = container.bondesideService
  }

  // Medusas update fletter et JSON-felt inn i det som står fra før. Da kan en snarvei eller en del av utkastet
  // aldri tas bort. Upsert bytter ut hele verdien, så bondens side lagres slik den ble sendt.
  @InjectManager()
  async erstattBondeside(
    data: Partial<Bondesiderad> & { id: string },
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.erstattBondeside_(data, sharedContext)
  }

  @InjectTransactionManager()
  protected async erstattBondeside_(
    data: Partial<Bondesiderad> & { id: string },
    @MedusaContext() sharedContext: Context = {}
  ) {
    return await this.bondesideService_.upsert(data, sharedContext)
  }
}

export default BondeService
