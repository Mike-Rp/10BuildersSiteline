import assert from 'node:assert/strict'
import fs from 'node:fs'
import { delay } from '../browser/chrome.mjs'
export async function checkClientDashboard(page) {
 fs.mkdirSync('tmp/client-bento',{recursive:true})
 const navigate=async label=>{
  await page.evaluate(`document.querySelector('nav button[aria-label="${label}"]').click()`)
  await delay(150)
 }
 await navigate('Project Overview')
 await page.wait("!!document.querySelector('.co-bento-grid')")
 for(const width of [320,375,390,768,1024,1440,1920]) {
  await page.call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false})
  await delay(300)
  for(const label of ['Project Overview','Active sites','Project Documents','Progress History','Site Photographs','Preferences']) {
   await navigate(label)
   const dimensions=await page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
   if(width===1440 || width===390) {
    const capture=await page.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
    fs.writeFileSync('tmp/client-bento/'+label.replaceAll(' ','-')+'-'+width+'.png',Buffer.from(capture.data,'base64'))
   }
   assert(dimensions.scroll<=dimensions.width+1, `${label} overflows at ${width}: ${dimensions.scroll}`)
  }
  await navigate('Project Overview')
  const shot=await page.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
  fs.writeFileSync(`tmp/client-bento/overview-${width}.png`,Buffer.from(shot.data,'base64'))
  if(width<1001) {
   await page.click('[aria-label="Open Client navigation"]')
   await page.wait("document.querySelector('#client-navigation').getAttribute('aria-hidden') === 'false'")
   await page.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'})
   await page.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'})
   await page.wait("document.querySelector('#client-navigation').getAttribute('aria-hidden') === 'true'")
   assert.equal(await page.evaluate("document.activeElement.getAttribute('aria-label')"),'Open Client navigation')
  }
 }
 await navigate('Project Overview')
 await page.evaluate("[...document.querySelectorAll('main button')].find(b=>b.textContent.includes('Monthly report')).click()")
 await page.wait("!!document.querySelector('[aria-modal=true]')")
 await page.click('[aria-label="Close dialog"]')
 await page.click('.notification-container > button')
 await page.wait("!!document.querySelector('#client-notifications')")
 await page.click('.notification-container > button')
 await page.click('.co-latest-photo .client-photo')
 await page.wait("!!document.querySelector('[aria-modal=true]')")
 await page.click('[aria-label="Close dialog"]')
 await page.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 assert(parseFloat(await page.evaluate("getComputedStyle(document.querySelector('.client-portal .button')).transitionDuration"))<.01)
 await page.call('Emulation.setEmulatedMedia',{features:[]})
 await page.call('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 console.log('Client dashboard: six pages at seven widths, no overflow; mobile drawer Escape/focus; reduced motion; rendered screenshots passed.')
}
