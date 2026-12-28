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
