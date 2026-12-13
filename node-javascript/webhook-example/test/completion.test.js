const assert = require('node:assert/strict')
const test = require('node:test')
const { trackVideos } = require('../src/completion')

test('an ID-only notification uses the requested video from the authenticated API', async () => {
  const saved = []
  const tracker = trackVideos([{ id: 25 }], async id => {
    assert.equal(id, '25')
    return { id: 25, renderJob: { state: 'finished', downloadURL: 'https://media.example.invalid/file' } }
  }, async (...args) => saved.push(args))
  assert.equal(await tracker.receive({ videoRequestId: 25 }), 'saved')
  assert.deepEqual(saved, [['https://media.example.invalid/file', '25']])
  assert.equal(tracker.complete(), true)
})

test('an unrelated ID is ignored and status comes from the SDK', async () => {
  let checks = 0
  const tracker = trackVideos([{ id: 'clip-a' }], async id => {
    checks++
    return { id, renderJob: { state: 'render' } }
  }, () => assert.fail('not ready'))
  assert.equal(await tracker.receive({ videoRequestId: 'clip-b' }), 'ignored')
  assert.equal(await tracker.receive({ videoRequestId: 'clip-a', state: 'finished' }), 'pending')
  assert.equal(checks, 1)
  assert.equal(tracker.complete(), false)
})

test('duplicate event delivery downloads one copy and waits for all IDs', async () => {
  const saved = []
  const tracker = trackVideos([{ id: 'one' }, { id: 'two' }], async id => ({
    id, renderJob: { state: 'finished', downloadURL: 'https://media.example.invalid/' + id }
  }), async url => saved.push(url))
  const event = { videoRequestId: 'one', downloadURL: 'https://example.invalid/old' }
  await Promise.all([tracker.receive(event), tracker.receive(event)])
  await tracker.receive(event)
  assert.deepEqual(saved, ['https://media.example.invalid/one'])
  assert.equal(tracker.complete(), false)
  await tracker.receive({ videoRequestId: 'two' })
  assert.equal(tracker.complete(), true)
})

test('a failed save can be retried without reporting completion early', async () => {
  let first = true
  const tracker = trackVideos([{ id: 9 }], async id => ({
    id, renderJob: { state: 'finished', downloadURL: 'https://media.example.invalid/file' }
  }), async () => {
    if (first) { first = false; throw new Error('offline') }
  })
  await assert.rejects(tracker.receive({ videoRequestId: 9 }), /offline/)
  assert.equal(tracker.complete(), false)
  assert.equal(await tracker.receive({ videoRequestId: '9' }), 'saved')
  assert.equal(tracker.complete(), true)
})
