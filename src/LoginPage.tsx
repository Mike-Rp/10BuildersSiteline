import { api, ApiError } from "./api/client"
import { useEffect, useState, type FormEvent } from "react"
import WorkspaceSkeleton from "./LoadingSkeleton"
import type { Role } from "./model"
import type { LoginPortal } from "./login-portal"
import { Button, Field, Icon, Modal } from "./ui"
import { SIGN_IN_MESSAGES, validateSignInFields, lockoutDeadline, formatCountdown, localAttemptStore } from "./signInPolicy"
import "./login-page.css"
import LoginBanner from "./LoginBanner"
import {AdminRecoveryForm} from './AdminAccountSecurity'
import { CLIENT_ACTIVATION_PATH } from "./portal-domain"
import { CLIENT_ACCOUNT_PENDING } from "./client-activation"
import { CircleAlert, Eye, EyeOff, LockKeyhole, Mail, X } from "lucide-react"
import Logo from "./landing/components/Logo"

export default function LoginPage({
  checkingSession = false,
  workspaceRole,
  sessionMessage,
  portal = "client",
  onSignIn,
  floating = false,
  onRequestClose,
  onBusyChange,
}: {
  checkingSession?: boolean
  workspaceRole?: Role
  sessionMessage?: string
  portal?: LoginPortal
  onSignIn: (email: string, password: string, replaceSession?: boolean) => Promise<void>
  floating?: boolean
  onRequestClose?: () => void
  onBusyChange?: (busy: boolean) => void
}) {
  const [resetOpen, setResetOpen] = useState(false)
  const [adminRecoveryOpen,setAdminRecoveryOpen]=useState(false)
  const [resetFirstName, setResetFirstName] = useState("")
  const [resetMiddleName, setResetMiddleName] = useState("")
  const [resetLastName, setResetLastName] = useState("")
  const [resetStep, setResetStep] = useState<"name" | "confirm" | "contact">("name")
  const [resetEmail, setResetEmail] = useState("")
  const [resetAccounts, setResetAccounts] = useState<{ name: string; email: string }[]>([])
  const [resetBusy, setResetBusy] = useState(false)
  const [resetMessage, setResetMessage] = useState("")
  const [resetError, setResetError] = useState("")
  const capitalizeName = (value: string) => value.replace(/(^|[\s'’-])\p{L}/gu, letter => letter.toLocaleUpperCase())
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [deviceChoice, setDeviceChoice] = useState(false)
  const [existingSessionMessage,setExistingSessionMessage]=useState("")
  const [deviceNotice, setDeviceNotice] = useState("")
  const [touched, setTouched] = useState({ email: false, password: false })
  const [submitted, setSubmitted] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  // Live lockout countdown. The deadline comes from the same browser-local store that enforces the lockout.
  const [lockedUntil, setLockedUntil] = useState(0)
  const [now, setNow] = useState(Date.now())
  const remaining = Math.max(0, lockedUntil - now)
  useEffect(() => {
    if (!lockedUntil) return
    const tick = () => {
      const current = Date.now()
      setNow(current)
      if (current >= lockedUntil) { setLockedUntil(0); setError("") }
    }
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [lockedUntil])
  // A reload or a typed email that is still locked shows the countdown right away.
  useEffect(() => {
    const deadline = lockoutDeadline(localAttemptStore(), email)
    setNow(Date.now())
    setLockedUntil(deadline)
  }, [email])
  const admin = portal === "admin"
  const staff = portal === "staff"
  const internal = admin || staff
  useEffect(() => {
    onBusyChange?.(loading || checkingSession || Boolean(workspaceRole) || resetBusy || deviceChoice || resetOpen || adminRecoveryOpen)
  }, [loading, checkingSession, workspaceRole, resetBusy, deviceChoice, resetOpen, adminRecoveryOpen, onBusyChange])
  // Field errors appear on submit and when a field is left (blur).
  const fieldErrors = validateSignInFields(email, password)
  const emailError =
    submitted || touched.email ? fieldErrors.email : undefined
  const passwordError =
    submitted || touched.password ? fieldErrors.password : undefined
  const touch = (field: "email" | "password") =>
    setTouched((current) => ({ ...current, [field]: true }))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading || deviceChoice) return
    setError("")
    setSubmitted(true)
    if (fieldErrors.email || fieldErrors.password) return
    await attemptSignIn(false)
  }
  async function attemptSignIn(replaceSession: boolean) {
    setError("")
    setDeviceNotice("")
    setLoading(true)
    try {
      await onSignIn(email.trim(), password, replaceSession)
      setDeviceChoice(false)
    } catch (reason) {
      if (reason instanceof ApiError && reason.code === "ACCOUNT_ALREADY_SIGNED_IN") {
        setExistingSessionMessage(reason.message)
        setDeviceChoice(true)
        return
      }
      setDeviceChoice(false)
      if (!internal && reason instanceof ApiError && reason.code === CLIENT_ACCOUNT_PENDING) {
        setError("Your client account is pending activation. Activate it before signing in.")
        return
      }
      const deadline = lockoutDeadline(localAttemptStore(), email)
      if (deadline) { setNow(Date.now()); setLockedUntil(deadline); return }
      setError(
        reason instanceof Error
          ? reason.message
          : SIGN_IN_MESSAGES.mismatch,
      )
    } finally {
      setLoading(false)
    }
  }

  if (workspaceRole) return floating ? <p className="client-auth-loading" role="status">Opening your project…</p> : <WorkspaceSkeleton role={workspaceRole} />
  const keepCurrentDevice = () => {
    if (loading) return
    setDeviceChoice(false)
    setPassword("")
    setSubmitted(false)
    setTouched(current => ({ ...current, password: false }))
    setDeviceNotice("Sign-in cancelled. The previous session was not changed.")
  }
  const Root = floating ? "div" : "main"
  return (
    <Root className={floating ? "client-auth-panel" : `login-page login-redesign${internal ? " admin-login" : " client-login"}`}>
      {!floating && internal && <LoginBanner background />}
      {floating && <button type="button" className="client-auth-close" aria-label="Close client sign-in" disabled={loading || checkingSession || resetBusy || deviceChoice} onClick={onRequestClose}><X aria-hidden="true" size={20} /></button>}
      {!floating && <nav className="login-portal-nav" aria-label="Sign-in portals">
        {internal ? <span className="login-portal-label">10 BUILDERS · {admin ? "ADMINISTRATOR" : "STAFF"} PORTAL</span> : <div className="login-brand">
          <span className="brand-mark company-logo-mark"><img src="/images/10-builders-logo.png" alt="10 Builders company logo" width="36" height="54" /></span>
          <span><strong>10BuildLine</strong><small>10 Builders and Development Corporation</small></span>
        </div>}
      </nav>}
      {deviceChoice && <Modal title="Account already signed in" onClose={keepCurrentDevice}>
        <p>{existingSessionMessage || "An existing session was active recently."}</p>
        <p className="subsection">Continue here to end the previous session, or cancel to leave it unchanged.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="modal-actions">
          <Button disabled={loading} onClick={keepCurrentDevice}>Cancel sign-in</Button>
          <Button variant="primary" disabled={loading} onClick={() => { void attemptSignIn(true) }}>{loading ? "Signing in…" : "Log in on this device"}</Button>
        </div>
      </Modal>}
      {adminRecoveryOpen&&<AdminRecoveryForm onClose={()=>setAdminRecoveryOpen(false)}/>}
      {resetOpen && <Modal title="Request a password reset" onClose={() => { if (!resetBusy) setResetOpen(false) }}>
        {resetMessage ? <><p role="status">{resetMessage}</p><Button onClick={() => setResetOpen(false)}>Done</Button></> : <form onSubmit={async event => {
          event.preventDefault(); setResetBusy(true); setResetError("")
          try {
            const names = { firstName: resetFirstName.trim(), middleName: resetMiddleName.trim(), lastName: resetLastName.trim() }
            if (resetStep === "name") {
              const result = await api<{ accounts: { name: string; email: string }[] }>("/auth/password-reset-lookup", { method: "POST", json: names })
              setResetAccounts(result.accounts)
              if (result.accounts.length) { setResetEmail(result.accounts.length === 1 ? result.accounts[0].email : ""); setResetStep("confirm") }
              else setResetStep("contact")
            } else if (resetStep === "confirm") {
              await api("/auth/password-reset-request", { method: "POST", json: { ...names, email: resetEmail } })
              setResetMessage("Your password reset request has been sent to the administrators. If you have not heard back within 24 hours, please contact your administrator directly.")
            }
          }
          catch (e) { setResetError((e as Error).message) } finally { setResetBusy(false) }
        }}>
          {resetStep === "name" && <>
            <Field label="First name"><input required maxLength={100} autoComplete="given-name" autoCapitalize="words" value={resetFirstName} onChange={e => setResetFirstName(capitalizeName(e.target.value))} /></Field>
            <Field label="Middle name (optional)"><input maxLength={100} autoComplete="additional-name" autoCapitalize="words" value={resetMiddleName} onChange={e => setResetMiddleName(capitalizeName(e.target.value))} /></Field>
            <Field label="Last name"><input required maxLength={100} autoComplete="family-name" autoCapitalize="words" value={resetLastName} onChange={e => setResetLastName(capitalizeName(e.target.value))} /></Field>
          </>}
          {resetStep === "confirm" && <div><p>{resetAccounts.length > 1 ? "More than one account matches your name. Select your work email." : "Is this your work email?"}</p>{resetAccounts.length > 1 ? <Field label="Your work email"><select required value={resetEmail} onChange={e => setResetEmail(e.target.value)}><option value="" disabled>Select your account</option>{resetAccounts.map(account => <option key={account.email} value={account.email}>{account.email} — {account.name}</option>)}</select></Field> : <p><strong>{resetEmail}</strong></p>}<p>Confirm to send your password reset request to the administrator.</p></div>}
          {resetStep === "contact" && <div role="status"><h3>Contact your administrator</h3><p>We could not find an account matching your name. Please contact your workplace administrator to verify your registered name and work email and request a password reset.</p></div>}
          {resetError && <p className="error" role="alert">{resetError}</p>}
          <div className="modal-actions"><Button disabled={resetBusy} onClick={() => setResetOpen(false)}>Cancel</Button>{resetStep !== "name" && <Button disabled={resetBusy} onClick={() => { setResetStep("name"); setResetError(""); setResetEmail("") }}>Edit name</Button>}{resetStep !== "contact" && <Button type="submit" variant="primary" disabled={resetBusy}>{resetBusy ? (resetStep === "name" ? "Searching…" : "Sending…") : resetStep === "name" ? "Find my account" : "Confirm and send to administrator"}</Button>}</div>
        </form>}
      </Modal>}
      <div className={floating ? "client-auth-card" : "login-card"}>
        <section className="login-panel" aria-label="Log in">
          {internal && <div className="login-brand">
            <span className="brand-mark company-logo-mark">
              <img src="/images/10-builders-logo.png" alt="10 Builders company logo" width="50" height="76" />
            </span>
            <span>
              <strong>10BuildLine</strong>
              <small>10 Builders and Development Corporation</small>
            </span>
          </div>}

          <div className="login-content">
            {floating && <div className="client-auth-brand"><Logo /></div>}
            {floating ? <div className="client-auth-icon"><LockKeyhole aria-hidden="true" size={24} strokeWidth={1.8} /></div> : <div className={internal ? "admin-access-badge" : "client-access-badge"}><Icon name={internal ? "shield" : "home"} size={16} />{admin ? "Administrator access" : staff ? "Staff access" : "Client access"}</div>}
            <div className="login-heading">
              <h1 id={floating ? "client-auth-heading" : undefined}>{admin ? "Administrator sign-in" : staff ? "Staff sign-in" : "Welcome to 10BuildLine"}</h1>
              <p id={floating ? "client-auth-description" : undefined}>{admin ? "Use your administrator account to manage the 10BuildLine workspace." : staff ? "For Office PMs and Site PMs." : floating ? "Sign in to stay connected with your construction project." : "Sign in to follow your project’s progress, updates, and shared documents."}</p>
            </div>

            <form className="login-form" onSubmit={submit} noValidate aria-busy={loading || checkingSession}>
              {(deviceNotice || sessionMessage) && <p className="notice" role="status">{deviceNotice || sessionMessage}</p>}
              <div className="field">
                <label htmlFor="login-email">{admin ? "Administrator email" : staff ? "Work email" : "Client email"}</label>
                <div className={floating ? "client-auth-input-wrap" : ""}>
                  {floating && <Mail aria-hidden="true" className="client-auth-field-icon" size={20} />}
                <input
                  id="login-email"
                  type="text"
                  inputMode="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  // "username" is the standard token that lets password managers fill the sign-in identifier, which is an email here.
                  autoComplete="username"
                  placeholder={admin ? "admin@10builders.com" : staff ? "name@10builders.com" : "Your registered email"}
                  value={email}
                  disabled={loading || checkingSession}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError("")
                  }}
                  onBlur={() => { if (!floating || email || submitted) touch("email") }}
                  aria-invalid={Boolean(error || emailError)}
                  aria-describedby={emailError ? "login-email-error" : undefined}
                  required
                />
                </div>
                {emailError && <small id="login-email-error" className="field-error" role="alert">{emailError}</small>}
              </div>
              <div className="field">
                <label htmlFor="login-password">Password</label>
                <div className="password-field">
                  {floating && <LockKeyhole aria-hidden="true" className="client-auth-field-icon" size={20} />}
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    disabled={loading || checkingSession}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError("")
                    }}
                    onKeyDown={(event) =>
                      setCapsLock(event.getModifierState("CapsLock"))
                    }
                    onKeyUp={(event) =>
                      setCapsLock(event.getModifierState("CapsLock"))
                    }
                    onBlur={() => {
                      if (!floating || password || submitted) touch("password")
                      setCapsLock(false)
                    }}
                    aria-invalid={Boolean(error || passwordError)}
                    aria-describedby={passwordError ? "login-password-error" : undefined}
                    required
                  />
                  <Button
                    type="button"
                    variant="text-button password-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={`${showPassword ? "Hide" : "Show"} password`}
                    aria-pressed={showPassword}
                    disabled={loading || checkingSession}
                  >
                    {floating ? showPassword ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} /> : <Icon name={showPassword ? "eye-off" : "eye"} />}
                  </Button>
                </div>
                {passwordError && <small id="login-password-error" className="field-error" role="alert">{passwordError}</small>}
              </div>
              {capsLock && (
                <small className="field-error caps-lock-warning" role="status">
                  {SIGN_IN_MESSAGES.capsLock}
                </small>
              )}
              <p className="login-help">
                {internal && <a href="#password-reset" onClick={event => { event.preventDefault(); if(admin){setAdminRecoveryOpen(true);return} setResetOpen(true); setResetStep("name"); setResetFirstName(""); setResetMiddleName(""); setResetLastName(""); setResetEmail(""); setResetMessage(""); setResetError("") }}>Forgot password?</a>}
                {!internal && <a href={CLIENT_ACTIVATION_PATH}>Activate your client account</a>}
              </p>
              {remaining > 0 ? (
                <div className="login-error" role="alert">
                  {floating ? <CircleAlert aria-hidden="true" size={18} /> : <Icon name="alert" size={18} />}
                  <span>Too many attempts. Try again in <strong aria-live="off">{formatCountdown(remaining)}</strong> (minutes:seconds).</span>
                </div>
              ) : error && (
                <div className="login-error" role="alert">
                  {floating ? <CircleAlert aria-hidden="true" size={18} /> : <Icon name="alert" size={18} />}
                  <span>{error}</span>
                </div>
              )}
              <Button
                type="submit"
                variant="primary full-width login-submit"
                disabled={loading || checkingSession || remaining > 0}
              >
                {checkingSession
                  ? "Checking session…"
                  : loading
                    ? "Signing in…"
                    : admin ? "Sign in to administration" : staff ? "Sign in to workspace" : floating ? "Sign in to your project." : "Sign in to your project"}
              </Button>
            </form>
            {internal ? <p className="admin-restricted-note"><Icon name="lock" size={15} /><span>{admin ? "Restricted to authorized 10 Builders administrators." : "Access is based on your assigned account role."}</span></p> : <p className="client-login-note">{floating ? "For account assistance, please contact 10 Builders." : "Use your registered email and SiteLine password. Contact 10 Builders if you need help accessing your account."}</p>}
          </div>

        </section>

        {!internal && !floating && <LoginBanner client />}
      </div>
    </Root>
  )
}
