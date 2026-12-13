const { fileId } = require('./downloadVideoFile')

async function waitForVideo (requestId, lookup, wait = () => new Promise(resolve => setTimeout(resolve, 10000))) {
  const id = fileId(requestId)
  for (;;) {
    await wait()
    const video = await lookup(id)
    if (fileId(video.id) !== id) throw new Error('Video request does not match')
    const state = video.renderJob.state
    if (state === 'error') throw new Error('Rendering failed')
    if (state === 'finished') return video
    console.log('Waiting for video', id)
  }
}

module.exports = { waitForVideo }
