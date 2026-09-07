"use client"

import { sendSupportChat, type SupportChatMessage } from "@lib/data/support"
import { useT } from "@lib/i18n/provider"
import Button from "@modules/common/components/design-system/button"
import { useState } from "react"

type VisibleMessage = {
  role: "user" | "assistant"
  content: string
}

export default function SupportChat() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const [messages, setMessages] = useState<VisibleMessage[]>([])

  const send = async () => {
    const content = input.trim()
    if (!content || pending) {
      return
    }
    const nextMessages: SupportChatMessage[] = [
      ...messages,
      { role: "user", content },
    ]
    setInput("")
    setError(false)
    setPending(true)
    setMessages([...nextMessages])

    const result = await sendSupportChat(nextMessages)
    setPending(false)
    if ("error" in result) {
      setError(true)
      return
    }
    setMessages([...nextMessages, { role: "assistant", content: result.reply }])
  }

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[80] small:right-6 small:bottom-6">
      {open ? (
        <div
          className="pointer-events-auto flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card border border-hairline bg-surface-elevated shadow-overlay"
          role="dialog"
          aria-label={t("layout.supportChat.title")}
          data-testid="support-chat-panel"
        >
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
            <h2 className="font-display text-base font-medium text-ink">
              {t("layout.supportChat.title")}
            </h2>
            <button
              type="button"
              className="text-sm text-ink-soft transition-colors hover:text-ink"
              onClick={() => setOpen(false)}
              aria-label={t("layout.supportChat.closeLabel")}
              data-testid="support-chat-close"
            >
              {t("layout.supportChat.closeLabel")}
            </button>
          </div>
          <p className="border-b border-hairline px-4 py-3 text-xs leading-5 text-ink-soft">
            {t("layout.supportChat.intro")}
          </p>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
            {messages.length === 0 ? (
              <p className="text-sm text-ink-faint">
                {t("layout.supportChat.emptyReply")}
              </p>
            ) : (
              messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={
                    message.role === "user"
                      ? "ml-6 rounded-card bg-accent-soft px-3 py-2 text-sm text-ink"
                      : "mr-6 rounded-card bg-surface-subtle px-3 py-2 text-sm text-ink"
                  }
                >
                  {message.content}
                </div>
              ))
            )}
            {pending ? (
              <p className="text-xs text-ink-faint">
                {t("layout.supportChat.sending")}
              </p>
            ) : null}
            {error ? (
              <p className="text-xs text-error" role="alert">
                {t("layout.supportChat.error")}
              </p>
            ) : null}
          </div>
          <form
            className="flex gap-2 border-t border-hairline p-3"
            onSubmit={(event) => {
              event.preventDefault()
              void send()
            }}
          >
            <label className="sr-only" htmlFor="support-chat-input">
              {t("layout.supportChat.placeholder")}
            </label>
            <input
              id="support-chat-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={t("layout.supportChat.placeholder")}
              className="h-11 flex-1 rounded-input border border-hairline bg-surface px-3 text-sm text-ink placeholder:text-ink-faint/80 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              data-testid="support-chat-input"
            />
            <Button
              type="submit"
              size="small"
              disabled={pending || !input.trim()}
              data-testid="support-chat-send"
            >
              {t("layout.supportChat.send")}
            </Button>
          </form>
        </div>
      ) : (
        <Button
          type="button"
          className="pointer-events-auto shadow-overlay"
          onClick={() => setOpen(true)}
          aria-label={t("layout.supportChat.launcherLabel")}
          data-testid="support-chat-open"
        >
          <span>{t("layout.supportChat.title")}</span>
        </Button>
      )}
    </div>
  )
}
