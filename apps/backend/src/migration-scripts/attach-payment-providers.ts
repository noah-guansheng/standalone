/**
 * Attaches payment providers to every region (idempotent).
 *
 * The demo seed creates the Europe region with `pp_system_default` only.
 * Custom channels registered in `medusa-config.ts` (e.g. `pp_mock`) must be
 * linked to regions before they show up at checkout, so this script adds any
 * provider listed in `PAYMENT_PROVIDERS` that a region doesn't have yet.
 *
 * Runs via `npm run seed` / `medusa db:migrate:scripts`; tracked by script
 * basename, so adding a NEW channel later means adding a new script (or using
 * the Admin API region settings).
 */

import { MedusaContainer } from "@medusajs/framework";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows";

/**
 * Providers every region should offer. Full provider ids including the `pp_`
 * prefix. `pp_mock` is the dev/demo channel from
 * `src/modules/payment/providers/mock`.
 */
const PAYMENT_PROVIDERS = ["pp_system_default", "pp_mock"];

export default async function attach_payment_providers({
  container,
}: {
  container: MedusaContainer;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "payment_providers.id"],
  });

  for (const region of regions) {
    const currentProviderIds = (
      (region as {
        payment_providers?: { id: string }[];
      }).payment_providers ?? []
    ).map((provider) => provider.id);
    const missingProviderIds = PAYMENT_PROVIDERS.filter(
      (providerId) => !currentProviderIds.includes(providerId)
    );

    if (!missingProviderIds.length) {
      logger.info(
        `Region ${region.name} (${region.id}) already has all configured payment providers.`
      );
      continue;
    }

    // updateRegionsWorkflow replaces the region's provider list, so the
    // existing providers must be included.
    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: region.id },
        update: {
          payment_providers: [...currentProviderIds, ...missingProviderIds],
        },
      },
    });

    logger.info(
      `Attached payment providers ${missingProviderIds.join(", ")} to region ${region.name} (${region.id}).`
    );
  }
}
