import assert from 'node:assert/strict'
import fs from 'node:fs'
import { delay } from '../browser/chrome.mjs'
export async function checkClientDashboard(page) {
 fs.mkdirSync('tmp/client-bento',{recursive:true})
 const resize=async width=>{await page.call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await delay(300)}
 const navigate=async label=>{await page.evaluate(`document.querySelector('nav button[aria-label="${label}"]').click()`);await delay(150)}
 const capture=async name=>{const shot=await page.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync('tmp/client-bento/'+name+'.png',Buffer.from(shot.data,'base64'))}
 const openPanel=async(trigger,panel)=>{
  if(await page.evaluate(`document.querySelector(${JSON.stringify(trigger)}).getAttribute('aria-expanded') !== 'true'`)) await page.click(trigger)
  await page.wait(`document.querySelector(${JSON.stringify(panel)})?.getAttribute('data-open') === 'true'`)
  await delay(230)
 }
 const capturePanel=async(trigger,panel,name)=>{
  for(const width of [320,1440]) {
   await resize(width); await openPanel(trigger,panel); await capture(name+'-'+width)
   assert.equal(await page.evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(panel)}).getBoundingClientRect();return r.x>=0 && r.right<=innerWidth && r.bottom<=innerHeight})()`),true)
  }
 }
 await navigate('Project Overview');await page.wait("!!document.querySelector('.co-bento-grid')")
 for(const width of [320,375,390,768,1024,1280,1440,1920]) {
  await resize(width)
  for(const label of ['Project Overview','Active sites','Project Documents','Progress History','Site Photographs','Preferences']) {
   await navigate(label)
   const layout=await page.evaluate("(()=>{const r=document.querySelector('main').getBoundingClientRect();return {width:r.width,left:r.left,right:r.right}})()")
   assert(layout.width<=1201,'Client content stays within 1200px')
   if(width>1000) assert(Math.abs((layout.left-224)-(width-layout.right-15))<20,'Content centers after the sidebar')
   assert.equal(await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),true,label+' overflows at '+width)
   if(width===1440 || width===390) await capture(label.replaceAll(' ','-')+'-'+width)
  }
  await navigate('Project Overview');await capture('overview-'+width)
  if(width<1001) {
   await page.click('[aria-label="Open Client navigation"]')
   await page.wait("document.querySelector('#client-navigation').getAttribute('aria-hidden') === 'false'")
   await page.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'})
   await page.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'})
   await page.wait("document.querySelector('#client-navigation').getAttribute('aria-hidden') === 'true'")
   assert.equal(await page.evaluate("document.activeElement.getAttribute('aria-label')"),'Open Client navigation')
  }
 }
 const account='[aria-label="Client account"]',bell='.notification-container > button'
 await openPanel(account,'#client-account-menu')
 await page.call('Input.dispatchKeyEvent',{type:'keyDown',key:'End',code:'End'})
 assert.equal(await page.evaluate("document.activeElement.getAttribute('aria-label')"),'Sign out')
 await page.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Home',code:'Home'})
 assert.equal(await page.evaluate("document.activeElement.textContent.trim()"),'Preferences')
 await capturePanel(account,'#client-account-menu','account')
 assert.equal(await page.evaluate("document.querySelector('.sidebar-person,.sidebar [aria-label=\"Sign out\"]') === null"),true)
 await page.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'})
 await page.wait("document.querySelector('[aria-label=\"Client account\"]').getAttribute('aria-expanded') === 'false'")
 assert.equal(await page.evaluate("document.activeElement.getAttribute('aria-label')"),'Client account')
 await openPanel(account,'#client-account-menu');await page.click('#client-account-menu [role="menuitem"]')
 await page.wait("location.pathname.includes('preferences')")
 await navigate('Project Overview')
 await page.evaluate("[...document.querySelectorAll('main button')].find(b=>b.textContent.includes('Monthly report')).click()")
 await page.wait("!!document.querySelector('[aria-modal=true]')");await page.click('[aria-label="Close dialog"]')
 await capturePanel(bell,'#client-notifications','notifications')
 assert.equal(await page.evaluate("getComputedStyle(document.querySelector('.client-notice-item .unread-dot')).backgroundColor"),'rgb(23, 77, 206)')
 await page.evaluate("[...document.querySelectorAll('.client-notice-filters button')].find(b=>b.textContent==='Unread').click()")
 await page.evaluate("document.querySelector('.client-read-all').click()")
 await page.wait("document.querySelector('#client-notifications').textContent.includes(\"You're all caught up\")")
 await page.evaluate("[...document.querySelectorAll('.client-notice-filters button')].find(b=>b.textContent==='All').click()")
 await page.click('.client-notice-item')
 await page.wait("!!document.querySelector('[aria-modal=true]')")
 await page.click('[aria-label="Close dialog"]')
 await openPanel(bell,'#client-notifications')
 await openPanel(account,'#client-account-menu')
 assert.equal(await page.evaluate("document.querySelector('.notification-container > button').getAttribute('aria-expanded')"),'false')
 await page.click(account)
 await page.click('.co-latest-photo .client-photo')
 await page.wait("!!document.querySelector('[aria-modal=true]')");await page.click('[aria-label="Close dialog"]')
 await page.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 assert(parseFloat(await page.evaluate("getComputedStyle(document.querySelector('.client-portal .button')).transitionDuration"))<.01)
 await page.call('Emulation.setEmulatedMedia',{features:[]});await resize(1440)
 console.log('Client dashboard: six pages at eight widths; centered 1200px layout; no overflow; account keyboard/focus; preferences; All/Unread and mark-all-read; exclusive popovers; drawer; reports; photo preview; reduced motion passed.')
}
