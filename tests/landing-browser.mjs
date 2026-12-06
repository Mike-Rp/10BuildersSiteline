import assert from "node:assert/strict"
import test from "node:test"
import { launchChrome, chromePath } from "./browser/chrome.mjs"

test("public landing navigation, previews, client access, and responsive layout", { skip: !chromePath, timeout: 60_000 }, async () => {
  const chrome = await launchChrome()
  try {
    const page = await chrome.page()
    await page.call("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await page.call("Page.navigate", { url: "http://127.0.0.1:8443/" })
    await page.wait("Boolean(document.querySelector('.public-landing #hero-title'))")
    const sections = await page.evaluate("['home','features','allocation','monitoring','documentation','how-it-works','roles','about','faq'].filter(id => !document.getElementById(id))")
    assert.deepEqual(sections, [])
    assert.equal(await page.evaluate("[...document.querySelectorAll('.public-landing a')].filter(a => /Client Access|Access Your Project|Sign in to view your project|Go to Client Access/.test(a.textContent)).every(a => a.getAttribute('href') === '/client/login')"), true)
    assert.equal(await page.evaluate("Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode().then(() => true, () => false) })).then(values => values.every(Boolean))"), true)

    for (const id of ["features", "how-it-works", "about", "faq", "home"]) {
      await page.click(`nav[aria-label="Main"] a[href="#${id}"]`)
      await page.wait(`location.hash === '#${id}' && Math.abs(document.getElementById('${id}').getBoundingClientRect().top - ${id === 'home' ? 72 : 80}) < 12`)
      await page.wait(`document.querySelector('nav[aria-label="Main"] a[aria-current="location"]')?.getAttribute('href') === '#${id}'`)
      assert.equal(await page.evaluate(`(() => { const nav = document.querySelector('nav[aria-label="Main"]'); const link = nav.querySelector('a[href="#${id}"]'); const underline = nav.querySelector('.landing-nav-indicator'); const a = link.getBoundingClientRect(), b = underline.getBoundingClientRect(); return Math.abs(b.left - a.left - 16) < 2 && Math.abs(b.width - a.width + 32) < 2 })()`), true)
    }
    await page.click('nav[aria-label="Main"] a[href="#faq"]')
    await page.wait("location.hash === '#faq' && document.querySelector('nav[aria-label=\"Main\"] a[aria-current=\"location\"]')?.getAttribute('href') === '#faq'")
    await page.back()
    await page.wait("location.hash === '#home' && Math.abs(document.getElementById('home').getBoundingClientRect().top - 72) < 12")
    await page.forward()
    await page.wait("location.hash === '#faq' && Math.abs(document.getElementById('faq').getBoundingClientRect().top - 80) < 12")
    await page.evaluate("document.querySelector('#faq button[aria-expanded=\"false\"]').click()")
    assert.equal(await page.evaluate(`document.querySelectorAll('#faq button[aria-expanded="true"]').length`), 1)
    await page.evaluate("document.querySelector('#allocation [role=\"tab\"]:nth-child(2)').click()")
    await page.wait(`document.querySelector('#allocation [role="tab"][aria-selected="true"]')?.textContent.trim() === 'Site Project Managers'`)

    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.call("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 })
      assert.equal(await page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"), false, `horizontal overflow at ${width}px`)
    }
    const mobile = await chrome.page()
    await mobile.call("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
    await mobile.call("Page.navigate", { url: "http://127.0.0.1:8443/" })
    await mobile.wait("Boolean(document.querySelector('.public-landing #hero-title'))")
    await mobile.click('button[aria-haspopup="dialog"]')
    assert.equal(await mobile.evaluate(`document.querySelector('dialog[aria-label="Site navigation"]')?.open`), true)
    await mobile.click('nav[aria-label="Mobile"] a[href="#about"]')
    await mobile.wait("location.hash === '#about' && !document.querySelector('dialog[aria-label=\"Site navigation\"]').open")
    await mobile.wait("Math.abs(document.getElementById('about').getBoundingClientRect().top - 80) < 12")
    await mobile.click('button[aria-haspopup="dialog"]')
    await mobile.click('dialog a[href="/client/login"]')
    await mobile.wait("Boolean(document.querySelector('dialog.client-auth-dialog[open] form.login-form'))")
    assert.equal(await mobile.evaluate("location.pathname"), "/")
    assert.equal(await mobile.evaluate("document.querySelector('.public-landing #hero-title') !== null"), true)
    assert.equal(await mobile.evaluate("document.querySelector('form.login-form') !== null"), true)

    const reduced = await chrome.page()
    await reduced.call("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await reduced.call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] })
    await reduced.call("Page.navigate", { url: "http://127.0.0.1:8443/#faq" })
    await reduced.wait("Boolean(document.querySelector('.public-landing #faq'))")
    await reduced.wait("Math.abs(document.getElementById('faq').getBoundingClientRect().top - 80) < 12")
    await reduced.evaluate("document.querySelector('nav[aria-label=\"Main\"] a[href=\"#features\"]').click()")
    assert.equal(await reduced.evaluate("location.hash === '#features' && Math.abs(document.getElementById('features').getBoundingClientRect().top - 80) < 12"), true)
    await reduced.evaluate("document.querySelector('a[href=\"#main\"]').click()")
    await reduced.wait("location.hash === '#main' && document.activeElement?.id === 'main'")
  } finally {
    await chrome.close()
  }
})
