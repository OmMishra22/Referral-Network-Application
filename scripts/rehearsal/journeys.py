"""Run against the freshly seeded local judge service with clamd on port 3310."""
import base64
import json
import os
from http.cookiejar import CookieJar
from time import monotonic
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import build_opener, HTTPCookieProcessor, ProxyHandler, Request


class Member:
    def __init__(self, name):
        self.name = 'judge_' + name
        self.http = build_opener(ProxyHandler({}), HTTPCookieProcessor(CookieJar()))
        self.csrf = self.call('session')['csrf']
        self.call('judge/login', {'account': self.name})
        self.csrf = self.call('session')['csrf']

    def call(self, path, data=None, form=False, expected=None):
        content = None if data is None else (urlencode(data) if form else json.dumps(data)).encode()
        req = Request('http://127.0.0.1:3015/api/' + path, content, headers={
            'Content-Type': 'application/x-www-form-urlencoded' if form else 'application/json',
            'X-CSRF-TOKEN': getattr(self, 'csrf', '')})
        try:
            response = self.http.open(req, timeout=20)
        except HTTPError as error:
            assert error.code == expected, (path, error.code, expected)
            return
        with response:
            assert expected is None or response.status == expected, (path, response.status, expected)
            body = response.read()
            return json.loads(body) if body and 'json' in response.headers.get('Content-Type', '') else body

    def act(self, case, action, expected=None, **fields):
        return self.call('referrals/act', dict(id=case, action=action, **fields), expected=expected)

    def case(self, case):
        return next(row for row in self.call('network')['cases'] if row['id'] == case)


def run():
    start = monotonic()
    candidate, first, second, hr = map(Member, ['candidate', 'first', 'second', 'hr'])
    candidate.call('judge/login', {'account':'admin.fake'},expected=403)
    candidate.call('login', {'username':'judge_candidate','password':'unused'},form=True,expected=403)
    assert candidate.call('network')['username']==candidate.name
    network = candidate.call('network')
    role = next(r for r in network['roles'] if r['title'] == 'Backend engineer')
    pdf = b'%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n%%EOF'
    candidate.call('me/resume', {'data': base64.b64encode(pdf).decode()})
    revision = candidate.call('network')['resume']
    for path in ['reject-consent','direct', 'decline', 'two-step', 'two-advance']:
        advance = path == 'two-advance'
        candidate.call('referrals', dict(company=role['company'], job=role['id'], referrer=first.name,
            note='Fictional pilot exercise', revision=revision, share=True, advance=advance, email=network['email']))
        case = next(row['id'] for row in first.call('network')['cases'] if row['stage'] == 'requested')
        file = 'me/resume?referral=' + str(case)
        history = 'referrals/history?referral=' + str(case)
        first.act(case, 'accept')
        sender = first
        if path in ['decline','two-step','two-advance']:
            first.act(case, 'delegate', recipient=second.name, vouch='We built the demo together.')
            if not advance:
                second.call(file, expected=404)
                candidate.act(case, 'approveSecond')
            if path == 'decline':
                second.act(case, 'decline')
                second.call(file, expected=404)
                continue
            second.act(case, 'accept')
            sender = second
        hr.call(file, expected=404)
        hr.call(history, expected=404)
        sender.act(case, 'propose', recipient=hr.name, vouch='We built the demo together.')
        preview = candidate.case(case)
        if path == 'reject-consent':
            candidate.act(case,'decline')
            candidate.act(case,'approve',expected=403,email=network['email'])
            hr.call(file,expected=404)
            continue
        if not advance:
            hr.call(file, expected=404)
            candidate.act(case, 'approve', email=network['email'])
        received = hr.case(case)
        for key in ['candidateName','title','company','job','note','career','vouch','attached']:
            assert received[key] == preview[key], key
        assert received['contactEmail'] == network['email'] and hr.call(file) == pdf
        hr.act(case, 'screen')
        candidate.act(case, 'withdraw')
        hr.call(file, expected=404)
        hr.call(history, expected=404)
        assert all(r['id'] != case for r in hr.call('network')['cases'])
        print(path, 'passed')
    print('Authenticated API rehearsal seconds', round(monotonic() - start, 1))


if __name__ == '__main__':
    run()
