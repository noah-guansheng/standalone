import { Module } from "@medusajs/framework/utils"

import StoreSettingsModuleService from "./service"

export const STORE_SETTINGS_MODULE = "storeSettings"

async function hydrateStoreSettingsLoader({
  container,
}: {
  container: { resolve: (name: string) => unknown }
}): Promise<void> {
  try {
    const settings = container.resolve(
      STORE_SETTINGS_MODULE
    ) as StoreSettingsModuleService
    await settings.ensureRuntimeCache()
  } catch {
    // First boot before migrate, or isolated container without this module.
  }
}

export default Module(STORE_SETTINGS_MODULE, {
  service: StoreSettingsModuleService,
  loaders: [hydrateStoreSettingsLoader],
})
