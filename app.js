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
    focusAfter = null,
    walker = null,
    visiting = null;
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
      Number.isInteger(r.step)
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
      t = TOWNS[id];
    const mark = (place, i) => {
      const pos = coords[id][i];
      return (
        '<button class="pin" data-place="' +
        i +
        '" style="left:' +
        pos[0] +
        '%;top:' +
        pos[1] +
        '%" aria-label="' +
        esc(place) +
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
    const rows = r.age < 3 ? infant : adult;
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
    const interests = Object.entries(r.free?.interests || {}).sort(
      (a, b) => b[1] - a[1]
    );
    const practice = interests.length
      ? '<details class="practice"><summary>Interests developed</summary><dl class="facts">' +
        interests
          .map(
            ([key, count]) =>
              '<div><dt class="interest-fact">' +
              esc(key) +
              '</dt><dd>' +
              esc(count) +
              '</dd></div>'
          )
          .join('') +
        '</dl></details>'
      : '';
    if (r.free?.rested) facts.push(['Rest bonus', 'Ready']);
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
      '</div>' +
      practice +
      '</section><section class="card side-pad"><div class="side-title eyebrow">' +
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

  function ending(r) {
    if (r.age < 6)
      return 'Your life ended before your first days at school. The people who held you remember the time you shared.';
    if (r.age < 18)
      return 'Your life ended during your school years. The journal keeps the small decisions and friendships that belonged to you.';
    if (!r.entries.length)
      return (
        'Your life began in ' +
        TOWNS[r.region].name +
        '. Your journal keeps that first page and the years you lived.'
      );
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
  function memorial(r) {
    const prev = r.entries.at(-1);
    const recap = prev
      ? '<div class="recap"><strong>Last memory</strong> ' +
        esc(prev.outcome) +
        '</div>'
      : '';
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
  }
  function overworld(r) {
    const placeNames = TOWNS[r.region].places.map(esc).join(', ');
    const arrows = { up: '▲', left: '◀', down: '▼', right: '▶' };
    const pad = Object.entries(arrows)
      .map(
        ([dir, arrow]) =>
          '<button type="button" data-dir="' +
          dir +
          '" aria-label="Walk ' +
          dir +
          '">' +
          arrow +
          '</button>'
      )
      .join('');
    return `<section class="world-panel" aria-label="Playable town">
      <div class="world-top"><span class="world-label">${icon('map')} Town streets</span>
      <button class="atlas-toggle" data-map>${icon('map')} Town atlas</button></div>
      <div class="world-screen"><canvas id="overworld" class="world-canvas" width="416" height="256"
        tabindex="0" aria-label="Walk around ${esc(TOWNS[r.region].name)}. Use arrow keys or WASD to move, E to interact."
        aria-describedby="walking-help">Use the Around town buttons to walk to ${placeNames}.</canvas></div>
      <div class="world-controls"><div class="pad" aria-label="Directional controls">${pad}</div>
      <button class="action-key" data-interact><kbd>E</kbd><span id="interaction-label">Look around</span></button>
      <span class="key-hint" id="walking-help">Arrow keys or WASD to move<br>Tap a place to walk there</span></div>
      <p class="world-feedback" id="street-message" role="status" hidden></p></section>`;
  }
  function timeMeter(r) {
    const remaining = FreeLife.remaining(r);
    return `<span class="time-meter" aria-label="${remaining} of 4 time slots left"><span aria-hidden="true" class="time-blocks">${[1, 2, 3, 4].map((n) => `<i class="${n <= remaining ? 'full' : ''}"></i>`).join('')}</span> ${remaining}/4 time</span>`;
  }
  function yearBar(r) {
    return `<section class="year-bar" aria-label="This year"><div class="year-age">${icon('sun')}<strong>Age ${r.age}</strong></div>${timeMeter(r)}
    <button class="primary advance" data-advance>Advance year <span aria-hidden="true">→</span></button></section>`;
  }
  function aroundTown(r) {
    const town = TOWNS[r.region],
      offers = FreeLife.opportunities(r);
    return `<section class="town-directory card"><h2>Around town</h2><p>${r.age < 3 ? 'Your caregiver carries you around town. ' : ''}Walk and talk freely. Each activity uses one of your four time slots for the year.</p>
    <div class="destination-grid">${town.places.map((name, i) => `<button data-walk-place="${i}" class="destination" aria-label="Walk to ${esc(name)}">${icon(symbols[r.region][i])}<span>${esc(name)}</span><span aria-hidden="true">→</span></button>`).join('')}</div>
    ${offers.length ? `<div class="noticeboard"><h3>Optional opportunities</h3>${offers.map((o) => `<button class="notice" data-preview-offer="${esc(o.id)}"><span><b>${esc(o.title)}</b><small>${esc(town.places[o.place])}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>` : ''}</section>`;
  }
  function town(r) {
    const active = r.status === 'active';
    return `<div class="mast"><div class="mast-main"><h1>${esc(TOWNS[r.region].name)}</h1>
    <span class="metadata town-locality">${esc(RESEARCH[r.region].city)}</span></div>${runTag(r)}</div>
    <div class="board"><div class="left">${active ? yearBar(r) + overworld(r) + aroundTown(r) : memorial(r) + map(r)}</div>${sheet(r)}</div>`;
  }
  function streetMessage(text) {
    const message = document.getElementById('street-message');
    if (message) {
      message.hidden = !text;
      message.textContent = text;
    }
  }
  function walkTo(index) {
    if (!walker) return;
    if (DIALOG.open) close();
    if (walker.goPlace(index)) {
      streetMessage('');
      const canvas = document.getElementById('overworld');
      canvas.focus({ preventScroll: true });
      canvas.scrollIntoView({ block: 'nearest' });
    }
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
      '</section><section><h3>Story rules</h3><p>Each run takes place in an imagined present. Towns, people, map locations and decisions are fictional. Walk, talk and read freely. Each year has four time slots for everyday activities or optional opportunities. Only Advance year moves the clock. Age, interests and earlier choices can open follow-up opportunities. The Field guide links the accounts used to design them. Skills, bonds and resources range from 0 to 12. Reaching death closes the run and keeps its journal on this device.</p></section></details>'
    );
  }
  function caseNotes(region) {
    const recorded = new Map(
      OpportunityBook.filter((o) => o.region === region).map((o) => [
        o.caseId,
        o,
      ])
    );
    return `<h3>Stories behind the opportunities</h3>${Array.from(recorded.values(), (o) => `<div class="case-note"><p>${esc(o.evidence)}</p>${sources([[o.sourceName, o.sourceUrl]])}</div>`).join('')}`;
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
      caseNotes(k) +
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
      .map((e) => {
        const account =
          e.opportunityId &&
          OpportunityBook.find((o) => o.id === e.opportunityId);
        const credit = account
          ? sources([[account.sourceName, account.sourceUrl]])
          : '';
        return (
          '<div class="entry"><span class="metadata">Age ' +
          esc(e.age) +
          '</span><b>' +
          esc(e.title) +
          '</b><p>' +
          esc(e.label) +
          '. ' +
          esc(e.outcome) +
          '</p>' +
          credit +
          '</div>'
        );
      })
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
    walker?.dispose();
    walker = null;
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
    if (view === 'town') {
      portrait(state.run);
      if (state.run.status === 'active')
        walker = TownWalk.mount({
          canvas: document.getElementById('overworld'),
          run: state.run,
          lookAround,
          savePosition(position) {
            state.run.walk = position;
            streetMessage('');
            save();
          },
          updatePrompt(label) {
            document.getElementById('interaction-label').textContent = label;
          },
          visit,
          say: streetMessage,
        });
    }
    saveStatus();
  }
  const xbtn =
    '<button data-close class="close" aria-label="Close dialog">' +
    icon('close') +
    '</button>';
  function modal(html, large = false) {
    walker?.stop();
    if (!DIALOG.open) focusAfter = document.activeElement;
    DIALOG.className = large ? 'large' : '';
    document.getElementById('dialog-body').innerHTML = html;
    DIALOG.setAttribute('aria-labelledby', 'dialog-title');
    if (!DIALOG.open) DIALOG.showModal();
    DIALOG.querySelector('[data-close]')?.focus();
  }
  function close() {
    DIALOG.close();
    visiting = null;
    if (focusAfter?.isConnected) focusAfter.focus({ preventScroll: true });
    else document.getElementById('overworld')?.focus({ preventScroll: true });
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
    modal(
      '<div class="modal-head modal-fullhead"><h2 id="dialog-title">' +
        esc(TOWNS[state.run.region].name) +
        '</h2>' +
        xbtn +
        '</div><div class="full-map-area">' +
        map(state.run, true) +
        '<p class="legend">Choose a landmark to see what you can do there.</p></div>',
      true
    );
  }
  function showPlace(index) {
    const r = state.run,
      name = TOWNS[r.region].places[index];
    if (!name) return;
    const items = FreeLife.activities(r, index);
    modalText(
      name,
      `<p>${esc(TOWNS[r.region].name)} · ${esc(RESEARCH[r.region].city)}</p>${items.map((a) => `<p><b>${esc(a.label)}</b> &nbsp;${esc(a.detail)}</p>`).join('')}`,
      `<div class="actions">${walker ? `<button class="btn" data-walk-place="${index}">Walk here</button>` : ''}<button class="ghost" data-map>Back to atlas</button></div>`
    );
  }
  function lookAround() {
    const r = state.run,
      layout = WorldGrid.layout(r.region);
    modalText(
      'Look around',
      `<div class="directory-list"><h3>Places</h3>${TOWNS[r.region].places.map((p, i) => `<button class="destination" data-walk-place="${i}">${icon(symbols[r.region][i])}Walk to ${esc(p)}</button>`).join('')}
    <h3>Neighbours</h3>${layout.npcs.map((n, i) => `<button class="destination" data-walk-npc="${i}">${icon('person')}Talk to ${esc(n.name)}</button>`).join('')}</div>`
    );
  }
  function visit(thing) {
    if (view !== 'town' || DIALOG.open || state.run.status !== 'active') return;
    if (thing.type === 'npc') {
      const neighbour = WorldGrid.layout(state.run.region).npcs[thing.index];
      if (neighbour)
        modalText(
          neighbour.name,
          `<p class="npc-dialogue">“${esc(neighbour.line)}”</p>`,
          `<div class="actions"><button data-close class="btn">Back to town</button></div>`
        );
      return;
    }
    showVisit(thing.index);
  }
  function showVisit(index, feedback = '') {
    const r = state.run,
      name = TOWNS[r.region].places[index];
    if (!name || r.status !== 'active') return;
    visiting = index;
    const left = FreeLife.remaining(r),
      local = FreeLife.opportunities(r, index);
    const activities = FreeLife.activities(r, index)
      .map(
        (a) =>
          `<button class="activity-row" data-activity="${esc(a.id)}" ${left ? '' : 'disabled'}><span><b>${esc(a.label)}</b><small>${esc(a.detail)}</small></span><span class="cost">${esc(a.interest)}<br>1 time</span></button>`
      )
      .join('');
    modal(`<div class="visit-head modal-head"><div><span class="eyebrow">${esc(TOWNS[r.region].name)}</span><h2 id="dialog-title">${esc(name)}</h2></div>${xbtn}</div>
    <canvas id="place-scene" class="place-scene" width="240" height="112" aria-hidden="true"></canvas>
    <div class="visit-body">${feedback ? `<p class="visit-feedback" role="status">${icon('check')}${esc(feedback)}</p>` : ''}<div class="visit-subhead"><h3>Spend time here</h3>${timeMeter(r)}</div>
    ${left ? '' : '<p>Your time is spoken for this year. You can keep exploring or advance the year in town.</p>'}<div class="activity-list">${activities}</div>
    ${local.length ? `<h3>Optional opportunities</h3>${local.map((o) => `<button class="notice" data-read-offer="${esc(o.id)}"><span><b>${esc(o.title)}</b><small>Read the opportunity</small></span><span aria-hidden="true">›</span></button>`).join('')}` : ''}
    <button class="ghost leave" data-close>Back to town</button></div>`);
    DIALOG.classList.add('visit-dialog');
    WorldArt.drawRoom(document.getElementById('place-scene'), r.region, index);
  }
  function opportunity(id, inside = false) {
    const r = state.run;
    const o = FreeLife.opportunities(r, inside ? visiting : undefined).find(
      (x) => x.id === id
    );
    if (!o || (inside && visiting !== o.place)) return;
    const name = TOWNS[r.region].places[o.place];
    const actions = inside
      ? `<button class="btn" data-take="${esc(id)}" ${FreeLife.remaining(r) ? '' : 'disabled'}>${esc(o.actionLabel)} · 1 time</button><button class="ghost" data-later="${esc(id)}">Pass this year</button><button class="ghost" data-back-visit>Back to ${esc(name)}</button>`
      : `<button class="btn" data-walk-place="${o.place}">Walk to ${esc(name)}</button><button class="ghost" data-close>Back to town</button>`;
    modalText(
      o.title,
      `<span class="eyebrow">Optional opportunity · ${esc(name)}</span><p>${esc(o.detail)}</p><div class="case-note"><h3>From the real account</h3><p>${esc(o.evidence)}</p>${sources([[o.sourceName, o.sourceUrl]])}</div>`,
      `<div class="actions">${actions}</div>`
    );
  }
  function spend(action, id) {
    if (!DIALOG.open || visiting === null) return;
    const r = state.run,
      place = visiting;
    if (
      action !== 'activity' &&
      !FreeLife.opportunities(r, place).some((o) => o.id === id)
    )
      return;
    const before = { ...r.stats };
    const done =
      action === 'activity'
        ? FreeLife.doActivity(r, place, id)
        : action === 'take'
          ? FreeLife.take(r, id)
          : FreeLife.dismiss(r, id);
    if (!done) return;
    const gains = Object.keys(statNames)
      .filter((k) => r.stats[k] > before[k])
      .map(
        (k) => '+' + (r.stats[k] - before[k]) + ' ' + statNames[k].toLowerCase()
      );
    const message =
      action === 'later'
        ? 'You passed on this opportunity for the year.'
        : r.entries.at(-1).outcome +
          (gains.length ? ' ' + gains.join(' · ') + '.' : '');
    save();
    render();
    showVisit(place, message);
    say(message);
  }
  function nextYear() {
    if (DIALOG.open || !FreeLife.advance(state.run)) return;
    save();
    render();
    const r = state.run;
    if (r.status === 'complete') {
      document.querySelector('[data-restart]')?.focus({ preventScroll: true });
      say(`Life complete at age ${deathDisplay(r)}.`);
    } else {
      document.querySelector('[data-advance]')?.focus({ preventScroll: true });
      say(`Age ${r.age}. Four time slots are available.`);
    }
  }
  function startNew() {
    const old = state.run;
    state.archive = [
      { ...old, status: old.status === 'active' ? 'retired' : old.status },
      ...state.archive,
    ].slice(0, 30);
    state.run = LifeEngine.createRun(LifeEngine.drawSeed(), old.number + 1);
    FreeLife.ensure(state.run);
    guideRegion = null;
    journalNumber = null;
    save();
    if (DIALOG.open) close();
    go('town');
    render();
    window.scrollTo(0, 0);
    say('A new life begins in ' + TOWNS[state.run.region].name);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.matches('[data-close]')) return close();
    if (b.hasAttribute('data-walk-place'))
      return walkTo(Number(b.dataset.walkPlace));
    if (b.hasAttribute('data-dir') && e.detail === 0)
      return walker?.manual(b.dataset.dir);
    if (b.hasAttribute('data-interact')) return walker?.inspect();
    if (b.hasAttribute('data-walk-npc')) {
      if (DIALOG.open) close();
      return walker?.goNpc(Number(b.dataset.walkNpc));
    }
    if (b.hasAttribute('data-advance')) return nextYear();
    if (b.hasAttribute('data-activity'))
      return spend('activity', b.dataset.activity);
    if (b.hasAttribute('data-preview-offer'))
      return opportunity(b.dataset.previewOffer);
    if (b.hasAttribute('data-read-offer'))
      return opportunity(b.dataset.readOffer, true);
    if (b.hasAttribute('data-take')) return spend('take', b.dataset.take);
    if (b.hasAttribute('data-later')) return spend('later', b.dataset.later);
    if (b.hasAttribute('data-back-visit')) return showVisit(visiting);
    if (b.matches('[data-map]')) return showMap();
    if (b.hasAttribute('data-place')) return showPlace(Number(b.dataset.place));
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
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || view !== 'town')
      return;
    if (DIALOG.open) return;
    walker?.key(e);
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
    if (DIALOG.open) close();
    render();
    window.scrollTo(0, 0);
  });
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE && e.newValue) {
      state = load();
      FreeLife.ensure(state.run);
      if (DIALOG.open) close();
      render();
    }
  });
  state = load();
  FreeLife.ensure(state.run);
  save();
  render();
})();
