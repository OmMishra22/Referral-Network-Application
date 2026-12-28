import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples, inbox, act, startRequest } from '../src/inbox.ts'

const now = Date.UTC(2026, 0, 1)
const first = examples(now)[0]
const sees = (item, viewer, at = now) => inbox([item], viewer, at)[0]

test('only consent followed by intermediary acceptance releases the sample to HR', () => {
  assert.equal(sees(first, 'HR'), undefined)
  assert.equal(sees(first, 'Intermediary'), undefined)
  const approved = act(first, 'Candidate', 'Approve sharing', now)
  assert.equal(sees(approved, 'HR'), undefined)
  assert.equal(sees(approved, 'Intermediary').group, 'Action')
  const submitted = act(approved, 'Intermediary', 'Accept handoff', now)
  assert.equal(sees(submitted, 'HR').group, 'Action')
  const withdrawn = act(submitted, 'Candidate', 'Withdraw', now)
  assert.equal(sees(withdrawn, 'HR'), undefined)
  assert.equal(sees(withdrawn, 'Candidate').group, 'Closed')
})

test('deadline boundary blocks action and stale commands do not advance cases', () => {
  assert.equal(sees(first, 'Candidate', first.due - 1).group, 'Action')
  assert.equal(sees(first, 'Candidate', first.due).group, 'Closed')
  assert.equal(act(first, 'Candidate', 'Approve sharing', first.due).stage, 'expired')
  assert.equal(act(first, 'HR', 'Approve sharing', now).stage, 'consent')
})

test('one reminder per unfinished vouch and no extension of the deadline', () => {
  const item = examples(now).find(x => x.stage === 'vouch')
  const sent = act(item, 'Candidate', 'Send reminder', now)
  assert.equal(sent.due, item.due)
  assert.equal(sees(sent, 'Candidate').group, 'Waiting')
  assert.deepEqual(act(sent, 'Candidate', 'Send reminder', now), sent)
})

test('a referrer can finish after a reminder, and consent starts its own clock', () => {
  const item = examples(now).find(x => x.stage === 'vouch')
  const reminded = act(item, 'Candidate', 'Send reminder', now)
  const consent = act(reminded, 'Referrer', 'Finish sample vouch', now)
  assert.equal(consent.stage, 'consent')
  assert.equal(consent.due, now + 5 * 86400000)
  assert.equal(act(consent, 'Candidate', 'Approve sharing', now).stage, 'submitted')
})

test('the action list is deadline ordered and decline is terminal', () => {
  const rows = inbox(examples(now), 'Candidate', now)
  assert.deepEqual(rows.filter(row => row.group === 'Action').map(row => row.id), [1, 2, 3])
  const declined = act(first, 'Candidate', 'Decline', now)
  assert.equal(sees(declined, 'Candidate').group, 'Closed')
  assert.equal(sees(declined, 'HR'), undefined)
  assert.equal(act(declined, 'Candidate', 'Approve sharing', now).stage, 'declined')
})

test('a new request starts with only the connected referrer and can take either route', () => {
  const request = startRequest(now)
  assert.equal(request.due, now + 7 * 86400000)
  assert.equal(sees(request, 'HR'), undefined)
  assert.equal(sees(request, 'Intermediary'), undefined)
  assert.equal(act(request, 'Referrer', 'Finish sample vouch', now), request)
  const accepted = act(request, 'Referrer', 'Accept request', now)
  assert.equal(accepted.due, now + 10 * 86400000)
  const direct = act(accepted, 'Referrer', 'Finish sample vouch', now)
  assert.equal(direct.via, false)
  assert.equal(sees(direct, 'HR'), undefined)
  assert.ok(sees(act(direct, 'Candidate', 'Approve sharing', now), 'HR'))
  const pending = act(accepted, 'Referrer', 'Ask intermediary', now)
  assert.equal(pending.stage, 'routing')
  assert.equal(sees(pending, 'Intermediary').limited, true)
  assert.equal(sees(pending, 'Intermediary').candidate, '')
  assert.equal(sees(pending, 'HR'), undefined)
  assert.equal(act(pending, 'Candidate', 'Approve sharing', now), pending)
  const proposed = act(pending, 'Intermediary', 'Propose HR', now)
  assert.equal(proposed.stage, 'consent')
  assert.equal(proposed.via, true)
  assert.equal(sees(proposed, 'HR'), undefined)
  const approved = act(proposed, 'Candidate', 'Approve sharing', now)
  assert.equal(sees(approved, 'HR'), undefined)
  assert.ok(sees(act(approved, 'Intermediary', 'Accept handoff', now), 'HR'))
})

test('only the assigned participant can decline or reject, and a closed case cannot advance', () => {
  const request = startRequest(now)
  assert.equal(act(request, 'Referrer', 'Decline', now).stage, 'declined')
  assert.equal(act(request, 'HR', 'Reject', now), request)
  const hrCase = examples(now).find(row => row.stage === 'submitted')
  assert.equal(act(hrCase, 'Referrer', 'Decline', now), hrCase)
  const rejected = act(hrCase, 'HR', 'Reject', now)
  assert.equal(rejected.stage, 'rejected')
  assert.equal(act(rejected, 'HR', 'Start review', now), rejected)
})

test('a hold returns to the assigned reviewer for a manual decision, never automatic rejection', () => {
  const hour = 3600000
  for (const [stage, viewer] of [['request','Referrer'], ['bridge','Intermediary'], ['submitted','HR']]) {
    const item = stage === 'request' ? startRequest(now) : examples(now).find(row => row.stage === stage)
    assert.equal(act(item, 'Candidate', 'Hold 1h', now), item)
    assert.equal(act(item, viewer, 'Hold 99h', now), item)
    const held = act(item, viewer, 'Hold 1h', now)
    assert.equal(held.holdUntil, now + hour)
    assert.equal(held.due, item.due)
    assert.equal(sees(held, viewer, now + hour - 1).group, 'Waiting')
    assert.equal(sees(held, viewer, now + hour).group, 'Action')
    assert.match(sees(held, viewer, now + hour).detail, /Hold expired/)
    assert.equal(act(held, viewer, 'Hold 24h', now + hour), held)
    assert.equal(act(held, viewer, 'Resume', now).holdUntil, undefined)
    const decided = act(held, viewer, viewer === 'HR' ? 'Reject' : 'Decline', now + hour)
    assert.equal(decided.stage, viewer === 'HR' ? 'rejected' : 'declined')
    assert.equal(decided.holdUntil, undefined)
  }
})

test('a hold cannot extend a deadline, block withdrawal or transfer to another step', () => {
  const bridge = examples(now).find(row => row.stage === 'bridge')
  assert.equal(act(bridge, 'Intermediary', 'Hold 48h', now), bridge)
  const held = act(bridge, 'Intermediary', 'Hold 1h', now)
  assert.equal(act(held, 'Intermediary', 'Accept handoff', now), held)
  assert.equal(act(held, 'Candidate', 'Withdraw', now).stage, 'withdrawn')
  assert.equal(act(held, 'Intermediary', 'Accept handoff', bridge.due).stage, 'expired')
  assert.equal(act(held, 'Intermediary', 'Accept handoff', now + 3600000).holdUntil, undefined)
})
