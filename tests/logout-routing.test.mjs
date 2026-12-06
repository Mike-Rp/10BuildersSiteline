import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { loginPath, logoutPath } from '../src/login-portal.ts'
test('client logout stays on the current host root while other roles retain their login destinations', () => {
 const previous=Object.getOwnPropertyDescriptor(globalThis,'window')
 for(const host of ['localhost:8443','127.0.0.1:8443','preview.vercel.app','10buildline.site','www.10buildline.site','admin.10buildline.site','staff.10buildline.site']) {
  const dom=new JSDOM('',{url:`https://${host}/`})
  Object.defineProperty(globalThis,'window',{value:dom.window,configurable:true})
  assert.equal(logoutPath('client'),'/')
  assert.equal(logoutPath('admin'),loginPath('admin'))
  assert.equal(logoutPath('staff'),loginPath('staff'))
  if(!host.startsWith('admin.')&&!host.startsWith('staff.'))assert.equal(loginPath('client'),'/client/login')
  dom.window.close()
 }
 if(previous)Object.defineProperty(globalThis,'window',previous);else delete globalThis.window
})
