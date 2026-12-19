import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Detector } from '../web/engine.js'
test('sharp transient and decay, followed by cooldown', () => {
  const d = new Detector()
  const hit = (t) => d.sample(0.08, 0.45, 0.4, t, 0.65)
  const quiet = (t) => d.sample(0.002, 0.01, 0.01, t, 0.65)
  assert.equal(hit(0), false)
  assert.equal(quiet(30), true)
  assert.equal(hit(200), false)
  assert.equal(quiet(230), false)
  hit(3000)
  assert.equal(quiet(3030), true)
})
test('sustained loud sound and low frequency pulses are ignored', () => {
  const d = new Detector()
  for (let t = 0; t < 3000; t += 10)
    assert.equal(d.sample(0.1, 0.45, 0.2, t, 0.65), false)
  assert.equal(d.sample(0, 0, 0, 3005, 0.65), false)
  const low = new Detector()
  assert.equal(low.sample(0.1, 0.4, 0.01, 10, 0.8), false)
  assert.equal(low.sample(0, 0, 0, 45, 0.8), false)
})
