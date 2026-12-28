import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('the Vercel project builds the actual SPA and supports direct login links', () => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url)))
  assert.equal(config.outputDirectory, 'frontend/dist')
  assert.match(config.buildCommand, /run build/)
  assert.doesNotMatch(config.buildCommand, /walkthrough/)
  for (const path of ['/login', '/companies/:id/roles']) {
    assert.ok(config.rewrites.some(rule => rule.source === path && rule.destination === '/index.html'))
  }
})
