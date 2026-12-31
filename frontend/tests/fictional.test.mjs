import test from 'node:test'
import assert from 'node:assert/strict'
import { simulation } from '../src/fictional.ts'

test('fictional route requires consent, then shares results without restoring access',()=>{
  const run=simulation()
  const cases=who=>run(who,'/network',{}).cases
  const act=(who,action,recipient)=>run(who,'/referrals/act',{id:1,action,recipient,vouch:'Worked together'})
  act('ben','accept')
  act('ben','propose','maya')
  assert.ok(!cases('maya').some(c=>c.id===1))
  act('asha','approve')
  assert.ok(cases('maya').some(c=>c.id===1))
  for(const a of ['screen','interview','offer','hire'])act('maya',a)
  assert.ok(!cases('ben').some(c=>c.id===1))
  assert.equal(run('asha','/notifications',{}).items[0].kind,'HIRED')
  assert.equal(run('maya','/hr/report',{start:1,end:Date.now()+1000}).hired,2)
  assert.throws(()=>run('asha','/hr/report',{}))
  assert.throws(()=>run('maya','/unknown',{}))
})

test('fictional private priority is applied only within HR',()=>{
  const run=simulation()
  run('maya','/connections',{action:'priority',peer:'ben',priority:1})
  assert.equal(run('maya','/hr/sources',{priority:1}).items[0].peer,'ben')
  assert.equal(run('ben','/network',{}).connections.find(c=>c.peer==='maya').priority,undefined)
})

test('private recipients are masked in candidate history and cards, discovery needs opt-in',()=>{
  const run=simulation()
  const list=()=>run('maya','/hr/sources',{discover:true}).items
  assert.equal(list().find(c=>c.peer==='nia').priority,undefined)
  assert.ok(!list().some(c=>c.peer==='asha'))
  run('asha','/me/discovery',{enabled:true})
  assert.ok(list().some(c=>c.peer==='asha'))
  run('asha','/me/discovery',{enabled:false})
  assert.ok(!list().some(c=>c.peer==='asha'))
  const card=run('asha','/network',{}).cases.find(c=>c.id===2)
  assert.equal(card.recipient,'[hr]')
  assert.doesNotMatch(JSON.stringify(card),/maya|Maya Shah/)
  assert.doesNotMatch(JSON.stringify(run('asha','/referrals/history?referral=6',{})),/noor/)
  const scores=run('maya','/hr/sources',{}).items
  assert.deepEqual(scores.map(s=>s.rankScore),[82,70.5])
})
