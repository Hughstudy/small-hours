'use strict';
const App = (() => {
  const ROOT = document.getElementById('main');
  const DIALOG = document.getElementById('dialog');
  const STORAGE =
    'small-hours-life-v1:' + location.pathname.replace(/(?:index\.html)?$/, '');
  const icons = {
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
    book: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v15"/>',
    guide:
      '<path d="M5 3h12v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM17 6h4v12h-4M7 8h6M7 12h5"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><g fill="currentColor" stroke="none"><circle cx="8" cy="8" r="1.6"/><circle cx="16" cy="8" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="8" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/></g>',
    expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
    family:
      '<circle cx="10" cy="8" r="3.5"/><path d="M3 20v-2a7 7 0 0 1 14 0v2M16 5a3.5 3.5 0 0 1 0 6m3 3c2 1 2 3 2 5"/>',
    person:
      '<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    home: '<path d="m2 11 10-8 10 8M5 10v11h14V10M10 21v-7h4v7"/>',
    school: '<path d="m2 9 10-5 10 5-10 5zm4 3v5q6 4 12 0v-5m3-2v6"/>',
    work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12q9 5 18 0m-10 2h2"/>',
    tree: '<path d="M12 2 5 10h3l-5 6h7v5h4v-5h7l-5-6h3z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M14 9h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3m2-8v2m0 6v2"/>',
    heart:
      '<path d="M20.5 5.5a5 5 0 0 0-8.5 3 5 5 0 0 0-8.5-3c-2 2-2 5 0 8L12 21l8.5-7.5c2-3 2-6 0-8z"/>',
    sprout:
      '<path d="M12 21v-7m0 3C6 17 3 13 3 8c6 0 10 3 9 9Zm0-4c0-6 4-9 9-10 0 6-3 10-9 10Z"/>',
    route:
      '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M5 16v-5q0-3 3-3h3q3 0 3 3v2q0 3 3 3h2V9"/>',
    save: '<path d="M4 3h13l3 3v15H4zM8 3v6h8V3m-8 18v-8h8v8"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    close: '<path d="M5 5l14 14M19 5 5 19"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    leaf: '<path d="M3 20c7-1 8-8 17-15M5 16C1 8 12 3 21 3c0 12-6 18-16 13Z"/>',
  };
  const icon = (id) =>
    '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    (icons[id] || icons.sun) +
    '</svg>';
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c]
    );
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const statNames = { skill: 'Skills', bonds: 'Bonds', funds: 'Resources' };
  const statIcons = { skill: 'sprout', bonds: 'heart', funds: 'coin' };
  const statColors = { skill: '#a5c88a', bonds: '#db9f83', funds: '#e4bd71' };
  const navs = [
    ['town', 'map', 'Town'],
    ['journal', 'book', 'Life journal'],
    ['guide', 'guide', 'Field guide'],
  ];
  const stages = ['Birth', 'School', 'Work', 'Later life', 'Death'];
  const nationality = {
    in: 'Indian',
    cn: 'Chinese',
    eu: 'German',
    us: 'American',
  };
  const coords = {
    in: [
      [22, 63],
      [60, 29],
      [46, 48],
      [82, 49],
    ],
    cn: [
      [24, 46],
      [79, 32],
      [56, 45],
      [34, 66],
    ],
    eu: [
      [32, 42],
      [76, 24],
      [66, 69],
      [39, 65],
    ],
    us: [
      [71, 44],
      [37, 30],
      [25, 58],
      [60, 65],
    ],
  };
  const symbols = {
    in: ['home', 'school', 'work', 'leaf'],
    cn: ['route', 'school', 'work', 'family'],
    eu: ['route', 'school', 'work', 'tree'],
    us: ['route', 'school', 'work', 'book'],
  };
  let state,
    saved = true,
    guideRegion,
    journalNumber,
    view,
    modalReturn = null,
    focusAfter = null;
  function validRun(r) {
    return (
      r &&
      LifeEngine.regions.includes(r.region) &&
      Number.isInteger(r.age) &&
      r.age >= 0 &&
      r.age <= 100 &&
      Number.isInteger(r.lifespan) &&
      r.lifespan >= r.age &&
      r.lifespan <= 100 &&
      typeof r.name === 'string' &&
      typeof r.route === 'string' &&
      Number.isInteger(r.seed) &&
      Number.isInteger(r.number) &&
      Array.isArray(r.entries) &&
      Array.isArray(r.encounters) &&
      r.wealth &&
      r.stats &&
      Object.keys(statNames).every(
        (k) =>
          Number.isInteger(r.stats[k]) &&
          r.stats[k] >= 0 &&
          r.stats[k] <= LifeEngine.MAX_STAT
      ) &&
      ['active', 'complete', 'retired'].includes(r.status) &&
      Number.isInteger(r.step) &&
      (r.status !== 'active' || LifeEngine.current(r))
    );
  }
  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE));
      if (
        stored?.version === 1 &&
        validRun(stored.run) &&
        Array.isArray(stored.archive)
      )
        return { ...stored, archive: stored.archive.filter(validRun) };
    } catch {}
    return {
      version: 1,
      run: LifeEngine.createRun(LifeEngine.drawSeed(), 1),
      archive: [],
    };
  }
  function save() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
      saved = true;
    } catch {
      saved = false;
    }
    saveStatus();
  }
  function saveStatus() {
    document.getElementById('save-state').innerHTML =
      icon(saved ? 'save' : 'book') +
      (saved ? 'Saved on this device' : 'Playing without a local save');
  }
  const say = (s) => (document.getElementById('announce').textContent = s);
  function go(id) {
    if (location.hash !== '#' + id) location.hash = id;
    else render();
  }
  function runTag(r) {
    return (
      '<span class="metadata run-tag">Life ' +
      String(r.number).padStart(3, '0') +
      '</span>'
    );
  }
  function mast(title, r) {
    return (
      '<div class="mast"><div class="mast-main"><h1>' +
      esc(title) +
      '</h1></div>' +
      runTag(r) +
      '</div>'
    );
  }
  function map(r, large = false) {
    const id = r.region,
      t = TOWNS[id],
      chapter = LifeEngine.current(r);
    const mark = (place, i) => {
      const pos = coords[id][i],
        active = chapter?.place === i;
      return (
        '<button class="pin ' +
        (active ? 'active' : '') +
        '" data-place="' +
        i +
        '" style="left:' +
        pos[0] +
        '%;top:' +
        pos[1] +
        '%" aria-label="' +
        esc(place) +
        (active ? ', current location' : '') +
        '">' +
        icon(symbols[id][i]) +
        '<span class="pin-label">' +
        esc(place) +
        '</span></button>'
      );
    };
    return (
      '<section class="map ' +
      (large ? 'largemap' : '') +
      '" aria-label="Town map"><img src="./assets/map-' +
      id +
      '.webp" alt="Illustrated isometric view of ' +
      esc(t.name) +
      ', inspired by ' +
      esc(RESEARCH[id].city) +
      '"><div class="map-head"><span class="mapbadge">' +
      icon('map') +
      ' Town map</span>' +
      (large
        ? ''
        : '<button class="map-tool" data-map aria-label="Expand town map">' +
          icon('expand') +
          '</button>') +
      '</div>' +
      t.places.map(mark).join('') +
      '<div class="map-foot"><div><h2>' +
      esc(t.name) +
      '</h2><p>' +
      icon('pin') +
      esc(RESEARCH[id].city) +
      ' · ' +
      esc(RESEARCH[id].region) +
      '</p></div></div></section>'
    );
  }
  function portrait(r) {
    const canvas = document.getElementById('avatar');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rand = LifeEngine.generator(r.portrait),
      pick = (a) => a[Math.floor(rand() * a.length)];
    const skin = pick([
        '#edb48c',
        '#bf875e',
        '#e2a87c',
        '#a26c4e',
        '#e5c2a0',
        '#c88d65',
      ]),
      hair =
        r.age >= 70
          ? '#c4c1a5'
          : pick(['#433c31', '#544435', '#332f28', '#65533e']),
      shirt = pick(['#cf875c', '#87a992', '#8da7be', '#daa85e']);
    const c = {
      '.': '#506859',
      s: skin,
      h: hair,
      d: '#3d3b30',
      j: shirt,
      l: '#f2dfb7',
      k: '#8c9e80',
      t: '#dab695',
    };
    const infant = [
      '...............',
      '...............',
      '.....hhhhh.....',
      '....hhshhhh....',
      '....sssssss....',
      '....sdssds.....',
      '.....ssss......',
      '....llllllk....',
      '...lljlljjlk...',
      '...llljjjllk...',
      '...lllljlllk...',
      '....klllllk....',
      '.....kkkkk.....',
      '...............',
      '...............',
    ];
    const adult = [
      '...............',
      '.....hhhhh.....',
      '....hhhhhhh....',
      '...hhhhhhhhh...',
      '...hhhsssshh...',
      '....ssdssds....',
      '....sssssss....',
      '.....sssss.....',
      '......sss......',
      '....jjsssj.....',
      '...jjjlljjjj...',
      '..jjjjlljjjjj..',
      '..jjjjlljjjjj..',
      '..ssjjlljjjss..',
      '...............',
    ];
    const rows = r.age < 6 ? infant : adult;
    canvas.width = 15;
    canvas.height = 15;
    rows.forEach((row, y) =>
      [...row].forEach((pixel, x) => {
        ctx.fillStyle = c[pixel];
        ctx.fillRect(x, y, 1, 1);
      })
    );
  }
  function sheet(r) {
    const stats = Object.keys(statNames)
      .map(
        (k) =>
          '<div style="--c:' +
          statColors[k] +
          ';--w:' +
          (r.stats[k] / 12) * 100 +
          '%"><div class="attr-a"><span>' +
          icon(statIcons[k]) +
          statNames[k] +
          '</span><b>' +
          r.stats[k] +
          ' / 12</b></div><div class="meter" aria-hidden="true"><i></i></div></div>'
      )
      .join('');
    const current = stages.indexOf(LifeEngine.phase(r));
    const reached = [0, 6, 18, 60].map((age) => r.age >= age);
    const facts = [
      ['Nationality', nationality[r.region]],
      ['Starting wealth', r.wealth.label],
      ['Learning score', String(r.aptitude)],
    ];
    if (r.route) facts.push(['Chosen path', r.route]);
    return (
      '<aside class="right" aria-label="Character and life path"><section class="card side-pad"><div class="side-title eyebrow">' +
      icon('person') +
      ' Character sheet</div><div class="identity"><canvas class="portrait" id="avatar" aria-label="Pixel portrait of your character"></canvas><div><h2>' +
      esc(r.name) +
      '</h2><p>' +
      esc(LifeEngine.phase(r)) +
      ' · ' +
      (r.status === 'complete' ? 'Age ' + deathDisplay(r) : ageText(r.age)) +
      '</p></div></div><dl class="facts">' +
      facts
        .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>')
        .join('') +
      '</dl></section><section class="card side-pad"><div class="side-title eyebrow">' +
      icon('sprout') +
      ' Life resources</div><div class="attr-list">' +
      stats +
      '</div></section><section class="card side-pad"><div class="side-title eyebrow">' +
      icon('route') +
      ' Life path</div><ol class="path">' +
      stages
        .map(
          (s, i) =>
            '<li class="' +
            (i === current ? 'now' : i < current && reached[i] ? 'past' : '') +
            '"><i></i>' +
            s +
            (i === current ? '<small>Current</small>' : '') +
            '</li>'
        )
        .join('') +
      '</ol></section></aside>'
    );
  }
  function deathDisplay(r) {
    return r.status === 'complete' && r.age === DEMOGRAPHY[r.region].ages.at(-1)
      ? r.age + '+'
      : String(r.age);
  }
  function ageText(age) {
    return age === 0 ? 'Newborn' : 'Age ' + age;
  }
  function deltas(c) {
    return ['skill', 'bonds', 'funds']
      .filter((k) => c[k])
      .map((k) => (c[k] > 0 ? '+' : '') + c[k] + ' ' + statNames[k])
      .join(' · ');
  }
  function ending(r) {
    if (r.age < 6)
      return 'Your life ended before your first days at school. The people who held you remember the time you shared.';
    if (r.age < 18)
      return 'Your life ended during your school years. The journal keeps the small decisions and friendships that belonged to you.';
    const highest = Object.keys(statNames).sort(
      (a, b) => r.stats[b] - r.stats[a]
    )[0];
    return {
      skill:
        'People remember your patient hands and the things you showed them how to do.',
      bonds: 'The neighbours you made time for still tell stories about you.',
      funds:
        'What you set aside helped the people who came after you find their feet.',
    }[highest];
  }
  function story(r) {
    const prev = r.entries.at(-1);
    const recap = prev
      ? '<div class="recap"><strong>Last memory</strong> ' +
        esc(prev.outcome) +
        '</div>'
      : '';
    if (r.status === 'complete')
      return (
        '<article class="story"><div class="story-inner"><div class="story-meta"><span class="eyebrow story-stage">' +
        icon('leaf') +
        ' Life complete</span><span class="age">Age ' +
        deathDisplay(r) +
        '</span></div><h2>Remembering ' +
        esc(r.name) +
        '</h2><p class="story-body">' +
        esc(ending(r)) +
        '</p>' +
        recap +
        '<div class="actions"><button class="primary" data-restart>Begin another life</button><button class="choice" data-journal>Read this life’s journal</button></div></div></article>'
      );
    const chapter = LifeEngine.current(r);
    const choices = chapter.choices
      .map((c, i) => {
        const allowed = LifeEngine.canChoose(r, c);
        const lock = allowed
          ? ''
          : 'Requires ' +
            [
              c.minFunds && r.stats.funds < c.minFunds
                ? c.minFunds + ' resources or 6 bonds'
                : '',
              c.minSkill && r.stats.skill < c.minSkill
                ? c.minSkill + ' skills'
                : '',
            ]
              .filter(Boolean)
              .join(' and ') +
            '. ';
        return (
          '<button class="choice" data-choice="' +
          i +
          '" ' +
          (allowed ? '' : 'disabled') +
          '><span class="key">' +
          (allowed ? i + 1 : icon('lock')) +
          '</span><span class="choice-text"><b>' +
          esc(c.label) +
          '</b><small>' +
          esc(
            lock +
              (c.detail || '') +
              (allowed && c.minFunds && r.stats.funds < c.minFunds
                ? ' Your support network helps with the cost.'
                : '')
          ) +
          '</small></span><span class="change">' +
          esc(deltas(c)) +
          '</span></button>'
        );
      })
      .join('');
    return (
      '<article class="story" aria-labelledby="chapter-title"><div class="story-inner"><div class="story-meta"><span class="eyebrow story-stage">' +
      icon(chapter.encounter ? 'map' : 'book') +
      (chapter.encounter
        ? 'Town encounter'
        : 'Chapter ' +
          String(
            TOWNS[r.region].chapters.findIndex((c) => c.age === chapter.age) + 1
          ).padStart(2, '0') +
          ' &nbsp; / &nbsp; ' +
          esc(chapter.stage)) +
      '</span><span class="age">Age ' +
      r.age +
      '</span></div><h2 id="chapter-title" tabindex="-1">' +
      esc(chapter.title) +
      '</h2><p class="story-body">' +
      esc(LifeEngine.interpolate(chapter.body, r, chapter)) +
      '</p>' +
      recap +
      '<div class="choices">' +
      choices +
      '</div></div></article>'
    );
  }
  function town(r) {
    return (
      mast('Town view', r) +
      '<div class="board"><div class="left">' +
      map(r) +
      story(r) +
      '</div>' +
      sheet(r) +
      '</div>'
    );
  }
  function sources(s) {
    return (
      '<div class="sources">' +
      s
        .map(
          ([label, url]) =>
            '<a target="_blank" rel="noopener noreferrer" href="' +
            esc(url) +
            '">' +
            esc(label) +
            '</a>'
        )
        .join('') +
      '</div>'
    );
  }
  const totalBirths = () =>
    LifeEngine.regions.reduce((a, k) => a + DEMOGRAPHY[k].births, 0);
  function model() {
    const table = LifeEngine.regions
      .map(
        (k) =>
          '<tr><td>' +
          esc(RESEARCH[k].region) +
          '</td><td>' +
          fmt(DEMOGRAPHY[k].births) +
          '</td><td>' +
          ((100 * DEMOGRAPHY[k].births) / totalBirths()).toFixed(2) +
          '%</td></tr>'
      )
      .join('');
    return (
      '<details class="model view-card"><summary>How a life is drawn</summary><section><h3>Birth setting · 2023</h3><p>Each run draws one birth among these four settings. The weights are UN estimates of live births. EU-27 includes its 27 member states. Each board represents one urban neighbourhood. For the story, characters have the nationality of the country where their board is set. Every EU draw plays a German character. The weights measure births by location. Real-world citizenship can differ from birthplace.</p><table class="weights"><thead><tr><th>Setting</th><th>Births</th><th>Run chance</th></tr></thead><tbody>' +
      table +
      '</tbody></table>' +
      sources([
        [
          'UN World Population Prospects 2024',
          'https://population.un.org/wpp/',
        ],
      ]) +
      '</section><section><h3>Family wealth · 2021</h3><p>Each life draws a proxy adult from the local wealth distribution. The bottom 50%, middle 40% and top 10% have different mean net wealth in each country. A band mean supplies the starting resource score. The mapping compresses wealth differences for play. Newborn families and urban households can have different odds from adults nationally.</p>' +
      sources([
        [
          'World Inequality Report, country sheets',
          'https://wid.world/document/world-inequality-report-2022/',
        ],
      ]) +
      '</section><section><h3>Learning and opportunity</h3><p>The learning score uses a shared normal draw with a mean of 100 and a standard deviation of 15. That scale borrows a test-scoring convention. Its use for a newborn is fictional. It affects starting skill points, and every character can build skills through choices. Bonds begin at two for everyone.</p>' +
      sources([
        [
          'Pearson’s score interpretation',
          'https://www.pearsonassessments.com/content/dam/school/global/clinical/us/assets/wisc-v/wisc-v-interpretive-report.pdf',
        ],
      ]) +
      '</section><section><h3>Mortality and the passage of time</h3><p>A survivor count at each age gives the chance a life lasts that long. The game samples a single lifetime from the 2023 period table for the setting, using Germany for the Freiburg-inspired board. It interpolates within an age interval and groups the oldest lives at the last published age. Some lives end before work or school. These rates describe a period and do not forecast the lifespan of a child born today.</p>' +
      sources([
        [
          'UN demographic methods',
          'https://population.un.org/wpp/assets/Files/WPP2024_Methodology-Report_Final.pdf',
        ],
      ]) +
      '</section><section><h3>Story rules</h3><p>Each run takes place in an imagined present. Towns, people, map locations and decisions are fictional. Chapters have fixed milestone ages. Neighbourhood encounters vary by seed. Skills, bonds and resources range from 0 to 12. Decisions can unlock extra choices and a work path. Six bonds can help cover a study route that would otherwise require four resource points. Reaching death closes the run and keeps its journal on this device.</p></section></details>'
    );
  }
  function guide(r) {
    const k = guideRegion || r.region,
      t = TOWNS[k],
      g = RESEARCH[k],
      d = DEMOGRAPHY[k],
      w = WEALTH[k];
    const tabs = LifeEngine.regions
      .map(
        (id) =>
          '<button class="town-tab" data-guide="' +
          id +
          '" aria-pressed="' +
          (id === k) +
          '"><img src="./assets/map-' +
          id +
          '.webp" alt=""><span>' +
          esc(RESEARCH[id].region) +
          '</span></button>'
      )
      .join('');
    return (
      mast('Field guide', r) +
      '<div class="guide-grid">' +
      tabs +
      '</div><div class="guide-detail"><article class="view-card"><span class="eyebrow">' +
      esc(g.city) +
      '</span><h2>' +
      esc(t.name) +
      '</h2><p>' +
      esc(g.landscape) +
      '</p>' +
      [
        ['School', g.school],
        ['Working life', g.work],
        ['Later life', g.later],
      ]
        .map(([h, p]) => '<h3>' + h + '</h3><p>' + esc(p) + '</p>')
        .join('') +
      sources(g.sources) +
      '</article><aside class="view-card"><span class="eyebrow">Setting data</span><h2>' +
      esc(g.region) +
      '</h2><h3>Birth share in the game</h3><p>' +
      fmt(d.births) +
      ' estimated births in 2023 · ' +
      ((100 * d.births) / totalBirths()).toFixed(2) +
      '% of the four-setting draw.</p><h3>Life expectancy at birth</h3><p>' +
      Number(d.expectancy).toFixed(1) +
      ' years · ' +
      esc(d.mortalityGeography) +
      ', 2023 period estimate.</p><h3>Starting wealth bands</h3><p>Mean net wealth per adult in ' +
      esc(w.area) +
      ', rounded 2021 purchasing-power euros.</p><table class="weights"><thead><tr><th>Rank</th><th>Band mean</th></tr></thead><tbody>' +
      w.bands
        .map(
          (b) =>
            '<tr><td>' +
            esc(b.label) +
            '</td><td>€' +
            fmt(b.meanPppEuro) +
            '</td></tr>'
        )
        .join('') +
      '</tbody></table>' +
      sources([
        ['UN population data', 'https://population.un.org/wpp/'],
        ['Wealth country sheet', w.source],
      ]) +
      '</aside></div>' +
      model()
    );
  }
  function journal(r) {
    const all = [r, ...state.archive];
    const sel = all.find((x) => x.number === journalNumber) || r;
    const birth =
      '<div class="entry"><span class="metadata">Age 0</span><b>Born in ' +
      esc(TOWNS[sel.region].name) +
      '</b><p>' +
      esc(sel.name) +
      ' began life in ' +
      esc(RESEARCH[sel.region].city) +
      '.</p></div>';
    const entries = sel.entries
      .map(
        (e) =>
          '<div class="entry"><span class="metadata">Age ' +
          esc(e.age) +
          '</span><b>' +
          esc(e.title) +
          '</b><p>' +
          esc(e.label) +
          '. ' +
          esc(e.outcome) +
          '</p></div>'
      )
      .join('');
    const end =
      sel.status === 'complete'
        ? '<div class="entry"><span class="metadata">Age ' +
          deathDisplay(sel) +
          '</span><b>End of life</b><p>' +
          esc(ending(sel)) +
          '</p></div>'
        : '';
    return (
      mast('Life journal', r) +
      '<div class="journal-grid"><article class="view-card"><span class="eyebrow">Life ' +
      String(sel.number).padStart(3, '0') +
      '</span><h2>' +
      esc(sel.name) +
      '</h2>' +
      birth +
      entries +
      end +
      '</article><aside class="view-card"><span class="eyebrow">On this device</span><h2>Your lives</h2>' +
      all
        .map(
          (l) =>
            '<button class="archive-row" data-record="' +
            l.number +
            '" aria-pressed="' +
            (l.number === sel.number) +
            '"><b>' +
            esc(l.name) +
            '</b><small>' +
            esc(TOWNS[l.region].name) +
            ' · Age ' +
            deathDisplay(l) +
            ' · ' +
            {
              active: 'In progress',
              complete: 'Completed',
              retired: 'Left unfinished',
            }[l.status] +
            '</small></button>'
        )
        .join('') +
      '<p class="archive-desc">The latest 30 earlier lives are kept here.</p></aside></div>'
    );
  }
  function render() {
    const page = location.hash.slice(1);
    view = navs.some((x) => x[0] === page) ? page : 'town';
    document.getElementById('navigation').innerHTML = navs
      .map(
        ([id, sym, label]) =>
          '<a class="navlink" href="#' +
          id +
          '" ' +
          (id === view ? 'aria-current="page"' : '') +
          '>' +
          icon(sym) +
          label +
          '</a>'
      )
      .join('');
    document.getElementById('new-life').innerHTML = icon('dice') + ' New life';
    ROOT.innerHTML = { guide, journal, town }[view](state.run);
    if (view === 'town') portrait(state.run);
    saveStatus();
  }
  const xbtn =
    '<button data-close class="close" aria-label="Close dialog">' +
    icon('close') +
    '</button>';
  function modal(html, large = false) {
    if (!DIALOG.open) focusAfter = document.activeElement;
    DIALOG.className = large ? 'large' : '';
    document.getElementById('dialog-body').innerHTML = html;
    DIALOG.setAttribute('aria-labelledby', 'dialog-title');
    if (!DIALOG.open) DIALOG.showModal();
    DIALOG.querySelector('[data-close]')?.focus();
  }
  function close() {
    DIALOG.close();
    modalReturn = null;
    if (focusAfter?.isConnected) focusAfter.focus();
  }
  function modalText(title, body, actions = '') {
    modal(
      '<div class="modalpad"><div class="modal-head"><h2 id="dialog-title">' +
        esc(title) +
        '</h2>' +
        xbtn +
        '</div>' +
        body +
        actions +
        '</div>'
    );
  }
  function showMap() {
    modalReturn = 'map';
    modal(
      '<div class="modal-head modal-fullhead"><h2 id="dialog-title">' +
        esc(TOWNS[state.run.region].name) +
        '</h2>' +
        xbtn +
        '</div><div class="full-map-area">' +
        map(state.run, true) +
        '<p class="legend">Choose a landmark to see its life chapters.</p></div>',
      true
    );
  }
  function showPlace(i) {
    const r = state.run,
      t = TOWNS[r.region],
      loc = t.places[i];
    if (!loc) return;
    const stops = t.chapters.filter((c) => c.place === i);
    modalText(
      loc,
      '<p>' +
        esc(t.name) +
        ' · ' +
        esc(RESEARCH[r.region].city) +
        '</p><div class="entry"><span class="metadata">Life chapters here</span>' +
        stops
          .map(
            (c) =>
              '<p><b>' +
              esc(c.title) +
              '</b>Age ' +
              c.age +
              ' · ' +
              esc(c.stage) +
              '</p>'
          )
          .join('') +
        '</div>',
      modalReturn
        ? '<div class="actions"><button class="ghost" data-map>Back to map</button></div>'
        : ''
    );
  }
  function startNew() {
    const old = state.run;
    state.archive = [
      { ...old, status: old.status === 'active' ? 'retired' : old.status },
      ...state.archive,
    ].slice(0, 30);
    state.run = LifeEngine.createRun(LifeEngine.drawSeed(), old.number + 1);
    guideRegion = null;
    journalNumber = null;
    save();
    if (DIALOG.open) close();
    go('town');
    render();
    window.scrollTo(0, 0);
    say('A new life begins in ' + TOWNS[state.run.region].name);
  }
  function act(index) {
    if (!LifeEngine.choose(state.run, index)) return;
    save();
    render();
    const h = document.getElementById('chapter-title');
    if (h) h.focus({ preventScroll: true });
    const storyEl = document.querySelector('.story');
    if (
      storyEl &&
      (storyEl.getBoundingClientRect().top < 0 ||
        storyEl.getBoundingClientRect().top > innerHeight - 60)
    )
      storyEl.scrollIntoView({ block: 'start' });
    say(
      state.run.status === 'complete'
        ? 'Life complete at age ' + state.run.age
        : 'Age ' + state.run.age + '. ' + LifeEngine.current(state.run).title
    );
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.matches('[data-close]')) return close();
    if (b.matches('[data-map]')) return showMap();
    if (b.hasAttribute('data-place')) return showPlace(Number(b.dataset.place));
    if (b.hasAttribute('data-choice')) return act(Number(b.dataset.choice));
    if (b.hasAttribute('data-guide')) {
      guideRegion = b.dataset.guide;
      render();
      ROOT.querySelector('[data-guide="' + guideRegion + '"]')?.focus({
        preventScroll: true,
      });
    }
    if (b.hasAttribute('data-record')) {
      journalNumber = Number(b.dataset.record);
      render();
      ROOT.querySelector('[data-record="' + journalNumber + '"]')?.focus({
        preventScroll: true,
      });
    }
    if (b.hasAttribute('data-journal')) {
      journalNumber = state.run.number;
      go('journal');
    }
    if (b.hasAttribute('data-confirm')) return startNew();
    if (b.id === 'new-life' || b.hasAttribute('data-restart')) {
      if (state.run.status === 'complete') return startNew();
      modalText(
        'Begin another life?',
        '<p>This run will close at age ' +
          state.run.age +
          '. Its memories will stay in the life journal. Your next birthplace and circumstances will be drawn again.</p>',
        '<div class="actions"><button class="btn" data-confirm>Begin new life</button><button class="ghost" data-close>Keep playing</button></div>'
      );
    }
  });
  document.addEventListener('keydown', (e) => {
    if (
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      DIALOG.open ||
      view !== 'town'
    )
      return;
    if (/^[1-3]$/.test(e.key)) {
      e.preventDefault();
      act(Number(e.key) - 1);
    }
  });
  DIALOG.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  DIALOG.addEventListener('click', (e) => {
    if (e.target === DIALOG) {
      const r = DIALOG.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        close();
    }
  });
  window.addEventListener('hashchange', () => {
    render();
    window.scrollTo(0, 0);
  });
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE && e.newValue) {
      state = load();
      if (DIALOG.open) close();
      render();
    }
  });
  state = load();
  save();
  render();
})();
