import test from 'node:test'
import assert from 'node:assert/strict'
import { period, move, summarize, sampleActivity, completed } from '../src/reports.ts'
import { act, examples } from '../src/inbox.ts'

const at = (day, hour = 0) => new Date(2024, 1, day, hour).getTime()
const tasks = [
  { at: at(25, 23), type: 'Review' },
  { at: at(26), type: 'Review' },
  { at: at(29, 13), type: 'Review' },
  { at: at(29, 17), type: 'Shortlist' },
  { at: at(33), type: 'Review' },
]

test('weekly reports start Monday, exclude next Monday and reconcile with the filtered breakdown', () => {
  const week = period('Weekly', at(29))
  assert.equal(week.start, at(26))
  assert.equal(week.end, at(33))
  const report = summarize(tasks, week, 'Review')
  assert.equal(report.total, 2)
  assert.deepEqual(report.counts, [1,0,0,1,0,0,0])
  assert.deepEqual(report.types, [['Review', 2]])
  assert.equal(report.previous, 1)
})

test('daily four-hour buckets, calendar months, leap days and empty periods', () => {
  const day = summarize(tasks, period('Daily', at(29)))
  assert.deepEqual(day.counts, [0,0,0,1,1,0])
  const month = period('Monthly', at(29))
  assert.equal(month.end, at(30))
  assert.equal(summarize(tasks, month).total, 4)
  assert.equal(month.buckets.length, 29)
  assert.equal(move('Monthly', new Date(2024,0,31).getTime(), 1), at(1))
  assert.equal(summarize([], month).peak, null)
})

test('only a successful action adds a completion to the acting perspective', () => {
  const item = examples(at(1))[0]
  const log = (viewer, time) => completed(item, act(item, viewer, 'Approve sharing', time), viewer, 'Approve sharing', time)
  assert.equal(log('HR', at(1)), null)
  assert.equal(log('Candidate', item.due), null)
  assert.deepEqual(log('Candidate', at(1)), {at: at(1), type: 'Consent approved', viewer: 'Candidate', caseId: 1})
  const sample = sampleActivity(at(1))
  assert.ok(sample.every(row => row.at <= at(1)))
  assert.ok(sample.some(row => row.viewer === 'HR'))
})

test('previous totals include grouped completions and calendar days survive clock changes', () => {
  for (const month of [2,10]) {
    const when = new Date(2024, month, month === 2 ? 10 : 3, 12).getTime()
    const day = period('Daily', when)
    const result = summarize([
      { at: day.start - 1, type: 'Role posted', count: 2 },
      { at: day.end - 1, type: 'Role posted', count: 4 },
    ], day)
    assert.equal(result.previous, 2)
    assert.deepEqual(result.counts, [0,0,0,0,0,4])
    assert.equal(result.total, 4)
    assert.equal(day.buckets.at(-1).until, day.end)
  }
})
