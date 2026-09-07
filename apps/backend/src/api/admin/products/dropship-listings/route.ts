import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { createDropshipListing } from "../../../../lib/product-listing/create-dropship-listing"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await createDropshipListing(req, res)
}

export async function PATCH(req: MedusaRequest, res: MedusaResponse) {
  await createDropshipListing(req, res)
}
