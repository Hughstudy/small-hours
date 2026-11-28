# Small Hours

Play one life in a walkable pixel-art neighbourhood inspired by Suzhou, Pune, Freiburg or Pittsburgh. Every new life draws a birth setting, family wealth band, learning score and lifetime. You decide where to go, what to spend time on and when to grow older. Your journal keeps the memories you actually made.

## How to play

- Use the arrow keys, WASD or the on-screen direction pad to walk. Click or tap a path to walk there. Tap a building or neighbour to approach and interact. At a doorway or beside a neighbour, press **E** or use the on-screen interaction button.
- **Around town** lists the four destinations and the optional opportunities currently available. Select a destination to walk there and open its room. The **Town atlas** gives an illustrated overview and another route to a landmark.
- Each year has **four commitments**. An everyday activity or an accepted opportunity costs one. Walking, talking, looking at an opportunity and passing on it are free. An activity can be repeated. An accepted opportunity happens once per life. **Pass this year** hides it until the next year, when its eligibility is checked again.
- Choose **Advance year** whenever you are ready, even if you still have time left. Unused slots expire. At the end of the character’s sampled last year, advancing closes the life and its journal. You can also choose **New life** during play to archive an unfinished run.
- In early childhood, a caregiver accompanies you. Activities change with age. A child might build a model or make a study partner. An adult can earn resources at work or spend time on study, care or community. Seven of the 19 source-linked opportunities build on earlier encounters. For example, a pupil in Rivermill who meets a study partner can later host a tutoring hour with that friend.

Open **Life journal** to revisit your decisions and **Field guide** for the towns, data and sources. The current run and up to 30 earlier runs are stored in this browser under the game’s path. Older prototype journals retain their recorded choices. A compatible active save resumes at its saved age with its existing character, resources, history and any earlier work route. Clearing the browser’s site data removes its local journals.

## Play locally

Open `index.html` in a modern browser, or start the local preview from the project root with Python 3.

```sh
python3 tools/preview.py
```

Visit [the local game](http://127.0.0.1:8765/small-hours/). This address matches the original preview so earlier journals can be found in the same browser. Refresh after editing. Press Ctrl+C in the terminal to stop the server.

## GitHub Pages

For branch deployment, choose **Deploy from a branch**, **main** and **/ (root)** in **Settings → Pages**. Publish the files from the project root, including `.nojekyll`. Game assets use relative paths, the three views use URL fragments, and the site runs as static HTML, CSS and JavaScript. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Research and source layout

| File | Role |
| --- | --- |
| `index.html`, `style.css`, `handheld.css`, `app.js` | Controls, town and room views, field guide, journal and local saves |
| `world-model.js`, `world-art.js`, `world-walk.js` | Town layouts, routes, pixel-art rendering and movement |
| `engine.js`, `demography.js`, `wealth.js` | Seeded birth, wealth, learning and survival draws, plus support for earlier milestone runs |
| `free-life.js` | Yearly time, age-appropriate activities, interests and opportunity eligibility |
| `opportunities.js` | Nineteen optional scenes adapted from twelve published accounts, with source notes and links |
| `stories.js`, `research.js` | Towns, names and landmarks, historical milestone text, and town-specific evidence |
| `assets/` | Illustrated town atlases, mark, local fonts and licences |

The [setting notes](SETTING.md) explain the assumptions behind the four-setting birth draw, wealth bands and period survival. The [life templates](LIFE_TEMPLATES.md) document how individual experiences informed the fictional scenes. The [design plan](DESIGN.md) distinguishes the playable neighbourhood from planned relocation and family succession.

## Verify the simulation

Run these commands from the game folder with Node.js 18 or newer.

```sh
node tools/check-engine.cjs
node tools/check-world.cjs
node tools/check-free-life.cjs
```

The checks cover demographic draws and earlier milestone runs, town navigation, age-appropriate activities, yearly time, opportunity prerequisites and endings at the sampled age.
