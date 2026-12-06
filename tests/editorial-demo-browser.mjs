import assert from 'node:assert/strict'
import fs from 'node:fs'
import { launchChrome } from './browser/chrome.mjs'
const chrome = await launchChrome()
try {
 const page = await chrome.page()
 await page.call('Page.navigate',{url:'http://127.0.0.1:8443/'})
 await page.wait("!!document.querySelector('.interactive-demo')")
 for (const width of [320,375,390,768,1024,1440,1920]) {
  await page.call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
  await page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
  assert.equal(await page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),true,`overflow at ${width}`)
  if ([390,1440].includes(width)) { await page.evaluate('window.scrollTo(0,0)'); const shot=await page.call('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(`tmp/editorial-${width}.png`,Buffer.from(shot.data,'base64')) }
 }
 for (const name of ['Projects','Workforce','Schedule','Documents','Notifications','Overview']) {
  await page.evaluate(`[...document.querySelectorAll('nav[aria-label="Demo navigation"] button')].find(b=>b.textContent==='${name}').click()`)
  await page.wait(`document.querySelector('nav[aria-label="Demo navigation"] button[aria-current]')?.textContent === '${name}'`)
 }
 await page.evaluate("[...document.querySelectorAll('nav[aria-label=\"Demo navigation\"] button')].find(b=>b.textContent==='Workforce').click()")
 await page.wait("!!document.querySelector('.demo-personnel')")
 await page.evaluate("document.querySelector('.demo-personnel button').click()")
 await page.wait("document.querySelector('.demo-personnel button').textContent === 'Remove preview'")
 await page.evaluate("[...document.querySelectorAll('nav[aria-label=\"Demo navigation\"] button')].find(b=>b.textContent==='Documents').click()")
 await page.wait("!!document.querySelector('.demo-document-row')")
 await page.evaluate("document.querySelector('.demo-document-row button').click()")
 await page.wait("!!document.querySelector('.demo-document-preview')")
 await page.evaluate("document.querySelector('.demo-topline button').click()")
 await page.wait("document.querySelector('nav[aria-label=\"Demo navigation\"] button[aria-current]')?.textContent === 'Overview'")
 console.log('Demo navigation, assignment preview, document preview, reset, and all seven responsive widths passed.')
} finally { await chrome.close() }
