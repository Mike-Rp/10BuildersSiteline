import assert from 'node:assert/strict'
import fs from 'node:fs'
import { launchChrome } from './browser/chrome.mjs'
const chrome = await launchChrome()
try {
 const page = await chrome.page()
 await page.call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
 await page.call('Page.navigate',{url:'http://127.0.0.1:8443/'})
 await page.wait("!!document.querySelector('.faq-answer')")
 const heights = await page.evaluate(`(async () => {
  const button = document.querySelector('#faq button[aria-expanded]'); const panel = document.getElementById(button.getAttribute('aria-controls'));
  const delay = ms => new Promise(r=>setTimeout(r,ms));
  button.click(); await delay(120); const closing = panel.getBoundingClientRect().height; await delay(300); const closed = panel.getBoundingClientRect().height;
  button.click(); await delay(100); const opening = panel.getBoundingClientRect().height; await delay(300); const opened = panel.getBoundingClientRect().height;
  for(let i=0;i<12;i++){ document.querySelectorAll('#faq button[aria-expanded]')[i%3].click(); await delay(35) }
  await delay(400);
  return {closing,closed,opening,opened,mounted:document.querySelectorAll('.faq-answer').length,visible:document.querySelectorAll('#faq button[aria-expanded="true"]').length,hidden:panel.hidden};
 })()`)
 assert(heights.closing > 0 && heights.closed === 0 && heights.opening > 0 && heights.opening < heights.opened)
 assert.equal(heights.visible,1); assert.equal(heights.hidden,false)
 console.log('FAQ open/close intermediate heights and rapid reversals passed',heights)
 for(const width of [390,768,1440]) {
  await page.call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768})
  await page.evaluate('window.scrollTo(0,0)'); await page.evaluate('new Promise(r=>setTimeout(r,100))')
  assert.equal(await page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'),true)
  const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`tmp/refinement-${width}.png`,Buffer.from(shot.data,'base64'))
 }
 await page.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 assert.equal(await page.evaluate("getComputedStyle(document.querySelector('.faq-answer')).transitionDuration"),'0s')
 console.log('Desktop/tablet/mobile overflow and reduced-motion checks passed')
} finally {await chrome.close()}
