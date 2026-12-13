require('dotenv/config')
const { randomBytes } = require('node:crypto')
const { once } = require('node:events')
const express = require('express')
const makeVideos = require('./makeVideos')
const downloadVideoFile = require('./downloadVideoFile')
const createClient = require('./client')
const { trackVideos } = require('./completion')

function createApp (path, ready, onFinish) {
  const app = express()
  app.disable('x-powered-by')
  let finished = false
  app.post(path, express.json(), async (req, res) => {
    try {
      const tracker = await ready()
      if (!tracker) return res.sendStatus(503)
      const result = await tracker.receive(req.body)
      if (result === 'saved') console.log('Saved a video in rendered-videos.')
      if (result === 'pending' && req.body.state === 'finished') return res.sendStatus(503)
      const failed = result === 'error'
      if (!finished && (failed || tracker.complete())) {
        finished = true
        res.once('finish', () => onFinish(failed))
      }
      res.json({ message: 'Webhook received successfully!' })
    } catch {
      res.sendStatus(503)
    }
  })
  app.use((_error, _req, res, _next) => res.sendStatus(400))
  return app
}

async function main () {
  const api = createClient()
  const port = Number(process.env.PORT || 3333)
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port')
  const path = '/videomatik-webhook/' + randomBytes(24).toString('hex')
  let listener
  let tracking
  let finish
  const done = new Promise(resolve => { finish = resolve })
  const app = createApp(path, () => tracking, finish)
  const server = app.listen(port, '127.0.0.1')
  try {
    await once(server, 'listening')
    let base = process.env.PUBLIC_WEBHOOK_URL
    if (!base) {
      const ngrok = require('@ngrok/ngrok')
      listener = await ngrok.forward({ addr: '127.0.0.1:' + port, authtoken_from_env: true })
      base = listener.url()
    }
    const address = new URL(base)
    if (address.protocol !== 'https:' || address.username || address.password ||
        address.search || address.hash || address.pathname !== '/') throw new Error('Use an HTTPS origin')
    tracking = makeVideos(address.origin + path, api).then(requests =>
      trackVideos(requests, id => api.getOneVideoRequest(id), downloadVideoFile))
    await tracking
    if (await done) throw new Error('Video production failed')
    console.log('All videos downloaded.')
  } finally {
    server.close()
    if (listener) await listener.close()
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error('Check your API key, webhook URL or ngrok settings, and render status.', error.response?.status || '')
    process.exitCode = 1
  })
}

module.exports = { createApp }
