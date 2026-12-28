import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'

test('TypeScript modules have distinct names on Windows', () => {
  const names = new Set()
  for (const file of readdirSync(new URL('../src/', import.meta.url)).filter(f => /\.tsx?$/.test(f))) {
    const name = file.toLowerCase().replace(/\.tsx?$/, '')
    assert.ok(!names.has(name), file + ' conflicts with an existing module')
    names.add(name)
  }
})
