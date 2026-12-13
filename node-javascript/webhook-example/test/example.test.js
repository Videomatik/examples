const test = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { createApp } = require('../src/index')
const { trackVideos } = require('../src/completion')
const createClient = require('../src/client')
const products = require('../src/data/products.json')
const makeVideos = require('../src/makeVideos')

test('fixture webhooks use the published SDK and complete the whole product list', async t => {
  process.env.VIDEOMATIK_API_KEY = 'offline-example'
  const api = createClient()
  let created = 0
  const saved = []
  const finishes = []
  const url = 'https://example.invalid/fixture'
  api.axios.defaults.adapter = async config => {
    assert.equal(config.headers.get('Authorization'), 'offline-example')
    let data
    if (config.method === 'post') {
      const body = JSON.parse(config.data)
      assert.deepEqual(body.actions, [{ type: 'webhook', url }])
      data = { id: ++created, customJSON: '{}' }
    } else {
      const id = Number(config.url.split('/').pop())
      data = { id, renderJob: { state: 'finished', downloadURL: 'https://example.invalid/' + id } }
    }
    return { data, status: 200, headers: {}, config }
  }
  const requests = await makeVideos(url, api)
  assert.equal(requests.length, products.length)
  const tracker = trackVideos(requests, id => api.getOneVideoRequest(id),
    async (url, id) => { saved.push([url, id]) })
  const app = createApp('/fixture', () => tracker, failed => finishes.push(failed))
  const server = app.listen(0, '127.0.0.1')
  t.after(() => { server.closeAllConnections(); server.close() })
  await once(server, 'listening')
  for (const video of requests.concat(requests.slice(0, 1))) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/fixture', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ videoRequestId: video.id })
    })
    assert.equal(response.status, 200)
    await response.text()
  }
  assert.deepEqual(saved, requests.map(x => ['https://example.invalid/' + x.id, String(x.id)]))
  assert.deepEqual(finishes, [false])
})
