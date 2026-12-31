# pilot

UI experiment for StayPilot. Same app as [stayp](https://github.com/mynenijaswin-commits/stayp); this repo only changes the enhancement layer so the product feels more present without looking generated.

## What changed

- Progress bars are a single teal line (no rainbow)
- Page and card motion is shorter and smaller
- Hero uses one soft wash instead of drifting grid + dual orbs
- Buttons get a quiet press state, not a shine sweep
- Live clock chip + status dots only where they signal "this is current"
- Pricing ribbons stay, but glow is reduced

`stayp` is untouched.

## Run

```bash
npm install
npm start
```

Then open the URL the server prints.

## Assets

The compiled `assets/` bundle and images are the same as stayp. Copy them from that repo if they are missing after clone:

```bash
git clone https://github.com/mynenijaswin-commits/stayp.git
cp -r stayp/assets stayp/og-card.jpg stayp/icon-*.png stayp/public pilot/
```
