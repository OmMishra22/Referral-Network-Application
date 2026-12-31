import { timingSafeEqual } from 'node:crypto'

const routes = new Map([
  ['invitations',['POST']],
  ['session', ['GET']], ['login', ['POST']], ['register', ['POST']], ['logout', ['POST']],
  ['me/profile', ['GET', 'PUT']], ['me/completions', ['GET']], ['companies/1/roles', ['GET','POST']],
  ['me/email', ['GET','POST']], ['me/email/confirm', ['POST']],
  ['admin/overview',['GET']], ['admin/request',['POST']], ['admin/account',['POST']], ['admin/password',['POST']],
  ['notifications',['GET']], ['notifications/read',['POST']],
  ['recover',['POST']], ['me/recovery',['POST']], ['me/resume',['GET','POST']],
  ['me/career',['GET','POST']],
  ['companies/2/roles', ['GET','POST']], ['connections',['GET','POST']], ['network',['GET','POST']],
  ['hr/report',['POST']], ['hr/sources',['POST']], ['hr/queue',['POST']], ['hr/priority',['POST']], ['hr/follow-up',['POST']],
  ['referrals/outcomes',['POST']], ['referrals/history',['GET']], ['referrals',['POST']], ['referrals/act',['POST']],
  ['authorize/google', ['GET']], ['google/callback', ['GET']],
])

export async function proxy(req, env, send = fetch) {
  const { PILOT_API_ORIGIN: origin, PILOT_PROXY_KEY: key, PILOT_PASSWORD: password } = env
  if (!origin || !/^https:\/\/[a-z0-9.-]+$/i.test(origin) || !key || key.length < 32 ||
      !password || password.length < 20 || password === key) return new Response(null, {status:503})
  const expected = Buffer.from('Basic ' + Buffer.from('owner:' + password).toString('base64'))
  const actual = Buffer.from(req.headers.authorization ?? '')
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return new Response(null, { status:401, headers:{ 'WWW-Authenticate':'Basic realm="Private pilot"' } })
  }
  const path = req.query.endpoint
  if (!routes.get(path)?.includes(req.method)) return new Response(null, {status:404})
  const url = new URL('/api/' + path, origin)
  const params = path==='referrals/history' ? ['referral','before'] : path==='connections' ? ['prefix','after'] : ['admin/overview','notifications'].includes(path) ? ['page'] : path === 'me/resume' ? ['referral'] : path === 'network' ? ['people','page','jobs'] : path === 'me/completions' ? ['from','until'] :
    path === 'google/callback' ? ['code','state','error','iss','scope'] : []
  for (const name of params) {
    if (typeof req.query[name] === 'string') url.searchParams.set(name, req.query[name])
  }
  const headers = new Headers({ 'x-pilot-key':key })
  const cookie = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith('JSESSIONID='))
  if (cookie) headers.set('cookie',cookie)
  if (req.headers['x-csrf-token']) headers.set('x-csrf-token',req.headers['x-csrf-token'])
  let body
  if (req.method !== 'GET' && path !== 'logout') {
    const form = path === 'login'
    headers.set('content-type', form ? 'application/x-www-form-urlencoded' : 'application/json')
    body = typeof req.body === 'string' ? req.body :
      form ? new URLSearchParams(req.body).toString() : JSON.stringify(req.body)
    if (!body || body.length > (path === 'me/resume' ? 2800000 : 8192)) return new Response(null,{status:400})
  }
  return send(url,{ method:req.method, headers, body, redirect:'manual', signal:AbortSignal.timeout(25000) })
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  try {
    const result = await proxy(req,process.env)
    for (const name of ['www-authenticate','content-type','location']) {
      const value = result.headers.get(name)
      if (value) res.setHeader(name,value)
    }
    const cookies = result.headers.getSetCookie().filter(c => c.startsWith('JSESSIONID='))
    if (cookies.length) res.setHeader('Set-Cookie',cookies)
    res.statusCode = result.status
    res.end(Buffer.from(await result.arrayBuffer()))
  } catch {
    res.statusCode = 502
    res.end()
  }
}
