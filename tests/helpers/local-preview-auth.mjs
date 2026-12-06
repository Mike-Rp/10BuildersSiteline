import assert from 'node:assert/strict'
import { checkClientDashboard } from './client-dashboard-browser.mjs'
import { preview } from 'vite'
import { launchChrome } from '../browser/chrome.mjs'
export async function checkLocalPreviewAuth(apiPort) {
 const previous = process.env.API_PROXY_TARGET
 process.env.API_PROXY_TARGET = `http://127.0.0.1:${apiPort}`
 const web = await preview({ preview: {port:0,strictPort:false}, logLevel:'silent', mode:'production' })
 const origin = `http://127.0.0.1:${web.httpServer.address().port}`
 let chrome
 try {
  const configuration = await fetch(origin+'/api/v1/auth/client/activation-config')
  assert.equal(configuration.status,200); assert(configuration.headers.get('content-type').includes('application/json'))
  assert.equal((await configuration.json()).data.client_owned,false)
  const verification = await fetch(origin+'/api/v1/auth/client/register/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
  assert.equal(verification.status,503, 'Existing verification handler must enforce availability, not return a missing-route 404')
  const bad = await fetch(origin+'/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'client-test@example.test',password:'invalid'})})
  assert.equal(bad.status,401)
  chrome = await launchChrome(); const page=await chrome.page()
  await page.call('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
  await page.call('Page.navigate',{url:origin+'/'})
  await page.wait("!!document.querySelector('.public-landing')")
  await page.click('header a[href="/client/login"]')
  await page.wait("!!document.querySelector('#login-email')")
  await page.evaluate(`(()=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;for(const [id,value]of [['login-email','f.uy@aldenheights-hoa.com'],['login-password','Password@123']]){const input=document.getElementById(id);set.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}))}})()`)
  await page.evaluate("document.querySelector('.client-auth-dialog form').requestSubmit()")
  await page.wait("location.pathname.startsWith('/client/') && !!document.querySelector('.client-portal')")
  await page.call('Page.reload')
  await page.wait("!!document.querySelector('.client-portal')")
  if(process.env.CLIENT_DASHBOARD_CHECK) await checkClientDashboard(page)
  const oldToken = await page.evaluate("sessionStorage.getItem('siteline-api-token')")
  await page.click('[aria-label="Client account"]')
  await page.wait("document.querySelector('#client-account-menu')?.getAttribute('data-open') === 'true'")
  await page.click('[aria-label="Sign out"]')
  await page.wait("!!document.querySelector('[role=dialog]')")
  await page.evaluate("[...document.querySelectorAll('[role=dialog] button')].find(button=>button.textContent.trim()==='Log Out').click()")
  await page.wait("location.pathname === '/' && !!document.querySelector('.public-landing')")
  assert.equal(await page.evaluate("!document.querySelector('.client-auth-dialog') && !sessionStorage.getItem('siteline-api-token')"),true)
  const revoked = await fetch(origin+'/api/v1/auth/me',{headers:{Authorization:`Bearer ${oldToken}`}})
  assert.equal(revoked.status,401,'Logged-out server token must be revoked')
  await page.call('Page.reload')
  await page.wait("location.pathname === '/' && !!document.querySelector('.public-landing')")
  assert.equal(await page.evaluate("!document.querySelector('.client-auth-dialog')"),true)
  await page.call('Page.navigate',{url:origin+'/client/overview'})
  await page.wait("!!document.querySelector('form.login-form')")
  assert.equal(await page.evaluate("!document.querySelector('.client-portal')"),true)
  await page.back()
  await page.wait("!!document.querySelector('.public-landing, form.login-form')")
  assert.equal(await page.evaluate("!document.querySelector('.client-portal')"),true)
  await page.call('Page.navigate',{url:origin+'/'})
  await page.wait("!!document.querySelector('.public-landing')")
  await page.click('header a[href="/client/login"]')
  await page.wait("!!document.querySelector('#login-email')")
  await page.evaluate(`(()=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;for(const [id,value]of [['login-email','f.uy@aldenheights-hoa.com'],['login-password','Password@123']]){const input=document.getElementById(id);set.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}))}})()`)
  await page.evaluate("document.querySelector('.client-auth-dialog form').requestSubmit()")
  await page.wait("!!document.querySelector('.client-portal')")
  await page.click('[aria-label="Client account"]')
  await page.wait("document.querySelector('#client-account-menu')?.getAttribute('data-open') === 'true'")
  await page.click('[aria-label="Sign out"]')
  await page.wait("!!document.querySelector('[role=dialog]')")
  await page.evaluate("[...document.querySelectorAll('[role=dialog] button')].find(button=>button.textContent.trim()==='Log Out').click()")
  await page.wait("location.pathname === '/' && !!document.querySelector('.public-landing')")
  console.log('Client logout: current-host landing, modal closed, cleared token, server revocation, refresh, protected-route/Back guard and repeat modal sign-in passed.')
  console.log('Built Vite preview → configured proxy → real Express → isolated Postgres: activation configuration JSON, invalid credentials 401, modal login, client dashboard redirect and restored session passed.')
 } finally {
  await chrome?.close(); await web.close()
  if(previous === undefined)delete process.env.API_PROXY_TARGET;else process.env.API_PROXY_TARGET=previous
 }
}
