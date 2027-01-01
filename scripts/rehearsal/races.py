"""Run on a fresh disposable judge database with no existing referrals."""
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from journeys import Member


def race(functions):
    gate = Barrier(len(functions))
    def run(f):
        gate.wait(timeout=10)
        return f()
    with ThreadPoolExecutor(len(functions)) as pool:
        return list(pool.map(run, functions))


def status(fn):
    try:
        fn()
        return 200
    except AssertionError as err:
        return err.args[0][1]


def run():
    c, r, hr = map(Member, ['candidate', 'first', 'hr'])
    invite=c.call('invitations',dict(action='create',company=1,title='Invited role')).decode()
    second=Member('second')
    claims=race([lambda actor=actor:status(lambda:actor.call('invitations',
        dict(action='claim',token=invite))) for actor in [r,second]])
    assert sorted(claims)==[200,409],claims
    claimant=[r,second][claims.index(200)]
    if claimant==second:
        c.call('connections',dict(action='accept',peer=second.name))
    draft=next(d for d in c.call('network')['invitations'] if d['claimant']==claimant.name)
    def redeem():
        return status(lambda:c.call('referrals',dict(invitation=draft['id'],referrer=claimant.name,
            share=True,company=1,title='Invited role')))
    assert sorted(race([redeem,redeem]))==[200,409]
    redeemed=next(row for row in c.call('network')['cases'] if row['title']=='Invited role')
    c.act(redeemed['id'],'withdraw')
    def request(title):
        return c.call('referrals', dict(referrer=r.name, title=title, company=1))
    def submit(title):
        return status(lambda: request(title))
    assert sorted(race([lambda: submit('Synthetic engineer') for _ in range(6)])) == [200]+[409]*5
    results = race([lambda i=i: submit('Role '+str(i)) for i in range(5)])
    assert sorted(results) == [200]*4+[429]
    cases = [row['id'] for row in c.call('network')['cases'] if row['stage']=='requested']
    for case in cases:
        r.act(case, 'accept')
        r.act(case, 'propose', recipient=hr.name, vouch='We worked together.')
    email = c.call('network')['email']
    results = race([lambda case=case: status(lambda: c.act(case, 'approve',email=email)) for case in cases])
    assert sorted(results) == [200]+[409]*4
    winner = cases[results.index(200)]
    assert [row['id'] for row in hr.call('network')['cases']] == [winner]
    loser = cases[results.index(409)]
    reverse = lambda: r.call('referrals', dict(referrer=c.name, company=2,title='Reverse'))
    assert status(reverse)==409
    withdrawn,submitted = race([lambda: status(lambda: c.act(winner,'withdraw')),
        lambda: status(lambda: c.act(loser,'approve',email=email))])
    assert withdrawn==200 and submitted in [200,409]
    if submitted==409:
        c.act(loser,'approve',email=email)
    assert [row['id'] for row in hr.call('network')['cases']] == [loser]
    peers=[r,second]
    reciprocal=[]
    for who,to in [(r,second),(second,r)]:
        who.call('referrals',dict(referrer=to.name,company=1,title='Reciprocal review'))
        case=next(row['id'] for row in to.call('network')['cases']
                  if row['candidate']==who.name and row['title']=='Reciprocal review')
        to.act(case,'accept')
        to.act(case,'propose',recipient=hr.name,vouch='We built the release together.')
        reciprocal.append(case)
    def approve(index):
        who=peers[index]
        return status(lambda:who.act(reciprocal[index],'approve',email=who.name+'@example.test'))
    assert sorted(race([lambda:approve(0),lambda:approve(1)]))==[200,409]
    print('Duplicate requests, five slots, cross-role delivery, reciprocal denial and withdrawal race passed.')


if __name__ == '__main__':
    run()
