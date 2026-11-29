'use strict';

// Original 8-bit artwork for Small Hours. Everything is drawn from code in a
// limited palette with dark outlines, at 16 x 16 pixels per tile. Ground,
// buildings and furniture are pre-rendered once per map, season and festival;
// people, water glints and weather are drawn every frame.
globalThis.PixelArt = (() => {
  const TILE = 16;
  const INK = '#211a2b';
  const WHITE = '#fbf7ef';

  // ---- Palettes ---------------------------------------------------------------
  const seasonNames = {
    cn: ['Spring', 'Summer', 'Autumn', 'Winter'],
    in: ['Summer', 'Monsoon', 'Autumn', 'Winter'],
    eu: ['Spring', 'Summer', 'Autumn', 'Winter'],
    us: ['Spring', 'Summer', 'Fall', 'Winter'],
  };
  // Grass, leaves and flower colours for each region and season.
  const grass = {
    lush: ['#c8ec7c', '#8ccf58', '#5aa443', '#367a3c'],
    deep: ['#a9de6a', '#6fb94b', '#468f3e', '#2a6338'],
    dry: ['#e6e48a', '#bccb62', '#8fa44a', '#5e7038'],
    gold: ['#f2d77c', '#d8b154', '#a8843e', '#6e5530'],
    frost: ['#d9e6c8', '#b4c9a2', '#8aa27f', '#5f7560'],
    snow: ['#ffffff', '#e4edf6', '#bccbe0', '#8496b6'],
  };
  const leaves = {
    spring: ['#d4f59a', '#95d462', '#5aa547', '#2f6a3a'],
    summer: ['#9fd86a', '#5fae4a', '#3a7f3e', '#234f34'],
    monsoon: ['#8fe07a', '#4fb054', '#2f8046', '#1d5235'],
    autumn: ['#ffd36a', '#ef9a3c', '#c2582f', '#7e3427'],
    dry: ['#c9d47a', '#94a752', '#62783f', '#3d4e2f'],
    winter: ['#e9eef4', '#b9c4cf', '#8792a0', '#4f5664'],
    blossom: ['#fff0f4', '#ffbfd2', '#ee86a6', '#a64e70'],
    fir: ['#6fa866', '#3f7a4c', '#285a3f', '#173a2f'],
  };
  const regionSeason = {
    cn: [
      { grass: 'lush', leaf: 'spring', blossom: 0.3, flower: ['#ffb3c8', '#fff3f6'] },
      { grass: 'deep', leaf: 'summer', flower: ['#ff8fb0', '#ffe9f1'], lotus: true },
      { grass: 'gold', leaf: 'autumn', flower: ['#ffd36a', '#ffffff'] },
      { grass: 'frost', leaf: 'winter', flower: ['#e05a5a', '#ffffff'], snow: 0.35 },
    ],
    in: [
      { grass: 'dry', leaf: 'dry', flower: ['#ff9f2e', '#ffe14d'] },
      { grass: 'deep', leaf: 'monsoon', flower: ['#ff6fae', '#ffffff'], rain: true },
      { grass: 'lush', leaf: 'summer', flower: ['#ffb02e', '#ff6a3d'] },
      { grass: 'dry', leaf: 'summer', flower: ['#ff7ab8', '#ffe14d'] },
    ],
    eu: [
      { grass: 'lush', leaf: 'spring', blossom: 0.35, flower: ['#ff5e5e', '#ffffff'] },
      { grass: 'deep', leaf: 'summer', flower: ['#ffd84d', '#ff6e6e'] },
      { grass: 'gold', leaf: 'autumn', flower: ['#d9a0ff', '#ffd36a'] },
      { grass: 'snow', leaf: 'winter', flower: ['#ffffff', '#ffffff'], snow: 1 },
    ],
    us: [
      { grass: 'lush', leaf: 'spring', blossom: 0.25, flower: ['#ffe14d', '#b48cff'] },
      { grass: 'deep', leaf: 'summer', flower: ['#ff6e6e', '#ffffff'] },
      { grass: 'gold', leaf: 'autumn', flower: ['#ff9f2e', '#ffd36a'] },
      { grass: 'snow', leaf: 'winter', flower: ['#ffffff', '#ffffff'], snow: 1 },
    ],
  };
  const water = ['#e2fbff', '#92dbf4', '#4ea6e0', '#2d68b6', '#22427c'];
  const dirt = ['#f6e4b2', '#e3c587', '#c19a60', '#8a6843', '#5a4030'];
  const stone = ['#f1eee6', '#d3cec4', '#a8a297', '#77716b', '#4b4650'];
  const regionStyle = {
    cn: {
      road: ['#e8e4d8', '#cfc9bb', '#aaa394'], roadKind: 'slab',
      walls: [['#fbf7ef', '#dedad0', '#aea99f']],
      roofs: [['#a5adbb', '#7a8396', '#566074', '#343a4d']],
      trim: '#5b3a2e', door: '#8c3b33', window: 'lattice', roof: 'tile',
      lane: dirt,
    },
    in: {
      road: ['#cbbfae', '#b3a693', '#938672'], roadKind: 'asphalt',
      walls: [
        ['#bfe7ff', '#8fc6e8', '#5f93b8'], ['#ffd1dc', '#efa2b6', '#bd7389'],
        ['#fff0a8', '#ead27a', '#b9a04f'], ['#c9f2d2', '#97d3a8', '#629e74'],
        ['#e6d4ff', '#bda3e6', '#8b72b3'], ['#ffe2bf', '#efbb86', '#bd8a58'],
      ],
      roofs: [['#e8e6e0', '#c8c4ba', '#9e998e', '#6a655d'], ['#f6a77a', '#d8694a', '#a3473a', '#6b2c2c']],
      trim: '#5a4434', door: '#3f7f78', window: 'grill', roof: 'flat',
      lane: dirt,
    },
    eu: {
      road: ['#dedbd2', '#c2bdb2', '#99948a'], roadKind: 'cobble',
      walls: [
        ['#fff4d6', '#ecd8a8', '#bba47a'], ['#ffe3c9', '#efc19a', '#bd916e'],
        ['#f2f0e6', '#d6d2c4', '#a8a395'], ['#e8f0d8', '#cad9b0', '#97a882'],
      ],
      roofs: [['#ff9f7a', '#d9583f', '#a33a35', '#6a2430'], ['#e6a87a', '#b8704a', '#86493a', '#552c28']],
      trim: '#6a4636', door: '#3f6f5a', window: 'box', roof: 'steep',
      lane: stone,
    },
    us: {
      road: ['#a9a6ad', '#8e8a93', '#6d6973'], roadKind: 'asphalt',
      walls: [
        ['#f2a07b', '#d2694a', '#a2463a'], ['#e9b08c', '#c47c5a', '#94553f'],
        ['#e8eef6', '#c7d1df', '#97a3b8'], ['#fff3c4', '#e8d28a', '#b8a160'],
      ],
      roofs: [['#9aa3b5', '#6f7890', '#4e566d', '#30364a'], ['#7f8aa0', '#5b6680', '#3f4860', '#262c40']],
      trim: '#4f3c34', door: '#3b5d86', window: 'sash', roof: 'flat-cornice',
      lane: dirt,
    },
  };

  function seasonOf(region, index) {
    return regionSeason[region]?.[index] || regionSeason.eu[0];
  }

  // ---- Drawing primitives -----------------------------------------------------
  function rect(ctx, x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  function box(ctx, x, y, w, h, fill, line = INK) {
    rect(ctx, x, y, w, h, line);
    rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  }
  function bmp(ctx, x, y, rows, map, flip = false) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const color = map[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x + (flip ? row.length - 1 - c : c), y + r, 1, 1);
      }
    }
  }
  function hash(x, y, seed = 0) {
    let v = Math.imul(x + 97, 374761393) + Math.imul(y + seed, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return (v ^ (v >>> 16)) >>> 0;
  }
  function makeCanvas(w, h) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // ---- Ground ------------------------------------------------------------------
  const walkLike = new Set(['r', 'p', 'b', 'q', 'x', 's', 'M']);
  function T(map, x, y) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return null;
    return map.tiles[y][x];
  }
  function grassTile(ctx, X, Y, g, n) {
    rect(ctx, X, Y, 16, 16, g[1]);
    const v = n % 7;
    if (v < 3) {
      // Little tufts.
      const tx = X + 2 + (n % 9), ty = Y + 3 + ((n >> 4) % 8);
      rect(ctx, tx, ty, 1, 2, g[2]);
      rect(ctx, tx + 2, ty, 1, 2, g[2]);
      rect(ctx, tx + 1, ty + 1, 1, 1, g[2]);
      if (v === 0) {
        const ux = X + 9 - (n % 5), uy = Y + 10 - ((n >> 6) % 4);
        rect(ctx, ux, uy, 1, 2, g[2]);
        rect(ctx, ux + 2, uy, 1, 2, g[2]);
      }
    }
    if (n % 5 === 0) rect(ctx, X + (n >> 3) % 14 + 1, Y + (n >> 7) % 14 + 1, 1, 1, g[0]);
    if (n % 11 === 0) rect(ctx, X + (n >> 5) % 13 + 1, Y + (n >> 9) % 13 + 1, 2, 1, g[0]);
  }
  function tallGrass(ctx, X, Y, g) {
    rect(ctx, X, Y, 16, 16, g[1]);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        const bx = X + 1 + i * 4, by = Y + 2 + j * 7;
        rect(ctx, bx, by + 1, 1, 4, g[3]);
        rect(ctx, bx + 1, by, 1, 5, g[2]);
        rect(ctx, bx + 2, by + 2, 1, 3, g[3]);
        rect(ctx, bx + 1, by, 1, 1, g[0]);
      }
  }
  function flowerTile(ctx, X, Y, g, n, colors) {
    grassTile(ctx, X, Y, g, n);
    const spots = [[3, 4], [10, 3], [6, 10], [12, 11]];
    spots.forEach(([dx, dy], i) => {
      if ((n >> i) & 1 && i > 1) return;
      const c = colors[(n + i) % colors.length];
      rect(ctx, X + dx, Y + dy, 3, 1, c);
      rect(ctx, X + dx + 1, Y + dy - 1, 1, 3, c);
      rect(ctx, X + dx + 1, Y + dy, 1, 1, '#ffe46b');
      rect(ctx, X + dx + 1, Y + dy + 2, 1, 1, g[3]);
    });
  }
  // Path-like tiles meet grass with a darker lip.
  function edges(ctx, map, x, y, X, Y, lip, keep) {
    const other = (dx, dy) => {
      const t = T(map, x + dx, y + dy);
      return t !== null && !keep.has(t);
    };
    if (other(0, -1)) rect(ctx, X, Y, 16, 1, lip);
    if (other(0, 1)) rect(ctx, X, Y + 15, 16, 1, lip);
    if (other(-1, 0)) rect(ctx, X, Y, 1, 16, lip);
    if (other(1, 0)) rect(ctx, X + 15, Y, 1, 16, lip);
  }
  function dirtTile(ctx, map, x, y, X, Y, n, pal) {
    rect(ctx, X, Y, 16, 16, pal[1]);
    if (n % 3 === 0) rect(ctx, X + (n % 12) + 2, Y + ((n >> 4) % 12) + 2, 2, 1, pal[2]);
    if (n % 4 === 1) rect(ctx, X + ((n >> 2) % 12) + 1, Y + ((n >> 6) % 12) + 2, 1, 1, pal[0]);
    if (n % 5 === 2) rect(ctx, X + ((n >> 3) % 10) + 3, Y + ((n >> 8) % 10) + 3, 1, 1, pal[3]);
    edges(ctx, map, x, y, X, Y, pal[2], walkLike);
  }
  function roadTile(ctx, map, x, y, X, Y, n, style) {
    const c = style.road;
    rect(ctx, X, Y, 16, 16, c[0]);
    if (style.roadKind === 'slab') {
      const off = y % 2 ? 0 : 8;
      rect(ctx, X, Y + 7, 16, 1, c[1]);
      rect(ctx, X, Y + 15, 16, 1, c[1]);
      rect(ctx, X + ((off + 4) % 16), Y, 1, 7, c[1]);
      rect(ctx, X + ((off + 12) % 16), Y + 8, 1, 7, c[1]);
      if (n % 6 === 0) rect(ctx, X + 3, Y + 3, 2, 1, c[2]);
    } else if (style.roadKind === 'cobble') {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const sx = X + i * 4 + (j % 2 ? 2 : 0), sy = Y + j * 4;
          rect(ctx, sx, sy + 3, 3, 1, c[1]);
          rect(ctx, sx + 3, sy, 1, 3, c[1]);
          if ((n >> (i + j)) % 7 === 0) rect(ctx, sx + 1, sy + 1, 1, 1, c[2]);
        }
    } else {
      rect(ctx, X, Y, 16, 16, c[1]);
      if (n % 3 === 0) rect(ctx, X + (n % 13) + 1, Y + ((n >> 5) % 13) + 1, 1, 1, c[0]);
      if (n % 4 === 0) rect(ctx, X + ((n >> 2) % 13) + 1, Y + ((n >> 7) % 13) + 1, 1, 1, c[2]);
      // A dashed centre line along long horizontal streets.
      const left = T(map, x - 1, y), right = T(map, x + 1, y);
      if (left === 'r' && right === 'r' && T(map, x, y - 1) !== 'r' && T(map, x, y + 1) !== 'r' && x % 2 === 0)
        rect(ctx, X + 4, Y + 7, 8, 2, '#f1e7c0');
    }
    edges(ctx, map, x, y, X, Y, c[2], walkLike);
  }
  function plazaTile(ctx, map, x, y, X, Y) {
    const a = stone[0], b = stone[1];
    rect(ctx, X, Y, 16, 16, (x + y) % 2 ? a : b);
    rect(ctx, X, Y, 16, 1, stone[2]);
    rect(ctx, X, Y, 1, 16, stone[2]);
    rect(ctx, X + 2, Y + 2, 2, 2, (x + y) % 2 ? b : a);
  }
  function waterTile(ctx, map, x, y, X, Y, n, season) {
    rect(ctx, X, Y, 16, 16, water[2]);
    if (n % 3 === 0) rect(ctx, X + (n % 10) + 2, Y + ((n >> 3) % 10) + 3, 4, 1, water[1]);
    if (n % 4 === 1) rect(ctx, X + ((n >> 2) % 10) + 1, Y + ((n >> 6) % 10) + 2, 3, 1, water[3]);
    const land = (dx, dy) => {
      const t = T(map, x + dx, y + dy);
      return t !== null && t !== 'w' && t !== 'b';
    };
    const bank = map.region === 'in' ? stone : stone;
    if (land(0, -1)) {
      rect(ctx, X, Y, 16, 3, bank[2]);
      rect(ctx, X, Y, 16, 1, bank[1]);
      rect(ctx, X, Y + 3, 16, 1, water[3]);
      for (let i = 0; i < 16; i += 4) rect(ctx, X + i, Y + 1, 1, 2, bank[3]);
    }
    if (land(0, 1)) {
      rect(ctx, X, Y + 14, 16, 2, bank[2]);
      rect(ctx, X, Y + 13, 16, 1, water[1]);
    }
    if (land(-1, 0)) {
      rect(ctx, X, Y, 2, 16, bank[2]);
      rect(ctx, X + 2, Y, 1, 16, water[3]);
    }
    if (land(1, 0)) {
      rect(ctx, X + 14, Y, 2, 16, bank[2]);
      rect(ctx, X + 13, Y, 1, 16, water[3]);
    }
    if (season.lotus && n % 5 === 0) {
      rect(ctx, X + 4, Y + 6, 6, 4, '#4f9c4a');
      rect(ctx, X + 5, Y + 5, 4, 1, '#4f9c4a');
      rect(ctx, X + 6, Y + 6, 1, 2, '#2f6a3a');
      if (n % 2) {
        rect(ctx, X + 9, Y + 3, 3, 3, '#ffb3c8');
        rect(ctx, X + 10, Y + 3, 1, 1, '#fff0f4');
      }
    }
    if (season.snow >= 1) rect(ctx, X + 1, Y + 5, 14, 6, '#c8e6f5');
  }
  function bridgeTile(ctx, map, x, y, X, Y, region) {
    const vertical = T(map, x, y - 1) === 'b' || T(map, x, y + 1) === 'b' || walkLike.has(T(map, x, y - 1)) && T(map, x - 1, y) === 'w';
    const stoneBridge = region === 'cn' || region === 'eu';
    const base = stoneBridge ? stone : dirt;
    rect(ctx, X, Y, 16, 16, water[2]);
    if (vertical) {
      rect(ctx, X + 1, Y, 14, 16, base[1]);
      for (let j = 0; j < 16; j += 4) rect(ctx, X + 1, Y + j, 14, 1, base[2]);
      rect(ctx, X, Y, 2, 16, base[3]);
      rect(ctx, X + 14, Y, 2, 16, base[3]);
      rect(ctx, X, Y + 3, 2, 2, INK);
      rect(ctx, X + 14, Y + 11, 2, 2, INK);
    } else {
      rect(ctx, X, Y + 1, 16, 14, base[1]);
      for (let i = 0; i < 16; i += 4) rect(ctx, X + i, Y + 1, 1, 14, base[2]);
      rect(ctx, X, Y, 16, 2, base[3]);
      rect(ctx, X, Y + 14, 16, 2, base[3]);
    }
  }
  function channelTile(ctx, map, x, y, X, Y, g, n) {
    grassTile(ctx, X, Y, g, n);
    rect(ctx, X, Y + 3, 16, 10, stone[2]);
    rect(ctx, X, Y + 5, 16, 6, water[2]);
    rect(ctx, X, Y + 5, 16, 1, water[3]);
    rect(ctx, X, Y + 3, 16, 1, stone[1]);
    rect(ctx, X, Y + 12, 16, 1, stone[3]);
    if (n % 2) rect(ctx, X + (n % 9) + 2, Y + 7, 4, 1, water[1]);
  }
  function stepsTile(ctx, X, Y) {
    for (let j = 0; j < 4; j++) {
      rect(ctx, X, Y + j * 4, 16, 3, stone[1]);
      rect(ctx, X, Y + j * 4 + 3, 16, 1, stone[3]);
      rect(ctx, X, Y + j * 4, 16, 1, stone[0]);
    }
  }
  function sandTile(ctx, X, Y, n) {
    rect(ctx, X, Y, 16, 16, dirt[0]);
    if (n % 2) rect(ctx, X + (n % 12) + 2, Y + ((n >> 3) % 12) + 2, 1, 1, dirt[2]);
    if (n % 3) rect(ctx, X + ((n >> 2) % 12) + 2, Y + ((n >> 5) % 12) + 2, 1, 1, dirt[1]);
  }
  function floorTile(ctx, X, Y, kind, region, x, y) {
    const woods = { home: ['#e2b07a', '#c98f5c', '#a26d45'], school: ['#e8c48e', '#cfa46c', '#a67c4c'] };
    const tiles = {
      cn: ['#e9e4d6', '#d2cbb8'], in: ['#f0e6d6', '#d8c8b0'], eu: ['#ecd2a8', '#d2b080'], us: ['#e8d2b4', '#cfb08a'],
    };
    if (['clinic', 'mall', 'office'].includes(kind)) {
      rect(ctx, X, Y, 16, 16, (x + y) % 2 ? '#eef3f5' : '#dfe8ec');
      rect(ctx, X, Y, 16, 1, '#c6d2d8');
      rect(ctx, X, Y, 1, 16, '#c6d2d8');
      return;
    }
    if (['market', 'work'].includes(kind)) {
      rect(ctx, X, Y, 16, 16, '#cfc8bc');
      if ((x * 7 + y * 3) % 5 === 0) rect(ctx, X + 4, Y + 6, 2, 1, '#b5ad9f');
      rect(ctx, X, Y + 15, 16, 1, '#bdb5a8');
      return;
    }
    if (region === 'in' || region === 'cn') {
      const t = tiles[region];
      rect(ctx, X, Y, 16, 16, (x + y) % 2 ? t[0] : t[1]);
      rect(ctx, X, Y, 16, 1, '#bfb39f');
      rect(ctx, X, Y, 1, 16, '#bfb39f');
      if (region === 'in') rect(ctx, X + 6, Y + 6, 4, 4, (x + y) % 2 ? t[1] : t[0]);
      return;
    }
    const w = woods[kind] || woods.home;
    rect(ctx, X, Y, 16, 16, w[0]);
    for (let j = 0; j < 16; j += 4) rect(ctx, X, Y + j + 3, 16, 1, w[1]);
    rect(ctx, X + ((y * 5) % 16), Y, 1, 3, w[2]);
    rect(ctx, X + ((y * 5 + 8) % 16), Y + 4, 1, 3, w[2]);
    rect(ctx, X + ((y * 5 + 3) % 16), Y + 8, 1, 3, w[2]);
    rect(ctx, X + ((y * 5 + 11) % 16), Y + 12, 1, 3, w[2]);
  }
  function rugTile(ctx, map, x, y, X, Y) {
    const c = ['#c95a5a', '#e8b25a', '#f6e2b0'];
    rect(ctx, X, Y, 16, 16, c[0]);
    const at = (dx, dy) => T(map, x + dx, y + dy) === 'R';
    if (!at(0, -1)) rect(ctx, X, Y, 16, 2, c[1]);
    if (!at(0, 1)) rect(ctx, X, Y + 14, 16, 2, c[1]);
    if (!at(-1, 0)) rect(ctx, X, Y, 2, 16, c[1]);
    if (!at(1, 0)) rect(ctx, X + 14, Y, 2, 16, c[1]);
    if ((x + y) % 2) rect(ctx, X + 6, Y + 6, 4, 4, c[2]);
  }
  function matTile(ctx, X, Y) {
    rect(ctx, X + 1, Y + 4, 14, 10, '#7a4a3a');
    rect(ctx, X + 2, Y + 5, 12, 8, '#b5654a');
    for (let i = 3; i < 13; i += 2) rect(ctx, X + i, Y + 6, 1, 6, '#d8875f');
  }

  // ---- Trees and plants ------------------------------------------------------------
  function roundTree(ctx, X, Y, l, trunk, n) {
    rect(ctx, X + 6, Y + 11, 4, 5, INK);
    rect(ctx, X + 7, Y + 11, 2, 4, trunk);
    // Canopy: a chunky circle with an outline, shade and a highlight.
    const rows = [
      '.....oooooo.....',
      '...oo222222oo...',
      '..o2222222222o..',
      '.o221111111222o.',
      '.o211000011112o.',
      'o21100000111122o',
      'o21100011111122o',
      'o21111111111122o',
      'o22111111111222o',
      '.o22111111122o3.',
      '.oo222222222oo..',
      '...oooooooooo...',
    ];
    bmp(ctx, X, Y - 1, rows, { o: INK, 0: l[0], 1: l[1], 2: l[2], 3: l[2] });
    if (n % 3 === 0) rect(ctx, X + 10, Y + 5, 2, 1, l[0]);
  }
  function blossomTree(ctx, X, Y, n) {
    roundTree(ctx, X, Y, leaves.blossom, '#7a4d3a', n);
    rect(ctx, X + 4, Y + 3, 1, 1, '#ffffff');
    rect(ctx, X + 11, Y + 6, 1, 1, '#ffffff');
  }
  function bareTree(ctx, X, Y, snow) {
    rect(ctx, X + 7, Y + 4, 2, 12, '#5f4636');
    rect(ctx, X + 6, Y + 13, 4, 3, INK);
    rect(ctx, X + 7, Y + 13, 2, 2, '#5f4636');
    bmp(ctx, X, Y, [
      '................',
      '...o....o..o....',
      '....o..o..o.....',
      '.o...o.o.o...o..',
      '..o...ooo...o...',
      '...oo..o..oo....',
      '.....o.o.o......',
      '......ooo.......',
    ], { o: '#5f4636' });
    if (snow) {
      rect(ctx, X + 3, Y + 1, 3, 1, WHITE);
      rect(ctx, X + 8, Y + 1, 3, 1, WHITE);
      rect(ctx, X + 1, Y + 3, 2, 1, WHITE);
      rect(ctx, X + 12, Y + 3, 3, 1, WHITE);
    }
  }
  function firTree(ctx, X, Y, snow) {
    const l = leaves.fir;
    bmp(ctx, X, Y - 1, [
      '.......oo.......',
      '......o11o......',
      '.....o1012o.....',
      '....o110122o....',
      '.....o1122o.....',
      '....o110122o....',
      '...o11001222o...',
      '....o111222o....',
      '...o11011222o...',
      '..o1100112222o..',
      '.o111111122222o.',
      '..oooooooooooo..',
    ], { o: INK, 0: snow ? WHITE : l[0], 1: l[1], 2: l[2] });
    rect(ctx, X + 6, Y + 11, 4, 5, INK);
    rect(ctx, X + 7, Y + 11, 2, 4, '#6b4a36');
  }
  function willow(ctx, X, Y, l, n) {
    roundTree(ctx, X, Y, l, '#6b4a36', n);
    for (const dx of [2, 5, 10, 13]) {
      rect(ctx, X + dx, Y + 8, 1, 6, l[2]);
      rect(ctx, X + dx, Y + 14, 1, 1, l[1]);
    }
  }
  function palm(ctx, X, Y, l) {
    rect(ctx, X + 7, Y + 5, 2, 11, '#8a6a46');
    rect(ctx, X + 6, Y + 13, 4, 3, INK);
    bmp(ctx, X, Y, [
      '..oo.......oo...',
      '.o11o.oo..o11o..',
      'o1221o11oo1221o.',
      '.oo2211111122oo.',
      '...o22111122o...',
      '..o221o11o122o..',
      '.o22o..oo..o22o.',
      '.oo..........oo.',
    ], { o: INK, 1: l[1], 2: l[2] });
  }
  function hedge(ctx, X, Y, l, map, x, y) {
    const same = (dx, dy) => T(map, x + dx, y + dy) === 'h';
    rect(ctx, X, Y + 3, 16, 13, INK);
    rect(ctx, X + (same(-1, 0) ? 0 : 1), Y + 4, 16 - (same(-1, 0) ? 0 : 1) - (same(1, 0) ? 0 : 1), 11, l[1]);
    rect(ctx, X + 2, Y + 5, 12, 2, l[0]);
    rect(ctx, X + 1, Y + 12, 14, 3, l[2]);
    for (let i = 3; i < 14; i += 5) rect(ctx, X + i, Y + 8, 2, 1, l[2]);
  }
  function rock(ctx, X, Y) {
    bmp(ctx, X, Y + 3, [
      '................',
      '.....oooooo.....',
      '...oo000111oo...',
      '..o0001111112o..',
      '.o001111111122o.',
      '.o011111111222o.',
      '.o111111112222o.',
      '..o1111122222o..',
      '...oooooooooo...',
    ], { o: INK, 0: stone[0], 1: stone[1], 2: stone[2] });
  }
  function vines(ctx, X, Y, s) {
    const l = s.leaf === 'autumn' ? leaves.autumn : s.snow ? null : leaves.summer;
    rect(ctx, X, Y, 16, 16, grass[s.grass][1]);
    rect(ctx, X + 1, Y + 2, 1, 13, '#6b4a36');
    rect(ctx, X + 14, Y + 2, 1, 13, '#6b4a36');
    rect(ctx, X, Y + 4, 16, 1, '#8a7a6a');
    if (l) {
      rect(ctx, X, Y + 3, 16, 9, INK);
      rect(ctx, X, Y + 4, 16, 7, l[1]);
      rect(ctx, X + 2, Y + 4, 12, 2, l[0]);
      rect(ctx, X, Y + 9, 16, 2, l[2]);
      if (s.leaf === 'autumn' || s.leaf === 'summer')
        for (const gx of [3, 8, 12]) {
          rect(ctx, X + gx, Y + 10, 2, 3, '#6a3a8a');
          rect(ctx, X + gx, Y + 10, 1, 1, '#a46ad0');
        }
    }
  }

  // ---- Buildings --------------------------------------------------------------
  const signs = {
    cn: { school: 'SCHOOL', work: 'WORKSHOP', community: 'HALL', eatery: 'NOODLES', market: 'MARKET', mall: 'PLAZA', clinic: 'HEALTH', park: 'PARK', office: 'TECH', college: 'COLLEGE', leisure: 'TEAHOUSE' },
    in: { school: 'SCHOOL', work: 'GARAGE', community: 'GHAT', eatery: 'TIFFIN', market: 'MANDAI', mall: 'MALL', clinic: 'HEALTH', park: 'MAIDAN', office: 'IT PARK', college: 'INSTITUTE', leisure: 'TALKIES' },
    eu: { school: 'SCHULE', work: 'WERKSTATT', community: 'PAVILLON', eatery: 'GASTHAUS', market: 'MARKT', mall: 'KAUFHAUS', clinic: 'PRAXIS', park: 'VEREIN', office: 'CAMPUS', college: 'HOCHSCHULE', leisure: 'WEINGARTEN' },
    us: { school: 'SCHOOL', work: 'MACHINE', community: 'LIBRARY', eatery: 'DINER', market: 'MARKET', mall: 'MALL', clinic: 'CLINIC', park: 'BALLPARK', office: 'ROBOTICS', college: 'COLLEGE', leisure: 'LANES' },
  };
  const signColors = {
    school: ['#3e6fb5', WHITE], work: ['#6b6f78', '#ffe46b'], community: ['#3f8a5a', WHITE],
    eatery: ['#c0392b', '#ffe9a8'], market: ['#e08a2e', WHITE], mall: ['#7a4fb0', WHITE],
    clinic: ['#fbf7ef', '#2f8a7a'], park: ['#3f7a3c', WHITE], office: ['#22427c', '#9fe8ff'],
    college: ['#7a2f3a', '#ffe46b'], leisure: ['#2d2a45', '#ff9fd0'],
  };
  function signBoard(ctx, cx, y, text, colors, maxW) {
    const label = PixelFont.fit(text, maxW - 6);
    const w = Math.min(maxW, PixelFont.measure(label) + 7);
    const x = Math.round(cx - w / 2);
    box(ctx, x, y, w, 11, colors[0]);
    rect(ctx, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,0.35)');
    PixelFont.draw(ctx, label, x + 4, y + 1, colors[1]);
  }
  function windowAt(ctx, x, y, style, wall) {
    if (style === 'lattice') {
      box(ctx, x, y, 10, 9, '#6b4a36');
      rect(ctx, x + 1, y + 1, 8, 7, '#d8c49a');
      for (let i = 2; i < 9; i += 2) rect(ctx, x + i, y + 1, 1, 7, '#6b4a36');
      rect(ctx, x + 1, y + 4, 8, 1, '#6b4a36');
      return;
    }
    box(ctx, x, y, 10, 9, '#f4efe6');
    rect(ctx, x + 1, y + 1, 8, 7, '#5fa8d8');
    rect(ctx, x + 2, y + 2, 2, 1, '#d9f3ff');
    rect(ctx, x + 2, y + 3, 1, 1, '#d9f3ff');
    if (style === 'grill') for (let i = 2; i < 9; i += 2) rect(ctx, x + i, y + 1, 1, 7, '#3c4a52');
    if (style === 'sash') rect(ctx, x + 1, y + 4, 8, 1, '#f4efe6');
    if (style === 'box') {
      rect(ctx, x - 1, y + 8, 12, 3, INK);
      rect(ctx, x, y + 8, 10, 2, '#8a5a3a');
      rect(ctx, x + 1, y + 7, 2, 1, '#ff5e5e');
      rect(ctx, x + 5, y + 7, 2, 1, '#ff5e5e');
      rect(ctx, x + 3, y + 7, 1, 1, '#4f9c4a');
    }
    void wall;
  }
  function doorAt(ctx, x, y, kind, style, region) {
    // x, y is the top-left of the door tile.
    if (['mall', 'clinic', 'office'].includes(kind)) {
      box(ctx, x + 1, y + 2, 14, 14, '#9fd6ec');
      rect(ctx, x + 7, y + 3, 2, 13, '#e8f6fb');
      rect(ctx, x + 2, y + 3, 2, 3, '#e8f6fb');
      return;
    }
    if (kind === 'work') {
      box(ctx, x - 6, y + 1, 28, 15, '#8c939e');
      for (let j = 3; j < 15; j += 3) rect(ctx, x - 5, y + j, 26, 1, '#6b717c');
      return;
    }
    if (kind === 'market') {
      rect(ctx, x - 4, y + 2, 24, 14, '#4a3a34');
      rect(ctx, x - 3, y + 3, 22, 13, '#6b5248');
      return;
    }
    const c = style.door;
    box(ctx, x + 3, y + 3, 10, 13, c);
    rect(ctx, x + 4, y + 4, 8, 1, 'rgba(255,255,255,0.25)');
    rect(ctx, x + 10, y + 10, 1, 2, '#ffe46b');
    if (region === 'cn') {
      rect(ctx, x + 7, y + 4, 1, 12, INK);
      rect(ctx, x + 1, y + 2, 2, 12, '#c0392b');
      rect(ctx, x + 13, y + 2, 2, 12, '#c0392b');
    }
    rect(ctx, x + 2, y + 15, 12, 1, stone[2]);
  }
  function roofTiles(ctx, X, Y, w, h, r, kind) {
    // Shingle rows with a ridge highlight and a dark eave.
    box(ctx, X, Y, w, h, r[1]);
    if (kind === 'tile') {
      for (let i = 2; i < w - 2; i += 3) rect(ctx, X + i, Y + 2, 1, h - 5, r[2]);
      rect(ctx, X + 1, Y + 1, w - 2, 2, r[3]);
      rect(ctx, X + 1, Y + h - 4, w - 2, 1, r[0]);
      // Upturned eaves at both ends.
      rect(ctx, X - 2, Y + h - 5, 3, 2, INK);
      rect(ctx, X + w - 1, Y + h - 5, 3, 2, INK);
      rect(ctx, X - 2, Y + h - 7, 1, 2, INK);
      rect(ctx, X + w + 1, Y + h - 7, 1, 2, INK);
    } else {
      for (let j = 4; j < h - 3; j += 4) {
        rect(ctx, X + 1, Y + j, w - 2, 1, r[2]);
        for (let i = (j / 4) % 2 ? 3 : 7; i < w - 1; i += 8) rect(ctx, X + i, Y + j - 3, 1, 3, r[2]);
      }
      rect(ctx, X + 1, Y + 1, w - 2, 1, r[0]);
    }
    rect(ctx, X + 1, Y + h - 3, w - 2, 2, r[3]);
  }
  function flatRoof(ctx, X, Y, w, h, r, extras, n) {
    box(ctx, X, Y, w, h, r[0]);
    rect(ctx, X + 1, Y + 1, w - 2, 2, r[1]);
    rect(ctx, X + 2, Y + 3, w - 4, h - 6, r[0]);
    rect(ctx, X + 1, Y + h - 3, w - 2, 2, r[2]);
    if (extras === 'tank') {
      const tx = X + 4 + (n % Math.max(1, w - 18));
      box(ctx, tx, Y + 3, 10, 8, '#2b2b33');
      rect(ctx, tx + 1, Y + 4, 8, 1, '#4b4b58');
      if (w > 40) {
        box(ctx, X + w - 16, Y + 4, 8, 6, '#4a8fd0');
        rect(ctx, X + w - 15, Y + 5, 6, 1, '#9fd6ff');
      }
    } else if (extras === 'ac') {
      for (let i = X + 4; i < X + w - 12; i += 14) {
        box(ctx, i, Y + 4, 9, 6, stone[1]);
        rect(ctx, i + 2, Y + 6, 5, 2, stone[3]);
      }
    } else if (extras === 'cornice') {
      rect(ctx, X, Y + h - 4, w, 2, INK);
      rect(ctx, X + 1, Y + h - 4, w - 2, 1, '#e8e0d0');
      for (let i = X + 2; i < X + w - 2; i += 4) rect(ctx, i, Y + h - 3, 2, 1, '#bdb3a2');
    }
  }
  function wallBase(ctx, X, Y, w, h, c) {
    box(ctx, X, Y, w, h, c[0]);
    rect(ctx, X + 1, Y + h - 4, w - 2, 3, c[1]);
    rect(ctx, X + 1, Y + 1, w - 2, 1, c[1]);
  }
  function brick(ctx, X, Y, w, h, c) {
    for (let j = 2; j < h - 4; j += 3) {
      rect(ctx, X + 1, Y + j, w - 2, 1, c[1]);
      for (let i = (j % 2 ? 2 : 5); i < w - 1; i += 6) rect(ctx, X + i, Y + j + 1, 1, 2, c[1]);
    }
  }
  function halfTimber(ctx, X, Y, w, h, trim) {
    rect(ctx, X + 1, Y + 1, w - 2, 1, trim);
    for (let i = X + 4; i < X + w - 3; i += 12) rect(ctx, i, Y + 1, 1, h - 4, trim);
    for (let i = X + 4; i < X + w - 10; i += 12) {
      for (let k = 0; k < Math.min(10, h - 6); k++) rect(ctx, i + k, Y + 2 + k, 1, 1, trim);
    }
  }

  function building(ctx, b, region, season, festival) {
    const style = regionStyle[region];
    const X = b.x * TILE, Y = b.y * TILE, PW = b.w * TILE, PH = b.h * TILE;
    const n = b.style;
    const kind = b.kind;
    if (kind === 'park') return parkFront(ctx, b, region, season);
    const wallRows = kind === 'office' ? 3.4 : b.h >= 5 ? 2.6 : 2;
    const wallH = Math.round(wallRows * TILE);
    const roofH = PH - wallH;
    const walls = style.walls;
    let wall = walls[n % walls.length];
    if (region === 'cn') wall = walls[0];
    if (kind === 'clinic') wall = ['#fbfbf6', '#dfe6e6', '#aab8b8'];
    if (kind === 'office') wall = ['#bfe3f2', '#8fb9d0', '#5f86a0'];
    if (kind === 'mall') wall = region === 'us' ? ['#e9dcc8', '#c9b89c', '#9a8a70'] : ['#f2e9dc', '#d8c8b0', '#a8977c'];
    const roof = style.roofs[(n >> 3) % style.roofs.length];
    const wy = Y + roofH - 2;

    // Ground shadow.
    rect(ctx, X + 2, Y + PH - 2, PW, 2, 'rgba(33,26,43,0.25)');
    // Walls.
    wallBase(ctx, X + 1, wy, PW - 2, PH - roofH + 2, wall);
    if (region === 'us' && wall[0] === '#f2a07b' || region === 'us' && wall[0] === '#e9b08c') brick(ctx, X + 1, wy, PW - 2, PH - roofH + 2, wall);
    if (region === 'eu' && n % 3 === 0 && ['house', 'home', 'eatery', 'leisure'].includes(kind)) halfTimber(ctx, X + 1, wy, PW - 2, PH - roofH + 2, style.trim);
    if (region === 'cn') {
      rect(ctx, X + 2, Y + PH - 7, PW - 4, 4, '#5f6674');
      rect(ctx, X + 2, Y + PH - 7, PW - 4, 1, '#8a919e');
    }
    // Windows across the wall, skipping the door and its neighbours.
    const door = (b.door.x - b.x) * TILE;
    const rows = kind === 'office' ? 3 : 1;
    for (let r = 0; r < rows; r++) {
      const wyRow = kind === 'office' ? wy + 5 + r * 13 : wy + 6;
      for (let i = 0; i < b.w; i++) {
        const cx = X + i * TILE + 3;
        if (kind !== 'office' && Math.abs(i * TILE - door) < 20) continue;
        if (kind === 'office' && r === rows - 1 && Math.abs(i * TILE - door) < 12) continue;
        if (kind === 'office') {
          box(ctx, cx - 1, wyRow, 12, 9, '#4a7ea8');
          rect(ctx, cx, wyRow + 1, 10, 3, '#9fe0ff');
          rect(ctx, cx, wyRow + 4, 10, 4, '#5f9cc8');
        } else windowAt(ctx, cx, wyRow, style.window, wall);
      }
    }
    // Roof.
    if (kind === 'office') flatRoof(ctx, X, Y, PW, roofH + 2, ['#d6dbe2', '#b4bcc8', '#8a94a4'], 'ac', n);
    else if (kind === 'work') {
      box(ctx, X, Y, PW, roofH + 2, '#9aa1ac');
      for (let i = 0; i < PW; i += 12) {
        rect(ctx, X + i + 1, Y + 1, 6, roofH - 2, '#c9d0d8');
        rect(ctx, X + i + 7, Y + 1, 5, roofH - 2, '#7a818d');
        rect(ctx, X + i + 2, Y + 3, 4, 3, '#9fe0ff');
      }
      rect(ctx, X + 1, Y + roofH - 1, PW - 2, 2, '#4f5560');
    } else if (style.roof === 'flat' && kind !== 'market') {
      flatRoof(ctx, X, Y, PW, roofH + 2, roof, ['house', 'home', 'eatery', 'clinic'].includes(kind) ? 'tank' : 'none', n);
    } else if (style.roof === 'flat-cornice' && ['house', 'home', 'eatery', 'community', 'leisure', 'market'].includes(kind) && n % 2 === 0) {
      flatRoof(ctx, X, Y, PW, roofH + 2, ['#6f7890', '#5b6680', '#3f4860', '#262c40'], 'cornice', n);
    } else {
      roofTiles(ctx, X, Y, PW, roofH + 2, roof, style.roof === 'tile' ? 'tile' : 'shingle');
      if (style.roof === 'steep' && b.w >= 5) {
        const dx = X + PW - 22;
        box(ctx, dx, Y + 4, 12, 10, wall[0]);
        rect(ctx, dx - 1, Y + 3, 14, 3, roof[3]);
        rect(ctx, dx + 3, Y + 7, 6, 5, '#5fa8d8');
      }
      if (region === 'us' && style.roof !== 'tile' && kind === 'house' && n % 3 === 1) {
        rect(ctx, X + 6, Y + 2, 6, 8, INK);
        rect(ctx, X + 7, Y + 2, 4, 7, '#a2463a');
      }
    }
    if (season.snow >= 1 || (season.snow && n % 3 === 0)) {
      rect(ctx, X + 1, Y + 1, PW - 2, 3, WHITE);
      rect(ctx, X + 1, Y + 4, PW - 2, 1, '#cfdcea');
      for (let i = 3; i < PW - 3; i += 7) rect(ctx, X + i, Y + 4, 2, 2, WHITE);
    }

    // Front details by kind.
    const dx = X + door, dy = Y + PH - TILE;
    const sc = signColors[kind];
    if (kind === 'eatery' || kind === 'market' || (kind === 'leisure' && region !== 'eu')) {
      const stripes = kind === 'market' ? ['#ffffff', '#e05f45'] : kind === 'leisure' ? ['#2d2a45', '#ff9fd0'] : ['#ffffff', '#3f8a5a'];
      const aw = Math.min(PW - 8, kind === 'market' ? PW - 8 : 44);
      const ax = kind === 'market' ? X + 4 : dx + 8 - aw / 2;
      rect(ctx, ax, wy + 2, aw, 7, INK);
      for (let i = 0; i < aw - 2; i += 4) rect(ctx, ax + 1 + i, wy + 3, 2, 5, stripes[(i / 4) % 2 ? 1 : 0]);
      for (let i = 0; i < aw - 2; i += 4) rect(ctx, ax + 1 + i, wy + 3, 2, 5, (i / 4) % 2 ? stripes[1] : stripes[0]);
      for (let i = 0; i < aw; i += 4) rect(ctx, ax + i, wy + 8, 3, 2, (i / 4) % 2 ? stripes[1] : stripes[0]);
    }
    if (kind === 'market') {
      // Crates of produce in front of the open hall.
      const colors = ['#e05f45', '#ffd84d', '#6fb94b', '#ff9f2e'];
      for (let i = 0; i < b.w - 1; i++) {
        if (Math.abs(i * TILE - door) < 14) continue;
        const cx = X + 4 + i * TILE;
        box(ctx, cx, Y + PH - 9, 11, 7, '#a26d45');
        rect(ctx, cx + 1, Y + PH - 10, 9, 3, colors[(i + n) % 4]);
        rect(ctx, cx + 2, Y + PH - 10, 2, 1, '#ffffff');
      }
    }
    if (kind === 'school' || kind === 'college') {
      const cx = X + PW / 2;
      if (kind === 'school') {
        rect(ctx, cx - 6, Y + 1, 12, 12, INK);
        rect(ctx, cx - 5, Y + 2, 10, 10, WHITE);
        rect(ctx, cx, Y + 3, 1, 5, INK);
        rect(ctx, cx, Y + 7, 3, 1, INK);
      } else {
        for (let i = X + 6; i < X + PW - 6; i += 9) {
          if (Math.abs(i - dx - 8) < 10) continue;
          rect(ctx, i, wy + 3, 4, PH - roofH - 6, WHITE);
          rect(ctx, i + 3, wy + 3, 1, PH - roofH - 6, '#c9c2b4');
        }
      }
      // Flag pole.
      rect(ctx, X + PW - 4, Y - 10, 1, 14, INK);
      rect(ctx, X + PW - 3, Y - 10, 7, 5, region === 'us' ? '#3b5d86' : region === 'in' ? '#ff9f2e' : region === 'cn' ? '#d9332b' : '#3f8a5a');
    }
    if (kind === 'clinic') {
      const cx = X + 6, cy = wy + 3;
      box(ctx, cx, cy, 11, 11, WHITE);
      rect(ctx, cx + 4, cy + 2, 3, 7, '#2f9a7a');
      rect(ctx, cx + 2, cy + 4, 7, 3, '#2f9a7a');
    }
    if (kind === 'leisure' && region === 'cn') {
      for (const lx of [X + 4, X + PW - 9]) {
        rect(ctx, lx + 2, wy - 1, 1, 3, INK);
        box(ctx, lx, wy + 2, 6, 7, '#d9332b');
        rect(ctx, lx + 1, wy + 3, 1, 4, '#ff8a6a');
        rect(ctx, lx + 2, wy + 9, 2, 2, '#ffd84d');
      }
    }
    if (kind === 'leisure' && region === 'eu') {
      for (const tx of [X - 10, X + PW + 2]) {
        if (tx < 0) continue;
      }
    }
    if (kind === 'community' && region === 'in') {
      // An open pavilion by the ghat.
      for (let i = X + 4; i < X + PW - 4; i += 12) rect(ctx, i, wy + 2, 3, PH - roofH - 4, WHITE);
    }
    if (kind === 'eatery' && region === 'cn') {
      rect(ctx, dx - 6, wy + 10, 1, 4, INK);
      box(ctx, dx - 9, wy + 13, 7, 8, '#d9332b');
    }
    if (kind === 'eatery' && region === 'us') {
      box(ctx, X + PW - 18, wy - 6, 14, 8, '#c0392b');
      PixelFont.draw(ctx, 'EAT', X + PW - 16, wy - 6, '#ffe9a8');
    }
    doorAt(ctx, dx, dy, kind, style, region);
    if (b.place !== null && sc) {
      const label = signs[region][kind] || kind.toUpperCase();
      signBoard(ctx, dx + 8, wy - 7 + (kind === 'office' ? 0 : 0), label, sc, PW - 4);
    }
    if (b.place === 0) {
      // Home: a potted plant and a welcome mat.
      rect(ctx, dx + 3, dy + 15, 10, 1, '#b5654a');
    }
    if (festival && (b.place !== null || n % 3 === 0)) festivalDressing(ctx, b, festival, X, Y, PW, PH, wy);
  }
  function parkFront(ctx, b, region, season) {
    const X = b.x * TILE, Y = b.y * TILE, PW = b.w * TILE, PH = b.h * TILE;
    const g = grass[season.grass];
    rect(ctx, X, Y, PW, PH, g[1]);
    for (let i = 0; i < b.w; i++)
      for (let j = 0; j < b.h; j++) grassTile(ctx, X + i * TILE, Y + j * TILE, g, hash(b.x + i, b.y + j, 5));
    // Lawn features.
    const l = leaves[season.leaf];
    roundTree(ctx, X + 4, Y + 6, l, '#6b4a36', 3);
    roundTree(ctx, X + PW - 22, Y + 8, l, '#6b4a36', 4);
    if (region === 'us') {
      bmp(ctx, X + PW / 2 - 12, Y + 18, [
        '..........oo..........',
        '........oo..oo........',
        '......oo......oo......',
        '....oo..........oo....',
        '......oo......oo......',
        '........oo..oo........',
        '..........oo..........',
      ], { o: '#e3c587' });
    } else if (region === 'in') {
      rect(ctx, X + PW / 2 - 4, Y + 12, 8, 30, '#e3c587');
      rect(ctx, X + PW / 2 - 3, Y + 14, 1, 2, WHITE);
    } else if (region === 'eu') {
      rect(ctx, X + 22, Y + 14, 1, 16, WHITE);
      rect(ctx, X + PW - 24, Y + 14, 1, 16, WHITE);
      rect(ctx, X + 22, Y + 21, PW - 45, 1, 'rgba(255,255,255,0.6)');
    } else {
      box(ctx, X + PW / 2 - 9, Y + 18, 18, 11, '#3f8a5a');
      rect(ctx, X + PW / 2, Y + 18, 1, 11, WHITE);
    }
    // Fence with a gate at the door.
    const gate = (b.door.x - b.x) * TILE;
    for (let i = 0; i < PW; i += 4) {
      if (i >= gate - 2 && i < gate + 16) continue;
      rect(ctx, X + i, Y + PH - 9, 2, 8, INK);
      rect(ctx, X + i, Y + PH - 9, 1, 7, '#e8d8b8');
    }
    rect(ctx, X, Y + PH - 7, PW, 1, INK);
    rect(ctx, X, Y + PH - 4, PW, 1, INK);
    for (let j = 0; j < PH; j += 4) {
      rect(ctx, X, Y + j, 2, 3, '#e8d8b8');
      rect(ctx, X + PW - 2, Y + j, 2, 3, '#e8d8b8');
    }
    rect(ctx, X + gate - 2, Y + PH - 16, 2, 15, INK);
    rect(ctx, X + gate + 16, Y + PH - 16, 2, 15, INK);
    signBoard(ctx, X + gate + 8, Y + PH - 22, signs[region].park, signColors.park, PW - 8);
  }
  function festivalDressing(ctx, b, festival, X, Y, PW, PH, wy) {
    if (festival.deco === 'lanterns' || festival.deco === 'diyas') {
      for (let i = X + 4; i < X + PW - 4; i += 10) {
        rect(ctx, i + 2, wy - 2, 1, 2, INK);
        box(ctx, i, wy, 5, 6, festival.deco === 'diyas' ? '#ff9f2e' : '#d9332b');
        rect(ctx, i + 1, wy + 1, 1, 3, '#ffe46b');
      }
    } else if (festival.deco === 'lights') {
      for (let i = X + 2; i < X + PW - 2; i += 5) rect(ctx, i, wy + ((i / 5) % 2 ? 1 : 0), 2, 2, ['#ff5e5e', '#ffe46b', '#6fd06f', '#6fb0ff'][(i / 5) % 4 | 0]);
    } else if (festival.deco === 'bunting') {
      for (let i = X + 2; i < X + PW - 4; i += 6) {
        const c = ['#ff5e5e', '#ffe46b', '#6fb0ff', '#ffffff'][(i / 6) % 4 | 0];
        rect(ctx, i, wy - 1, 5, 2, c);
        rect(ctx, i + 1, wy + 1, 3, 1, c);
        rect(ctx, i + 2, wy + 2, 1, 1, c);
      }
    } else if (festival.deco === 'pumpkins') {
      const px = X + 2, py = Y + PH - 8;
      box(ctx, px, py, 8, 7, '#ef8a2e');
      rect(ctx, px + 3, py - 1, 2, 2, '#4f9c4a');
      rect(ctx, px + 2, py + 3, 1, 1, INK);
      rect(ctx, px + 5, py + 3, 1, 1, INK);
    }
    void b;
  }

  // ---- Things on the map --------------------------------------------------------
  function lamp(ctx, X, Y, region) {
    rect(ctx, X + 7, Y + 2, 2, 13, INK);
    rect(ctx, X + 5, Y + 14, 6, 2, INK);
    if (region === 'cn') {
      box(ctx, X + 4, Y - 2, 8, 7, '#d9332b');
      rect(ctx, X + 6, Y - 1, 4, 4, '#ffb84d');
    } else {
      box(ctx, X + 4, Y - 1, 8, 6, '#3b3b45');
      rect(ctx, X + 5, Y, 6, 4, '#fff2a8');
    }
  }
  function bench(ctx, X, Y) {
    rect(ctx, X + 1, Y + 6, 14, 5, INK);
    rect(ctx, X + 2, Y + 7, 12, 3, '#b07a4a');
    rect(ctx, X + 1, Y + 3, 14, 3, INK);
    rect(ctx, X + 2, Y + 4, 12, 1, '#c98f5c');
    rect(ctx, X + 2, Y + 11, 2, 3, INK);
    rect(ctx, X + 12, Y + 11, 2, 3, INK);
  }
  function mailbox(ctx, X, Y) {
    rect(ctx, X + 7, Y + 8, 2, 7, INK);
    box(ctx, X + 4, Y + 3, 9, 7, '#3b5d86');
    rect(ctx, X + 5, Y + 4, 7, 1, '#6f95c0');
    rect(ctx, X + 11, Y + 1, 1, 4, '#d9332b');
  }
  function signpost(ctx, X, Y, bus) {
    rect(ctx, X + 7, Y + 6, 2, 10, INK);
    if (bus) {
      box(ctx, X + 2, Y, 12, 9, '#3b8a5a');
      rect(ctx, X + 4, Y + 2, 8, 4, WHITE);
      rect(ctx, X + 5, Y + 3, 6, 2, '#3b8a5a');
      return;
    }
    box(ctx, X + 1, Y + 1, 14, 9, '#b07a4a');
    rect(ctx, X + 3, Y + 3, 10, 1, '#6b4a36');
    rect(ctx, X + 3, Y + 6, 7, 1, '#6b4a36');
  }
  function plaque(ctx, X, Y) {
    box(ctx, X + 3, Y + 3, 10, 8, '#e8d8b8');
    rect(ctx, X + 5, Y + 5, 6, 1, '#8a6a46');
    rect(ctx, X + 5, Y + 7, 4, 1, '#8a6a46');
  }
  function feature(ctx, t, region, season) {
    const X = t.x * TILE, Y = t.y * TILE;
    if (region === 'eu') {
      // A fountain.
      box(ctx, X + 2, Y + 8, 28, 22, stone[1]);
      rect(ctx, X + 4, Y + 10, 24, 18, water[2]);
      rect(ctx, X + 6, Y + 12, 6, 1, water[1]);
      box(ctx, X + 13, Y + 2, 6, 18, stone[0]);
      rect(ctx, X + 14, Y + 1, 4, 2, water[1]);
    } else if (region === 'in') {
      // A banyan with a stone platform around it.
      box(ctx, X + 1, Y + 18, 30, 12, stone[1]);
      rect(ctx, X + 2, Y + 19, 28, 2, stone[0]);
      roundTree(ctx, X + 8, Y + 4, leaves[seasonOf('in', 2).leaf], '#6b4a36', 2);
      rect(ctx, X + 2, Y + 4, 28, 1, 'rgba(0,0,0,0)');
      bmp(ctx, X, Y - 4, [
        '....oooooooooooooooooooooooo....',
        '..oo11111111111111111111111oo...',
        '.o1111100001111111111111112222o.',
        'o111100000111111111111111122222o',
        'o111111111111111111111112222222o',
        '.o2222211111111111111122222222o.',
        '..ooo22222222222222222222222ooo.',
        '.....oooooooooooooooooooooo.....',
      ], { o: INK, 0: leaves.summer[0], 1: leaves.summer[1], 2: leaves.summer[2] });
      rect(ctx, X + 13, Y + 4, 6, 14, '#6b4a36');
      rect(ctx, X + 12, Y + 4, 1, 14, INK);
      rect(ctx, X + 19, Y + 4, 1, 14, INK);
      for (const rx of [6, 9, 23, 26]) rect(ctx, X + rx, Y + 4, 1, 10, '#8a6a46');
    } else if (region === 'us') {
      // A bandstand.
      box(ctx, X + 1, Y + 10, 30, 20, WHITE);
      rect(ctx, X + 2, Y + 24, 28, 5, '#c9c2b4');
      for (let i = X + 4; i < X + 30; i += 6) rect(ctx, i, Y + 12, 2, 12, '#d8d0c0');
      box(ctx, X - 1, Y + 2, 34, 10, '#3b5d86');
      rect(ctx, X, Y + 3, 32, 2, '#6f95c0');
    } else {
      // A pavilion with an upturned roof.
      box(ctx, X + 4, Y + 12, 24, 18, '#a26d45');
      rect(ctx, X + 5, Y + 22, 22, 7, '#e8d8b8');
      rect(ctx, X + 6, Y + 12, 2, 10, '#8c3b33');
      rect(ctx, X + 24, Y + 12, 2, 10, '#8c3b33');
      roofTiles(ctx, X, Y + 2, 32, 12, regionStyle.cn.roofs[0], 'tile');
    }
    if (season.snow >= 1) rect(ctx, X + 2, Y + 2, 28, 2, WHITE);
  }

  // ---- Rooms --------------------------------------------------------------------
  const roomWalls = {
    cn: ['#fbf7ef', '#dedad0', '#6b4a36'],
    in: ['#bfe7d6', '#93c8b4', '#5a7a6a'],
    eu: ['#f6ecd2', '#dfcfa8', '#8a6446'],
    us: ['#e8e0f0', '#cbbfdc', '#6a5a82'],
  };
  function wallTile(ctx, map, x, y, X, Y, region, kind) {
    const c = kind === 'clinic' ? ['#f4fbfb', '#d6eaea', '#7aa8a8'] : kind === 'office' ? ['#e6eef6', '#c6d4e2', '#5f7690'] : roomWalls[region];
    if (y === 0) {
      rect(ctx, X, Y, 16, 16, c[1]);
      rect(ctx, X, Y + 12, 16, 4, c[0]);
      rect(ctx, X, Y, 16, 2, INK);
    } else {
      rect(ctx, X, Y, 16, 16, c[0]);
      rect(ctx, X, Y + 11, 16, 5, c[2]);
      rect(ctx, X, Y + 11, 16, 1, INK);
      if (region === 'us') for (let i = 2; i < 16; i += 5) rect(ctx, X + i, Y, 1, 11, c[1]);
    }
    if (x === 0 || x === map.w - 1) {
      rect(ctx, X, Y, 16, 16, INK);
    }
  }
  function wallDeco(ctx, d, region, kind) {
    const X = d.x * TILE, Y = d.y * TILE;
    switch (d.ch) {
      case 'w':
        box(ctx, X + 2, Y - 6, 12, 14, '#f4efe6');
        rect(ctx, X + 3, Y - 5, 10, 12, '#8fd0f2');
        rect(ctx, X + 3, Y + 1, 10, 6, '#7cc06a');
        rect(ctx, X + 8, Y - 5, 1, 12, '#f4efe6');
        rect(ctx, X + 4, Y - 4, 2, 1, WHITE);
        break;
      case 'c':
        box(ctx, X + 4, Y - 2, 9, 9, WHITE);
        rect(ctx, X + 8, Y, 1, 3, INK);
        rect(ctx, X + 8, Y + 3, 2, 1, INK);
        break;
      case 'p':
        box(ctx, X + 2, Y - 4, 12, 10, '#a26d45');
        rect(ctx, X + 3, Y - 3, 10, 8, '#8fd0f2');
        rect(ctx, X + 3, Y + 1, 10, 4, '#6fb94b');
        rect(ctx, X + 9, Y - 2, 2, 2, '#ffe46b');
        break;
      case 'x':
        box(ctx, X - 1, Y - 6, 18, 15, '#2f5a45');
        rect(ctx, X, Y - 5, 16, 1, '#5f8a75');
        rect(ctx, X + 2 + (d.x % 3) * 3, Y - 2 + (d.x % 2) * 3, 6, 1, '#e8f2ea');
        rect(ctx, X + 1, Y + 7, 14, 1, '#c9a46a');
        break;
      case 'n':
        box(ctx, X, Y - 5, 16, 13, '#b88a5a');
        rect(ctx, X + 2, Y - 3, 5, 5, WHITE);
        rect(ctx, X + 9, Y - 2, 5, 6, '#ffe9a8');
        rect(ctx, X + 4, Y + 3, 4, 3, '#bfe7ff');
        rect(ctx, X + 4, Y - 3, 1, 1, '#d9332b');
        break;
      case 'm':
        box(ctx, X + 1, Y - 5, 14, 13, '#2d2a28');
        for (let i = 0; i < 4; i++) rect(ctx, X + 3, Y - 3 + i * 3, 6 + (i % 2) * 3, 1, '#f4efe6');
        break;
      case 's':
        box(ctx, X, Y - 2, 16, 6, '#8a5a3a');
        rect(ctx, X + 2, Y - 6, 3, 4, '#d9332b');
        rect(ctx, X + 6, Y - 5, 2, 3, '#3e6fb5');
        rect(ctx, X + 10, Y - 6, 4, 4, '#ffe46b');
        break;
      case 'k':
        box(ctx, X + 1, Y - 6, 14, 10, '#9aa1ac');
        rect(ctx, X + 3, Y + 4, 10, 2, '#6b717c');
        break;
      case 'l':
        rect(ctx, X + 7, Y - 6, 1, 4, INK);
        box(ctx, X + 4, Y - 2, 8, 9, region === 'in' ? '#ff9f2e' : '#d9332b');
        rect(ctx, X + 5, Y - 1, 2, 6, '#ffb84d');
        break;
      case 'g':
        box(ctx, X - 1, Y - 6, 18, 14, '#1f2a3a');
        rect(ctx, X, Y - 5, 16, 12, kind === 'leisure' ? '#e8f2ff' : '#3f6f9f');
        if (kind !== 'leisure') rect(ctx, X + 2, Y - 3, 6, 1, '#9fe0ff');
        break;
      default:
        break;
    }
  }
  function furniturePiece(ctx, t, map, region, kind) {
    const X = t.x * TILE, Y = t.y * TILE;
    const same = (dx, dy, type = t.type) =>
      map.things.some((o) => o.type === type && o.x === t.x + dx && o.y === t.y + dy);
    switch (t.type) {
      case 'bed': {
        box(ctx, X + 1, Y + 1, 14, 30, '#8a5a3a');
        rect(ctx, X + 2, Y + 2, 12, 6, WHITE);
        rect(ctx, X + 2, Y + 8, 12, 22, region === 'cn' ? '#d9332b' : region === 'in' ? '#ff9f2e' : '#3e6fb5');
        rect(ctx, X + 2, Y + 8, 12, 2, '#ffe9a8');
        rect(ctx, X + 4, Y + 14, 8, 1, 'rgba(0,0,0,0.2)');
        break;
      }
      case 'shelf':
        box(ctx, X + 1, Y - 6, 14, 22, '#8a5a3a');
        for (let j = 0; j < 4; j++) {
          rect(ctx, X + 2, Y - 5 + j * 5, 12, 4, '#5a3a2a');
          for (let i = 0; i < 4; i++) rect(ctx, X + 3 + i * 3, Y - 4 + j * 5, 2, 3, ['#d9332b', '#3e6fb5', '#ffe46b', '#4f9c4a'][(i + j + t.x) % 4]);
        }
        break;
      case 'stove':
        box(ctx, X + 1, Y - 2, 14, 17, '#cfd3d8');
        rect(ctx, X + 3, Y, 4, 3, INK);
        rect(ctx, X + 9, Y, 4, 3, INK);
        box(ctx, X + 3, Y + 6, 10, 7, '#8c939e');
        break;
      case 'counter-k':
        box(ctx, X, Y - 2, 16, 17, '#e8dcc8');
        rect(ctx, X + 1, Y - 1, 14, 3, '#c9b89c');
        rect(ctx, X + 3, Y + 5, 10, 1, '#a8977c');
        break;
      case 'fridge':
        box(ctx, X + 2, Y - 8, 12, 23, '#e6eef6');
        rect(ctx, X + 3, Y - 1, 10, 1, '#9aa8b8');
        rect(ctx, X + 11, Y - 6, 1, 3, '#9aa8b8');
        break;
      case 'tv':
        box(ctx, X + 1, Y + 6, 14, 9, '#8a5a3a');
        box(ctx, X + 2, Y - 3, 12, 10, '#2b2b33');
        rect(ctx, X + 3, Y - 2, 10, 7, '#5fa8d8');
        rect(ctx, X + 4, Y - 1, 3, 1, '#d9f3ff');
        break;
      case 'plant':
        box(ctx, X + 4, Y + 8, 8, 7, '#b5654a');
        bmp(ctx, X + 2, Y - 2, [
          '...oo.oo...',
          '..o11o11o..',
          '.o1221122o.',
          '.o1212212o.',
          '..o12221o..',
          '...o121o...',
          '....ooo....',
        ], { o: INK, 1: '#6fb94b', 2: '#3f8a4a' });
        break;
      case 'table': {
        const l = same(-1, 0), r = same(1, 0), u = same(0, -1), d = same(0, 1);
        rect(ctx, X + (l ? 0 : 1), Y + (u ? 0 : 2), 16 - (l ? 0 : 1) - (r ? 0 : 1), 14 - (u ? 0 : 2) + (d ? 2 : 0), INK);
        rect(ctx, X + (l ? 0 : 2), Y + (u ? 0 : 3), 16 - (l ? 0 : 2) - (r ? 0 : 2), 11 - (u ? 0 : 1) + (d ? 5 : 0), '#c98f5c');
        if (!d) rect(ctx, X + (l ? 0 : 2), Y + 12, 16 - (l ? 0 : 2) - (r ? 0 : 2), 2, '#8a5a3a');
        if (!u && !l) rect(ctx, X + 3, Y + 4, 3, 1, '#e8b88a');
        if ((t.x + t.y) % 3 === 0) {
          rect(ctx, X + 6, Y + 5, 4, 3, WHITE);
          rect(ctx, X + 7, Y + 6, 2, 1, kind === 'eatery' ? '#e8a548' : '#8fd0f2');
        }
        break;
      }
      case 'desk':
        box(ctx, X + 1, Y + 2, 14, 10, '#c98f5c');
        rect(ctx, X + 2, Y + 3, 12, 2, '#e8b88a');
        rect(ctx, X + 2, Y + 12, 2, 3, INK);
        rect(ctx, X + 12, Y + 12, 2, 3, INK);
        if (kind === 'office') {
          box(ctx, X + 4, Y - 4, 8, 7, '#2b2b33');
          rect(ctx, X + 5, Y - 3, 6, 4, '#9fe0ff');
        } else rect(ctx, X + 5, Y + 6, 6, 3, WHITE);
        break;
      case 'bench-work':
        box(ctx, X, Y + 2, 16, 11, '#a26d45');
        rect(ctx, X + 1, Y + 3, 14, 2, '#c98f5c');
        rect(ctx, X + 3, Y + 6, 4, 2, '#6b717c');
        rect(ctx, X + 9, Y + 5, 5, 2, '#ffe46b');
        break;
      case 'machine':
        box(ctx, X + 1, Y - 2, 14, 16, region === 'cn' ? '#d8c49a' : '#6b8aa0');
        if (region === 'cn') {
          rect(ctx, X + 3, Y, 10, 10, '#fff4e6');
          rect(ctx, X + 5, Y + 3, 6, 4, '#ff8fb0');
        } else {
          rect(ctx, X + 3, Y, 10, 4, '#9fb4c4');
          rect(ctx, X + 6, Y + 6, 4, 6, '#3c4a52');
          rect(ctx, X + 11, Y + 1, 2, 2, '#ff5e5e');
        }
        break;
      case 'counter': {
        const l = same(-1, 0), r = same(1, 0);
        rect(ctx, X, Y + 1, 16, 15, INK);
        rect(ctx, X + (l ? 0 : 1), Y + 2, 16 - (l ? 0 : 1) - (r ? 0 : 1), 5, kind === 'eatery' ? '#c98f5c' : '#e8dcc8');
        rect(ctx, X + (l ? 0 : 1), Y + 7, 16 - (l ? 0 : 1) - (r ? 0 : 1), 8, kind === 'clinic' ? '#bfe3dc' : kind === 'mall' ? '#c8b0e8' : '#a26d45');
        rect(ctx, X + (l ? 0 : 1), Y + 2, 16 - (l ? 0 : 1) - (r ? 0 : 1), 1, WHITE);
        break;
      }
      case 'stall': {
        const colors = ['#e05f45', '#ffd84d', '#6fb94b', '#ff9f2e', '#b48cff'];
        box(ctx, X + 1, Y + 4, 14, 11, '#a26d45');
        rect(ctx, X + 2, Y + 2, 12, 6, colors[(t.x * 3 + t.y) % 5]);
        for (let i = 0; i < 3; i++) rect(ctx, X + 3 + i * 4, Y + 3, 2, 2, 'rgba(255,255,255,0.6)');
        rect(ctx, X + 1, Y + 8, 14, 1, INK);
        break;
      }
      case 'goods': {
        box(ctx, X + 1, Y - 6, 14, 21, '#e8e0d0');
        const colors = ['#e05f45', '#3e6fb5', '#ffd84d', '#6fb94b', '#b48cff'];
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 3; i++) rect(ctx, X + 3 + i * 4, Y - 4 + j * 6, 3, 4, colors[(i + j * 2 + t.x + t.y) % 5]);
        break;
      }
      case 'cot': {
        // Clinic beds run two tiles from pillow to foot.
        const up = same(0, -1), down = same(0, 1);
        rect(ctx, X + 1, Y + (up ? 0 : 1), 14, 16 - (up ? 0 : 1) - (down ? 0 : 1), INK);
        rect(ctx, X + 2, Y + (up ? 0 : 2), 12, 16 - (up ? 0 : 2) - (down ? 0 : 2), '#e8eef2');
        if (!up) {
          rect(ctx, X + 3, Y + 3, 10, 4, WHITE);
          rect(ctx, X + 3, Y + 6, 10, 1, '#c6d2d8');
          rect(ctx, X, Y - 4, 1, 18, '#7aa8a8');
          rect(ctx, X, Y - 4, 3, 1, '#7aa8a8');
        }
        const top = up ? 0 : 8;
        rect(ctx, X + 2, Y + top, 12, 16 - top - (down ? 0 : 2), '#a8d8b8');
        if (!up) rect(ctx, X + 2, Y + 8, 12, 2, '#d8f0e0');
        if (!down) rect(ctx, X + 2, Y + 12, 12, 1, '#7fb894');
        break;
      }
      case 'seats': {
        const c = kind === 'leisure' ? '#a8323a' : kind === 'clinic' ? '#6f9fb0' : '#8a5a3a';
        rect(ctx, X, Y + 4, 16, 10, INK);
        rect(ctx, X + 1, Y + 5, 14, 4, c);
        rect(ctx, X + 1, Y + 9, 14, 4, 'rgba(0,0,0,0.25)');
        rect(ctx, X + 7, Y + 5, 1, 8, INK);
        break;
      }
      case 'pingpong':
        box(ctx, X, Y + 2, 16, 13, '#2f7a5a');
        rect(ctx, same(-1, 0) ? X : X + 15, Y + 2, 1, 13, WHITE);
        rect(ctx, X + 1, Y + 8, 15, 1, WHITE);
        break;
      case 'pavilion':
        feature(ctx, { x: t.x, y: t.y - 1 }, region, { snow: 0 });
        break;
      case 'tree':
        roundTree(ctx, X, Y, leaves.summer, '#6b4a36', t.x);
        break;
      case 'nets':
        rect(ctx, X, Y, 16, 16, 'rgba(255,255,255,0.0)');
        for (let i = 0; i < 16; i += 3) rect(ctx, X + i, Y, 1, 16, '#dfe8e0');
        for (let j = 0; j < 16; j += 3) rect(ctx, X, Y + j, 16, 1, '#dfe8e0');
        break;
      case 'diamond':
        rect(ctx, X + 6, Y + 6, 4, 4, '#e3c587');
        break;
      case 'goal':
        rect(ctx, X + 3, Y, 2, 16, WHITE);
        rect(ctx, X + 3, Y, 8, 2, WHITE);
        break;
      case 'track':
        rect(ctx, X, Y + 2, 16, 12, '#c96a4a');
        rect(ctx, X, Y + 7, 16, 1, WHITE);
        break;
      default:
        break;
    }
  }

  // ---- Static map layers ----------------------------------------------------------
  function paintGround(ctx, map, region, season, kind) {
    const s = seasonOf(region, season);
    const g = grass[s.grass];
    const style = regionStyle[region];
    const l = leaves[s.leaf];
    for (let y = 0; y < map.h; y++)
      for (let x = 0; x < map.w; x++) {
        const t = map.tiles[y][x];
        const X = x * TILE, Y = y * TILE;
        const n = hash(x, y, 31 + (map.seed || 0));
        switch (t) {
          case 'g': grassTile(ctx, X, Y, g, n); break;
          case 'G': tallGrass(ctx, X, Y, g); break;
          case 'f': flowerTile(ctx, X, Y, g, n, s.flower); break;
          case 'p': dirtTile(ctx, map, x, y, X, Y, n, style.lane); break;
          case 'r': roadTile(ctx, map, x, y, X, Y, n, style); break;
          case 'q': plazaTile(ctx, map, x, y, X, Y); break;
          case 'w': waterTile(ctx, map, x, y, X, Y, n, s); break;
          case 'b': bridgeTile(ctx, map, x, y, X, Y, region); break;
          case 'c': channelTile(ctx, map, x, y, X, Y, g, n); break;
          case 'x': stepsTile(ctx, X, Y); break;
          case 's': sandTile(ctx, X, Y, n); break;
          case 'v': vines(ctx, X, Y, s); break;
          case 'T': case 'h': case 'k': grassTile(ctx, X, Y, g, n); break;
          case '#': case 'W': wallTile(ctx, map, x, y, X, Y, region, kind); break;
          case 'R': rugTile(ctx, map, x, y, X, Y); break;
          case 'M': floorTile(ctx, X, Y, kind, region, x, y); matTile(ctx, X, Y); break;
          case '.': floorTile(ctx, X, Y, kind, region, x, y); break;
          default: rect(ctx, X, Y, 16, 16, g[1]);
        }
      }
    // Trees, hedges and rocks, top to bottom so lower canopies overlap.
    for (let y = 0; y < map.h; y++)
      for (let x = 0; x < map.w; x++) {
        const t = map.tiles[y][x];
        const X = x * TILE, Y = y * TILE;
        const n = hash(x, y, 77 + (map.seed || 0));
        if (t === 'T') {
          const border = x < 2 || y < 2 || x >= map.w - 2 || y >= map.h - 2;
          if (s.snow >= 1 && !(region === 'eu' && border)) bareTree(ctx, X, Y, true);
          else if (region === 'eu' && border) firTree(ctx, X, Y, s.snow >= 1);
          else if (region === 'in' && n % 5 === 0 && !border) palm(ctx, X, Y, l);
          else if (region === 'cn' && map.tiles[y + 1]?.[x] === 'w') willow(ctx, X, Y, l, n);
          else if (s.blossom && n % 100 < s.blossom * 100 && !border) blossomTree(ctx, X, Y, n);
          else if (region === 'us' && s.leaf === 'autumn')
            roundTree(ctx, X, Y, [leaves.autumn, leaves.autumn, ['#ffe46b', '#f6c23e', '#c98a2e', '#7a5226'], ['#ff8a6a', '#e0503a', '#a8302e', '#6a1f27']][n % 4], '#6b4a36', n);
          else roundTree(ctx, X, Y, l, '#6b4a36', n);
        } else if (t === 'h') hedge(ctx, X, Y, s.snow >= 1 ? leaves.fir : l, map, x, y);
        else if (t === 'k') rock(ctx, X, Y);
      }
  }
  function paintTown(ctx, map, region, season, festival) {
    const s = seasonOf(region, season);
    paintGround(ctx, map, region, season, 'town');
    if (festival) streetDressing(ctx, map, festival);
    const order = [...map.buildings].sort((a, b) => a.y + a.h - (b.y + b.h));
    for (const b of order) building(ctx, b, region, s, festival);
    for (const sign of map.signs) {
      if (sign.wall) plaque(ctx, sign.x * TILE, sign.y * TILE);
      else signpost(ctx, sign.x * TILE, sign.y * TILE, sign.kind === 'bus');
    }
    for (const t of map.things) {
      const X = t.x * TILE, Y = t.y * TILE;
      if (t.type === 'lamp') lamp(ctx, X, Y, region);
      else if (t.type === 'bench') bench(ctx, X, Y);
      else if (t.type === 'mailbox') mailbox(ctx, X, Y);
      else if (t.type === 'feature') feature(ctx, t, region, s);
    }
    for (const d of map.deco)
      if (d.type === 'truss') {
        const X = d.x * TILE, Y = d.y * TILE;
        for (let j = 0; j < 4 * TILE; j += 8) {
          rect(ctx, X - 2, Y + j, 2, 8, '#c9a12e');
          rect(ctx, X + 16, Y + j, 2, 8, '#c9a12e');
          rect(ctx, X - 2, Y + j + 3, 2, 1, INK);
          rect(ctx, X + 16, Y + j + 3, 2, 1, INK);
        }
      }
  }
  function streetDressing(ctx, map, festival) {
    if (!map.plaza) return;
    const p = map.plaza;
    const X = p.x * TILE, Y = p.y * TILE;
    const colors = festival.colors || ['#ff5e5e', '#ffe46b', '#6fb0ff', '#ffffff'];
    for (let i = 0; i < p.w * TILE; i += 6) {
      const c = colors[(i / 6) % colors.length | 0];
      const sag = Math.round(Math.sin((i / (p.w * TILE)) * Math.PI) * 4);
      rect(ctx, X + i, Y + 2 + sag, 4, 3, c);
      rect(ctx, X + i + 1, Y + 5 + sag, 2, 1, c);
    }
    rect(ctx, X, Y + 1, 1, 6, INK);
    rect(ctx, X + p.w * TILE - 1, Y + 1, 1, 6, INK);
  }
  function paintRoom(ctx, map, region) {
    const kind = map.placeKind || (map.house !== undefined ? 'home' : 'home');
    if (map.kind === 'park') {
      paintGround(ctx, map, region, map.season || 0, 'park');
    } else paintGround(ctx, map, region, 0, kind);
    for (const d of map.deco) if (d.type === 'wall') wallDeco(ctx, d, region, kind);
    const order = [...map.things].sort((a, b) => a.y - b.y);
    for (const t of order) furniturePiece(ctx, t, map, region, kind);
  }

  const surfaces = new Map();
  function surface(map, region, season, festival) {
    const key = map.id + '|' + region + '|' + (map.seedKey || '') + '|' + (map.kind === 'room' ? 0 : season) + '|' + (festival?.id || '');
    if (surfaces.has(key)) return surfaces.get(key);
    if (surfaces.size > 40) surfaces.clear();
    const canvas = makeCanvas(map.w * TILE, map.h * TILE);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (map.kind === 'town') paintTown(ctx, map, region, season, festival);
    else {
      map.season = season;
      paintRoom(ctx, map, region);
    }
    surfaces.set(key, canvas);
    return canvas;
  }

  // Moving water glints and weather, drawn over the cached map each frame.
  function animate(ctx, map, region, season, time, view) {
    const s = seasonOf(region, season);
    const x0 = Math.max(0, Math.floor(view.x / TILE)), y0 = Math.max(0, Math.floor(view.y / TILE));
    const x1 = Math.min(map.w - 1, Math.ceil((view.x + view.w) / TILE)), y1 = Math.min(map.h - 1, Math.ceil((view.y + view.h) / TILE));
    const phase = Math.floor(time / 420);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const t = map.tiles[y][x];
        if (t !== 'w' && t !== 'c') continue;
        const n = hash(x, y, 11);
        if ((n + phase) % 4 !== 0) continue;
        const X = x * TILE + ((n >> 3) % 10) + 2, Y = y * TILE + (t === 'c' ? 7 : ((n >> 5) % 9) + 4);
        rect(ctx, X, Y, 3, 1, water[0]);
        rect(ctx, X + 1, Y - 1, 1, 1, water[1]);
      }
    if (map.kind === 'room') return;
    if (s.rain) {
      ctx.fillStyle = 'rgba(200,230,255,0.55)';
      for (let i = 0; i < 70; i++) {
        const rx = view.x + ((hash(i, 3) + time * 0.25) % view.w);
        const ry = view.y + ((hash(i, 7) + time * 0.6) % view.h);
        ctx.fillRect(Math.round(rx), Math.round(ry), 1, 4);
      }
    }
    if (s.snow) {
      const count = s.snow >= 1 ? 60 : 22;
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < count; i++) {
        const sx = view.x + ((hash(i, 5) + time * 0.02 + Math.sin(time / 900 + i) * 6) % view.w);
        const sy = view.y + ((hash(i, 9) + time * 0.035) % view.h);
        ctx.fillRect(Math.round(sx), Math.round(sy), i % 3 ? 1 : 2, i % 3 ? 1 : 2);
      }
    }
    if (s.blossom || s.leaf === 'autumn') {
      const c = s.blossom ? '#ffbfd2' : '#ef9a3c';
      ctx.fillStyle = c;
      for (let i = 0; i < 14; i++) {
        const sx = view.x + ((hash(i, 15) + time * 0.03 + Math.sin(time / 700 + i) * 10) % view.w);
        const sy = view.y + ((hash(i, 19) + time * 0.02) % view.h);
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 1);
      }
    }
  }

  // ---- People -------------------------------------------------------------------
  // Fill bitmaps; an outline is added around the silhouette automatically.
  // h hair, s skin, e eyes, c top, d top shade, p trousers or skirt, f shoes,
  // b bundle (a baby carried), k cane, w white.
  const heads = {
    short: {
      down: ['................', '....hhhhhhhh....', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hssshhssssh..', '...hsessssesh...', '...ssessssess...', '.....ssssss.....'],
      up: ['................', '....hhhhhhhh....', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '....hhhhhhhh....', '.....ssssss.....'],
      side: ['................', '.....hhhhhhh....', '....hhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...ssssshhhhh...', '...sesssshhhh...', '...ssssssshh....', '....sssssss.....'],
    },
    long: {
      down: ['................', '....hhhhhhhh....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hhssssssssshh.', '..hhsessssesshh.', '..hsse ssssessh.'.replace(' ', 's'), '..hh.ssssss.hh..'],
      up: ['................', '....hhhhhhhh....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..', '..hhhhhhhhhhhh..'],
      side: ['................', '.....hhhhhhh....', '....hhhhhhhhh...', '...hhhhhhhhhhh..', '...hhhhhhhhhhh..', '...ssssshhhhhh..', '...sesssshhhhh..', '...ssssssshhhh..', '....sssssss.hh..'],
    },
    bun: {
      down: ['......hhhh......', '....hhhhhhhh....', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hssssssssh...', '...hsessssesh...', '...ssessssess...', '.....ssssss.....'],
      up: ['......hhhh......', '....hhhhhhhh....', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '....hhhhhhhh....', '.....ssssss.....'],
      side: ['.......hhhh.....', '.....hhhhhhh....', '....hhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...ssssshhhhh...', '...sesssshhhh...', '...ssssssshh....', '....sssssss.....'],
    },
    cap: {
      down: ['................', '....cccccccc....', '...cccccccccc...', '...cccccccccc...', '..dddddddddddd..', '...hssssssssh...', '...hsessssesh...', '...ssessssess...', '.....ssssss.....'],
      up: ['................', '....cccccccc....', '...cccccccccc...', '...cccccccccc...', '...cccccccccc...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '....hhhhhhhh....', '.....ssssss.....'],
      side: ['................', '.....ccccccc....', '....ccccccccc...', '...cccccccccc...', 'ddddddcccccc....', '...ssssshhhhh...', '...sesssshhhh...', '...ssssssshh....', '....sssssss.....'],
    },
    elder: {
      down: ['................', '....hhhhhhhh....', '...hhhhhhhhhh...', '...hhhsssshhh...', '...hssssssssh...', '...hssssssssh...', '...hseessee sh..'.replace(' ', 's').slice(0, 16), '...ssssssssss...', '.....ssssss.....'],
      up: ['................', '....hhhhhhhh....', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '...hhhhhhhhhh...', '....hhhhhhhh....', '.....ssssss.....'],
      side: ['................', '.....hhhhhhh....', '....hhhssshhh...', '...ssssssshhh...', '...ssssssshhh...', '...ssssssshhh...', '...seessssshh...', '...ssssssshh....', '....sssssss.....'],
    },
  };
  const bodies = {
    adult: {
      down: {
        stand: ['....cccccccc....', '...scccccccccs..'.slice(0, 16), '...sccccccccs...', '....pppppppp....', '....ppp..ppp....', '....fff..fff....'],
        walk: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '....pppppppp....', '....ppp..fff....', '....fff.........'],
      },
      up: {
        stand: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '....pppppppp....', '....ppp..ppp....', '....fff..fff....'],
        walk: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '....pppppppp....', '....fff..ppp....', '.........fff....'],
      },
      side: {
        stand: ['.....cccccc.....', '.....cccccc.....', '.....ccsccc.....', '.....pppppp.....', '......pppp......', '......ffff......'],
        walk: ['.....cccccc.....', '....scccccc.....', '.....cccccs.....', '.....pppppp.....', '....pp...pp.....', '....ff...ff.....'],
      },
    },
    dress: {
      down: {
        stand: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '...pppppppppp...', '....ss....ss....', '....ff....ff....'],
        walk: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '...pppppppppp...', '....ss....ff....', '....ff..........'],
      },
      up: {
        stand: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '...pppppppppp...', '....ss....ss....', '....ff....ff....'],
        walk: ['....cccccccc....', '...sccccccccs...', '...sccccccccs...', '...pppppppppp...', '....ff....ss....', '..........ff....'],
      },
      side: {
        stand: ['.....cccccc.....', '.....cccccc.....', '.....ccsccc.....', '....pppppppp....', '......ss........', '......ff........'],
        walk: ['.....cccccc.....', '....scccccc.....', '.....cccccs.....', '....pppppppp....', '....ss...ss.....', '....ff...ff.....'],
      },
    },
    child: {
      down: {
        stand: ['....cccccccc....', '...sccccccccs...', '....pppppppp....', '....pp....pp....', '....ff....ff....'],
        walk: ['....cccccccc....', '...sccccccccs...', '....pppppppp....', '....pp....ff....', '....ff..........'],
      },
      up: {
        stand: ['....cccccccc....', '...sccccccccs...', '....pppppppp....', '....pp....pp....', '....ff....ff....'],
        walk: ['....cccccccc....', '...sccccccccs...', '....pppppppp....', '....ff....pp....', '..........ff....'],
      },
      side: {
        stand: ['.....cccccc.....', '.....ccsccc.....', '.....pppppp.....', '......pppp......', '......ffff......'],
        walk: ['.....cccccc.....', '....scccccs.....', '.....pppppp.....', '....pp...pp.....', '....ff...ff.....'],
      },
    },
  };
  const skins = {
    cn: ['#f6d2b0', '#ecc19a', '#e0ae84'],
    in: ['#c98f63', '#b07a52', '#9a6845', '#d9a273'],
    eu: ['#f8d8c0', '#efc4a3', '#c98f63', '#8f5f43', '#f2cfb0'],
    us: ['#f8d8c0', '#e8b890', '#c98f63', '#8f5f43', '#6a4430', '#f2cfb0'],
  };
  const hairs = {
    cn: ['#2a2230', '#3a2a28', '#1f1a24'],
    in: ['#1f1a24', '#2a2230', '#3a2a28'],
    eu: ['#4a3428', '#7a5232', '#e0c070', '#2a2230', '#a8582e'],
    us: ['#3a2a28', '#2a2230', '#e0c070', '#7a5232', '#a8582e', '#1f1a24'],
  };
  const tops = ['#e05f45', '#3e6fb5', '#4f9c4a', '#ffb02e', '#8a5ab8', '#2f9a9a', '#e86fa0', '#f2f2ea', '#6b6f78', '#c96a3a'];
  const bottoms = ['#3b4a6b', '#2f3440', '#6b4a36', '#4a5a3a', '#7a6a5a', '#2f5a7a'];
  const lookCache = new Map();

  // A person's appearance from a seed and their region.
  function look(seed, region, opts = {}) {
    const r = (k) => hash(seed >>> 0, k, 17);
    const skin = skins[region] || skins.eu;
    const hair = hairs[region] || hairs.eu;
    const fem = opts.sex === 'f';
    const styles = fem ? ['long', 'bun', 'long', 'short'] : ['short', 'short', 'cap', 'short'];
    return {
      skin: skin[r(1) % skin.length],
      hair: opts.elder ? ['#d8d8d0', '#b8b8b0', '#e8e4dc'][r(2) % 3] : hair[r(2) % hair.length],
      top: opts.top || tops[r(3) % tops.length],
      shade: null,
      bottom: bottoms[r(4) % bottoms.length],
      shoes: ['#3a2a28', '#2f3440', '#6b4a36', '#e8e4dc'][r(5) % 4],
      style: opts.elder ? (fem ? 'bun' : 'elder') : opts.style || styles[r(6) % styles.length],
      dress: fem && r(7) % 3 === 0,
    };
  }
  function darker(hex, amount = 0.72) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * amount), g = Math.round(((n >> 8) & 255) * amount), b = Math.round((n & 255) * amount);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  // Compose one 16 x 16 frame and cache it as a small canvas.
  function frame(lk, stage, facing, step) {
    const key = [lk.skin, lk.hair, lk.top, lk.bottom, lk.shoes, lk.style, lk.dress, stage, facing, step].join('|');
    if (lookCache.has(key)) return lookCache.get(key);
    const dir = facing === 'up' ? 'up' : facing === 'down' ? 'down' : 'side';
    const flip = facing === 'right';
    const child = stage === 'child';
    const head = heads[child && lk.style === 'elder' ? 'short' : lk.style][dir];
    const bodySet = child ? bodies.child : lk.dress ? bodies.dress : bodies.adult;
    const body = bodySet[dir][step ? 'walk' : 'stand'];
    const grid = Array.from({ length: 16 }, () => Array(16).fill(null));
    const colors = {
      h: lk.hair, s: lk.skin, e: INK, c: lk.top, d: darker(lk.top), p: lk.bottom, f: lk.shoes,
      b: '#f6ecd0', w: WHITE, k: '#7a5a3a',
    };
    if (lk.style === 'cap') colors.c = lk.top;
    const top = child ? 2 : 0;
    head.forEach((row, y) => {
      for (let x = 0; x < 16; x++) {
        const ch = row[x];
        if (ch && ch !== '.' && colors[ch]) grid[y + top][x] = colors[ch];
      }
    });
    // Cap brims and long hair use the top colour row letters inside heads.
    body.forEach((row, y) => {
      for (let x = 0; x < 16; x++) {
        const ch = row[x];
        if (ch && ch !== '.' && colors[ch]) grid[9 + top + y][x] = colors[ch];
      }
    });
    if (stage === 'carry') {
      // A baby wrapped in a blanket, held at the chest.
      const bx = dir === 'side' ? 3 : 5, by = 9;
      const bundle = dir === 'up' ? [] : ['.bbbb.', 'bbsssb', 'bbsesb', '.bbbb.'];
      bundle.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) if (row[x] !== '.') grid[by + y][bx + x] = colors[row[x]] || colors.b;
      });
    }
    if (stage === 'elder' && dir !== 'up') {
      const kx = dir === 'side' ? 3 : 13;
      for (let y = 10; y < 15; y++) grid[y][kx] = colors.k;
    }
    // Shading on the top's lower edge.
    for (let x = 0; x < 16; x++) {
      const y = 11 + top - (child ? 1 : 0);
      if (grid[y] && grid[y][x] === lk.top) grid[y][x] = colors.d;
    }
    // Automatic outline.
    const out = grid.map((row) => row.slice());
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        if (grid[y][x]) continue;
        const near = [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dx, dy]) => grid[y + dy]?.[x + dx] && grid[y + dy][x + dx] !== INK);
        if (near) out[y][x] = INK;
      }
    const canvas = makeCanvas(16, 16);
    if (canvas) {
      const ctx = canvas.getContext('2d');
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const c = out[y][flip ? 15 - x : x];
          if (!c) continue;
          ctx.fillStyle = c;
          ctx.fillRect(x, y, 1, 1);
        }
    }
    if (lookCache.size > 600) lookCache.clear();
    lookCache.set(key, canvas);
    return canvas;
  }
  function stageFor(age, carried) {
    if (carried) return 'carry';
    if (age < 13) return 'child';
    if (age >= 70) return 'elder';
    return 'adult';
  }
  // Draw a person standing on tile-pixel position (px, py) = top-left of tile.
  function person(ctx, px, py, lk, opts) {
    const { facing = 'down', walking = false, time = 0, age = 30, carried = false, phase = 0 } = opts;
    const stage = stageFor(age, carried);
    const step = walking ? Math.floor(time / 130) % 2 : 0;
    const bob = walking && step ? 1 : 0;
    const img = frame(lk, stage, facing, step);
    rect(ctx, px + 3, py + 14, 10, 2, 'rgba(33,26,43,0.28)');
    if (img) ctx.drawImage(img, Math.round(px), Math.round(py - 2 - bob + (stage === 'child' ? 0 : 0)));
    void phase;
  }
  const emotes = {
    '!': ['..oo..', '..oo..', '..oo..', '..oo..', '......', '..oo..'],
    '?': ['.oooo.', 'oo..oo', '...oo.', '..oo..', '......', '..oo..'],
    '♥': ['......', '.o..o.', 'oooooo', 'oooooo', '.oooo.', '..oo..'],
    '♪': ['...oo.', '...o.o', '...o..', '.ooo..', 'oooo..', '.oo...'],
    '…': ['......', '......', '......', '......', '......', 'o.o.o.'],
    '★': ['..o...', '..o...', 'ooooo.', '.ooo..', '.o.o..', 'o...o.'],
  };
  function emote(ctx, px, py, kind, time) {
    const rows = emotes[kind];
    if (!rows) return;
    const lift = Math.floor(time / 300) % 2;
    const X = Math.round(px + 3), Y = Math.round(py - 13 - lift);
    box(ctx, X, Y, 10, 10, WHITE);
    rect(ctx, X + 4, Y + 10, 2, 1, INK);
    rect(ctx, X + 4, Y + 9, 2, 1, WHITE);
    const color = kind === '♥' ? '#e0457a' : kind === '!' ? '#d9332b' : kind === '★' ? '#e0a020' : INK;
    bmp(ctx, X + 2, Y + 2, rows, { o: color });
  }

  return {
    TILE, INK, WHITE, seasonNames, seasonOf, regionStyle, signs,
    surface, animate, person, emote, look, frame, hash, rect, box, bmp, darker,
  };
})();
