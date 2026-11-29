'use strict';

// A small town drawn fresh for every life from the run's seed. Four streets of
// buildings face south onto their street, so every door opens onto a road.
// The twelve places keep the order used everywhere else in the game. Each
// region adds its own water and edges: a Suzhou canal and lotus pond, a Pune
// river with ghat steps, Freiburg's street channels and vineyards, and a
// Pittsburgh river crossed by a steel bridge.
globalThis.TownGen = (() => {
  const W = 40;
  const H = 38;
  const landmarks = [
    'home', 'school', 'work', 'community', 'eatery', 'market',
    'mall', 'clinic', 'park', 'office', 'college', 'leisure',
  ];
  const sizes = {
    home: [5, 4], school: [7, 5], work: [6, 4], community: [6, 4],
    eatery: [5, 4], market: [6, 4], mall: [7, 5], clinic: [5, 4],
    park: [8, 5], office: [5, 5], college: [7, 5], leisure: [5, 4],
    house: [4, 4], plaza: [6, 5],
  };
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const streets = [8, 15, 22, 29];

  function generator(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let n = Math.imul(state ^ (state >>> 15), 1 | state);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(x, y, seed) {
    let v = Math.imul(x + 97, 374761393) + Math.imul(y + seed, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return (v ^ (v >>> 16)) >>> 0;
  }
  function shuffle(list, random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---- Maps ---------------------------------------------------------------
  function blankMap(id, kind, w, h, fill) {
    return {
      id, kind, w, h,
      tiles: Array.from({ length: h }, () => Array(w).fill(fill)),
      solid: new Uint8Array(w * h),
      buildings: [],
      signs: [],
      warps: [],
      things: [],
      anchors: [],
      spots: [],
      host: null,
      deco: [],
    };
  }
  const SOLID_TILES = new Set(['T', 'h', 'F', 'k', 'w', 'c', 'v', '#', 'W']);
  function setTile(map, x, y, t) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return;
    map.tiles[y][x] = t;
  }
  function tileAt(map, x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return null;
    return map.tiles[y][x];
  }
  function finalize(map) {
    for (let y = 0; y < map.h; y++)
      for (let x = 0; x < map.w; x++)
        map.solid[y * map.w + x] = SOLID_TILES.has(map.tiles[y][x]) ? 1 : 0;
    for (const b of map.buildings)
      for (let y = b.y; y < b.y + b.h; y++)
        for (let x = b.x; x < b.x + b.w; x++) map.solid[y * map.w + x] = 1;
    for (const t of map.things)
      for (let y = t.y; y < t.y + (t.h || 1); y++)
        for (let x = t.x; x < t.x + (t.w || 1); x++)
          if (t.solid !== false) map.solid[y * map.w + x] = 1;
    for (const s of map.signs) map.solid[s.y * map.w + s.x] = 1;
    // Doors and mats can be walked onto.
    for (const warp of map.warps)
      if (warp.walk !== false) map.solid[warp.y * map.w + warp.x] = 0;
    map.tiles = map.tiles.map((row) => row.join(''));
    return map;
  }

  // ---- The town -------------------------------------------------------------
  function buildTown(region, seed, attempt = 0) {
    const random = generator((seed ^ 0x70e4a11 ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const map = blankMap('town', 'town', W, H, 'g');
    const roll = (n) => Math.floor(random() * n);

    // Edges are woodland; the south area holds water, fields or gardens.
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) setTile(map, x, y, 'T');

    // Streets and the perimeter lanes that join them.
    for (const s of streets) for (let x = 2; x < W - 2; x++) setTile(map, x, s, 'r');
    for (let y = streets[0]; y <= streets[3]; y++) {
      setTile(map, 2, y, 'p');
      setTile(map, W - 3, y, 'p');
    }
    for (const s of streets) {
      setTile(map, 2, s, 'r');
      setTile(map, W - 3, s, 'r');
    }

    // Each band between two streets gets one or two connecting lanes.
    const connectors = [[], [], [], []];
    for (let band = 1; band < 4; band++) {
      const count = 1 + (random() < 0.55 ? 1 : 0);
      const picks = [];
      while (picks.length < count) {
        const x = 9 + roll(W - 18);
        if (picks.every((p) => Math.abs(p - x) > 8)) picks.push(x);
      }
      connectors[band] = picks.sort((a, b) => a - b);
      for (const x of picks)
        for (let y = streets[band - 1]; y <= streets[band]; y++) setTile(map, x, y, 'p');
    }
    // The road out of town runs south from the last street.
    const exitX = 9 + roll(W - 18);
    for (let y = streets[3]; y < H; y++) setTile(map, exitX, y, 'r');

    // Assign landmarks to bands. Home sits in a middle band; the school stays
    // near the park, and the eatery near the market. Lanes cross the bands
    // below the first street, so those bands have less room.
    const bandOf = new Map();
    const homeBand = 1 + roll(2);
    bandOf.set('home', homeBand);
    const schoolBand = [0, 1, 2, 3].filter((b) => b !== homeBand)[roll(3)];
    bandOf.set('school', schoolBand);
    bandOf.set('park', schoolBand === 0 ? 1 : schoolBand - (random() < 0.5 ? 1 : 0));
    const marketBand = roll(4);
    bandOf.set('market', marketBand);
    bandOf.set('eatery', marketBand);
    const landmarkItems = shuffle(landmarks.map((kind, index) => ({ kind, place: index })), random);
    const extras = [{ kind: 'plaza' }];
    const houseCount = 4 + roll(3);
    for (let n = 0; n < houseCount; n++) extras.push({ kind: 'house', house: n });
    const order = [
      ...landmarkItems.filter((it) => bandOf.has(it.kind)),
      ...landmarkItems.filter((it) => !bandOf.has(it.kind)),
      ...extras,
    ];
    const room = (band) => W - 6 - 3 * connectors[band].length;
    const widths = [0, 0, 0, 0];
    const bands = [[], [], [], []];
    for (const it of order) {
      const [w] = sizes[it.kind];
      let band = bandOf.get(it.kind);
      if (band === undefined || widths[band] + w + 1 > room(band)) {
        const options = [0, 1, 2, 3]
          .filter((b) => widths[b] + w + 1 <= room(b))
          .sort((a, b) => widths[a] - widths[b]);
        band = options[0];
      }
      if (band === undefined) {
        if (it.place !== undefined) return null;
        continue; // A house or the square that does not fit is left out.
      }
      bands[band].push(it);
      widths[band] += w + 1;
    }
    for (const list of bands) {
      const at = list.findIndex((it) => it.kind === 'home');
      if (at >= 0) {
        const [home] = list.splice(at, 1);
        list.splice(Math.floor(list.length / 2), 0, home);
      }
    }

    // Lay each band out left to right, stepping round the lanes.
    const places = [];
    const houses = [];
    let plaza = null;
    for (let band = 0; band < 4; band++) {
      const street = streets[band];
      const blocked = connectors[band];
      const list = bands[band];
      let x = 3;
      let spare = room(band) - widths[band];
      for (const it of list) {
        const [w, h] = sizes[it.kind];
        const crosses = (left) => blocked.some((c) => c >= left - 1 && c <= left + w);
        while (crosses(x) && x < W) x++;
        if (x + w > W - 3) {
          if (it.place !== undefined) return null;
          continue;
        }
        const y = street - h;
        if (it.kind === 'plaza') {
          plaza = { x, y, w, h };
          for (let yy = y; yy < street; yy++)
            for (let xx = x; xx < x + w; xx++) setTile(map, xx, yy, 'q');
          map.deco.push({ type: 'plaza', x, y, w, h });
        } else {
          const b = {
            x, y, w, h,
            kind: it.kind,
            place: it.place ?? null,
            house: it.house ?? null,
            door: { x: x + Math.floor(w / 2), y: street - 1 },
            style: roll(1000),
          };
          map.buildings.push(b);
          const entry = { x: b.door.x, y: street };
          if (it.kind === 'house') houses.push({ index: it.house, building: b, entry });
          else places[it.place] = { index: it.place, kind: it.kind, building: b, entry };
        }
        const gap = spare > 2 && random() < 0.45 ? 2 : 1;
        if (gap === 2) spare--;
        x += w + gap;
      }
    }
    if (places.filter(Boolean).length !== landmarks.length) return null;
    houses.forEach((h, i) => {
      h.index = i;
      h.building.house = i;
    });

    regionWater(map, region, random, connectors, exitX);

    // Doors, wall plaques and the bus stop sign at the edge of town.
    for (const p of places) {
      const b = p.building;
      map.warps.push({ x: b.door.x, y: b.door.y, kind: 'door', place: p.index, to: { map: 'place:' + p.index } });
      const side = b.door.x - 1 > b.x ? b.door.x - 1 : b.door.x + 1;
      map.signs.push({ x: side, y: b.door.y, place: p.index, wall: true });
    }
    for (const h of houses) {
      const b = h.building;
      map.warps.push({ x: b.door.x, y: b.door.y, kind: 'door', house: h.index, to: { map: 'house:' + h.index } });
    }
    for (const p of places) if (tileAt(map, p.entry.x, p.entry.y) !== 'r') setTile(map, p.entry.x, p.entry.y, 'r');
    for (const h of houses) setTile(map, h.entry.x, h.entry.y, 'r');

    const stopY = streets[3] + 1;
    const stopX = ['g', 'G', 'f'].includes(tileAt(map, exitX + 1, stopY)) ? exitX + 1 : exitX - 1;
    if (['g', 'G', 'f', 's', 'x'].includes(tileAt(map, stopX, stopY))) {
      setTile(map, stopX, stopY, 'g');
      map.signs.push({ x: stopX, y: stopY, kind: 'bus' });
    }
    map.warps.push({ x: exitX, y: H - 1, kind: 'exit', walk: true, to: null });

    scatter(map, region, seed, places, houses, plaza);

    // Lamps along the streets, on grass beside a road.
    for (const s of streets)
      for (let x = 4; x < W - 4; x += 6 + (hash(x, s, seed) % 3)) {
        const y = s + 1;
        if (tileAt(map, x, y) === 'g' && !occupied(map, x, y) && !nearDoor(map, x, y))
          map.things.push({ type: 'lamp', x, y });
      }

    // Benches and anchors where townsfolk like to stand.
    if (plaza) {
      map.things.push({ type: 'feature', x: plaza.x + Math.floor(plaza.w / 2) - 1, y: plaza.y + 1, w: 2, h: 2, region });
      map.things.push({ type: 'bench', x: plaza.x, y: plaza.y + 1 });
      map.things.push({ type: 'bench', x: plaza.x + plaza.w - 1, y: plaza.y + 1 });
      map.plaza = plaza;
    }
    for (let y = 2; y < H - 2; y++)
      for (let x = 2; x < W - 2; x++) {
        const t = tileAt(map, x, y);
        if ((t === 'r' || t === 'p' || t === 'q' || t === 'b') && !nearDoor(map, x, y) && hash(x, y, seed + 9) % 9 === 0)
          map.anchors.push({ x, y });
      }

    // Any pocket the scatter walled off becomes hedge, so all ground connects.
    const home = places[0];
    const start = { x: home.entry.x, y: home.entry.y };
    finalize(map);
    const seen = flood(map, start);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!map.solid[i] && !seen.has(i) && !map.warps.some((w) => w.x === x && w.y === y)) {
          map.solid[i] = 1;
          map.tiles[y] = map.tiles[y].slice(0, x) + 'h' + map.tiles[y].slice(x + 1);
        }
      }
    map.anchors = map.anchors.filter((a) => !map.solid[a.y * W + a.x]);
    return { map, places, houses, start, exitX };
  }

  function occupied(map, x, y) {
    return (
      map.buildings.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) ||
      map.things.some((t) => x >= t.x && x < t.x + (t.w || 1) && y >= t.y && y < t.y + (t.h || 1)) ||
      map.signs.some((s) => s.x === x && s.y === y)
    );
  }
  function nearDoor(map, x, y) {
    return map.buildings.some(
      (b) => Math.abs(b.door.x - x) <= 1 && y >= b.door.y && y <= b.door.y + 1
    );
  }

  function regionWater(map, region, random, connectors, exitX) {
    const south = streets[3] + 1;
    if (region === 'cn') {
      // A canal behind one row of houses, crossed by stone bridges, and a
      // lotus pond to the south.
      const band = 1 + Math.floor(random() * 3);
      const top = streets[band - 1] + 1;
      for (let x = 2; x < W - 2; x++)
        for (const y of [top]) {
          if (map.buildings.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)) continue;
          setTile(map, x, y, tileAt(map, x, y) === 'p' || tileAt(map, x, y) === 'r' ? 'b' : 'w');
        }
      for (let y = south + 1; y < H - 3; y++)
        for (let x = 4; x < W - 4; x++)
          if (Math.abs(x - exitX) > 1 && (y > south + 1 || x % 7 !== 0)) setTile(map, x, y, 'w');
      for (let y = south + 1; y < H - 3; y++) setTile(map, exitX, y, 'b');
      map.deco.push({ type: 'canal', y: top });
    } else if (region === 'in') {
      // The river runs along the south with ghat steps down to it.
      for (let y = south + 2; y < H - 2; y++)
        for (let x = 2; x < W - 2; x++) setTile(map, x, y, 'w');
      for (let x = 3; x < W - 3; x++) if (Math.abs(x - exitX) > 1) setTile(map, x, south + 1, 'x');
      for (let y = south + 2; y < H; y++) setTile(map, exitX, y, 'b');
      for (let y = H - 2; y < H; y++) setTile(map, exitX, y, 'b');
    } else if (region === 'eu') {
      // Narrow channels run beside the streets; vineyards and allotments fill
      // the south.
      for (const s of [streets[1], streets[2]])
        for (let x = 3; x < W - 3; x++) {
          const y = s - 1;
          const over = map.buildings.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
          if (over) continue;
          const t = tileAt(map, x, y);
          if (t === 'p' || t === 'r') setTile(map, x, y, 'b');
          else setTile(map, x, y, 'c');
        }
      for (let y = south + 1; y < H - 3; y++)
        for (let x = 3; x < W - 3; x++)
          if (Math.abs(x - exitX) > 1 && y % 2 === 1 && x % 6 !== 0) setTile(map, x, y, 'v');
      map.deco.push({ type: 'vines' });
    } else {
      // A wide river with a truss bridge out of town.
      for (let y = south + 2; y < H - 2; y++)
        for (let x = 2; x < W - 2; x++) setTile(map, x, y, 'w');
      for (let y = south + 2; y < H; y++) setTile(map, exitX, y, 'b');
      for (let x = 3; x < W - 3; x++) if (Math.abs(x - exitX) > 1 && tileAt(map, x, south + 1) === 'g') setTile(map, x, south + 1, 's');
      map.deco.push({ type: 'truss', x: exitX, y: south + 2 });
    }
  }

  function scatter(map, region, seed, places, houses, plaza) {
    const parkFenced = new Set();
    for (const b of map.buildings)
      if (b.kind === 'park')
        for (let y = b.y; y < b.y + b.h; y++)
          for (let x = b.x; x < b.x + b.w; x++) parkFenced.add(y * W + x);
    const isRoad = (x, y) => ['r', 'p', 'b', 'q', 'x'].includes(tileAt(map, x, y));
    for (let y = 2; y < H - 2; y++)
      for (let x = 2; x < W - 2; x++) {
        if (tileAt(map, x, y) !== 'g') continue;
        if (occupied(map, x, y) || nearDoor(map, x, y)) continue;
        const kerb = Object.values(dirs).some(([dx, dy]) => isRoad(x + dx, y + dy));
        const n = hash(x, y, seed) % 100;
        // Back yards: the row behind each building strip is gardens and trees.
        const backyard = streets.some((s) => y === s - 6 || y === s - 5) || y === 2;
        if (!kerb && backyard && n < 30) setTile(map, x, y, 'T');
        else if (!kerb && n < 8) setTile(map, x, y, 'T');
        else if (!kerb && n < 13) setTile(map, x, y, 'h');
        else if (!kerb && n < 17) setTile(map, x, y, 'G');
        else if (n > 90) setTile(map, x, y, 'f');
        else if (n > 87 && !kerb) setTile(map, x, y, 'k');
      }
    // Houses get a mailbox and a little garden fence where there is room.
    for (const h of houses) {
      const b = h.building;
      const mx = b.x + b.w;
      const my = b.door.y;
      if (tileAt(map, mx, my) !== 'r' && tileAt(map, mx, my) !== 'p' && !occupied(map, mx, my) && mx < W - 3)
        map.things.push({ type: 'mailbox', x: mx, y: my, house: h.index });
    }
    void region;
    void places;
    void plaza;
  }

  function flood(map, start) {
    const seen = new Set([start.y * map.w + start.x]);
    const queue = [[start.x, start.y]];
    for (let head = 0; head < queue.length; head++) {
      const [x, y] = queue[head];
      for (const [dx, dy] of Object.values(dirs)) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
        const key = ny * map.w + nx;
        if (seen.has(key) || map.solid[key]) continue;
        seen.add(key);
        queue.push([nx, ny]);
      }
    }
    return seen;
  }

  // ---- Rooms ----------------------------------------------------------------
  // Row 0 is the top of the back wall, row 1 its face. Wall letters: w window,
  // c clock, p picture, x blackboard, n noticeboard, m menu, s shelf, k hood,
  // l lanterns, g screen. Floor letters are furniture; H is where the host
  // stands, o where a visitor may stand, M the doormat.
  const rooms = {
    home: [
      '############',
      '#w#ss#pk##w#',
      '#BS.....OKF#',
      '#b....o....#',
      '#..RRRR..o.#',
      '#V.RRRR.TT.#',
      '#P.o....TT.#',
      '#.........P#',
      '#....MM....#',
    ],
    school: [
      '##############',
      '#w#xxxxxx#c#w#',
      '#.....H....SS#',
      '#............#',
      '#.DD.DD.DD.D.#',
      '#.o..o..o..o.#',
      '#.DD.DD.DD.D.#',
      '#.o.....o....#',
      '#P....MM....P#',
    ],
    work: [
      '#############',
      '#w#sss#w#sss#',
      '#AA..H....AA#',
      '#...........#',
      '#.QQ.o..QQ..#',
      '#.QQ....QQ.o#',
      '#.o.........#',
      '#P....MM...P#',
    ],
    community: [
      '#############',
      '#w#nn#p#ss#w#',
      '#....H...SS.#',
      '#.TT....TT..#',
      '#.TT.o..TT.o#',
      '#..o........#',
      '#RRRR...TT..#',
      '#RRRR...TT.P#',
      '#P....MM....#',
    ],
    eatery: [
      '#############',
      '#w#m#kkk#l#w#',
      '#CCCCH.OK...#',
      '#...........#',
      '#.TT..TT..o.#',
      '#.TT..TT.TT.#',
      '#..o.....TT.#',
      '#P....MM...P#',
    ],
    market: [
      '#############',
      '#l#l#w#l#l#w#',
      '#YYY.H.YYYY.#',
      '#YYY...YYYY.#',
      '#.o.......o.#',
      '#YY..o..YYY.#',
      '#YY.....YYY.#',
      '#P....MM...P#',
    ],
    mall: [
      '##############',
      '#w#ss#gg#ss#w#',
      '#GG.CCHCC..GG#',
      '#GG........GG#',
      '#....o..o....#',
      '#GG.TT..TT.GG#',
      '#GG.TT..TT.GG#',
      '#..o.........#',
      '#P....MM....P#',
    ],
    clinic: [
      '#############',
      '#w#p#c##p#ww#',
      '#CCHCC..LL.L#',
      '#.......LL.L#',
      '#.o.........#',
      '#XX.XX....o.#',
      '#...........#',
      '#P....MM...P#',
    ],
    office: [
      '#############',
      '#w#w#w#gg#ww#',
      '#.CCHCC...SS#',
      '#...........#',
      '#DD.DD.o.DD.#',
      '#.o.........#',
      '#DD.DD...DD.#',
      '#P....MM...P#',
    ],
    college: [
      '##############',
      '#w#ss#xxxx#ss#',
      '#SS...H....SS#',
      '#............#',
      '#XXXX..XXXX..#',
      '#.o.....o....#',
      '#XXXX..XXXX.o#',
      '#............#',
      '#P....MM....P#',
    ],
    leisure: [
      '#############',
      '#l#ggggg#l#w#',
      '#..AAAAA..H.#',
      '#...........#',
      '#XXX..XXX.o.#',
      '#.o.........#',
      '#XXX..XXX.TT#',
      '#P....MM..TT#',
    ],
    house: [
      '##########',
      '#w#ss#pw##',
      '#BS...OKF#',
      '#b..o....#',
      '#..RRR.TT#',
      '#P.RRRoTT#',
      '#...MM..P#',
    ],
  };
  // The park is outdoors: a lawn with the region's own sports and a pond.
  const parks = {
    cn: [
      'TTTTTTTTTTTTTT',
      'TffggggggggQQT',
      'Tgg.JJ.H.gQQQT',
      'Tgg.JJ.......T',
      'Tg..o...UU..gT',
      'Tg.Z.o..UU.ogT',
      'TffgX....X.ggT',
      'TggggggMMggffT',
    ],
    in: [
      'TTTTTTTTTTTTTT',
      'TNNNNgggggggUT',
      'TN..N...H...gT',
      'TN..N.....o.gT',
      'Tg....o.....gT',
      'TgX..lllll..gT',
      'Tgg..o.....ffT',
      'TggggggMMggggT',
    ],
    eu: [
      'TTTTTTTTTTTTTT',
      'TffgggggggggUT',
      'Tg|......|.HgT',
      'Tg|..o...|..gT',
      'Tg|......|o.gT',
      'TgX.lllll...gT',
      'Tgg.o......ffT',
      'TggggggMMggggT',
    ],
    us: [
      'TTTTTTTTTTTTTT',
      'TffggggggggUUT',
      'Tg..ddddd..UUT',
      'Tg..d...d.H.gT',
      'Tg..ddddd..ogT',
      'TgX....o....gT',
      'Tgg..o.....ffT',
      'TggggggMMggggT',
    ],
  };
  const furniture = {
    B: { type: 'bed', h: 2 }, S: { type: 'shelf' }, O: { type: 'stove' },
    K: { type: 'counter-k' }, F: { type: 'fridge' }, V: { type: 'tv' },
    P: { type: 'plant' }, T: { type: 'table' }, D: { type: 'desk' },
    A: { type: 'bench-work' }, Q: { type: 'machine' }, C: { type: 'counter' },
    Y: { type: 'stall' }, G: { type: 'goods' }, L: { type: 'cot' },
    X: { type: 'seats' }, J: { type: 'pingpong' }, Z: { type: 'pavilion' },
    U: { type: 'tree' }, N: { type: 'nets' }, d: { type: 'diamond', solid: false },
    '|': { type: 'goal' }, l: { type: 'track', solid: false },
  };

  function buildRoom(id, kind, rows, region) {
    const h = rows.length, w = rows[0].length;
    const outdoor = kind === 'park';
    const map = blankMap(id, outdoor ? 'park' : 'room', w, h, outdoor ? 'g' : '.');
    map.region = region;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x];
        if (y <= 1 && !outdoor) {
          setTile(map, x, y, ch === '#' ? '#' : 'W');
          map.solid[y * w + x] = 1;
          if (ch !== '#') map.deco.push({ type: 'wall', ch, x, y });
          continue;
        }
        if (ch === '#') {
          setTile(map, x, y, '#');
          continue;
        }
        if (outdoor && ch === 'T') { setTile(map, x, y, 'T'); continue; }
        if (outdoor && 'gfQ'.includes(ch)) { setTile(map, x, y, ch === 'Q' ? 'w' : ch); continue; }
        setTile(map, x, y, outdoor ? 'p' : ch === 'R' ? 'R' : '.');
        if (outdoor && ch === '.') setTile(map, x, y, 'g');
        if (ch === 'H') map.host = { x, y, facing: 'down' };
        else if (ch === 'o') map.spots.push({ x, y });
        else if (ch === 'M') {
          setTile(map, x, y, 'M');
          map.warps.push({ x, y, kind: 'mat', to: { map: 'town' } });
        } else if (furniture[ch]) {
          const def = furniture[ch];
          if (ch === 'b') continue;
          map.things.push({ type: def.type, x, y, h: def.h || 1, solid: def.solid !== false });
          if (outdoor && def.solid === false) setTile(map, x, y, 'p');
        }
      }
    // Mark the far side of a counter so talking across it reaches the host.
    map.counters = map.things.filter((t) => t.type === 'counter');
    if (map.host) map.host.facing = 'down';
    return finalize(map);
  }

  function build(region, seed) {
    let town = null;
    for (let attempt = 0; !town && attempt < 40; attempt++) town = buildTown(region, seed, attempt);
    if (!town) throw new Error('Could not lay out a town for seed ' + seed);
    const maps = { town: town.map };
    for (const p of town.places) {
      const kind = p.kind;
      const rows = kind === 'park' ? parks[region] : rooms[kind];
      const room = buildRoom('place:' + p.index, kind, rows, region);
      room.place = p.index;
      room.placeKind = kind;
      for (const w of room.warps)
        if (w.kind === 'mat') w.to = { map: 'town', x: p.entry.x, y: p.entry.y, facing: 'down' };
      maps[room.id] = room;
      p.map = room.id;
      const mat = room.warps.find((w) => w.kind === 'mat');
      p.inside = { x: mat.x, y: mat.y - 0, facing: 'up' };
    }
    for (const h of town.houses) {
      const room = buildRoom('house:' + h.index, 'house', rooms.house, region);
      room.house = h.index;
      for (const w of room.warps)
        if (w.kind === 'mat') w.to = { map: 'town', x: h.entry.x, y: h.entry.y, facing: 'down' };
      maps[room.id] = room;
      h.map = room.id;
      const mat = room.warps.find((w) => w.kind === 'mat');
      h.inside = { x: mat.x, y: mat.y, facing: 'up' };
    }
    // Door warps learn where they land.
    for (const warp of town.map.warps) {
      if (warp.place !== undefined) warp.to = { map: 'place:' + warp.place, ...town.places[warp.place].inside };
      if (warp.house !== undefined) {
        const h = town.houses.find((item) => item.index === warp.house);
        warp.to = { map: 'house:' + warp.house, ...h.inside };
      }
    }
    return {
      region,
      seed,
      maps,
      places: town.places,
      houses: town.houses,
      start: { map: 'town', x: town.start.x, y: town.start.y, facing: 'down' },
      exit: { x: town.exitX, y: H - 1 },
    };
  }

  const cache = new Map();
  function world(region, seed) {
    const key = region + ':' + (seed >>> 0);
    if (!cache.has(key)) {
      if (cache.size > 6) cache.clear();
      cache.set(key, build(region, seed >>> 0));
    }
    return cache.get(key);
  }

  // ---- Movement over a map --------------------------------------------------
  function inside(map, x, y) {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < map.w && y < map.h;
  }
  function open(map, x, y, blockers) {
    if (!inside(map, x, y) || map.solid[y * map.w + x]) return false;
    return !(blockers && blockers.some((b) => b.x === x && b.y === y));
  }
  function warpAt(map, x, y) {
    return map.warps.find((w) => w.x === x && w.y === y) || null;
  }
  function thingAt(map, x, y) {
    return (
      map.things.find((t) => x >= t.x && x < t.x + (t.w || 1) && y >= t.y && y < t.y + (t.h || 1)) ||
      null
    );
  }
  function signAt(map, x, y) {
    return map.signs.find((s) => s.x === x && s.y === y) || null;
  }
  function buildingAt(map, x, y) {
    return map.buildings.find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) || null;
  }
  // Breadth-first route between two tiles, returned as directions.
  function path(map, from, goal, blockers = [], limit = 4000) {
    if (!goal || !inside(map, goal.x, goal.y)) return null;
    if (from.x === goal.x && from.y === goal.y) return [];
    const target = goal.y * map.w + goal.x;
    if (map.solid[target] || blockers.some((b) => b.x === goal.x && b.y === goal.y)) return null;
    const first = from.y * map.w + from.x;
    const prev = new Map([[first, null]]);
    const queue = [first];
    for (let head = 0; head < queue.length && head < limit; head++) {
      const at = queue[head], x = at % map.w, y = Math.floor(at / map.w);
      for (const [dir, [dx, dy]] of Object.entries(dirs)) {
        const nx = x + dx, ny = y + dy;
        if (!inside(map, nx, ny)) continue;
        const key = ny * map.w + nx;
        if (prev.has(key) || map.solid[key]) continue;
        if (blockers.some((b) => b.x === nx && b.y === ny)) continue;
        prev.set(key, { from: at, dir });
        if (key === target) {
          const route = [];
          for (let cur = key; cur !== first; ) {
            const link = prev.get(cur);
            route.push(link.dir);
            cur = link.from;
          }
          return route.reverse();
        }
        queue.push(key);
      }
    }
    return null;
  }

  return {
    W, H, landmarks, dirs, sizes, rooms, parks,
    world, build, path, open, inside, warpAt, thingAt, signAt, buildingAt, tileAt, hash, generator,
  };
})();
