import test from 'node:test'
import assert from 'node:assert/strict'
import { memberRows, matches } from '../src/memberInbox.ts'
const now = 5000
const companies = [{id:1,name:'Maple Studio'}]
const row = {id:103,candidate:'alex',candidateName:'Alex',referrer:'ben',recipient:'maya',company:1,
  title:'Engineer',stage:'proposed',deadline:8000}
const view = (who, patch={}) => memberRows([{...row,...patch}],companies,who,now)[0]

test('each actor sees the relevant decision and no demo persona', () => {
  assert.equal(view('alex').detail,'Review consent')
  assert.equal(view('ben').group,'Waiting')
  assert.equal(view('ben',{stage:'accepted'}).group,'Action')
  assert.equal(view('maya',{stage:'shortlisted',deadline:null}).group,'Action')
  assert.equal(view('alex',{stage:'withdrawn'}).group,'Closed')
  assert.equal(view('ben',{stage:'requested',holdUntil:6000}).group,'Waiting')
  assert.equal(view('ben',{stage:'requested',holdUntil:4000}).group,'Action')
})
test('order and filter by action, deadline, case number and member name', () => {
  const rows=memberRows([row,{...row,id:3,deadline:6000},{...row,id:4,stage:'declined'}],companies,'alex',now)
  assert.deepEqual(rows.map(x=>x.id),[3,103,4])
  assert.equal(matches(rows,'Action','103').length,1)
  assert.equal(matches(rows,'Closed','maple').length,1)
  assert.equal(matches(rows,'All','alex').length,3)
  assert.equal(rows[2].attentionAt,null)
})
test('second referral steps have one decision maker each', () => {
  for (const [stage,actor] of [['handoff','alex'],['invited','sam'],['routing','sam'],['proposed','alex']]) {
    for(const who of ['alex','ben','sam']) {
      assert.equal(view(who,{stage,second:'sam'}).group,who===actor?'Action':'Waiting')
    }
  }
})
test('hiring steps send HR to the next action and close for everyone at hire',()=>{
  for(const stage of ['screening','interview','offer']){
    assert.equal(view('maya',{stage}).group,'Action')
    assert.equal(view('alex',{stage}).group,'Waiting')
  }
  assert.equal(view('maya',{stage:'hired'}).group,'Closed')
  assert.equal(view('alex',{stage:'hired'}).group,'Closed')
})
test('candidate sees the next scheduled interview under Needs you until it starts',()=>{
  const meeting={stage:'interview',interviewAt:now+60000,deadline:null}
  assert.equal(view('alex',meeting).group,'Action')
  assert.equal(view('alex',meeting).attentionAt,meeting.interviewAt)
  assert.equal(view('ben',meeting).group,'Waiting')
  assert.equal(view('alex',{...meeting,interviewAt:now-1}).group,'Waiting')
  assert.equal(view('alex',{...meeting,stage:'hired'}).group,'Closed')
})
