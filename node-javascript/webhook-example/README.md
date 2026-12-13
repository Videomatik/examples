# Videomatik webhook example

Use Node 22.23.4 or a newer supported release. Run `npm ci` and `npm test`
in this directory. The tests use fixtures and a local server.

## Run with a real account

1. Copy `.env.dist` to `.env` and set `VIDEOMATIK_API_KEY`. Keep the file private.
2. Set `NGROK_AUTHTOKEN` to allow the [ngrok SDK](https://github.com/ngrok/ngrok-javascript) to forward HTTPS notifications to this example. If you already have a reverse proxy, set `PUBLIC_WEBHOOK_URL` to its HTTPS origin instead. Forward the original path to the local listener at `127.0.0.1` on `PORT`, which defaults to 3333.
3. Run `npm start` only when ready to request real videos for the sample products.

The program creates a fresh callback path for this run. It accepts notifications
for its own request IDs and looks up each status and file URL with the SDK.
Repeated notifications do not create duplicate files. Completed videos appear
in `src/rendered-videos/` after the transfer succeeds. Keep signed URLs private.

The process closes its listener and tunnel when all the downloads finish.
If the provider stops sending events, check the request status in your account
before starting another batch. A new run creates new requests.
