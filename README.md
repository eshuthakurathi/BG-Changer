# Colour Dept. — BG Changer

A browser-based background playground built with vanilla HTML, CSS and JavaScript. Generate colour combinations, explore different background styles, and save or copy the results.

## Features

- Generate random colour palettes with readable colour names and HEX values
- Blend, Single and Mesh background modes
- Wildness control for calmer or more varied colour combinations
- Six preset palettes: Citrus Club, Blue Hour, Tomato Radio, Open Meadow, Sorbet Shop and Ink & Paper
- Auto Mix with start/stop control
- Undo history
- Save and restore up to 12 favourite looks using browser local storage
- Remove individual saved looks or clear the collection
- Copy the generated CSS
- Interactive colour-theory guide
- Keyboard shortcuts: Space to generate, Ctrl/Cmd + Z to undo
- Responsive layout and keyboard focus states

## Run locally

```bash
git clone https://github.com/eshuthakurathi/BG-Changer.git
cd BG-Changer
```

Open `index.html` in a browser. No dependencies or build step are required. Clipboard access works best on HTTPS or localhost.

## Files

- `index.html` — page structure and guide content
- `style.css` — visual design, responsive layout and interaction states
- `script.js` — palette generation and all interactive behaviour

## Notes

Saved looks are stored locally in the current browser. They are not synced between devices.
