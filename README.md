# Pourover

A guide for pouring coffee by hand with a Bookoo Themis Ultra scale. It reads weight from the scale over Bluetooth and shows how much to pour, how fast, and how long to wait.

Open the page on an iPhone in [Bluefy](https://apps.apple.com/app/id1492822055), because Safari has no Web Bluetooth. Recipes and brews stay on the phone. The page loads nothing from elsewhere and sends nothing.

- `index.html` is the finished page, built by `python3 build.py` from `src/`.
- `src/scale.js` is the only part that talks to the scale.
- `node test/weight.cjs` checks the water amount while things are put on and taken off.
- `node test/run.cjs` runs the page against a simulated scale (needs Playwright).

## Backup

Settings, Back up and restore: one JSON file with all recipes and brews. Opening it adds what is missing or replaces everything.

Font: Hanken Grotesk, SIL Open Font License 1.1.

## Recipes as JSON

Import them under Recipes, New, from a file or pasted text. A list of recipes works too.

- `name` (needed), `desc`: text. `id` is optional.
- `grind`: text such as `44 Red Clix` (Comandante C40 with Red Clix, whole clicks) or `S64 3.6` (Timemore S64), or a list with one for each grinder. Anything else is kept as plain text. Nothing is converted between grinders.
- `dripper` (optional): `V60` counts the brew time until the dripper is lifted, `Orea Z1` and anything else until Finish is tapped. Without it, the page looks for V60 or Orea in the name and description.
- `dose` in g, `temp` in °C, `end` in seconds.
- `pours`, 1 to 8: `n` name, `at` start in seconds, `flow` in g/s, `to` total water on the scale in g (needed, always rising).

See `test/recipe.json` for an example.
