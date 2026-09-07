import { defineMiddlewares } from "@medusajs/framework/http"

import { sanitizeProductImport } from "./admin/products/imports/sanitize-import"
import { authenticateDropshipIngest } from "./hooks/dropship-listings/authenticate"
import { prepareStoreOrderList } from "./store/orders/prepare-store-order-list"

/** Sanitize 1688-style CSVs before Medusa's import workflow. */
export default defineMiddlewares({
  routes: [
    {
      matcher: "/admin/products/imports",
      methods: ["POST"],
      middlewares: [sanitizeProductImport],
    },
    {
      matcher: "/hooks/dropship-listings",
      methods: ["POST", "PATCH"],
      middlewares: [authenticateDropshipIngest],
    },
    {
      matcher: "/store/orders",
      methods: ["GET"],
      middlewares: [prepareStoreOrderList],
    },
  ],
})
