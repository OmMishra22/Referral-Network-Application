import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples, inbox, act } from '../src/inbox.ts'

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
