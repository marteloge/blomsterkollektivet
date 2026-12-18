import { configureStoreSearch, defineMiddlewares, validateAndTransformBody } from "@medusajs/framework/http"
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
  ],
})
