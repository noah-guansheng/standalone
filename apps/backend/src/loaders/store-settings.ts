import type { MedusaContainer } from "@medusajs/framework/types"

import { STORE_SETTINGS_MODULE } from "../modules/store-settings"
import type StoreSettingsModuleService from "../modules/store-settings/service"

export default async function hydrateStoreSettingsLoader({
  container,
}: {
  container: MedusaContainer
}) {
  try {
    const settings = container.resolve(
      STORE_SETTINGS_MODULE
    ) as StoreSettingsModuleService
    await settings.ensureRuntimeCache()
  } catch {
    // Module not migrated yet on first boot.
  }
}
