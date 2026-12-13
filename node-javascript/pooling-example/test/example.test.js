const test = require('node:test')
const assert = require('node:assert/strict')
const createClient = require('../src/client')
const makeVideos = require('../src/index')
const products = require('../src/data/products.json')

test('all sample products use the published SDK without real video requests', async () => {
  process.env.VIDEOMATIK_API_KEY = 'offline-example'
  const api = createClient()
  const saved = []
  let created = 0
  api.axios.defaults.adapter = async config => {
    assert.equal(config.headers.get('Authorization'), 'offline-example')
    let data
    if (config.method === 'post') {
      assert.equal(JSON.parse(config.data).compositionId, 'default')
      data = { id: ++created, customJSON: '{}' }
    } else {
      const id = Number(config.url.split('/').pop())
      data = { id, renderJob: { state: 'finished', downloadURL: 'https://example.invalid/' + id } }
    }
    return { data, status: 200, headers: {}, config }
  }
  const failures = await makeVideos(api, async (url, id) => saved.push([url, id]), async () => {})
  assert.equal(failures, 0)
  assert.equal(created, products.length)
  assert.deepEqual(saved, products.map((v, i) => ['https://example.invalid/' + (i + 1), i + 1]))
})
