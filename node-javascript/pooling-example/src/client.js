const VideomatikAPI = require('@videomatik/api')

function createClient () {
  const apiKey = process.env.VIDEOMATIK_API_KEY
  if (!apiKey) throw new Error('Missing VIDEOMATIK_API_KEY')
  const api = new VideomatikAPI({ apiKey })
  // The published SDK uses Axios. Keep credentials on the configured API origin.
  const origin = new URL(api.axios.defaults.baseURL).origin
  api.axios.defaults.allowAbsoluteUrls = false
  api.axios.defaults.redact = ['authorization', 'auth', 'apiKey', 'data']
  api.axios.defaults.beforeRedirect = options => {
    if (new URL(options.href).origin !== origin) throw new Error('Unexpected API origin')
  }
  return api
}

module.exports = createClient
