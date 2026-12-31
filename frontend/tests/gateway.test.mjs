import { test } from 'node:test'
import assert from 'node:assert/strict'
import { proxy } from '../../api/relay.mjs'

const config = { PILOT_API_ORIGIN: 'https://private.example', PILOT_PROXY_KEY: 'a'.repeat(40), PILOT_PASSWORD: 'b'.repeat(32) }
const auth = 'Basic ' + Buffer.from('owner:' + config.PILOT_PASSWORD).toString('base64')
const request = (endpoint, authorization = auth) => ({query:{endpoint}, method:'GET', headers:{authorization, cookie:'other=abc; JSESSIONID=123'}})

test('proxy fails closed for missing secrets, bad authentication and unlisted routes', async () => {
  assert.equal((await proxy(request('session'), {})).status, 503)
  assert.equal((await proxy(request('session', 'wrong'), config)).status, 401)
  for (const path of ['../login','session?x=1','https://other.example','mailbox','relay']) {
    assert.equal((await proxy(request(path), config)).status, 404)
  }
})

test('proxy forwards only application credentials and never follows redirects', async () => {
  const result = await proxy(request('session'), config, async (url, options) => {
    assert.equal(String(url),'https://private.example/api/session')
    assert.equal(options.headers.get('authorization'),null)
    assert.equal(options.headers.get('cookie'),'JSESSIONID=123')
    assert.equal(options.headers.get('x-pilot-key'),config.PILOT_PROXY_KEY)
    assert.equal(options.redirect,'manual')
    return new Response('{}')
  })
  assert.equal(result.status,200)
})

test('OAuth callback keeps state and code on the private route and drops unrelated query values', async () => {
  const req = request('google/callback')
  Object.assign(req.query, { code: 'test', state: 'test', redirect: 'https://other.example' })
  const response = await proxy(req, config, async (url, options) => {
    assert.equal(String(url), 'https://private.example/api/google/callback?code=test&state=test')
    assert.equal(options.redirect, 'manual')
    return new Response(null, { status: 302 })
  })
  assert.equal(response.status, 302)
})

test('member commands only allow the required methods and limit large bodies to uploads', async () => {
  const ok = async () => new Response(null, {status:204})
  for (const endpoint of ['connections','invitations','referrals','referrals/act','recover','me/career','me/resume']) {
    const req = { ...request(endpoint), method:'POST', body:{} }
    assert.equal((await proxy(req,config,ok)).status,204)
    assert.equal((await proxy({...req,method:'DELETE'},config,ok)).status,404)
    req.body = { data:'x'.repeat(20000) }
    assert.equal((await proxy(req,config,ok)).status,endpoint === 'me/resume' ? 204 : 400)
  }
})

test('pilot exposes only the specified administrative and notification commands', async () => {
  const ok = async () => new Response(null,{status:204})
  for (const path of ['admin/request','admin/account','admin/password','notifications/read']) {
    assert.equal((await proxy(request(path),config,ok)).status,404)
    assert.equal((await proxy({...request(path),method:'POST',body:{}},config,ok)).status,204)
  }
  for (const path of ['admin/overview','notifications'])
    assert.equal((await proxy(request(path),config,ok)).status,204)
})
test('recruitment and case history use narrowly scoped gateway routes',async()=>{
  for (const path of ['hr/queue','hr/priority','hr/follow-up','referrals/outcomes','invitations']) {
    assert.equal((await proxy(request(path),config)).status,404)
    const req={...request(path),method:'POST',body:{id:1}}
    assert.equal((await proxy(req,config,async()=>new Response(null,{status:204}))).status,204)
  }
  const req=request('referrals/history')
  Object.assign(req.query,{referral:'3',before:'8',username:'other'})
  await proxy(req,config,async url=>{
    assert.equal(url.search,'?referral=3&before=8')
    return new Response(null,{status:200})
  })
})
