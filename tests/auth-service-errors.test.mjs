import assert from 'node:assert/strict'
import test from 'node:test'
import { api, login, setApiBase, setToken, getToken } from '../src/api/client.ts'
test('auth routing failures are explained safely and HTML is never accepted as activation configuration', async t => {
 setApiBase('http://local-test.invalid/api/v1'); setToken('')
 t.mock.method(globalThis,'fetch',async()=>new Response('Not found',{status:404}))
 await assert.rejects(()=>login('test@example.test','not-a-real-password'),/couldn't sign you in right now/)
 assert.equal(getToken(),'')
 globalThis.fetch=async()=>new Response('<!doctype html><html>frontend</html>',{status:200,headers:{'Content-Type':'text/html'}})
 await assert.rejects(()=>api('/auth/client/activation-config'),/couldn't complete this account request/)
 globalThis.fetch=async()=>{throw new TypeError('fetch failed')}
 await assert.rejects(()=>login('test@example.test','not-a-real-password'),/Unable to connect/)
})
