const assert = require('node:assert/strict')
const test = require('node:test')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { Readable } = require('node:stream')
const { createWriter, fileId } = require('../src/downloadVideoFile')

test('download names preserve supported IDs', () => {
  assert.equal(fileId(138), '138')
  assert.equal(fileId('test-8_abcd'), 'test-8_abcd')
  for (const value of ['', undefined, 0.5, 'two words', 'a/b', Array(190).fill('x').join('')]) {
    assert.throws(() => fileId(value), /identifier/)
  }
})

test('the browser and SDK never supply credentials to the file transport', async t => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'download-test-'))
  t.after(() => fs.rm(folder, { recursive: true }))
  const writer = createWriter(folder, async options => {
    assert.equal(options.responseType, 'stream')
    assert.equal(options.url, 'https://media.example.invalid/fixture')
    assert.equal(options.auth, undefined)
    assert.equal(options.headers, undefined)
    return { data: Readable.from(['video-', 'fixture']) }
  })
  await writer('https://media.example.invalid/fixture', 'sample')
  assert.equal(await fs.readFile(path.join(folder, 'sample.mp4'), 'utf8'), 'video-fixture')
  assert.deepEqual(await fs.readdir(folder), ['sample.mp4'])
})

test('a failed transfer leaves an existing video intact and no partial file', async t => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'retry-test-'))
  t.after(() => fs.rm(folder, { recursive: true }))
  const target = path.join(folder, 'video.mp4')
  await fs.writeFile(target, 'first')
  const writer = createWriter(folder, async () => ({
    data: Readable.from((async function * () {
      yield 'part'
      throw new Error('connection closed')
    })())
  }))
  await assert.rejects(writer('https://example.invalid/media', 'video'), /connection closed/)
  assert.equal(await fs.readFile(target, 'utf8'), 'first')
  assert.deepEqual(await fs.readdir(folder), ['video.mp4'])
})

test('only a secure media URL is accepted before connecting', async () => {
  const writer = createWriter(__dirname, () => assert.fail('unexpected transport'))
  await assert.rejects(writer('http://example.invalid/media', 'example'), /HTTPS/)
})
