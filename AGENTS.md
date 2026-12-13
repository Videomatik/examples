# Videomatik examples

Each Node sample is self-contained. Use Node 22.23.4 or a supported newer
Node release. Run npm ci, npm run lint:fix, npm test and npm audit in each
example before committing. Keep both clients and media helpers in sync.

Tests use fixture transports and a loopback listener. Never run npm start
as a test. It requests real renders and the webhook example can open an
external tunnel. Keep local secrets, callback URLs and videos out of Git
and logs. Verify each job against the API before accepting a download.
