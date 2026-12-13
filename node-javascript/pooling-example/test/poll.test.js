const assert = require('node:assert/strict')
const test = require('node:test')
const { waitForVideo } = require('../src/status')

test('waits for the requested job and polls sequentially', async () => {
  const seen = []
  const states = ['render', 'finished']
  const actual = await waitForVideo(7, async id => {
    seen.push(id)
    return { id: 7, renderJob: { state: states.shift() } }
  }, async () => { seen.push('wait') })
  assert.equal(actual.renderJob.state, 'finished')
  assert.deepEqual(seen, ['wait', '7', 'wait', '7'])
})

test('the caller can report lookup errors and continue with the next product', async () => {
  const delay = async () => {}
  await assert.rejects(waitForVideo('test', async () => { throw new Error('offline') }, delay), /offline/)
  await assert.rejects(waitForVideo('test', async id => ({ id, renderJob: { state: 'error' } }), delay), /render/i)
  await assert.rejects(waitForVideo('test', async () => ({ id: 'other', renderJob: { state: 'finished' } }), delay), /match/i)
})
