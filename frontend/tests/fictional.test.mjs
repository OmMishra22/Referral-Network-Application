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
  act('maya','screen')
  run('maya','/referrals/act',{id:1,action:'interview',at:Date.now()-10})
  assert.throws(()=>act('maya','offer'))
  for(const a of ['attended','offer','hire'])act('maya',a)
  assert.equal(run('ben','/notifications',{}).items[0].kind,'REFERRAL_HIRED')
  assert.equal(run('asha','/notifications',{}).items[0].title,"You're hired!")
  const outcomes=who=>run(who,'/referrals/outcomes',{stage:'hired'}).items
  assert.equal(outcomes('ben').length,2)
  assert.equal(outcomes('noor').length,1)
  assert.equal(outcomes('asha').length,0)
  assert.deepEqual(Object.keys(outcomes('ben')[0]).sort(),['at','company','name','role'])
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

test('private recipients are masked in candidate history and cards, all professionals searchable',()=>{
  const run=simulation()
  const list=()=>run('maya','/hr/sources',{discover:true}).items
  assert.equal(list().find(c=>c.peer==='nia').priority,undefined)
  assert.ok(list().some(c=>c.peer==='asha'))
  assert.equal(run('asha','/connections?prefix=YA+Sh')[0].peer,'maya')
  const card=run('asha','/network',{}).cases.find(c=>c.id===2)
  assert.equal(card.recipient,'[hr]')
  assert.doesNotMatch(JSON.stringify(card),/maya|Maya Shah/)
  assert.doesNotMatch(JSON.stringify(run('asha','/referrals/history?referral=6',{})),/noor/)
  const scores=run('maya','/hr/sources',{}).items
  assert.deepEqual(scores.map(s=>s.rankScore),[82,68.1])
})

test('public walkthrough starts Ben at the judge credibility in HR connections and the queue',()=>{
  const run=simulation()
  const ben=run('maya','/hr/sources',{search:'Ben Taylor'}).items[0]
  assert.equal(ben.peer,'ben')
  assert.equal(ben.credibility,52)
  assert.equal(ben.rankScore,68.1)
  const queued=run('maya','/hr/queue',{}).items.find(row=>row.finalReferrer==='ben')
  assert.equal(queued.credibility,ben.credibility)
  assert.equal(queued.rankScore,ben.rankScore)
})

test('HR sets private priority while inviting and accepting',()=>{
  for(const sender of ['maya','asha']){
    const run=simulation()
    for(const [actor,action] of [[sender,'invite'],[sender==='maya'?'asha':'maya','accept']]){
      run(actor,'/connections',{peer:actor==='maya'?'asha':'maya',action,priority:actor==='maya'?2:undefined})
    }
    assert.equal(run('maya','/hr/sources',{priority:2}).items[0].peer,'asha')
    assert.equal(run('asha','/network').connections.find(c=>c.peer==='maya').priority,undefined)
  }
})

test('a no-show allows an offer but never increments the attendance report, rescheduling resets the gate',()=>{
  const run=simulation()
  const act=(action,at)=>run('maya','/referrals/act',{action,id:6,at})
  const count=()=>run('maya','/hr/report',{start:1,end:Date.now()+5000}).interviewed
  const before=count()
  assert.throws(()=>act('noShow'))
  act('interview',Date.now()-1)
  act('noShow')
  assert.throws(()=>act('attended'))
  act('interview',Date.now()-1)
  assert.throws(()=>act('offer'))
  act('noShow')
  act('offer')
  assert.equal(count(),before)
})
