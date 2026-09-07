import { defineRouteConfig } from "@medusajs/admin-sdk"
import { CogSixTooth } from "@medusajs/icons"
import {
  Button,
  Container,
  Heading,
  Input,
  Label,
  Text,
  toast,
} from "@medusajs/ui"
import { useCallback, useEffect, useMemo, useState } from "react"

import { adminFetch } from "../../lib/admin-fetch"

type SettingGroup = {
  id: string
  label: string
}

type SettingRow = {
  key: string
  group: string
  label: string
  help: string
  secret: boolean
  placeholder: string
  value: string
  configured?: boolean
}

type SettingsResponse = {
  groups: SettingGroup[]
  settings: SettingRow[]
}

const StoreSettingsPage = () => {
  const [groups, setGroups] = useState<SettingGroup[]>([])
  const [settings, setSettings] = useState<SettingRow[]>([])
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminFetch<SettingsResponse>("/admin/store-settings")
      setGroups(data.groups)
      setSettings(data.settings)
      const next: Record<string, string> = {}
      for (const row of data.settings) {
        next[row.key] = row.secret ? "" : row.value
      }
      setDraft(next)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const grouped = useMemo(() => {
    return groups.map((group) => ({
      ...group,
      settings: settings.filter((row) => row.group === group.id),
    }))
  }, [groups, settings])

  const save = async () => {
    setSaving(true)
    try {
      await adminFetch("/admin/store-settings", {
        method: "PUT",
        body: JSON.stringify({
          settings: settings.map((row) => ({
            key: row.key,
            value: draft[row.key] ?? "",
          })),
        }),
      })
      toast.success("Settings saved. Crypto keys attach to regions automatically.")
      await load()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Container className="flex flex-col gap-y-6 p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Heading>Store settings</Heading>
          <Text className="mt-2 text-ui-fg-subtle">
            Payment, email, and URL configuration for both shops. Secrets are
            stored encrypted. Database, Redis, JWT, cookie, CORS, and MFA
            encryption stay on the server environment file and need a restart
            if you change them.
          </Text>
        </div>
        <Button onClick={() => void save()} isLoading={saving} disabled={loading}>
          Save
        </Button>
      </div>

      {grouped.map((group) => (
        <Container key={group.id} className="flex flex-col gap-y-4 p-6">
          <Heading level="h2">{group.label}</Heading>
          {group.settings.map((row) => (
            <div key={row.key} className="flex flex-col gap-y-1">
              <Label htmlFor={row.key}>{row.label}</Label>
              <Input
                id={row.key}
                type={row.secret ? "password" : "text"}
                autoComplete="off"
                placeholder={
                  row.secret
                    ? row.configured
                      ? "Configured. Paste a new value to replace."
                      : "Not set"
                    : row.placeholder
                }
                value={draft[row.key] ?? ""}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    [row.key]: event.target.value,
                  }))
                }
              />
              {row.help ? (
                <Text size="small" className="text-ui-fg-muted">
                  {row.help}
                </Text>
              ) : null}
            </div>
          ))}
        </Container>
      ))}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Store settings",
  icon: CogSixTooth,
})

export default StoreSettingsPage
