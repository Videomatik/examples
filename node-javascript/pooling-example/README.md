# Videomatik polling example

Use Node 22.23.4 or a newer supported release. Run `npm ci` and `npm test`
in this directory. Tests use a local fixture for each sample product.

To submit real videos, copy `.env.dist` to `.env`, set `VIDEOMATIK_API_KEY`
privately, then run `npm start`. This requests a render for each sample
product using the published SDK. Check the request status in your account
before starting another batch.

The example waits ten seconds between status checks. It saves completed
videos to `src/rendered-videos/` and keeps any existing file intact if a
download fails. A failed product sets the final exit code to 1. The other
products can still finish.
