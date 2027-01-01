from concurrent.futures import ThreadPoolExecutor
from http.cookiejar import CookieJar
from urllib.request import build_opener, HTTPCookieProcessor, ProxyHandler, Request
from urllib.parse import urlencode
from time import perf_counter
import json, os

def client():
    opener = build_opener(ProxyHandler({}), HTTPCookieProcessor(CookieJar()))
    def call(path, body=None, csrf='', form=False):
        headers={'X-CSRF-TOKEN':csrf,'Content-Type':'application/x-www-form-urlencoded' if form else 'application/json'}
        with opener.open(Request('http://127.0.0.1:3015/api/'+path,body,headers),timeout=15) as r:
            return json.loads(r.read() or b'{}')
    token=call('session')['csrf']
    if call('session').get('judge'):
        call('judge/login',json.dumps(dict(account='judge_hr')).encode(),token)
    else:
        call('login',urlencode(dict(username='judge_hr',password=os.environ['JUDGE_PASSWORD'])).encode(),token,True)
    token=call('session')['csrf']
    def measure(discover):
        data=json.dumps(dict(search='tic mem',discover=discover)).encode()
        start=perf_counter()
        rows=call('hr/sources',data,token)['items']
        assert len(rows)==10 and all(x['peer'].startswith('scale_') for x in rows)
        assert all(('priority' in x)!=discover for x in rows)
        return (perf_counter()-start)*1000
    return measure

clients=[client() for _ in range(4)]
for count in [1,4]:
    for discover in [False,True]:
        with ThreadPoolExecutor(count) as pool:
            def batch(c):
                c(discover)
                return [c(discover) for _ in range(40//count)]
            times=sorted(t for group in pool.map(batch,clients[:count]) for t in group)
            print(count,'discover' if discover else 'connected','p50 %.1f p95 %.1f ms'%(times[19],times[37]),flush=True)
