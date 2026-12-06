import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { Bell, CircleCheck, TrendingUp, Settings, LogOut } from "lucide-react"
import { initials, dateLabel } from "./model"
import NotificationMessages from "./NotificationMessages"
import TopbarDate from "./TopbarDate"
import { Empty } from "./ui"

type Notice = {
  id: string
  projectId: string
  projectName: string
  date: string
  phase: string
  progress: number
  text: string
  type: string
}
type Panel = "account" | "notifications" | null

// Keep a dismissed panel mounted through its exit transition, but immediately inert.
function usePanelPresence(open: boolean) {
  const [present, setPresent] = useState(open)
  useEffect(() => {
    if (open) {
      setPresent(true)
      return
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")
      .matches
    const timer = window.setTimeout(() => setPresent(false), reduced ? 0 : 200)
    return () => window.clearTimeout(timer)
  }, [open])
  return present
}

export default function ClientHeaderControls({
  actor,
  notices,
  readIds,
  onRead,
  onOpen,
  onPreferences,
  onLogout,
  dismissKey,
}: {
  actor: { name: string }
  notices: Notice[]
  readIds: string[]
  onRead: (ids: string[]) => void
  onOpen: (notice: Notice) => void
  onPreferences: () => void
  onLogout: () => void
  dismissKey: string
}) {
  const [open, setOpen] = useState<Panel>(null)
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const accountPresent = usePanelPresence(open === "account")
  const notificationsPresent = usePanelPresence(open === "notifications")
  const root = useRef<HTMLDivElement>(null)
  const accountButton = useRef<HTMLButtonElement>(null)
  const bellButton = useRef<HTMLButtonElement>(null)
  const accountPanel = useRef<HTMLDivElement>(null)
  const noticePanel = useRef<HTMLDivElement>(null)
  const unread = notices.filter((item) => !readIds.includes(item.id)).length
  const close = (restore = false) => {
    if (restore)
      (open === "account" ? accountButton : bellButton).current?.focus()
    setOpen(null)
  }
  useEffect(() => {
    setOpen(null)
  }, [dismissKey])
  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
    }
  }, [open])
  useEffect(() => {
    if (open === "account" && accountPresent)
      accountPanel.current
        ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
        ?.focus()
    if (open === "notifications" && notificationsPresent)
      noticePanel.current?.focus()
  }, [open, accountPresent, notificationsPresent])
  const keyboard = (event: KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      event.preventDefault()
      event.stopPropagation()
      close(true)
    }
    if (
      open !== "account" ||
      !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
    )
      return
    event.preventDefault()
    const buttons = Array.from(
      accountPanel.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]',
      ) || [],
    )
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
            buttons.length
    buttons[next]?.focus()
  }
  return (
    <div
      className="topbar-actions client-header-controls"
      ref={root}
      onKeyDown={keyboard}
    >
      <TopbarDate />
      <div className="notification-container">
        <button
          type="button"
          ref={bellButton}
          className="client-header-button"
          aria-label={`Client notifications, ${unread} unread`}
          aria-haspopup="dialog"
          aria-expanded={open === "notifications"}
          aria-controls="client-notifications"
          onClick={() =>
            setOpen((value) =>
              value === "notifications" ? null : "notifications",
            )
          }
        >
          <Bell size={20} aria-hidden="true" />
        </button>
        {unread > 0 && (
          <span className="notification-count" aria-hidden="true">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
        {notificationsPresent && (
          <div
            id="client-notifications"
            ref={noticePanel}
            role="dialog"
            aria-label="Notifications"
            tabIndex={-1}
            className="notification-popover client-floating-panel"
            data-open={open === "notifications"}
            inert={open !== "notifications"}
            aria-hidden={open !== "notifications"}
          >
            <div className="client-notice-heading">
              <div>
                <h2>Notifications</h2>
                <p>Stay updated with your projects.</p>
              </div>
              <button
                type="button"
                className="client-read-all"
                onClick={() => onRead(notices.map((item) => item.id))}
                disabled={!unread}
              >
                Mark all read
              </button>
            </div>
            <div
              className="client-notice-filters"
              role="group"
              aria-label="Filter notifications"
            >
              {(["all", "unread"] as const).map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {value === "all" ? "All" : "Unread"}
                </button>
              ))}
            </div>
            <NotificationMessages
              key={filter}
              items={
                filter === "unread"
                  ? notices.filter((item) => !readIds.includes(item.id))
                  : notices
              }
              renderItems={(items) => (
                <>
                  {items.map((item) => {
                    const isUnread = !readIds.includes(item.id)
                    const NoticeIcon =
                      item.type === "approval" ? CircleCheck : TrendingUp
                    return (
                      <button
                        type="button"
                        className="activity-item client-notice-item"
                        data-unread={isUnread}
                        key={item.id}
                        onClick={() => {
                          onRead([item.id])
                          close(true)
                          onOpen(item)
                        }}
                      >
                        <NoticeIcon size={20} aria-hidden="true" />
                        <span className="activity-copy">
                          <strong>
                            {item.type === "approval"
                              ? "Project approval update"
                              : "Project progress update"}
                          </strong>
                          <span className="client-notice-project">
                            {item.projectName}
                          </span>
                          <span className="client-notice-description">
                            {item.text ||
                              `${item.phase} · ${item.progress}% recorded progress`}
                          </span>
                          <time dateTime={item.date}>
                            {Number.isFinite(Date.parse(item.date))
                              ? item.date.includes("T")
                                ? new Date(item.date).toLocaleString("en-US", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  })
                                : dateLabel(item.date)
                              : "Date unavailable"}
                          </time>
                        </span>
                        {isUnread && (
                          <i className="unread-dot" aria-label="Unread" />
                        )}
                      </button>
                    )
                  })}
                </>
              )}
              empty={
                <Empty
                  title={
                    filter === "unread"
                      ? "You're all caught up"
                      : "No shared updates yet"
                  }
                >
                  {filter === "unread"
                    ? "There are no unread project notifications."
                    : "Shared project updates will appear here."}
                </Empty>
              }
            />
          </div>
        )}
      </div>
      <div className="client-account-container">
        <button
          type="button"
          className="client-header-button client-avatar-button"
          ref={accountButton}
          aria-label="Client account"
          aria-haspopup="menu"
          aria-expanded={open === "account"}
          aria-controls="client-account-menu"
          onClick={() =>
            setOpen((value) => (value === "account" ? null : "account"))
          }
          onKeyDown={(event) => {
            if (["ArrowDown", "ArrowUp"].includes(event.key)) {
              event.preventDefault()
              setOpen("account")
            }
          }}
        >
          <span className="avatar" aria-hidden="true">
            {initials(actor.name)}
          </span>
        </button>
        {accountPresent && (
          <div
            id="client-account-menu"
            ref={accountPanel}
            className="client-account-menu client-floating-panel"
            role="menu"
            aria-label="Client account"
            data-open={open === "account"}
            inert={open !== "account"}
            aria-hidden={open !== "account"}
          >
            <div className="client-account-summary" role="presentation">
              <span className="avatar" aria-hidden="true">
                {initials(actor.name)}
              </span>
              <div>
                <strong>{actor.name}</strong>
                <span>Client account</span>
              </div>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close(true)
                onPreferences()
              }}
            >
              <Settings size={18} aria-hidden="true" />
              Preferences
            </button>
            <div className="client-account-divider" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="client-account-logout"
              aria-label="Sign out"
              onClick={() => {
                close(true)
                onLogout()
              }}
            >
              <LogOut size={18} aria-hidden="true" />
              Log out
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
