import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"

import {
  STORE_SETTING_DEFINITIONS,
  STORE_SETTING_GROUPS,
} from "../../../modules/store-settings/catalog"
import { STORE_SETTINGS_MODULE } from "../../../modules/store-settings"
import StoreSettingsModuleService from "../../../modules/store-settings/service"
import {
  hasRuntimeSecret,
  runtimeSetting,
} from "../../../lib/store-settings/runtime"

type SettingWrite = {
  key?: string
  value?: string
  clear?: boolean
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const settings = req.scope.resolve(
    STORE_SETTINGS_MODULE
  ) as StoreSettingsModuleService
  await settings.ensureRuntimeCache()

  res.status(200).json({
    groups: STORE_SETTING_GROUPS,
    settings: STORE_SETTING_DEFINITIONS.map((definition) => {
      const current = runtimeSetting(definition.key)
      return {
        key: definition.key,
        group: definition.group,
        label: definition.label,
        help: definition.help,
        secret: definition.secret,
        placeholder: definition.placeholder ?? "",
        value: definition.secret ? "" : current,
        configured: definition.secret ? Boolean(current) : undefined,
      }
    }),
  })
}

export async function PUT(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body ?? {}) as { settings?: SettingWrite[] }
  if (!Array.isArray(body.settings)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "settings must be an array."
    )
  }

  const settings = req.scope.resolve(
    STORE_SETTINGS_MODULE
  ) as StoreSettingsModuleService
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
  }

  for (const item of body.settings) {
    if (!item || typeof item.key !== "string") {
      continue
    }
    const definition = STORE_SETTING_DEFINITIONS.find((row) => row.key === item.key)
    if (!definition) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Unknown setting: ${item.key}`
      )
    }
    if (definition.secret && !item.clear && (!item.value || !item.value.trim())) {
      continue
    }
    const next = item.clear ? "" : (item.value ?? "").trim()
    await settings.upsertSetting(definition.key, next)
  }

  await settings.ensureRuntimeCache()
  await attachNowpaymentsWhenConfigured(req)

  logger.info("[store-settings] updated operator settings")
  res.status(200).json({ ok: true })
}

async function attachNowpaymentsWhenConfigured(
  req: MedusaRequest
): Promise<void> {
  const wanted: string[] = []
  if (hasRuntimeSecret("nowpayments_adult_api_key")) {
    wanted.push("pp_nowpayments_adult")
  }
  if (hasRuntimeSecret("nowpayments_pet_api_key")) {
    wanted.push("pp_nowpayments_pet")
  }
  if (!wanted.length) {
    return
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const paymentService = req.scope.resolve<{
    listPaymentProviders: (
      filters: Record<string, unknown>
    ) => Promise<{ id: string }[]>
  }>(Modules.PAYMENT)
  const registered = await paymentService.listPaymentProviders({
    is_enabled: true,
  })
  const registeredIds = new Set(registered.map((provider) => provider.id))
  const attachIds = wanted.filter((id) => registeredIds.has(id))
  if (!attachIds.length) {
    return
  }

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "payment_providers.id"],
  })

  for (const region of regions) {
    const current = (
      (region as { payment_providers?: { id: string }[] }).payment_providers ??
      []
    ).map((provider) => provider.id)
    // Production checkout is crypto-only: drop demo mock / manual providers
    // whenever NOWPayments credentials are present.
    const next = Array.from(
      new Set([
        ...current.filter(
          (id) => id !== "pp_mock" && id !== "pp_system_default"
        ),
        ...attachIds,
      ])
    )
    const same =
      next.length === current.length &&
      next.every((id) => current.includes(id))
    if (same) {
      continue
    }
    await updateRegionsWorkflow(req.scope).run({
      input: {
        selector: { id: region.id },
        update: { payment_providers: next },
      },
    })
  }
}
