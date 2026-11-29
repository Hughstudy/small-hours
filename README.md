# Small Hours

Play one life in a small 8-bit town inspired by Suzhou, Pune, Freiburg or Pittsburgh. Every new life draws a birth setting, a family wealth band, five starting capabilities and a lifetime, and generates a fresh town and cast: a different street plan, a family with that country's household patterns, neighbours with their own traits and habits, and children your age who grow up beside you. School, exams, work, marriage and a pension arrive at the ages each country sets for them. What you do with your time changes what you are able to do next, and the people of the town remember what you did together.

## How to play

- **Walk** with the arrow keys or WASD, or the on-screen pad. Hold Shift or X to run. Tapping a direction you are not facing turns you on the spot. Tap the screen to walk somewhere; tap a person, a sign or a building to walk there and use it.
- **Talk and use things** with Z, E or Enter (the A button). Walk into a door to go inside, and step off the doormat to leave. X goes back in menus. Escape or M (START) opens the menu: Me, People, Life path, Town map, Journal, End the year, Field guide and New life.
- **Places.** Each town has twelve: home, school, a workshop, a community place, an eatery, a market, a shopping building, a clinic, a park, offices, a college and somewhere to spend an evening. Talk to the person who runs a place to spend time, work, study, make life decisions or read its notices. A newborn is carried by a caregiver. A locked door says the age at which it opens.
- **Time.** Each year has four time slots. Babies, school, a job and a small child take a fixed share. An activity or a scene marked "1 slot" uses one of the rest, and time you leave free becomes rest. As you spend it the town moves through its seasons, each in its own colours and weather: monsoon rain in Pune, snow in Freiburg and Pittsburgh. Sleep in your bed at home, or choose End the year, to turn the year.
- **Capabilities** run from 0 to 100: Health, Intelligence, Craft, Social and Happiness. Choices show what they change, gains shrink near the top, and anything above 60 slips back unless you keep it up. They decide exam results, which schools, courses and jobs will take you, promotions, how many scenes turn out, and late in life how long you live.
- **People.** Talking to someone for the first time in a year brings you a little closer, and spending time where friends are brings you closer still. Five hearts measure each friendship, and the People menu shows everyone you know with what you shared. A person with a "!" has a scene waiting: a best friend's secret base, a rival's race, a grandparent's lesson, a first love, a mentor's test, a funeral or a farewell. Arcs run for a whole life. Everyone ages with you; they marry, have children, move to the city, come back, retire from their shops and die by the country's life table. Each year opens with the town's news.
- **Festivals.** Each town keeps three: Spring Festival, Dragon Boat and Mid-Autumn; Holi, Ganeshotsav and Diwali; Fasnet, the wine festival and the Christmas market; the Fourth of July, Halloween and the winter lights. In its season the streets are dressed and anyone in town can bring you along.
- **Money** is shown in local currency. A child draws on a family budget set by the wealth band. Adults earn wages, pay tax, housing and food, and save part of what is left. Fees you cannot cover become a student loan.
- **The end.** When the character's last year ends, the town remembers them: a title for the life, the three people closest to them, the keepsakes they kept and the lanterns the town lit. The journal keeps every year.

Nineteen source-linked opportunities still appear on the noticeboards of the first four places, adapted from published accounts. The **Life journal** and **Field guide** pages keep the decisions, sources and each country's life course. The current run and up to 30 earlier runs are stored in this browser under the game's path. A save from an earlier version resumes at its saved age; its town and people are generated when it loads.

## Play locally

Open `index.html` in a modern browser, or start the local preview from the project root with Python 3.

```sh
python3 tools/preview.py
```

Visit [the local game](http://127.0.0.1:8765/small-hours/). This address matches the original preview so earlier journals can be found in the same browser. Refresh after editing. Restart the preview after adding a new file, because it links the files that exist when it starts. Press Ctrl+C in the terminal to stop the server.

## GitHub Pages

For branch deployment, choose **Deploy from a branch**, **main** and **/ (root)** in **Settings → Pages**. Publish the files from the project root, including `.nojekyll`. Game assets use relative paths, the three views use URL fragments, and the site runs as static HTML, CSS and JavaScript. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Research and source layout

| File | Role |
| --- | --- |
| `index.html`, `style.css`, `handheld.css`, `app.js` | The handheld screen and controls, the life journal and field guide pages, and local saves |
| `game.js` | The game screen: movement, doors and rooms, the text box, menus, place menus, the turn of the year and the memorial |
| `town-gen.js` | A small town generated from each run's seed: streets, the twelve places, houses, regional water and the rooms behind every door |
| `pixel-art.js`, `pixel-font.js` | Original 8-bit tiles, buildings, furniture, people, seasons and weather, and the bitmap font, all drawn in code |
| `townsfolk.js` | Each life's cast: families, households, hosts, ageing, deaths by the life table, marriages, births, moves, friendship, memories, news and the epitaph |
| `storylets.js` | Scenes cast from the town, regional festivals, funerals and farewells |
| `engine.js`, `demography.js`, `wealth.js` | Seeded birth, wealth, learning and survival draws, plus support for earlier milestone runs |
| `life-course.js` | Each setting's school system, exams, legal ages, currency, places, jobs and household costs |
| `life-activities.js` | Everyday activities by place and age, and the deck of life events |
| `free-life.js` | The yearly simulation: fixed and free time, capabilities, study, exams, work, money, family, events and the end of a life |
| `opportunities.js` | Nineteen optional scenes adapted from twelve published accounts, with source notes and links |
| `stories.js`, `research.js` | Town names, historical milestone text, and town-specific evidence and sources |
| `assets/` | Illustrated maps for the field guide, the mark, local fonts and licences |

The [setting notes](SETTING.md) explain the birth draw, wealth bands, period survival, each setting’s life course and which numbers are game rules. The [life templates](LIFE_TEMPLATES.md) document how individual experiences informed the fictional scenes. The [design plan](DESIGN.md) distinguishes the playable neighbourhood from planned relocation and family succession.

## Verify the simulation

Run these commands from the game folder with Node.js 18 or newer.

```sh
node tools/check-engine.cjs
node tools/check-world.cjs
node tools/check-free-life.cjs
node tools/check-town.cjs
```

The checks cover the demographic draws and earlier milestone runs; 240 generated towns, each with twelve reachable doors, connected ground and rooms that lead back out; the townsfolk and scenes over whole lives; and the life rules: which doors open at which age in each setting, compulsory schooling, exam results that follow ability and effort, job requirements, family, retirement and later working life, old saves, opportunity prerequisites, every life event, and several hundred whole lives played to their end.
