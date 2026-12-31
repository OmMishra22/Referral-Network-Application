import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8')

test('practice is loopback-only with a distinct volume, app identity and test classpath',()=>{
  const compose=source('compose.practice.yaml')
  assert.match(compose,/127\.0\.0\.1:3316:3306/)
  assert.match(compose,/practice-data:\/var\/lib\/mysql/)
  assert.doesNotMatch(compose,/referral_demo|\/srv\/referral-data|demo-db/)
  assert.match(source('scripts/Practice.java'),/spring-boot:test-run/)
  assert.match(source('src/test/java/com/referralnetwork/network/PracticeAccounts.java'),/!hosted/)
})

test('AWS release is opt-in and may only send a main SHA through the constrained document',()=>{
  const flow=source('.github/workflows/aws-pilot.yml')
  assert.match(flow,/vars.AWS_PILOT_DEPLOY == 'enabled'/)
  assert.match(flow,/environment: aws-pilot/)
  assert.match(flow,/workflow_run.conclusion == 'success'/)
  assert.match(flow,/workflow_run.event == 'push'/)
  assert.match(flow,/id-token: write/)
  assert.doesNotMatch(flow,/AWS-RunShellScript|AWS_SECRET_ACCESS_KEY|pull_request_target/)
  const document=JSON.parse(source('ops/aws/command.json'))
  assert.equal(document.parameters.Revision.allowedPattern,'^[a-f0-9]{40}$')
  assert.equal(document.parameters.Revision.interpolationType,'ENV_VAR')
  assert.deepEqual(Object.keys(document.parameters),['Revision'])
  assert.match(source('ops/aws/deploy.sh'),/--single-transaction/)
})

test('AWS deployment stays blocked in source regardless of repository variables',()=>{
  const flow=source('.github/workflows/aws-pilot.yml')
  assert.match(flow,/deploy:\s+if: >-\s+false &&\s+vars\.AWS_PILOT_DEPLOY/)
})

test('competition release includes a runnable offline build, setup instructions and integrity manifest',()=>{
  const workflow=source('.github/workflows/verify.yml')
  assert.match(workflow,/python3 scripts\/challenge-release.py/)
  assert.match(source('scripts/challenge-release.py'),/SHA256SUMS.txt/)
})
