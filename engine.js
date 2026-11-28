'use strict';

const LifeEngine = (() => {
  const MAX_STAT = 12;
  const bound = (n) => Math.min(MAX_STAT, Math.max(0, n));
  const regions = ['cn', 'in', 'eu', 'us'];
  const resourceEvents = [
    {
      title: 'A spare key',
      body: 'A neighbour at {place} asks you to keep a spare key. The arrangement soon works both ways.',
      choices: [
        {
          label: 'Make time for each other',
          detail: 'Take turns helping with errands.',
          bonds: 2,
          skill: 0,
          funds: 0,
          outcome: 'The spare key became an excuse to stop for tea.',
        },
        {
          label: 'Organise a key list',
          detail: 'Keep a careful record for the whole building.',
          bonds: 1,
          skill: 1,
          funds: 0,
          outcome: 'Neighbours started trusting you with the little things.',
        },
      ],
    },
    {
      title: 'The long way round',
      body: 'Repairs have closed the usual crossing near {place}. Tomorrow, everyone will have to find another way.',
      choices: [
        {
          label: 'Walk the new route together',
          detail: 'Share the extra time with a neighbour.',
          bonds: 2,
          skill: 0,
          funds: 0,
          outcome:
            'The long walk gave a quiet acquaintance time to become a friend.',
        },
        {
          label: 'Draw a shortcut map',
          detail: 'Test side streets before the morning rush.',
          bonds: 0,
          skill: 2,
          funds: 0,
          outcome:
            'Your hand-drawn map found its way onto three different noticeboards.',
        },
      ],
    },
    {
      title: 'A table by the window',
      body: 'Someone at {place} is clearing a room. A well-used table will go to whoever can collect it by dusk.',
      choices: [
        {
          label: 'Repair the table',
          detail: 'Learn to fix the loose leg yourself.',
          bonds: 0,
          skill: 2,
          funds: 0,
          outcome:
            'The wobble was gone by supper. You kept the little wedge as a reminder.',
        },
        {
          label: 'Ask a neighbour to help',
          detail: 'Share the table and the work of moving it.',
          bonds: 2,
          skill: 0,
          funds: 0,
          outcome: 'There was room for one more at the table from then on.',
        },
      ],
    },
  ];
  function generator(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let n = Math.imul(state ^ (state >>> 15), 1 | state);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }
  function regionDraw(random) {
    let point =
      random() * regions.reduce((sum, id) => sum + DEMOGRAPHY[id].births, 0);
    for (const id of regions) {
      point -= DEMOGRAPHY[id].births;
      if (point < 0) return id;
    }
    return regions[regions.length - 1];
  }
  function deathAge(data, random) {
    const { ages, survivors } = data;
    const target = random() * survivors[0];
    for (let i = 1; i < ages.length; i++) {
      if (target >= survivors[i] && survivors[i - 1] > survivors[i]) {
        const part =
          (survivors[i - 1] - target) / (survivors[i - 1] - survivors[i]);
        return Math.floor(ages[i - 1] + part * (ages[i] - ages[i - 1]));
      }
    }
    // The open final age group is shown at its lower bound.
    return ages[ages.length - 1];
  }
  function drawSeed() {
    const n = new Uint32Array(1);
    globalThis.crypto.getRandomValues(n);
    return n[0];
  }
  function drawWealth(region, random) {
    const bands = WEALTH[region].bands;
    let threshold = random();
    const band =
      bands.find((item) => (threshold -= item.probability) < 0) ||
      bands[bands.length - 1];
    const funds = Math.min(
      9,
      1 + Math.floor(Math.log2(1 + Math.max(0, band.meanPppEuro) / 4000))
    );
    return { label: band.label, meanPppEuro: band.meanPppEuro, funds };
  }
  function createRun(seed, number) {
    const random = generator(seed);
    const region = regionDraw(random);
    const town = TOWNS[region];
    const name = town.names[Math.floor(random() * town.names.length)];
    const wealth = drawWealth(region, random);
    const z =
      Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    const aptitude = Math.round(100 + 15 * z);
    const skill = bound(3 + Math.round(z));
    const lifespan = deathAge(DEMOGRAPHY[region], random);
    const encounters = [];
    const options = resourceEvents.map((_, i) => i);
    for (const age of [10, 33, 70]) {
      if (random() < 0.48 && options.length) {
        const at = Math.floor(random() * options.length);
        encounters.push({
          age,
          place: Math.floor(random() * 4),
          id: options.splice(at, 1)[0],
        });
      }
    }
    return {
      seed,
      number,
      region,
      name,
      wealth,
      aptitude,
      lifespan,
      encounters,
      portrait: Math.floor(random() * 0xffffff),
      step: 0,
      age: 0,
      status: 'active',
      route: '',
      stats: { skill, bonds: 2, funds: wealth.funds },
      entries: [],
    };
  }
  function itinerary(run) {
    const stops = TOWNS[run.region].chapters.slice();
    for (const extra of run.encounters) {
      const base = resourceEvents[extra.id];
      stops.push({
        ...base,
        age: extra.age,
        stage: 'Town encounter',
        place: extra.place,
        encounter: true,
      });
    }
    return stops.sort((a, b) => a.age - b.age);
  }
  function current(run) {
    if (run.status !== 'active') return null;
    const stop = itinerary(run)[run.step];
    if (!stop) return null;
    return {
      ...stop,
      choices: stop.choices.filter(
        (c) => !c.onlyRoute || c.onlyRoute === run.route
      ),
    };
  }
  function canChoose(run, choice) {
    const hasResources =
      run.stats.funds >= (choice.minFunds || 0) ||
      (choice.minFunds && run.stats.bonds >= 6);
    return hasResources && run.stats.skill >= (choice.minSkill || 0);
  }
  function interpolate(str, run, chapter) {
    return str
      .replaceAll('{route}', run.route || 'your work')
      .replaceAll('{place}', TOWNS[run.region].places[chapter.place]);
  }
  function choose(run, index) {
    const chapter = current(run);
    const choice = chapter?.choices[index];
    if (!choice || !canChoose(run, choice)) return false;
    for (const stat of ['skill', 'bonds', 'funds'])
      run.stats[stat] = bound(run.stats[stat] + (choice[stat] || 0));
    if (choice.route) run.route = choice.route;
    run.entries.push({
      age: chapter.age,
      title: chapter.title,
      label: choice.label,
      outcome: interpolate(choice.outcome, run, chapter),
    });
    run.step++;
    const next = itinerary(run)[run.step];
    if (!next || next.age > run.lifespan) {
      run.status = 'complete';
      run.age = run.lifespan;
    } else {
      run.age = next.age;
    }
    return true;
  }
  function phase(run) {
    if (run.status === 'complete') return 'Death';
    if (run.age < 6) return 'Birth';
    if (run.age < 18) return 'School';
    if (run.age < 60) return 'Work';
    return 'Later life';
  }
  return {
    MAX_STAT,
    regions,
    createRun,
    choose,
    phase,
    canChoose,
    itinerary,
    current,
    interpolate,
    drawSeed,
    deathAge,
    generator,
  };
})();
