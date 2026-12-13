const getCustomJSON = require('./getCustomJSON')
const products = require('./data/products.json')
const baseJSON = require('./templates/retailOfferMercadoLivre.json')

async function makeVideos (webhookURL, api) {
  return Promise.all(products.map(product => {
    console.log('Requesting a video for', product.name)
    return api.createVideoRequest({
      templateId: 'oferta-varejo-nujyuua',
      customJSON: getCustomJSON(baseJSON, product),
      compositionId: 'default',
      actions: [{ type: 'webhook', url: webhookURL }]
    })
  }))
}

module.exports = makeVideos
