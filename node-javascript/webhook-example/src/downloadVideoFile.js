const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { pipeline } = require('node:stream/promises')
const axios = require('axios')

function fileId (id) {
  if ((typeof id !== 'string' && !Number.isSafeInteger(id)) ||
      !/^[A-Za-z0-9_-]{1,128}$/.test(String(id))) {
    throw new Error('Invalid video identifier')
  }
  return String(id)
}

function mediaURL (value) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Use an HTTPS media URL without credentials')
  }
  return url.href
}

function createWriter (folder, request) {
  return async (value, videoId) => {
    const id = fileId(videoId)
    const url = mediaURL(value)
    const target = path.join(folder, id + '.mp4')
    const scratch = path.join(folder, '.' + randomUUID() + '.part')
    await fs.promises.mkdir(folder, { recursive: true, mode: 0o700 })
    const { data } = await request({
      url,
      responseType: 'stream',
      timeout: 60000,
      maxRedirects: 5,
      beforeRedirect: options => { mediaURL(options.href) }
    })
    const output = fs.createWriteStream(scratch, { flags: 'wx', mode: 0o600 })
    let created = false
    output.once('open', () => { created = true })
    try {
      await pipeline(data, output)
      if (!output.bytesWritten) throw new Error('Empty video response')
      await fs.promises.rename(scratch, target)
    } finally {
      if (created) await fs.promises.rm(scratch, { force: true })
    }
  }
}

module.exports = createWriter(path.join(__dirname, 'rendered-videos'), options => axios.request(options))
module.exports.createWriter = createWriter
module.exports.fileId = fileId
