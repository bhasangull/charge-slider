# Energy Level

A single slider starts at 50%. Three small batteries show low, medium and high energy. Drag to either side or press reset to return to the center.

Pointer input gently snaps near 0%, 50% and 100%. The thumb stretches with motion, the fill trails it, and individual digits roll. Keyboard input remains precise. Run `node --test tests/charge-motion.test.mjs` to verify the motion math.

The native range input supports arrow keys, Page Up, Page Down, Home and End. The speaker toggles locally generated ticks. The optional autoplay mode is silent.

## Run locally

Use Node.js 22.18 or later.

```sh
npm ci
npm run dev
```

Open the local URL with `?lang=tr` for Turkish. Run `npm run build` for a static production build.
