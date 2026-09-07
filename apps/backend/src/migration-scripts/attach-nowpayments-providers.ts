/**
 * Attaches registered NOWPayments channels to every region (idempotent).
 *
 * `attach-payment-providers.ts` already ran with `pp_mock`. Medusa tracks
 * migration-scripts by filename, so a new channel needs a new script.
 * Adult (`pp_nowpayments_adult`) and pet (`pp_nowpayments_pet`) are attached
 * only when those providers are registered in medusa-config (API key present).
 */

import { MedusaContainer } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"

export default async function attach_nowpayments_providers({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const paymentService = container.resolve<{
    listPaymentProviders: (
      filters: Record<string, unknown>
    ) => Promise<{ id: string }[]>
  }>(Modules.PAYMENT)

  const registered = await paymentService.listPaymentProviders({
    is_enabled: true,
  })
  const nowpaymentsIds = registered
    .map((provider) => provider.id)
    .filter((id) => id.startsWith("pp_nowpayments"))

  if (!nowpaymentsIds.length) {
    logger.info(
      "No NOWPayments providers registered; skip region attach (set NOWPAYMENTS_*_API_KEY)."
    )
    return
  }

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "payment_providers.id"],
  })

  for (const region of regions) {
    const currentProviderIds = (
      (
        region as {
          payment_providers?: { id: string }[]
        }
      ).payment_providers ?? []
    ).map((provider) => provider.id)
    const missingProviderIds = nowpaymentsIds.filter(
      (providerId) => !currentProviderIds.includes(providerId)
    )

    if (!missingProviderIds.length) {
      logger.info(
        `Region ${region.name} (${region.id}) already has ${nowpaymentsIds.join(", ")}.`
      )
      continue
    }

    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: region.id },
        update: {
          payment_providers: [...currentProviderIds, ...missingProviderIds],
        },
      },
    })

    logger.info(
      `Attached payment providers ${missingProviderIds.join(", ")} to region ${region.name} (${region.id}).`
    )
  }
}
