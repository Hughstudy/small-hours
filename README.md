# Small Hours

A browser-based life roguelike set in four illustrated towns. Every new run draws a birthplace, starting wealth band, learning score and lifetime. Follow your character through school, work and later life for as long as the mortality draw allows. A completed run has a permanent ending and a journal you can revisit.

## Play locally

Open `index.html` in a modern browser. Select a story choice or press its number key. Click a map landmark to see which chapters take place there. **Life journal** records decisions across runs. **Field guide** explains the data behind each town.

From the project root, start the local preview with Python 3:

```sh
python3 tools/preview.py
```

Open [the local game](http://127.0.0.1:8765/small-hours/). The preview uses the same URL as the original prototype so existing journals are available in the same browser. Refresh after editing the game. Press Ctrl+C in the terminal to stop the server.

## GitHub Pages

The project is ready for **Deploy from a branch**, with **main** and **/ (root)** selected in **Settings → Pages**. Place the contents of this folder, including `.nojekyll`, at the repository root. GitHub serves the game at `https://OWNER.github.io/REPOSITORY/`. All local asset URLs are relative and the three views use URL fragments. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Technology

- HTML and CSS lay out the town map, story choices, character sheet and field guide. Local WebP maps and fonts keep the game independent of external asset servers.
- Plain JavaScript runs the seeded simulation. The browser generates a fresh 32-bit seed for each run. Birth, wealth, learning score, mortality and neighbourhood encounters use that run's random sequence.
- The browser stores the current run and up to 30 previous runs in localStorage under a key scoped to the game path. A fresh run archives the previous one. Clearing site data removes these journals. Different browsers and origins keep separate histories.
- Deployment requires no build command, API key or server-side process. Source links in the field guide are the only external destinations.

## Story research

The [life templates](LIFE_TEMPLATES.md) trace proposed branches and relocation encounters to published accounts. The [design plan](DESIGN.md) explains how these episodes will fit the playable game. The current prototype uses its earlier fictional scenes.

## Source layout

| File | Role |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Game screen, navigation, accessibility, local journals and map interactions |
| `engine.js` | Birth sampling, resource rules, milestone progression, procedural encounters and mortality |
| `demography.js`, `wealth.js` | Versioned demographic and wealth estimates |
| `stories.js` | Four towns, 36 milestone scenes and 12 distinct work or education routes |
| `research.js` | Place-specific evidence and citations displayed in the field guide |
| `assets/` | Four town maps, game mark, fonts and font licences |
| `SETTING.md` | Sampling frame, evidence, town designs and modeling assumptions |

The current build uses contemporary institutions across a fictional lifetime. Its baseline, geographic scope and approximations are documented in the [setting notes](SETTING.md).

## Verify the simulation

With Node.js 18 or newer, run `node tools/check-engine.cjs` from the game folder. This deterministic check samples 100,000 births and plays 12,000 runs to completion. It checks regional and wealth-band frequencies, career-specific choices, early endings, skill and funding gates, and bounded resources.
