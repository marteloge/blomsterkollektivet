import {
  authenticate,
  configureStoreSearch,
  defineMiddlewares,
  type MedusaRequest,
  type MedusaResponse,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { behandlingSkjema } from "../workflows/bonde/behandle-bonde"
import { medlemSkjema } from "../workflows/bonde/medlemmer"
import { soknadSkjema } from "../workflows/bonde/opprett-bonde"
import { profilInnSkjema } from "../workflows/bonde/oppdater-bonde"
import { slektrettingSkjema } from "../workflows/plantebibliotek/slekt"
import { sortbehandlingSkjema, sortforslagSkjema } from "../workflows/plantebibliotek/sortforslag"
import { antallSkjema } from "../workflows/brett/sett-antall-pa-brett"
import { behandlingSkjema as droppbehandlingSkjema } from "../workflows/dropp/droppsoknad"
import { droppstatusSkjema } from "../workflows/dropp/sett-droppstatus"
import { droppsoknadSkjema, lagreUtkastSkjema } from "../workflows/dropp/skjema"
import { bildeSkjema } from "../lib/bilder"
import { varselSkjema } from "../workflows/dropp/meld-pa-varsel"

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    // Kassen finnes ikke ennå, og regionen har bare Medusas manuelle betaling. Uten denne sperren kan hvem som helst
    // gjøre en kurv om til en ordre gjennom API-et og binde opp plantene uten å betale. Fjernes når kassen er på plass.
    {
      method: ["POST"],
      matcher: "/store/carts/:id/complete",
      middlewares: [
        (_req: MedusaRequest, res: MedusaResponse) => {
          res.status(403).json({ type: "not_allowed", message: "Bestilling er ikke åpnet ennå." })
        },
      ],
    },
    { method: ["POST"], matcher: "/store/brett/:id/varer", middlewares: [validateAndTransformBody(antallSkjema)] },
    { method: ["POST"], matcher: "/store/varsel", middlewares: [validateAndTransformBody(varselSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/dropp/:handle/brett",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    // Bondens ruter krever en innlogget kunde. Om kontoen hører til en bonde, avgjør rutene selv.
    // Skråstreken er med, ellers treffer den også bondenes offentlige sider under /store/bonder.
    { matcher: "/store/bonde/*", middlewares: [authenticate("customer", ["session", "bearer"])] },
    { method: ["POST"], matcher: "/store/bonde/soknad", middlewares: [validateAndTransformBody(soknadSkjema)] },
    { method: ["POST"], matcher: "/store/bonde/meg", middlewares: [validateAndTransformBody(profilInnSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/bonde/droppsoknader",
      middlewares: [validateAndTransformBody(droppsoknadSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/droppsoknader/:id",
      middlewares: [validateAndTransformBody(lagreUtkastSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/dropp/:handle/status",
      middlewares: [validateAndTransformBody(droppstatusSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/store/bonde/sortforslag",
      middlewares: [validateAndTransformBody(sortforslagSkjema)],
    },
    // Et bilde på 8 MB blir rundt 11 MB som base64. Vanlig grense for en forespørsel er mye lavere.
    {
      method: ["POST"],
      matcher: "/store/bonde/bilder",
      bodyParser: { sizeLimit: "12mb" },
      middlewares: [validateAndTransformBody(bildeSkjema)],
    },
    // Alt under /admin krever en innlogget administrator fra før.
    { method: ["POST"], matcher: "/admin/bonder/:id", middlewares: [validateAndTransformBody(behandlingSkjema)] },
    { method: ["POST"], matcher: "/admin/bonder/:id/medlemmer", middlewares: [validateAndTransformBody(medlemSkjema)] },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/forslag/:id",
      middlewares: [validateAndTransformBody(sortbehandlingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/slekter/:id",
      middlewares: [validateAndTransformBody(slektrettingSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/plantebibliotek/bilder",
      bodyParser: { sizeLimit: "12mb" },
      middlewares: [validateAndTransformBody(bildeSkjema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/droppsoknader/:id",
      middlewares: [validateAndTransformBody(droppbehandlingSkjema)],
    },
  ],
})
