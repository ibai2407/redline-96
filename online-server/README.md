# REDLINE 96 room relay

Deploy as a Render Free Web Service, root directory `online-server`, build `npm install --omit=dev`, start `npm start`, health check `/health`. No database, payment, or game-account data is needed. Browser origin defaults to `https://ibai2407.github.io`. Once deployed, build the game with `VITE_REDLINE_RELAY_URL=wss://<actual service hostname>/ws`. Do not publish until health and two-client tests pass. Free service may sleep when idle. Rooms are ephemeral and results are still peer-verified, not server-authoritative.
