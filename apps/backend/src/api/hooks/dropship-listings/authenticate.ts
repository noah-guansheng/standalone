import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import {
  DROPSHIP_INGEST_HEADER,
  assertDropshipIngestToken,
  readIngestToken,
} from "../../../lib/product-listing/ingest-token"
import { runtimeEnvAlias } from "../../../lib/store-settings/runtime"

export function authenticateDropshipIngest(
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction
) {
  assertDropshipIngestToken({
    provided: readIngestToken(
      req.headers.authorization,
      req.headers[DROPSHIP_INGEST_HEADER]
    ),
    expected: runtimeEnvAlias("DROPSHIP_INGEST_TOKEN"),
  })
  return next()
}
