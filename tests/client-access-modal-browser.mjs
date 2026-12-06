import assert from 'node:assert/strict'
import test from 'node:test'
import { chromePath, launchChrome } from './browser/chrome.mjs'

const origin = 'http://127.0.0.1:8443'
const open = "Boolean(document.querySelector('dialog.client-auth-dialog[open] form.login-form'))"
const closed = "!document.querySelector('dialog.client-auth-dialog[open]')"

test('Client Access opens over the landing page and keeps the working sign-in routes', { skip: !chromePath, timeout: 60_000 }, async () => {
  const chrome = await launchChrome()
  try {
    const page = await chrome.page()
    await page.call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await page.call('Page.navigate', { url: origin + '/' })
    await page.wait("Boolean(document.querySelector('.public-landing #hero-title'))")

    await page.click('header a[href="/client/login"]')
    await page.wait(open)
    assert.equal(await page.evaluate("location.pathname === '/' && !!document.querySelector('.public-landing #hero-title')"), true)
    assert.equal(await page.evaluate("document.querySelector('.client-auth-dialog').getBoundingClientRect().width <= 480"), true)
    assert.equal(await page.evaluate("document.activeElement?.id === 'login-email' && document.body.style.overflow === 'hidden'"), true)
    assert.equal(await page.evaluate("!document.querySelector('.client-auth-dialog .login-info')"), true)
    assert.equal(await page.evaluate("document.querySelector('.client-auth-dialog h1')?.textContent === 'Welcome to 10BuildLine'"), true)
    await page.evaluate("document.querySelector('.client-auth-dialog form').requestSubmit()")
    await page.wait("document.querySelectorAll('.client-auth-dialog .field-error').length >= 2")
    await page.click('.client-auth-dialog button[aria-label="Show password"]')
    assert.equal(await page.evaluate("document.querySelector('#login-password').type"), 'text')
    await page.click('.client-auth-dialog .client-auth-close')
    await page.wait(closed)
    await page.wait("document.activeElement?.textContent?.includes('Client Access') && document.body.style.overflow !== 'hidden'")

    await page.evaluate("document.querySelector('header a[href=\"/client/login\"]').click()")
    await page.wait(open)
    await page.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await page.call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await page.wait(closed)

    await page.evaluate("document.querySelector('section[aria-labelledby=\"cta-title\"] a[href=\"/client/login\"]').click()")
    await page.wait(open)
    await page.call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 4, y: 4, button: 'left', clickCount: 1 })
    await page.call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 4, y: 4, button: 'left', clickCount: 1 })
    await page.wait(closed)

    await page.evaluate("document.querySelector('footer a[href=\"/client/login\"]').click()")
    await page.wait(open)
    await page.click('.client-auth-dialog a[href="/client/activate"]')
    await page.wait("location.pathname === '/' && !!document.querySelector('.client-activation-panel')")
    await page.click('.activation-modal-actions button')
    await page.wait("!!document.querySelector('#login-email')")
    await page.call('Page.navigate', { url: origin + '/client/activate' })
    await page.wait("location.pathname === '/client/activate' && !!document.querySelector('.owned-activation-page')")
    await page.click('a[href="/client/login"]')
    await page.wait("location.pathname === '/client/login' && !!document.querySelector('main.client-login form.login-form')")

    const mobile = await chrome.page()
    await mobile.call('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true })
    await mobile.call('Page.navigate', { url: origin + '/' })
    await mobile.wait("Boolean(document.querySelector('.public-landing #hero-title'))")
    await mobile.evaluate("document.querySelector('header a[href=\"/client/login\"]').click()")
    await mobile.wait(open)
    assert.equal(await mobile.evaluate("(() => { const box = document.querySelector('.client-auth-dialog').getBoundingClientRect(); return box.left >= 15 && innerWidth - box.right >= 15 && document.documentElement.scrollWidth <= innerWidth + 1 })()"), true)
    assert.equal(await mobile.evaluate("getComputedStyle(document.querySelector('.client-auth-dialog')).overflowY === 'auto'"), true)

    const pending = await chrome.page()
    await pending.call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await pending.call('Page.navigate', { url: origin + '/' })
    await pending.wait("Boolean(document.querySelector('.public-landing #hero-title'))")
    await pending.evaluate(`(() => { const original = window.fetch; window.fetch = (url, options) => String(url).endsWith('/auth/login') ? new Promise(resolve => { window.__resolveAuth = resolve; window.__authPending = true }) : original(url, options) })()`)
    await pending.evaluate("document.querySelector('header a[href=\"/client/login\"]').click()")
    await pending.wait(open)
    await pending.evaluate(`(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; for (const [id, value] of [['login-email', 'client@example.test'], ['login-password', 'not-a-real-password']]) { const input = document.getElementById(id); set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })) } })()`)
    await pending.evaluate("document.querySelector('.client-auth-dialog form').requestSubmit()")
    await pending.wait("window.__authPending && document.querySelector('.client-auth-close').disabled")
    await pending.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    await pending.call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
    assert.equal(await pending.evaluate(open), true)
    await pending.evaluate("window.__resolveAuth(Response.json({ error: { message: 'Incorrect credentials.' } }, { status: 401 }))")
    await pending.wait("!document.querySelector('.client-auth-close').disabled && !!document.querySelector('.client-auth-dialog .login-error')")
  } finally {
    await chrome.close()
  }
})
