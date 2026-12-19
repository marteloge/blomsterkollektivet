import {
  authenticate,
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { behandlingSkjema } from "../workflows/bonde/behandle-bonde"
import { medlemSkjema } from "../workflows/bonde/medlemmer"
import { soknadSkjema } from "../workflows/bonde/opprett-bonde"
import { antallSkjema } from "../workflows/brett/sett-antall-pa-brett"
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
    { method: ["POST"], matcher: "/store/brett/:id/varer", middlewares: [validateAndTransformBody(antallSkjema)] },
    { method: ["POST"], matcher: "/store/varsel", middlewares: [validateAndTransformBody(varselSkjema)] },
    {
      method: ["POST"],
      matcher: "/store/dropp/:handle/brett",
      middlewares: [authenticate("customer", ["session", "bearer"], { allowUnauthenticated: true })],
    },
    // Bondens ruter krever en innlogget kunde. Om kontoen hører til en bonde, avgjør rutene selv.
    { matcher: "/store/bonde*", middlewares: [authenticate("customer", ["session", "bearer"])] },
    { method: ["POST"], matcher: "/store/bonde/soknad", middlewares: [validateAndTransformBody(soknadSkjema)] },
    // Alt under /admin krever en innlogget administrator fra før.
    { method: ["POST"], matcher: "/admin/bonder/:id", middlewares: [validateAndTransformBody(behandlingSkjema)] },
    { method: ["POST"], matcher: "/admin/bonder/:id/medlemmer", middlewares: [validateAndTransformBody(medlemSkjema)] },
  ],
})
