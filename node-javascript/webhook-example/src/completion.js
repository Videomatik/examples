const { fileId } = require('./downloadVideoFile')

function trackVideos (requests, lookup, save) {
  const expected = new Set(requests.map(video => fileId(video.id)))
  const done = new Set()
  const pending = new Map()

  async function check (id) {
    const video = await lookup(id)
    if (fileId(video.id) !== id) throw new Error('Video request does not match')
    if (video.renderJob.state === 'error') return 'error'
    if (video.renderJob.state !== 'finished') return 'pending'
    await save(video.renderJob.downloadURL, id)
    done.add(id)
    return 'saved'
  }

  async function receive (event) {
    const raw = event?.videoRequestId
    if (typeof raw !== 'string' && !Number.isSafeInteger(raw)) return 'ignored'
    const id = String(raw)
    if (!expected.has(id) || done.has(id)) return 'ignored'
    if (!pending.has(id)) {
      pending.set(id, check(id).finally(() => pending.delete(id)))
    }
    return pending.get(id)
  }

  return { receive, complete: () => expected.size > 0 && done.size === expected.size }
}

module.exports = { trackVideos }
