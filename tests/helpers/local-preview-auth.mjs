import assert from 'node:assert/strict'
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
  await page.call('Page.navigate',{url:origin+'/'})
  await page.wait("!!document.querySelector('.public-landing')")
  await page.click('header a[href="/client/login"]')
  await page.wait("!!document.querySelector('#login-email')")
  await page.evaluate(`(()=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;for(const [id,value]of [['login-email','f.uy@aldenheights-hoa.com'],['login-password','Password@123']]){const input=document.getElementById(id);set.call(input,value);input.dispatchEvent(new Event('input',{bubbles:true}))}})()`)
  await page.evaluate("document.querySelector('.client-auth-dialog form').requestSubmit()")
  await page.wait("location.pathname.startsWith('/client/') && !!document.querySelector('.client-portal')")
  await page.call('Page.reload')
  await page.wait("!!document.querySelector('.client-portal')")
  console.log('Built Vite preview → configured proxy → real Express → isolated Postgres: activation configuration JSON, invalid credentials 401, modal login, client dashboard redirect and restored session passed.')
 } finally {
  await chrome?.close(); await web.close()
  if(previous === undefined)delete process.env.API_PROXY_TARGET;else process.env.API_PROXY_TARGET=previous
 }
}
