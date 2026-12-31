# pilot

UI experiment for StayPilot. Same product as [stayp](https://github.com/mynenijaswin-commits/stayp); this repo only changes the enhancement layer so the UI feels more present without looking generated.

**stayp was not modified.**

## What changed

- Progress bars are a single teal line (no rainbow)
- Page and card motion is shorter and smaller
- Hero uses one soft wash instead of drifting grid + dual orbs
- Buttons get a quiet press state, not a shine sweep
- Live clock chip + status dots only where they signal “this is current”
- Pricing ribbons stay, but glow is reduced

The compiled app bundle and icons load from `stayp` via jsDelivr / raw GitHub so this repo stays small.

## Run

```bash
git clone https://github.com/mynenijaswin-commits/pilot.git
cd pilot
npm install
npm start
```

Open the URL printed in the terminal.

## Optional: full local assets + API server

If you want the full `server.js` (QR, API routes) and offline assets:

```bash
git clone --depth 1 https://github.com/mynenijaswin-commits/stayp.git /tmp/stayp
cp /tmp/stayp/server.js .
cp -r /tmp/stayp/assets /tmp/stayp/public /tmp/stayp/icon-*.png /tmp/stayp/og-card.jpg .
# then point index.html script/link tags back to ./assets/...
npm install
npm start
```
