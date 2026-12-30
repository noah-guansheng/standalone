import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils"

import userInvitedHandler, { config } from "../user-invited"

const INVITE = {
  id: "invite_01",
  email: "lux-8251@muse.ai",
  token: "tok_abc",
}

function buildContainer(graphImpl: jest.Mock) {
  const createNotifications = jest.fn().mockResolvedValue({ id: "notif_01" })
  const info = jest.fn()
  const error = jest.fn()
  const container = {
    resolve: jest.fn((key: string) => {
      if (key === ContainerRegistrationKeys.LOGGER) return { info, error }
      if (key === ContainerRegistrationKeys.QUERY)
        return { graph: graphImpl }
      if (key === ContainerRegistrationKeys.CONFIG_MODULE)
        return { admin: { path: "/app" } }
      if (key === Modules.NOTIFICATION) return { createNotifications }
      return undefined
    }),
  }
  return { container, createNotifications, info, error }
}

describe("userInvitedHandler", () => {
  const previousBackendUrl = process.env.BACKEND_PUBLIC_URL

  beforeEach(() => {
    process.env.BACKEND_PUBLIC_URL = "https://admin.golinkcarousel.com"
  })

  afterEach(() => {
    if (previousBackendUrl === undefined) {
      delete process.env.BACKEND_PUBLIC_URL
    } else {
      process.env.BACKEND_PUBLIC_URL = previousBackendUrl
    }
  })

  it("sends the invite email with the admin invite URL on invite.created", async () => {
    const graph = jest.fn().mockResolvedValue({ data: [INVITE] })
    const { container, createNotifications, info } = buildContainer(graph)

    await userInvitedHandler({
      event: { data: { id: INVITE.id }, name: "invite.created" },
      container: container as never,
    } as never)

    expect(graph).toHaveBeenCalledWith({
      entity: "invite",
      fields: ["id", "email", "token"],
      filters: { id: INVITE.id },
    })
    expect(createNotifications).toHaveBeenCalledWith({
      to: INVITE.email,
      channel: "email",
      template: "invite",
      trigger_type: "invite.created",
      resource_id: INVITE.id,
      resource_type: "invite",
      data: {
        invite_url:
          "https://admin.golinkcarousel.com/app/invite?token=tok_abc",
      },
    })
    expect(info).toHaveBeenCalledWith(
      `[email] user-invite queued for invite ${INVITE.id}`
    )
  })

  it("sends again on invite.resent", async () => {
    const graph = jest.fn().mockResolvedValue({ data: [INVITE] })
    const { container, createNotifications } = buildContainer(graph)

    await userInvitedHandler({
      event: { data: { id: INVITE.id }, name: "invite.resent" },
      container: container as never,
    } as never)

    expect(createNotifications).toHaveBeenCalledWith(
      expect.objectContaining({ trigger_type: "invite.resent" })
    )
  })

  it("does not rethrow when the invite lookup fails", async () => {
    const graph = jest.fn().mockRejectedValue(new Error("db down"))
    const { container, createNotifications, error } = buildContainer(graph)

    await expect(
      userInvitedHandler({
        event: { data: { id: INVITE.id }, name: "invite.created" },
        container: container as never,
      } as never)
    ).resolves.toBeUndefined()

    expect(createNotifications).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("[email] user-invite failed")
    )
  })

  it("listens to invite.created and invite.resent", () => {
    expect(config.event).toEqual(["invite.created", "invite.resent"])
  })
})
