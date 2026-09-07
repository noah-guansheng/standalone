import { MedusaService } from "@medusajs/framework/utils"

import { hydrateStoreSettingsRuntime } from "../../lib/store-settings/runtime"
import {
  STORE_SETTING_BY_KEY,
  STORE_SETTING_DEFINITIONS,
} from "./catalog"
import { decryptSettingValue, encryptSettingValue } from "./crypto"
import StoreSetting from "./models/store-setting"

type StoreSettingRecord = {
  id: string
  key: string
  value: string
  is_secret: boolean
}

class StoreSettingsModuleService extends MedusaService({
  StoreSetting,
}) {
  async listDecrypted(): Promise<Record<string, string>> {
    const rows = (await this.listStoreSettings(
      {},
      { take: STORE_SETTING_DEFINITIONS.length + 10 }
    )) as StoreSettingRecord[]
    const bag: Record<string, string> = {}
    for (const row of rows) {
      const definition = STORE_SETTING_BY_KEY[row.key]
      if (!definition) {
        continue
      }
      bag[row.key] = definition.secret
        ? decryptSettingValue(row.value)
        : row.value
    }
    return bag
  }

  async ensureRuntimeCache(): Promise<void> {
    const bag = await this.listDecrypted()
    hydrateStoreSettingsRuntime(bag)
  }

  async upsertSetting(key: string, plain: string): Promise<void> {
    const definition = STORE_SETTING_BY_KEY[key]
    if (!definition) {
      return
    }
    const stored = definition.secret ? encryptSettingValue(plain) : plain
    const existing = (await this.listStoreSettings(
      { key },
      { take: 1 }
    )) as StoreSettingRecord[]
    if (existing[0]) {
      await this.updateStoreSettings({
        id: existing[0].id,
        value: stored,
        is_secret: definition.secret,
      })
      return
    }
    await this.createStoreSettings({
      key,
      value: stored,
      is_secret: definition.secret,
    })
  }
}

export default StoreSettingsModuleService
