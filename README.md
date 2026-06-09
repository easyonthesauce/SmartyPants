# ✨ Pip's Wonder Quest

A fullscreen, magical learning adventure for young children (ages ~2–6), led by
**Pip** — a lovable, giggly glowing star who narrates the journey out loud.

Kids explore colourful **worlds**, solve playful **puzzles**, go on a real-life
**webcam Treasure Hunt**, and collect **stars & stickers** as they learn.

## 🌟 What's inside

- **A living character** — Pip bounces, blinks, cheers and *talks* (voice
  narration via the browser's Speech API), with on-screen captions.
- **Four puzzle worlds** — Rainbow Garden (colours), Shape Forest (shapes),
  Number Cove (counting) and Animal Band (sounds). Tap the right answers!
- **🔍 Treasure Hunt (webcam)** — Pip asks the child to run and find a *real*
  object ("Show me a cup!") and hold it to the camera. Live, in-browser AI
  object recognition ([TensorFlow.js COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd))
  spots it and erupts in celebration. **All processing is local — no images
  ever leave the device.** Falls back to an "I found it!" button if the camera
  or model is unavailable.
- **Reward system** — every win earns stars, fills a rainbow meter, unlocks
  badges in a collectible **Sticker Book**, and opens new worlds. Progress is
  saved in `localStorage`.
- **Amazing visuals & sound** — animated aurora background, twinkling stars,
  floating bubbles, springy candy buttons, confetti bursts, and a custom
  Web Audio sound engine (no audio asset files needed).

## 🚀 Run it

```bash
cd client
npm install
npm run dev      # open the printed localhost URL
```

Build for production:

```bash
npm run build
npm run preview
```

> **Note:** the webcam Treasure Hunt needs `https://` (or `localhost`) for
> camera access, and downloads the AI model from a CDN on first use. The four
> puzzle worlds work fully offline.

## 🧩 Customising

Everything kids interact with is data-driven in **`client/src/data.ts`**:

- `WORLDS` — add/edit worlds, rounds, prompts and Pip's narration lines.
- `HuntTarget` entries — change which real objects Pip asks for (any
  [COCO-SSD class](https://github.com/tensorflow/tfjs-models/blob/master/coco-ssd/src/classes.ts)).
- `BADGES` — define new stickers and how they're unlocked.

## 🗂️ Project layout

```
client/src/
  App.tsx          orchestrator: sky, world map, reward bar, sticker book
  data.ts          all worlds / rounds / hunt targets / badges
  Pip.tsx          the animated SVG character
  PickGame.tsx     tap-the-answer puzzle worlds
  TreasureHunt.tsx webcam + in-browser AI object detection
  audio.ts         Web Audio sound effects + Pip's voice (Speech API)
  rewards.ts       stars / badges / unlocks (localStorage)
  fx.ts            confetti & sky decoration
  styles.css       all the magical animations
```

Built with React + Vite + TypeScript.
