import {test} from 'node:test'
import assert from 'node:assert/strict'
import {checks} from '../src/verification.ts'

test('membership and an example mailbox cannot establish work or legal identity',()=>{
  const rows=checks({fictional:false,hr:true})
  assert.deepEqual(rows.map(row=>row.state),['Pilot access','Not checked','Not checked','Not checked'])
  assert.equal(rows.some(row=>row.date),false)
  assert.equal(checks({fictional:false,hr:false}).find(x=>x.label==='Government ID').state,'Not required')
})

test('fictional checks show dates, company context and simulation labels',()=>{
  const rows=checks({fictional:true,hr:true})
  assert.ok(rows.every(row=>row.state.startsWith('Sample') && row.date?.includes('2026')))
  assert.ok(rows.some(row=>row.detail.includes('Maple Studio')))
  assert.ok(!JSON.stringify(rows).includes('@'))
})
