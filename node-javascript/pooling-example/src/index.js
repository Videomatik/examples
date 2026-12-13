require('dotenv/config')
const createClient = require('./client')
const getCustomJSON = require('./getCustomJSON')
const downloadVideoFile = require('./downloadVideoFile')
const { waitForVideo } = require('./status')
const products = require('./data/products.json')
const baseJSON = require('./templates/retailOfferMercadoLivre.json')

async function makeVideos (api, save = downloadVideoFile, wait) {
  let failures = 0
  for (const product of products) {
    try {
      console.log('Requesting a video for', product.name)
      const request = await api.createVideoRequest({
        templateId: 'oferta-varejo-nujyuua',
        customJSON: getCustomJSON(baseJSON, product),
        compositionId: 'default'
      })
      const video = await waitForVideo(request.id, id => api.getOneVideoRequest(id), wait)
      await save(video.renderJob.downloadURL, video.id)
      console.log('Video saved in rendered-videos', video.id)
    } catch (error) {
      console.error('Could not complete this product.', error.response?.status || 'Check the connection and render status.')
      failures++
    }
  }
  return failures
}

if (require.main === module) {
  Promise.resolve().then(() => makeVideos(createClient())).then(failures => {
    if (failures > 0) process.exitCode = 1
    else console.log('All videos downloaded.')
  }).catch(() => {
    console.error('Check VIDEOMATIK_API_KEY and the API configuration.')
    process.exitCode = 1
  })
}

module.exports = makeVideos
