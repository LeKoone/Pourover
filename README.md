# Pourover

A guide for pouring coffee by hand with a Bookoo Themis Ultra scale. It reads weight from the scale over Bluetooth and shows how much to pour, how fast, and how long to wait.

Open the page on an iPhone in [Bluefy](https://apps.apple.com/app/id1492822055), because Safari has no Web Bluetooth. Recipes and brews stay on the phone. The page loads nothing from elsewhere and sends nothing.

- `index.html` is the finished page, built by `python3 build.py` from `src/`.
- `src/scale.js` is the only part that talks to the scale.
- `node test/run.cjs` runs the page against a simulated scale (needs Playwright).

Tested with a simulated scale only so far. Font: Hanken Grotesk, SIL Open Font License 1.1.
