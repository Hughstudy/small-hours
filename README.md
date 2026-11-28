# Small Hours

Play one life in a walkable pixel-art neighbourhood inspired by Suzhou, Pune, Freiburg or Pittsburgh. Every new life draws a birth setting, a family wealth band, five starting capabilities and a lifetime. Each town has twelve places to visit, and the ones you can enter depend on your age. School, exams, work, marriage and a pension arrive at the ages each country sets for them. What you do with the rest of your time changes what you are able to do next. Your journal keeps the memories you actually made.

## How to play

- Use the arrow keys, WASD or the on-screen direction pad to walk. Click or tap a path to walk there. Tap a building or neighbour to approach and interact. At a doorway or beside a neighbour, press **E** or use the on-screen interaction button. The town is larger than the screen, and the view follows you.
- **Around town** lists the twelve places: home, school, workshop, a community place, a restaurant, a market, a shopping building, a clinic, a park, offices, a college and somewhere to spend an evening. A lock shows the age at which a place opens. A newborn cannot go to school, a six-year-old can visit the workshop table, and the offices and the college wait for the teenage years. The **Town atlas** shows the whole town.
- Each year has **four time slots**. A baby’s first years, kindergarten, school, a job and a small child each take a fixed share. An activity or an optional opportunity uses one of the slots that are left. Walking, talking and reading are free. Time you leave free becomes rest.
- **Capabilities** run from 0 to 100: Health, Intelligence, Craft, Social and Happiness. Each activity shows what it will change before you choose it. Gains get smaller near the top, and anything above 60 slips back a little each year unless you keep it up.
- Capabilities decide outcomes. An exam result combines Intelligence with how much you studied during that school stage, and the result decides which schools and colleges will take you. Jobs ask for a qualification, a field, working years or a level of Craft, Social or Intelligence, and promotion comes faster to people who are strong where the job leans. Some events turn on a capability. Good Health can add late years to a life, and very poor Health can end one early.
- **Money** is shown in local currency. A child draws on a family budget set by the wealth band. Adults earn wages, pay tax, housing and food, and save part of what is left. Meals out, shopping, tutoring, clinic visits, a wedding and a home all cost money. Fees you cannot cover become a student loan.
- Choose **Advance year** whenever you are ready. Notable years open a report: an exam result, a promotion, a birth. At a **crossroads** you choose the next school, a field of training or work, and choices you do not yet qualify for show what they need. At the end of the character’s last year, advancing closes the life and its journal. You can also choose **New life** during play to archive an unfinished run.
- Workplaces list the jobs you qualify for. The school and the college list courses, including evening routes for adults. Home is where you move out, buy a home, marry, plan for a child and retire.
- Later life has its own rules. The pension starts at the pension age. A salaried post ends there in the Chinese, Indian and German towns and can be kept in the American one. After it, heavy work stops, new work is part-time and light, any work lasts only while Health holds, and study carries on through the evening and open routes. Nobody is taken on from 75, and a home loan has to be repaid by 75.
- Nineteen source-linked opportunities still appear around the first four places. Seven build on earlier encounters. For example, a pupil in Rivermill who meets a study partner can later host a tutoring hour with that friend.

Open **Life journal** to revisit your decisions and **Field guide** for the towns, each country’s life course, data and sources. The current run and up to 30 earlier runs are stored in this browser under the game’s path. A save from an earlier version resumes at its saved age with its character, history and journal. Its old skills, bonds and resources become starting capabilities and savings, and its schooling is assumed to have followed the compulsory years. Clearing the browser’s site data removes its local journals.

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
| `index.html`, `style.css`, `handheld.css`, `app.js` | Controls, town and room views, year reports, decisions, field guide, journal and local saves |
| `world-model.js`, `world-art.js`, `world-walk.js` | Town layouts with twelve places, routes, pixel-art buildings and interiors, the scrolling view and movement |
| `engine.js`, `demography.js`, `wealth.js` | Seeded birth, wealth, learning and survival draws, plus support for earlier milestone runs |
| `life-course.js` | Each setting’s school system, exams, legal ages, currency, places, jobs and household costs |
| `life-activities.js` | Everyday activities by place and age, and the deck of life events |
| `free-life.js` | The yearly simulation: fixed and free time, capabilities, study, exams, work, money, family, events and the end of a life |
| `opportunities.js` | Nineteen optional scenes adapted from twelve published accounts, with source notes and links |
| `stories.js`, `research.js` | Town names, historical milestone text, and town-specific evidence and sources |
| `assets/` | Illustrated town views, mark, local fonts and licences |

The [setting notes](SETTING.md) explain the birth draw, wealth bands, period survival, each setting’s life course and which numbers are game rules. The [life templates](LIFE_TEMPLATES.md) document how individual experiences informed the fictional scenes. The [design plan](DESIGN.md) distinguishes the playable neighbourhood from planned relocation and family succession.

## Verify the simulation

Run these commands from the game folder with Node.js 18 or newer.

```sh
node tools/check-engine.cjs
node tools/check-world.cjs
node tools/check-free-life.cjs
```

The checks cover the demographic draws and earlier milestone runs, town navigation across twelve places, and the life rules: which doors open at which age in each setting, compulsory schooling, exam results that follow ability and effort, job requirements, family, retirement and later working life, old saves, opportunity prerequisites, every life event, and several hundred whole lives played to their end.
