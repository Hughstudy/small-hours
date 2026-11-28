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
    pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
    family:
      '<circle cx="10" cy="8" r="3.5"/><path d="M3 20v-2a7 7 0 0 1 14 0v2M16 5a3.5 3.5 0 0 1 0 6m3 3c2 1 2 3 2 5"/>',
    person:
      '<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    home: '<path d="m2 11 10-8 10 8M5 10v11h14V10M10 21v-7h4v7"/>',
    school: '<path d="m2 9 10-5 10 5-10 5zm4 3v5q6 4 12 0v-5m3-2v6"/>',
    work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12q9 5 18 0m-10 2h2"/>',
    tool: '<path d="M14.5 5.5a4 4 0 0 0-5.3 5.3L3 17l4 4 6.2-6.2a4 4 0 0 0 5.3-5.3l-2.7 2.7-2.3-.7-.7-2.3z"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0ZM8 20h8M9 7c0-2 2-2 2-4m3 4c0-2 2-2 2-4"/>',
    basket:
      '<path d="M3 10h18l-2 10H5zM8 10l4-6 4 6M9 14v3m3-3v3m3-3v3"/>',
    bag: '<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>',
    cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    office:
      '<path d="M5 21V4h10v17M15 9h4v12M3 21h18M8 8h1m3 0h1M8 12h1m3 0h1M8 16h1m3 0h1"/>',
    cap: '<path d="M4 20h16M6 20V10m4 10V10m4 10V10m4 10V10M3 10l9-6 9 6z"/>',
    note: '<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
    tree: '<path d="M12 2 5 10h3l-5 6h7v5h4v-5h7l-5-6h3z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M14 9h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3m2-8v2m0 6v2"/>',
    pulse: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1 2 1 2.5h6c0-.5 0-1.5 1-2.5A6 6 0 0 0 12 3Z"/>',
    smile:
      '<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4 8 0M9 9.5v.5m6-.5v.5"/>',
    sprout:
      '<path d="M12 21v-7m0 3C6 17 3 13 3 8c6 0 10 3 9 9Zm0-4c0-6 4-9 9-10 0 6-3 10-9 10Z"/>',
    route:
      '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M5 16v-5q0-3 3-3h3q3 0 3 3v2q0 3 3 3h2V9"/>',
    star: '<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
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
  const attrMeta = {
    health: { icon: 'pulse', color: '#d98c7a' },
    smarts: { icon: 'bulb', color: '#8fb4d6' },
    skill: { icon: 'tool', color: '#c9a15f' },
    social: { icon: 'family', color: '#9cc487' },
    mood: { icon: 'smile', color: '#eec65b' },
  };
  const kindIcons = {
    home: 'home',
    school: 'school',
    work: 'tool',
    community: 'family',
    eatery: 'bowl',
    market: 'basket',
    mall: 'bag',
    clinic: 'cross',
    park: 'tree',
    office: 'office',
    college: 'cap',
    leisure: 'note',
  };
  const noteIcons = {
    school: 'school',
    work: 'work',
    money: 'coin',
    home: 'home',
    health: 'pulse',
    course: 'route',
    rest: 'sun',
  };
  const navs = [
    ['town', 'map', 'Town'],
    ['journal', 'book', 'Life journal'],
    ['guide', 'guide', 'Field guide'],
  ];
  const nationality = {
    in: 'Indian',
    cn: 'Chinese',
    eu: 'German',
    us: 'American',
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
      r.lifespan >= 0 &&
      r.lifespan <= 100 &&
      typeof r.name === 'string' &&
      typeof r.route === 'string' &&
      Number.isInteger(r.seed) &&
      Number.isInteger(r.number) &&
      Array.isArray(r.entries) &&
      Array.isArray(r.encounters) &&
      r.wealth &&
      r.stats &&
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
  const placesOf = (region) => LifeCourse.places(region);
  const placeName = (r, index) => placesOf(r.region)[index]?.name || '';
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
  function map(r) {
    const id = r.region,
      t = TOWNS[id];
    return (
      '<section class="map" aria-label="Town illustration"><img src="./assets/map-' +
      id +
      '.webp" alt="Illustrated isometric view of ' +
      esc(t.name) +
      ', inspired by ' +
      esc(RESEARCH[id].city) +
      '"><div class="map-foot"><div><h2>' +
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

  // Small coloured tags for what a choice changes.
  function chips(fx, money, r) {
    const names = LifeCourse.attrNames;
    const parts = LifeCourse.attrs
      .filter((attr) => fx && fx[attr])
      .map(
        (attr) =>
          '<span class="chip ' +
          (fx[attr] > 0 ? 'up' : 'down') +
          '">' +
          (fx[attr] > 0 ? '+' : '−') +
          Math.abs(fx[attr]) +
          ' ' +
          names[attr] +
          '</span>'
      );
    if (money)
      parts.push(
        '<span class="chip ' +
          (money > 0 ? 'up' : 'down') +
          '">' +
          (money > 0 ? '+' : '') +
          esc(FreeLife.money(r, money)) +
          '</span>'
      );
    return parts.length ? '<span class="chips">' + parts.join('') + '</span>' : '';
  }

  function sheet(r) {
    const info = FreeLife.sheet(r);
    const names = LifeCourse.attrNames;
    const uses = {
      health: 'Illness, recovery and how long a late life lasts',
      smarts: 'Exam results, study places and office work',
      skill: 'Trades, kitchens, repairs and a business of your own',
      social: 'Friends, partners, service jobs and help in a crisis',
      mood: 'Burnout, exam nerves and health',
    };
    const meters = LifeCourse.attrs
      .map(
        (k) =>
          '<div title="' +
          uses[k] +
          '" style="--c:' +
          attrMeta[k].color +
          ';--w:' +
          info.attrs[k] +
          '%"><div class="attr-a"><span>' +
          icon(attrMeta[k].icon) +
          names[k] +
          '</span><b>' +
          info.attrs[k] +
          '</b></div><div class="meter" aria-hidden="true"><i></i></div></div>'
      )
      .join('');
    const facts = [
      ['Nationality', nationality[r.region]],
      ['Family wealth', r.wealth.label],
      ...info.facts,
    ];
    if (r.route) facts.push(['Earlier path', r.route]);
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
    const course = FreeLife.course(r);
    const step = (item) =>
      '<li class="' +
      item.state +
      '"><i></i><span class="course-age">' +
      esc(item.age) +
      '</span><span>' +
      esc(item.text) +
      '</span></li>';
    const earlier = course.past.slice(0, -4).length;
    const path =
      (earlier
        ? '<li class="past more"><i></i><span class="course-age"></span><span>' +
          earlier +
          ' earlier milestones in the journal</span></li>'
        : '') +
      course.past.slice(-4).map(step).join('') +
      (r.status === 'active' ? step(course.now) : '') +
      (r.status === 'active' ? course.ahead.map(step).join('') : '');
    return (
      '<aside class="right" aria-label="Character and life course"><section class="card side-pad"><div class="side-title eyebrow">' +
      icon('person') +
      ' Character sheet</div><div class="identity"><canvas class="portrait" id="avatar" aria-label="Pixel portrait of your character"></canvas><div><h2>' +
      esc(r.name) +
      '</h2><p>' +
      esc(
        r.status === 'complete'
          ? 'Age ' + deathDisplay(r)
          : r.age === 0
            ? info.role
            : info.role + ' · Age ' + r.age
      ) +
      '</p></div></div><dl class="facts">' +
      facts
        .map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>')
        .join('') +
      '</dl></section><section class="card side-pad"><div class="side-title eyebrow">' +
      icon('sprout') +
      ' Capabilities</div><div class="attr-list">' +
      meters +
      '</div><div class="money-line"><span>' +
      icon('coin') +
      esc(info.moneyLabel) +
      '</span><b>' +
      esc(info.moneyText) +
      '</b></div><details class="practice"><summary>What these change</summary><dl class="uses">' +
      LifeCourse.attrs
        .map((k) => '<div><dt>' + names[k] + '</dt><dd>' + uses[k] + '.</dd></div>')
        .join('') +
      '</dl></details>' +
      practice +
      '</section><section class="card side-pad"><div class="side-title eyebrow">' +
      icon('route') +
      ' Life course · ' +
      esc(RESEARCH[r.region].region) +
      '</div><ol class="path course">' +
      path +
      '</ol></section></aside>'
    );
  }
  function deathDisplay(r) {
    return r.status === 'complete' && r.age >= DEMOGRAPHY[r.region].ages.at(-1)
      ? r.age + '+'
      : String(r.age);
  }
  function ending(r) {
    if (r.age < 6)
      return 'Your life ended before your first days at school. The people who held you remember the time you shared.';
    if (r.age < 18)
      return 'Your life ended during your school years. The journal keeps the small decisions and friendships that belonged to you.';
    const L = r.life;
    if (!L?.attrs) {
      if (!r.entries.length)
        return (
          'Your life began in ' +
          TOWNS[r.region].name +
          '. Your journal keeps that first page and the years you lived.'
        );
      const highest = ['skill', 'bonds', 'funds'].sort(
        (a, b) => (r.stats[b] || 0) - (r.stats[a] || 0)
      )[0];
      return {
        skill:
          'People remember your patient hands and the things you showed them how to do.',
        bonds: 'The neighbours you made time for still tell stories about you.',
        funds:
          'What you set aside helped the people who came after you find their feet.',
      }[highest];
    }
    const top = ['smarts', 'skill', 'social', 'mood', 'health'].sort(
      (a, b) => L.attrs[b] - L.attrs[a]
    )[0];
    const first = {
      smarts: 'People came to you with questions and left with better ones.',
      skill:
        'People remember your patient hands and the things you showed them how to do.',
      social: 'The neighbours you made time for still tell stories about you.',
      mood: 'You are remembered as someone it was easy to be around.',
      health: 'You kept walking the town long after others had stopped.',
    }[top];
    const parts = [];
    if (L.work?.total)
      parts.push(
        'worked for ' +
          L.work.total +
          (L.work.total === 1 ? ' year' : ' years') +
          (L.work.title ? ', last as ' + L.work.title.toLowerCase() : '')
      );
    if (L.partner?.married) parts.push('married ' + L.partner.name);
    if (L.children?.length)
      parts.push('raised ' + L.children.map((c) => c.name).join(' and '));
    const second = parts.length
      ? ' You ' +
        (parts.length > 1
          ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1)
          : parts[0]) +
        '.'
      : '';
    return first + second;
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
        aria-describedby="walking-help">Use the Around town buttons to walk to a place.</canvas></div>
      <div class="world-controls"><div class="pad" aria-label="Directional controls">${pad}</div>
      <button class="action-key" data-interact><kbd>E</kbd><span id="interaction-label">Look around</span></button>
      <span class="key-hint" id="walking-help">Arrow keys or WASD to move<br>Tap a place to walk there</span></div>
      <p class="world-feedback" id="street-message" role="status" hidden></p></section>`;
  }
  function timeBlocks(r) {
    const fixed = FreeLife.fixed(r),
      free = FreeLife.remaining(r);
    const blocks = [];
    for (const item of fixed)
      for (let n = 0; n < item.slots; n++)
        blocks.push(`<i class="fixed ${esc(item.kind)}" title="${esc(item.label)}"></i>`);
    const used = FreeLife.commitments - blocks.length - free;
    for (let n = 0; n < used; n++) blocks.push('<i class="used" title="Spent"></i>');
    for (let n = 0; n < free; n++) blocks.push('<i class="full" title="Free"></i>');
    return { fixed, free, html: blocks.join('') };
  }
  function timeMeter(r) {
    const t = timeBlocks(r);
    return `<span class="time-meter" aria-label="${t.free} of 4 time slots free"><span aria-hidden="true" class="time-blocks">${t.html}</span> ${t.free} free</span>`;
  }
  function yearBar(r) {
    const t = timeBlocks(r),
      waiting = FreeLife.pending(r);
    const note = t.fixed.length
      ? t.fixed.map((item) => esc(item.label) + (item.slots > 1 ? ' ×' + item.slots : '')).join(' · ')
      : 'Nothing fixed this year';
    return `<section class="year-bar" aria-label="This year"><div class="year-age">${icon('sun')}<strong>Age ${r.age}</strong></div>
    <div class="year-time">${timeMeter(r)}<small>${note}</small></div>
    <button class="primary advance" data-advance>${waiting ? 'Decide first' : 'Advance year'} <span aria-hidden="true">→</span></button></section>`;
  }
  // Last year's report stays on the page until the next one replaces it.
  function yearCard(r) {
    const report = FreeLife.report(r);
    if (!report || report.born) return '';
    const change = chips(report.deltas, report.money, r);
    if (!report.notes.length && !change) return '';
    const lines = report.notes
      .map(
        (n) => `<li>${icon(noteIcons[n.k] || 'sun')}<span>${esc(n.t)}</span></li>`
      )
      .join('');
    return `<details class="year-card${lines ? '' : ' plain'}"><summary><span class="eyebrow">Last year</span>${change || '<span class="quiet">No change</span>'}</summary>${lines ? `<ul class="report-list">${lines}</ul>` : ''}</details>`;
  }
  function decisionBanner(r) {
    const waiting = FreeLife.pending(r);
    if (!waiting) return '';
    return `<section class="decision-banner" aria-label="Decision waiting">${icon('route')}<div><span class="eyebrow">${waiting.kind === 'event' ? 'This year' : 'A crossroads'}</span><b>${esc(waiting.title)}</b></div><button class="btn" data-decide>Decide</button></section>`;
  }
  function badge(r, place) {
    const L = r.life;
    const p = L.edu.programme && LifeCourse.programme(r.region, L.edu.programme);
    const job = L.job
      ? L.job.id === 'own'
        ? LifeCourse.business
        : LifeCourse.jobs.find((j) => j.id === L.job.id)
      : null;
    if (place.kind === 'home') return 'Home';
    if (p && p.place === place.kind) return 'Your course';
    if (job && job.place === place.kind) return 'Your work';
    return '';
  }
  function aroundTown(r) {
    const offers = FreeLife.opportunities(r),
      places = FreeLife.places(r);
    const cells = places
      .map((place) => {
        const tag = place.open ? badge(r, place) : 'From ' + place.from;
        return `<button data-walk-place="${place.index}" class="destination${place.open ? '' : ' closed'}" aria-label="Walk to ${esc(place.name)}${place.open ? '' : ', opens at age ' + place.from}">${icon(place.open ? kindIcons[place.kind] : 'lock')}<span class="dest-name">${esc(place.name)}${tag ? `<small>${esc(tag)}</small>` : ''}</span><span aria-hidden="true">→</span></button>`;
      })
      .join('');
    const intro =
      r.age < 3
        ? 'A caregiver carries you around town. Walking and talking are free.'
        : 'Walk and talk freely. An activity uses one free time slot. Time you leave free becomes rest.';
    return `<section class="town-directory card"><h2>Around town</h2><p>${intro}</p>
    <div class="destination-grid">${cells}</div>
    ${offers.length ? `<div class="noticeboard"><h3>Optional opportunities</h3>${offers.map((o) => `<button class="notice" data-preview-offer="${esc(o.id)}"><span><b>${esc(o.title)}</b><small>${esc(placeName(r, o.place))}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>` : ''}</section>`;
  }
  function town(r) {
    const active = r.status === 'active';
    return `<div class="mast"><div class="mast-main"><h1>${esc(TOWNS[r.region].name)}</h1>
    <span class="metadata town-locality">${esc(RESEARCH[r.region].city)}</span></div>${runTag(r)}</div>
    <div class="board"><div class="left">${active ? yearBar(r) + decisionBanner(r) + yearCard(r) + overworld(r) + aroundTown(r) : memorial(r) + map(r)}</div>${sheet(r)}</div>`;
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
      '<details class="model view-card"><summary>How a life is drawn and played</summary><section><h3>Birth setting · 2023</h3><p>Each run draws one birth among these four settings. The weights are UN estimates of live births. EU-27 includes its 27 member states. Each board represents one urban neighbourhood. For the story, characters have the nationality of the country where their board is set. Every EU draw plays a German character. The weights measure births by location. Real-world citizenship can differ from birthplace.</p><table class="weights"><thead><tr><th>Setting</th><th>Births</th><th>Run chance</th></tr></thead><tbody>' +
      table +
      '</tbody></table>' +
      sources([
        [
          'UN World Population Prospects 2024',
          'https://population.un.org/wpp/',
        ],
      ]) +
      '</section><section><h3>Family wealth · 2021</h3><p>Each life draws a proxy adult from the local wealth distribution. The bottom 50%, middle 40% and top 10% have different mean net wealth in each country. The band sets the family budget a child can draw on for paid extras such as tutoring, a meal out or a clinic visit. The mapping compresses wealth differences for play.</p>' +
      sources([
        [
          'World Inequality Report, country sheets',
          'https://wid.world/document/world-inequality-report-2022/',
        ],
      ]) +
      '</section><section><h3>Capabilities</h3><p>Health, Intelligence, Craft, Social and Happiness run from 0 to 100 and move with what you do. Intelligence starts from a shared normal draw with a mean of 100 and a standard deviation of 15, a test-scoring convention whose use for a newborn is fictional. Gains get smaller near the top, and anything above 60 slips back a little each year unless you keep it up. Capabilities decide exam results, which courses and jobs will take you, promotions, how some events turn out, and late in life how long you live.</p>' +
      sources([
        [
          'Pearson’s score interpretation',
          'https://www.pearsonassessments.com/content/dam/school/global/clinical/us/assets/wisc-v/wisc-v-interpretive-report.pdf',
        ],
      ]) +
      '</section><section><h3>Time, school and work</h3><p>Each year has four time slots. School, a job and a small child each take a fixed share, at the ages the setting’s laws and institutions set out in the life course. What is left is yours to spend around town, and time you leave free becomes rest. Exam results combine Intelligence with how much you studied during that school stage. Only Advance year moves the clock.</p></section><section><h3>Money</h3><p>Wages, prices and fees are stylised. One game unit is about one hundredth of a first skilled wage and is shown in local currency. Tax, housing, food and children come out of a year’s income, most of the remainder goes on everyday spending and the rest is saved. Fees you cannot cover become a student loan repaid from later wages. These figures are game rules, not statistics.</p></section><section><h3>Mortality and the passage of time</h3><p>A survivor count at each age gives the chance a life lasts that long. The game samples a single lifetime from the 2023 period table for the setting, using Germany for the Freiburg-inspired board. Some lives end before work or school. As a game rule, good health at the sampled age can add up to six later years, and very poor health after 35 can end a life early. The tables describe a period and do not forecast the lifespan of a child born today.</p>' +
      sources([
        [
          'UN demographic methods',
          'https://population.un.org/wpp/assets/Files/WPP2024_Methodology-Report_Final.pdf',
        ],
      ]) +
      '</section><section><h3>Story rules</h3><p>Each run takes place in an imagined present. Towns, people, map locations, events and decisions are fictional. The optional opportunities adapt published accounts, linked beside each one. Reaching death closes the run and keeps its journal on this device.</p></section></details>'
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
  function courseNotes(region) {
    const data = LifeCourse.region(region),
      g = RESEARCH[region];
    const rows = data.course
      .map(
        ([age, text]) =>
          '<tr><td>' + esc(age) + '</td><td>' + esc(text) + '</td></tr>'
      )
      .join('');
    return (
      '<h3>Life course in the game</h3><table class="weights course-table"><thead><tr><th>Age</th><th>What opens</th></tr></thead><tbody>' +
      rows +
      '</tbody></table><p>' +
      esc(data.law.work) +
      ' ' +
      esc(data.law.marriage) +
      ' ' +
      esc(data.law.pension) +
      ' ' +
      esc(data.law.retire) +
      '</p><p>Later working life follows game rules. The pension is drawn from the pension age. After it heavy work stops, a new post is part-time and light, full-time courses take no new entrants, and keeping any work takes Health ' +
      LifeCourse.working.health +
      ' or more. Nobody is taken on from ' +
      LifeCourse.working.lastHire +
      ', and a home loan has to be repaid by ' +
      LifeCourse.working.loanBy +
      '.</p>' +
      (g.course ? '<p>' + esc(g.course) + '</p>' : '') +
      (g.courseSources ? sources(g.courseSources) : '') +
      '<h3>Places in town</h3><ul class="place-list">' +
      placesOf(region)
        .map(
          (place) =>
            '<li><b>' + esc(place.name) + '</b> ' + esc(place.blurb) + '</li>'
        )
        .join('') +
      '</ul>'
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
      courseNotes(k) +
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
    let lastAge = 0;
    const entries = sel.entries
      .map((e) => {
        const account =
          e.opportunityId &&
          OpportunityBook.find((o) => o.id === e.opportunityId);
        const credit = account
          ? sources([[account.sourceName, account.sourceUrl]])
          : '';
        const sameAge = e.age === lastAge;
        lastAge = e.age;
        const big = e.kind === 'milestone';
        return (
          '<div class="entry' +
          (sameAge ? ' same-age' : '') +
          (big ? ' milestone' : '') +
          '"><span class="metadata">Age ' +
          esc(e.age) +
          '</span><b>' +
          (big ? icon('star') : '') +
          esc(e.title) +
          '</b><p>' +
          (e.label ? esc(e.label) + '. ' : '') +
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
          placeName: (index) => placeName(state.run, index),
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
    DIALOG.scrollTop = 0;
    (
      DIALOG.querySelector('[data-focus]') || DIALOG.querySelector('[data-close]')
    )?.focus();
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
    const r = state.run,
      layout = WorldGrid.layout(r.region),
      places = FreeLife.places(r);
    const pins = places
      .map((place) => {
        const b = layout.buildings.find((item) => item.place === place.index);
        return `<button class="pin${place.open ? '' : ' closed'}" data-walk-place="${place.index}" style="left:${(((b.x + b.w / 2) / layout.width) * 100).toFixed(2)}%;top:${(((b.y + 0.4) / layout.height) * 100).toFixed(2)}%" aria-label="${esc(place.name)}${place.open ? '' : ', opens at age ' + place.from}">${icon(place.open ? kindIcons[place.kind] : 'lock')}<span class="pin-label">${esc(place.name)}</span></button>`;
      })
      .join('');
    modal(
      '<div class="modal-head modal-fullhead"><h2 id="dialog-title">' +
        esc(TOWNS[r.region].name) +
        '</h2>' +
        xbtn +
        '</div><div class="full-map-area"><div class="atlas"><canvas id="atlas-canvas" class="atlas-canvas" aria-hidden="true"></canvas>' +
        pins +
        '</div><p class="legend">Choose a place to walk there. Places with a lock open as you grow older.</p></div>',
      true
    );
    WorldArt.draw(document.getElementById('atlas-canvas'), {
      layout,
      region: r.region,
      age: r.age,
      portrait: r.portrait,
      position: walker?.position() || layout.start,
      overview: true,
      time: 0,
    });
  }
  function lookAround() {
    const r = state.run,
      layout = WorldGrid.layout(r.region);
    modalText(
      'Look around',
      `<div class="directory-list"><h3>Places</h3>${FreeLife.places(r)
        .map(
          (p) =>
            `<button class="destination${p.open ? '' : ' closed'}" data-walk-place="${p.index}">${icon(p.open ? kindIcons[p.kind] : 'lock')}Walk to ${esc(p.name)}</button>`
        )
        .join('')}
    <h3>Neighbours</h3>${layout.npcs.map((n, i) => `<button class="destination" data-walk-npc="${i}">${icon('person')}Talk to ${esc(n.name)}</button>`).join('')}</div>`
    );
  }
  function visit(thing) {
    if (view !== 'town' || DIALOG.open || state.run.status !== 'active') return;
    if (thing.type === 'npc') {
      const neighbour = WorldGrid.layout(state.run.region).npcs[thing.index];
      if (neighbour) {
        const gained = FreeLife.chat(state.run);
        if (gained) {
          save();
          render();
        }
        modalText(
          neighbour.name,
          `<p class="npc-dialogue">“${esc(state.run.age < 13 && neighbour.young ? neighbour.young : neighbour.line)}”</p>${gained ? `<p class="chat-gain">${chips(gained, 0, state.run)} The first chat of the year.</p>` : ''}`,
          `<div class="actions"><button data-close class="btn">Back to town</button></div>`
        );
      }
      return;
    }
    showVisit(thing.index);
  }
  function gainLine(a, r) {
    const bits = [chips(a.gain, 0, r)];
    if (a.bond && r.life.partner) bits.push('<span class="chips"><span class="chip up">Closer to ' + esc(r.life.partner.name) + '</span></span>');
    if (a.study && r.life.edu.programme) bits.push('<span class="chips"><span class="chip up">Exam preparation</span></span>');
    if (a.merit) bits.push('<span class="chips"><span class="chip up">Towards promotion</span></span>');
    return bits.join('');
  }
  function showVisit(index, feedback = null) {
    const r = state.run,
      place = FreeLife.places(r)[index];
    if (!place || r.status !== 'active') return;
    visiting = index;
    const left = FreeLife.remaining(r);
    const head = `<div class="visit-head modal-head"><div><span class="eyebrow">${esc(TOWNS[r.region].name)}</span><h2 id="dialog-title">${esc(place.name)}</h2><p class="visit-blurb">${esc(place.blurb)}</p></div>${xbtn}</div>
    ${place.open ? '<canvas id="place-scene" class="place-scene" width="240" height="112" aria-hidden="true"></canvas>' : ''}`;
    const note = feedback
      ? `<p class="visit-feedback" role="status">${icon('check')}<span>${esc(feedback.text)} ${chips(feedback.fx, feedback.money, r)}</span></p>`
      : '';
    let body;
    if (!place.open) {
      body = `<div class="visit-body">${note}<p class="locked-note">${icon('lock')}<span>You are ${r.age === 0 ? 'a newborn' : r.age}. ${esc(place.lock)}</span></p><button class="ghost leave" data-close data-focus>Back to town</button></div>`;
    } else {
      const local = FreeLife.opportunities(r, index);
      const activities = FreeLife.activities(r, index)
        .map((a) => {
          const price = a.cost
            ? esc(FreeLife.money(r, a.cost))
            : a.earn
              ? 'Earns ' + esc(FreeLife.money(r, a.earn))
              : 'Free';
          return `<button class="activity-row" data-activity="${esc(a.id)}" ${left && !a.locked ? '' : 'disabled'}><span><b>${esc(a.label)}</b><small>${esc(a.detail)}</small>${gainLine(a, r)}${a.locked ? `<small class="why">${esc(a.locked)}</small>` : ''}</span><span class="cost">${price}<br>1 time</span></button>`;
        })
        .join('');
      const jobs = FreeLife.jobs(r, index)
        .map((j) => {
          const pay = j.own
            ? 'Income depends on Craft, Social and Intelligence. Set-up costs ' + FreeLife.money(r, j.capital) + '.'
            : j.partOnly
              ? FreeLife.money(r, j.partPay) + ' a year part-time'
              : FreeLife.money(r, j.pay) + ' a year full-time';
          const next =
            j.next && !j.locked
              ? `<small>Next step: ${esc(j.next.title)}${j.next.gaps.length ? '. ' + esc(j.next.gaps[0]) : ''}</small>`
              : '';
          const buttons = j.current
            ? '<em class="held">Your job</em>'
            : j.locked
              ? ''
              : j.own
                ? `<button class="btn small" data-job="${esc(j.id)}" data-part="0">Open</button>`
                : (j.partOnly ? '' : `<button class="btn small" data-job="${esc(j.id)}" data-part="0" ${j.tight ? 'disabled' : ''}>Full-time</button>`) +
                  `<button class="ghost small" data-job="${esc(j.id)}" data-part="1">Part-time</button>`;
          const why = j.locked || (j.tight && !j.current ? 'Full-time needs two free time slots this year.' : '');
          return `<div class="offer-row${j.locked ? ' locked' : ''}"><span><b>${esc(j.title)}</b><small>${esc(pay)}</small>${next}${why ? `<small class="why">${esc(why)}</small>` : ''}</span><span class="row-actions">${buttons}</span></div>`;
        })
        .join('');
      const courses = FreeLife.study(r, index)
        .map((c) => {
          const meta = `${c.years} ${c.years === 1 ? 'year' : 'years'} · ${c.costLine} · ${c.load} time ${c.load === 1 ? 'slot' : 'slots'} a year`;
          const button = c.current
            ? '<em class="held">Enrolled</em>'
            : c.locked
              ? ''
              : `<button class="btn small" data-enrol="${esc(c.id)}">Enrol</button>`;
          return `<div class="offer-row${c.locked ? ' locked' : ''}"><span><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small><small>${esc(meta)}</small>${c.locked ? `<small class="why">${esc(c.locked)}</small>` : ''}</span><span class="row-actions">${button}</span></div>`;
        })
        .join('');
      const actions = FreeLife.actions(r, index)
        .map(
          (a) =>
            `<button class="activity-row action-row" data-action="${esc(a.id)}" ${a.locked ? 'disabled' : ''}><span><b>${esc(a.label)}</b><small>${esc(a.detail)}</small>${a.locked ? `<small class="why">${esc(a.locked)}</small>` : ''}</span><span class="cost">${a.cost ? esc(FreeLife.money(r, a.cost)) : 'Free'}${a.slots ? '<br>1 time' : ''}</span></button>`
        )
        .join('');
      body = `<div class="visit-body">${note}<div class="visit-subhead"><h3>Spend time here</h3>${timeMeter(r)}</div>
      ${left ? '' : '<p>Your time is spoken for this year. You can keep exploring, or advance the year in town.</p>'}<div class="activity-list">${activities}</div>
      ${jobs ? `<h3>Work here</h3><div class="offer-list">${jobs}</div>` : ''}
      ${courses ? `<h3>Study here</h3><div class="offer-list">${courses}</div>` : ''}
      ${actions ? `<h3>Life decisions</h3><div class="activity-list">${actions}</div>` : ''}
      ${local.length ? `<h3>Optional opportunities</h3>${local.map((o) => `<button class="notice" data-read-offer="${esc(o.id)}"><span><b>${esc(o.title)}</b><small>Read the opportunity</small></span><span aria-hidden="true">›</span></button>`).join('')}` : ''}
      <button class="ghost leave" data-close>Back to town</button></div>`;
    }
    modal(head + body);
    DIALOG.classList.add('visit-dialog');
    if (place.open)
      WorldArt.drawRoom(document.getElementById('place-scene'), r.region, index);
  }
  function opportunity(id, inside = false) {
    const r = state.run;
    const o = FreeLife.opportunities(r, inside ? visiting : undefined).find(
      (x) => x.id === id
    );
    if (!o || (inside && visiting !== o.place)) return;
    const name = placeName(r, o.place);
    const actions = inside
      ? `<button class="btn" data-take="${esc(id)}" ${FreeLife.remaining(r) ? '' : 'disabled'}>${esc(o.actionLabel)} · 1 time</button><button class="ghost" data-later="${esc(id)}">Pass this year</button><button class="ghost" data-back-visit>Back to ${esc(name)}</button>`
      : `<button class="btn" data-walk-place="${o.place}">Walk to ${esc(name)}</button><button class="ghost" data-close>Back to town</button>`;
    modalText(
      o.title,
      `<span class="eyebrow">Optional opportunity · ${esc(name)}</span><p>${esc(o.detail)}</p><div class="case-note"><h3>From the real account</h3><p>${esc(o.evidence)}</p>${sources([[o.sourceName, o.sourceUrl]])}</div>`,
      `<div class="actions">${actions}</div>`
    );
  }
  // Apply one choice made inside a place, then redraw the place with the result.
  function act(done, fallback) {
    if (!DIALOG.open || visiting === null) return;
    const r = state.run,
      place = visiting,
      before = r.entries.length;
    r.life.last = null;
    if (!done(r, place)) return;
    const last = FreeLife.lastChange(r) || {};
    const entry = r.entries.length > before ? r.entries.at(-1) : null;
    const feedback = {
      text: fallback || (entry ? (entry.kind === 'milestone' ? entry.title + '. ' : '') + entry.outcome : 'Done.'),
      fx: last.fx || {},
      money: last.money || 0,
    };
    save();
    render();
    showVisit(place, feedback);
    say(feedback.text);
  }
  function spend(action, id) {
    if (action === 'activity') return act((r, place) => FreeLife.doActivity(r, place, id));
    if (
      visiting === null ||
      !FreeLife.opportunities(state.run, visiting).some((o) => o.id === id)
    )
      return;
    if (action === 'take') return act((r) => FreeLife.take(r, id));
    act((r) => FreeLife.dismiss(r, id), 'You passed on this opportunity for the year.');
  }
  function chooseField(id) {
    const r = state.run,
      item = FreeLife.study(r, visiting).find((c) => c.id === id);
    if (!item || item.locked) return;
    if (!item.fields) return act((run) => FreeLife.enrol(run, id));
    const hints = {
      tech: 'Workshops and engineering offices hire from this field.',
      care: 'Clinics hire nurses from this field.',
      business: 'Offices, shops and kitchens hire from this field.',
      teach: 'Schools hire teachers from this field.',
    };
    modalText(
      'Choose a field',
      `<p>${esc(item.name)} asks you to choose what to train in. Jobs later ask for the field as well as the certificate.</p><div class="choices">${item.fields
        .map(
          (field, i) =>
            `<button class="choice" ${i ? '' : 'data-focus'} data-enrol-field="${esc(id)}:${esc(field)}"><span class="choice-text"><b>${esc(LifeCourse.fields[field].name)}</b><small>${esc(hints[field])}</small></span></button>`
        )
        .join('')}</div>`,
      `<div class="actions"><button class="ghost" data-back-visit>Back</button></div>`
    );
  }

  function showReport() {
    const r = state.run,
      report = FreeLife.report(r);
    if (!report || r.status !== 'active') return showDecision();
    const waiting = FreeLife.pending(r);
    const lines = report.notes
      .map(
        (n) => `<li>${icon(noteIcons[n.k] || 'sun')}<span>${esc(n.t)}</span></li>`
      )
      .join('');
    const change = chips(report.deltas, report.money, r);
    modal(
      `<div class="modalpad report"><div class="modal-head"><div><span class="eyebrow">${report.born ? 'A life begins' : 'The year behind you'}</span><h2 id="dialog-title">${report.born ? esc(r.name) : 'Age ' + r.age}</h2></div>${xbtn}</div>
      ${lines ? `<ul class="report-list">${lines}</ul>` : '<p>A quiet year.</p>'}
      ${change ? `<div class="report-change"><span class="eyebrow">Over the year</span>${change}</div>` : ''}
      <div class="actions"><button class="btn" data-report-ok data-focus>${waiting ? 'Continue' : report.born ? 'Begin' : 'Start the year'}</button></div></div>`
    );
  }
  function showDecision() {
    const r = state.run,
      d = FreeLife.pending(r);
    if (!d) {
      if (DIALOG.open) close();
      return;
    }
    const label =
      d.kind === 'event' ? 'This year' : d.kind === 'field' ? 'Your field' : 'A crossroads';
    let focused = false;
    const options = d.options
      .map((o) => {
        const focus = !o.locked && !focused ? ((focused = true), 'data-focus') : '';
        const check = o.check
          ? `<small class="check ${o.check.pass ? 'ok' : 'risk'}">${o.check.pass ? 'You have what it takes' : 'A stretch for you'}: ${esc(o.check.name)} ${o.check.have}, takes ${o.check.min}.</small>`
          : '';
        return `<button class="choice" ${focus} data-choose="${esc(o.id)}" ${o.locked ? 'disabled' : ''}><span class="choice-text"><b>${esc(o.label)}</b>${o.detail ? `<small>${esc(o.detail)}</small>` : ''}${check}${o.locked ? `<small class="why">${esc(o.locked)}</small>` : ''}</span></button>`;
      })
      .join('');
    modal(
      `<div class="modalpad decision"><div class="modal-head"><div><span class="eyebrow">${label} · Age ${r.age}</span><h2 id="dialog-title">${esc(d.title)}</h2></div>${xbtn}</div>
      <p>${esc(d.body)}</p>${d.result ? `<p class="result">${icon('star')}<span>${esc(d.result)}</span></p>` : ''}
      <div class="choices">${options}</div></div>`
    );
  }
  function choose(id) {
    const r = state.run;
    if (!FreeLife.decide(r, id)) return;
    const last = FreeLife.lastChange(r) || {};
    save();
    render();
    const next = FreeLife.pending(r);
    if (next?.kind === 'field' && !last.text) return showDecision();
    say(last.text || 'Decided.');
    modal(
      `<div class="modalpad report"><div class="modal-head"><div><span class="eyebrow">What happened</span><h2 id="dialog-title">Age ${r.age}</h2></div>${xbtn}</div>
      <p class="outcome">${esc(last.text || 'Decided.')}</p>${chips(last.fx, last.money, r)}
      <div class="actions"><button class="btn" data-report-ok data-focus>${next ? 'Continue' : 'Back to town'}</button></div></div>`
    );
  }
  function nextYear() {
    if (DIALOG.open) return;
    const r = state.run;
    if (FreeLife.pending(r)) return showDecision();
    if (!FreeLife.advance(r)) return;
    save();
    render();
    if (r.status === 'complete') {
      document.querySelector('[data-restart]')?.focus({ preventScroll: true });
      say(`Life complete at age ${deathDisplay(r)}.`);
    } else {
      say(`Age ${r.age}. ${FreeLife.remaining(r)} time slots are free.`);
      // Ordinary years stay on the page. Notable ones stop for a moment.
      if (FreeLife.report(r)?.major) showReport();
      else {
        FreeLife.clearReport(r);
        save();
        if (FreeLife.pending(r)) showDecision();
        else
          document.querySelector('[data-advance]')?.focus({ preventScroll: true });
      }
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
    showReport();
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
    if (b.hasAttribute('data-decide')) return showDecision();
    if (b.hasAttribute('data-choose')) return choose(b.dataset.choose);
    if (b.hasAttribute('data-report-ok')) {
      FreeLife.clearReport(state.run);
      save();
      return showDecision();
    }
    if (b.hasAttribute('data-activity'))
      return spend('activity', b.dataset.activity);
    if (b.hasAttribute('data-job'))
      return act((r, place) =>
        FreeLife.takeJob(r, place, b.dataset.job, b.dataset.part === '1')
      );
    if (b.hasAttribute('data-enrol')) return chooseField(b.dataset.enrol);
    if (b.hasAttribute('data-enrol-field')) {
      const [id, field] = b.dataset.enrolField.split(':');
      return act((r) => FreeLife.enrol(r, id, field));
    }
    if (b.hasAttribute('data-action')) {
      const id = b.dataset.action;
      const told = {
        'try-child': 'You are hoping for a child.',
        'full-time': 'You moved to full-time hours.',
        'part-time': 'You cut back to part-time hours.',
      }[id];
      return act((r, place) => FreeLife.doAction(r, place, id), told);
    }
    if (b.hasAttribute('data-preview-offer'))
      return opportunity(b.dataset.previewOffer);
    if (b.hasAttribute('data-read-offer'))
      return opportunity(b.dataset.readOffer, true);
    if (b.hasAttribute('data-take')) return spend('take', b.dataset.take);
    if (b.hasAttribute('data-later')) return spend('later', b.dataset.later);
    if (b.hasAttribute('data-back-visit')) return showVisit(visiting);
    if (b.matches('[data-map]')) return showMap();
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
  const waitingReport = FreeLife.report(state.run);
  if (
    view === 'town' &&
    state.run.status === 'active' &&
    waitingReport?.major &&
    !waitingReport.seen
  )
    showReport();
})();
