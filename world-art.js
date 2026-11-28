/* Original pixel artwork for Small Hours. Every coordinate is measured in native pixels. */
(() => {
  'use strict';

  const TILE = 16;
  const INK = '#273c37';
  const DEEP = '#273440';
  const SHADOW = '#61764c';
  const WALL = '#594d44';
  const cache = new WeakMap();
  const VIEW = { w: 26, h: 16 };
  const kinds = [
    'home',
    'school',
    'work',
    'community',
    'eatery',
    'market',
    'mall',
    'clinic',
    'park',
    'office',
    'college',
    'leisure',
  ];
  const themes = {
    cn: {
      seed: 53,
      grass: '#90b965',
      grassLight: '#abc978',
      grassDark: '#77a656',
      leaf: ['#385e48', '#52855a', '#72a862', '#9bc477'],
      roof: ['#384452', '#516071', '#71828b', '#a7aca1'],
      wall: ['#a1a58d', '#d1d2b6', '#f0eed1'],
      timber: '#684d42',
      door: '#a65544',
      path: ['#aea88c', '#c9c4a7', '#e0dabe'],
      water: ['#347b97', '#4d9eb7', '#81c6cf', '#bce6d5'],
      flower: '#e89d93',
    },
    in: {
      seed: 79,
      grass: '#92b65e',
      grassLight: '#b3c973',
      grassDark: '#7fa44f',
      leaf: ['#365a42', '#447a49', '#70a150', '#a1ba61'],
      roof: ['#7d483b', '#a65b43', '#c77c50', '#e9a567'],
      wall: ['#b27d58', '#e3af73', '#f4d49b'],
      timber: '#6b5144',
      door: '#3d7771',
      path: ['#c4a16d', '#daba86', '#ebce99'],
      water: ['#317f9f', '#459fb7', '#7dc7ce', '#c4e3cd'],
      flower: '#f8b847',
    },
    eu: {
      seed: 31,
      grass: '#91ba69',
      grassLight: '#b1ce82',
      grassDark: '#79a85c',
      leaf: ['#396347', '#55854f', '#75a95d', '#a7c878'],
      roof: ['#783d3e', '#a75041', '#c97551', '#e69b6d'],
      wall: ['#ae987b', '#dfc79f', '#f6e3bf'],
      timber: '#705447',
      door: '#467567',
      path: ['#baa58b', '#d1bda0', '#e6d5b6'],
      water: ['#397f99', '#53a4bb', '#8cced5', '#d2eee0'],
      flower: '#d9808d',
    },
    us: {
      seed: 101,
      grass: '#91b36b',
      grassLight: '#b3ca86',
      grassDark: '#7da05c',
      leaf: ['#3d6049', '#588252', '#76a260', '#a4bf73'],
      roof: ['#43485b', '#586479', '#74879a', '#a0adb1'],
      wall: ['#915b4b', '#b97559', '#d79972'],
      timber: '#635549',
      door: '#51747f',
      path: ['#ac9e8b', '#c4b7a2', '#dbd0b8'],
      water: ['#347a99', '#4e9bb8', '#81c5d1', '#bfe2db'],
      flower: '#e4ad72',
    },
  };

  themes.cn.water = ['#347c99', '#55a7c5', '#89d3dc', '#ceeede'];
  themes.in.water = ['#297e9d', '#4aa7c4', '#84d4d6', '#ceeacc'];
  themes.eu.water = ['#347d9a', '#55acc4', '#94dadd', '#ddf1df'];
  themes.us.water = ['#347795', '#55a4c3', '#91d2dc', '#cbe8dd'];
  themes.cn.meadow = '#88b461';
  themes.in.meadow = '#8aac56';
  themes.eu.meadow = '#86b361';
  themes.us.meadow = '#89ac66';
  function hash(x, y, seed) {
    let v = Math.imul(x + 97, 374761393) + Math.imul(y + seed, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return (v ^ (v >>> 16)) >>> 0;
  }
  function rect(ctx, x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  // Scan-convert on the integer grid to preserve hard one-pixel stair steps.
  function shape(ctx, pts, color) {
    let lo = pts[0][1],
      hi = lo;
    for (const p of pts) {
      lo = Math.min(lo, p[1]);
      hi = Math.max(hi, p[1]);
    }
    ctx.fillStyle = color;
    for (let row = Math.floor(lo); row < hi; row++) {
      const intersections = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i],
          b = pts[(i + 1) % pts.length],
          scan = row + 0.5;
        if (a[1] > scan !== b[1] > scan)
          intersections.push(
            a[0] + ((scan - a[1]) * (b[0] - a[0])) / (b[1] - a[1])
          );
      }
      intersections.sort((a, b) => a - b);
      for (let i = 0; i + 1 < intersections.length; i += 2) {
        const left = Math.ceil(intersections[i] - 0.5),
          right = Math.ceil(intersections[i + 1] - 0.5);
        ctx.fillRect(left, row, right - left, 1);
      }
    }
  }
  function pixelLine(ctx, x, y, ex, ey, color) {
    x = Math.round(x);
    y = Math.round(y);
    ex = Math.round(ex);
    ey = Math.round(ey);
    const dx = Math.abs(ex - x),
      sx = x < ex ? 1 : -1,
      dy = -Math.abs(ey - y),
      sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      rect(ctx, x, y, 1, 1, color);
      if (x === ex && y === ey) break;
      const twice = 2 * err;
      if (twice >= dy) {
        err += dy;
        x += sx;
      }
      if (twice <= dx) {
        err += dx;
        y += sy;
      }
    }
  }
  function bit(ctx, x, y, bitmap, inks, flip = false) {
    for (let row = 0; row < bitmap.length; row++) {
      const line = bitmap[row];
      for (let col = 0; col < line.length; col++) {
        const c = inks[line[col]];
        if (c)
          rect(ctx, x + (flip ? line.length - col - 1 : col), y + row, 1, 1, c);
      }
    }
  }
  function tile(layout, x, y) {
    return layout.tiles[y]?.[x] || '';
  }
  function isWater(t) {
    return t === '~' || t === 'B';
  }
  function tuft(ctx, x, y, p) {
    rect(ctx, x, y + 2, 3, 1, p.grassDark);
    rect(ctx, x, y, 1, 2, p.grassDark);
    rect(ctx, x + 3, y + 1, 1, 2, p.grassLight);
  }

  function ground(ctx, l, p) {
    for (let y = 0; y < l.height; y++)
      for (let x = 0; x < l.width; x++) {
        const xx = x * TILE,
          yy = y * TILE,
          t = tile(l, x, y),
          n = hash(x, y, p.seed);
        if (isWater(t)) {
          rect(ctx, xx, yy, TILE, TILE, p.water[1]);
          for (let k = 0; k < 3; k++) {
            const v = hash(x * 5 + k, y + 8, p.seed);
            const dx = v % 12,
              dy = (v >>> 7) % 15;
            rect(ctx, xx + dx, yy + dy, 2 + ((v >>> 14) % 3), 1, p.water[0]);
          }
          continue;
        }
        rect(ctx, xx, yy, TILE, TILE, p.grass);
        if (t === '=') {
          rect(ctx, xx, yy, TILE, TILE, p.path[1]);
          const pathTile = (v) => v === '=' || v === 'B';
          if (y && !pathTile(tile(l, x, y - 1))) {
            rect(ctx, xx, yy, TILE, 1, p.path[0]);
            rect(ctx, xx + (n % 8), yy + 1, 5, 1, p.path[2]);
          }
          if (x && !pathTile(tile(l, x - 1, y)))
            rect(ctx, xx, yy, 1, TILE, p.path[0]);
          if (x < l.width - 1 && !pathTile(tile(l, x + 1, y)))
            rect(ctx, xx + 15, yy, 1, TILE, p.path[0]);
          if (y < l.height - 1 && !pathTile(tile(l, x, y + 1))) {
            rect(ctx, xx, yy + 15, TILE, 1, p.path[0]);
            rect(ctx, xx + 4 + (n % 3), yy + 14, 5, 1, p.path[2]);
          }
          for (let k = 0; k < 3; k++) {
            const v = hash(x * 4 + k, y, p.seed);
            rect(
              ctx,
              xx + 2 + (v % 11),
              yy + 2 + ((v >>> 8) % 12),
              1 + (v % 3),
              1,
              k === 1 ? p.path[2] : p.path[0]
            );
          }
        } else {
          if (n % 5 < 3)
            tuft(ctx, xx + 1 + (n % 10), yy + 2 + ((n >>> 7) % 9), p);
          if (n % 4 === 0) {
            rect(ctx, xx + 3 + ((n >>> 9) % 9), yy + 11, 3, 1, p.grassLight);
            rect(ctx, xx + 5 + ((n >>> 9) % 9), yy + 10, 1, 1, p.grassLight);
          }
          if (n % 9 === 0) rect(ctx, xx + 5, yy + 4, 2, 1, p.grassDark);
        }
      }
    groundVariation(ctx, l, p);
    for (let y = 0; y < l.height; y++)
      for (let x = 0; x < l.width; x++) {
        const t = tile(l, x, y);
        if (t !== '=') continue;
        const xx = x * TILE,
          yy = y * TILE,
          n = hash(x, y, p.seed);
        const south = tile(l, x, y + 1),
          north = tile(l, x, y - 1);
        if (south === '.' || south === 'f' || south === 'T') {
          const at = xx + 1 + (n % 8);
          rect(ctx, at, yy + 15, 5, 1, p.grassDark);
          rect(ctx, at + 1, yy + 14, 2, 2, p.grass);
          rect(ctx, at + 3, yy + 13, 1, 2, p.grassLight);
        }
        if (north === '.' || north === 'f' || north === 'T') {
          const at = xx + 2 + ((n >>> 7) % 9);
          rect(ctx, at, yy, 4, 1, p.grass);
          rect(ctx, at + 1, yy + 1, 2, 1, p.path[0]);
        }
      }
    // Two-tone cut banks clarify which side of a bend is walkable.
    for (let y = 0; y < l.height; y++)
      for (let x = 0; x < l.width; x++) {
        if (!isWater(tile(l, x, y))) continue;
        const xx = x * TILE,
          yy = y * TILE,
          n = hash(x, y, p.seed);
        if (y && !isWater(tile(l, x, y - 1))) {
          rect(ctx, xx, yy, 16, 1, '#4b704e');
          rect(ctx, xx, yy + 1, 16, 2, '#93876a');
          rect(ctx, xx, yy + 3, 16, 1, p.water[0]);
          rect(ctx, xx + 2 + (n % 6), yy + 4, 5, 1, p.water[2]);
        }
        if (x && !isWater(tile(l, x - 1, y))) {
          rect(ctx, xx, yy, 1, 16, '#607951');
          rect(ctx, xx + 1, yy + 2, 1, 13, p.water[2]);
        }
        if (x < l.width - 1 && !isWater(tile(l, x + 1, y))) {
          rect(ctx, xx + 15, yy, 1, 16, '#6b8058');
          rect(ctx, xx + 14, yy + 4, 1, 8, p.water[0]);
        }
        if (y < l.height - 1 && !isWater(tile(l, x, y + 1))) {
          rect(ctx, xx, yy + 15, 16, 1, '#627c55');
          rect(ctx, xx + 2, yy + 14, 10, 1, p.water[2]);
        }
        // Staggered shore stones and near-bank reeds soften the edge of the grid.
        if (tile(l, x - 1, y) === '.' && n % 3 === 0) {
          rect(ctx, xx - 2, yy + 8, 4, 2, '#858e79');
          rect(ctx, xx - 1, yy + 7, 2, 2, '#b4b39a');
          rect(ctx, xx + 2, yy + 10, 3, 1, p.water[2]);
          rect(ctx, xx - 2, yy + 4, 1, 4, p.leaf[1]);
          rect(ctx, xx, yy + 2, 1, 6, p.leaf[2]);
          rect(ctx, xx + 2, yy + 4, 1, 4, p.leaf[1]);
        }
        if (
          !isWater(tile(l, x - 1, y)) &&
          !isWater(tile(l, x, y - 1)) &&
          x &&
          y
        ) {
          shape(
            ctx,
            [
              [xx, yy],
              [xx + 6, yy],
              [xx + 5, yy + 2],
              [xx + 3, yy + 3],
              [xx + 2, yy + 5],
              [xx, yy + 6],
            ],
            p.grassDark
          );
        }
      }
  }

  function bridge(ctx, l, p, region, x, y) {
    const xx = x * TILE,
      yy = y * TILE;
    const acrossX =
      tile(l, x - 1, y) === 'B' ||
      tile(l, x + 1, y) === 'B' ||
      (!(tile(l, x, y - 1) === 'B' || tile(l, x, y + 1) === 'B') &&
        (isWater(tile(l, x, y - 1)) || isWater(tile(l, x, y + 1))));
    const stone = region === 'cn',
      steel = region === 'us',
      wood = region === 'eu';
    const edge = steel ? '#715839' : stone ? '#686c69' : '#76644a';
    const deck = steel
      ? '#c3b6a0'
      : stone
        ? '#cbc6af'
        : wood
          ? '#d0aa76'
          : '#cba17a';
    const seam = steel
      ? '#a39581'
      : stone
        ? '#aaa58f'
        : wood
          ? '#ae835b'
          : '#b48763';
    const rail = steel
      ? '#e8ae4c'
      : stone
        ? '#ded8be'
        : wood
          ? '#b68456'
          : '#e1c4a2';
    function b(u, v, w, h, c) {
      if (acrossX) rect(ctx, xx + u, yy + v, w, h, c);
      else rect(ctx, xx + v, yy + u, h, w, c);
    }
    b(0, 0, 16, 16, edge);
    b(0, 3, 16, 10, deck);
    for (let k = 2; k < 16; k += 4) b(k, 3, 1, 10, seam);
    b(0, 1, 16, 1, rail);
    b(0, 12, 16, 1, edge);
    b(0, 13, 16, 1, rail);
    b(0, 15, 16, 1, SHADOW);
    for (const k of [1, 10]) {
      b(k, 0, 2, 3, edge);
      b(k, 0, 1, 2, rail);
      b(k, 11, 2, 4, edge);
      b(k, 11, 1, 3, rail);
    }
    if (steel) {
      for (let k = 0; k < 8; k++) {
        b(k, 2 + (k >> 2), 1, 1, '#a57a40');
        b(k + 8, 3 - (k >> 2), 1, 1, '#a57a40');
      }
    }
  }

  function flowers(ctx, xx, yy, p, seed) {
    for (let k = 0; k < 4; k++) {
      const v = hash(k, yy, seed),
        x = xx + 2 + (v % 11),
        y = yy + 3 + ((v >>> 8) % 10);
      rect(ctx, x, y + 1, 1, 3, '#537e4e');
      rect(ctx, x + 1, y + 2, 1, 1, '#6d914c');
      rect(ctx, x - 1, y, 3, 1, p.flower);
      rect(ctx, x, y - 1, 1, 3, p.flower);
      rect(ctx, x, y, 1, 1, k % 2 ? '#fcdf89' : '#fff4cb');
    }
  }
  function shrub(ctx, x, y, leaf) {
    const bitmap = [
      '...1111111...',
      '.11222222211.',
      '1122233322211',
      '1223333332221',
      '1233433322321',
      '1223332223321',
      '1122222222211',
      '.11122221111.',
      '...1111111...',
    ];
    bit(ctx, x, y, bitmap, { 1: leaf[0], 2: leaf[1], 3: leaf[2], 4: leaf[3] });
  }
  function tree(ctx, x, y, p, n, region) {
    const xx = x * TILE,
      yy = y * TILE,
      c = p.leaf;
    rect(ctx, xx + 2, yy + 13, 13, 2, SHADOW);
    rect(ctx, xx + 6, yy + 14, 10, 1, SHADOW);
    rect(ctx, xx + 6, yy + 6, 5, 9, INK);
    rect(ctx, xx + 7, yy + 7, 3, 7, '#956a48');
    rect(ctx, xx + 7, yy + 9, 1, 4, '#bd8c5c');
    const sy = yy - 5 + (n % 3),
      sx = xx - 1 + (n % 2);
    if ((region === 'eu' || region === 'us') && n % 5 === 1) {
      const a = [
        [8, 0],
        [10, 0],
        [13, 5],
        [12, 5],
        [15, 9],
        [14, 9],
        [17, 14],
        [14, 15],
        [17, 18],
        [13, 20],
        [7, 20],
        [1, 19],
        [3, 16],
        [0, 15],
        [3, 10],
        [2, 10],
        [5, 6],
        [4, 6],
      ];
      shape(
        ctx,
        a.map(([i, j]) => [sx + i, sy + j]),
        c[0]
      );
      shape(
        ctx,
        [
          [sx + 9, sy + 1],
          [sx + 12, sy + 6],
          [sx + 10, sy + 6],
          [sx + 14, sy + 10],
          [sx + 10, sy + 10],
          [sx + 15, sy + 15],
          [sx + 10, sy + 15],
          [sx + 12, sy + 18],
          [sx + 3, sy + 17],
          [sx + 5, sy + 13],
          [sx + 3, sy + 13],
          [sx + 7, sy + 8],
          [sx + 5, sy + 8],
        ],
        c[1]
      );
      for (const [i, j] of [
        [8, 3],
        [7, 7],
        [5, 11],
        [7, 13],
        [4, 16],
      ]) {
        rect(ctx, sx + i, sy + j, 3, 1, c[2]);
      }
      return;
    }
    const crown = [
      '......111111......',
      '....1122222311....',
      '...122333333321...',
      '..12233344333321..',
      '.1233333443333321.',
      '.1234433333323321.',
      '123333322333333321',
      '123332223334433331',
      '123332233333333321',
      '122222233333323321',
      '.1223332333222221.',
      '122233333222333221',
      '122334333222233321',
      '.1223333222223321.',
      '.1122222222222211.',
      '..11122221122211..',
      '....11111.1111....',
    ];
    const size = [1, 1.12, 1.36, 1.5][n % 4],
      left = sx - Math.floor((size - 1) * 9),
      top = sy - Math.floor((size - 1) * 16);
    if (size > 1.2) {
      rect(ctx, xx - 1, yy + 13, 18, 2, SHADOW);
      shrub(ctx, xx + 6, yy + 4, c);
    }
    const inks = { 1: c[0], 2: c[1], 3: c[2], 4: c[3] };
    for (let j = 0; j < crown.length; j++)
      for (let i = 0; i < crown[j].length; i++) {
        const shade = inks[crown[j][n % 3 === 0 ? crown[j].length - i - 1 : i]];
        if (shade)
          rect(
            ctx,
            left + Math.round(i * size),
            top + Math.round(j * size),
            Math.round((i + 1) * size) - Math.round(i * size),
            Math.round((j + 1) * size) - Math.round(j * size),
            shade
          );
      }
    if (region === 'cn' && n % 4 === 0) {
      for (const [i, j, len] of [
        [3, 11, 7],
        [6, 13, 7],
        [12, 10, 6],
        [15, 8, 8],
      ]) {
        rect(ctx, sx + i, sy + j, 1, len, c[1]);
        rect(ctx, sx + i + 1, sy + j, 1, len - 3, c[2]);
      }
    }
  }

  function windowBox(ctx, x, y, w, h, p, style) {
    const blue = ['#344e5b', '#518293', '#a9ced0'];
    rect(
      ctx,
      x - 1,
      y - 1,
      w + 2,
      h + 2,
      style === 'us' ? '#dab48e' : p.timber
    );
    rect(ctx, x, y, w, h, blue[0]);
    rect(ctx, x + 1, y + 1, w - 2, h - 2, blue[1]);
    rect(ctx, x + 1, y + 1, w - 3, 1, blue[2]);
    rect(ctx, x + 1, y + 2, 1, Math.min(3, h - 3), blue[2]);
    if (w > 7) rect(ctx, x + Math.floor(w / 2), y, 1, h, p.timber);
    if (h > 6) rect(ctx, x, y + 3, w, 1, p.timber);
    rect(ctx, x - 2, y + h, w + 4, 1, p.wall[2]);
    if (style === 'eu') {
      rect(ctx, x - 3, y, 2, h, '#739186');
      rect(ctx, x + w + 1, y, 2, h, '#557a6c');
    }
  }
  function roof(ctx, x, y, w, h, kind, region, p) {
    const c = p.roof,
      flat =
        (region === 'in' && (kind === 'school' || kind === 'house')) ||
        (region === 'us' && kind === 'work');
    if (flat) {
      const a = [
        [x + 3, y + 1],
        [x + w - 7, y + 1],
        [x + w, y + 7],
        [x + w, y + h],
        [x, y + h],
        [x, y + 5],
      ];
      shape(ctx, a, DEEP);
      shape(
        ctx,
        [
          [x + 4, y + 2],
          [x + w - 8, y + 2],
          [x + w - 2, y + 8],
          [x + w - 2, y + h - 3],
          [x + 2, y + h - 3],
          [x + 2, y + 6],
        ],
        c[2]
      );
      rect(ctx, x + 4, y + 4, w - 12, 2, c[3]);
      rect(ctx, x + 3, y + h - 6, w - 6, 3, c[1]);
      rect(ctx, x + 1, y + h - 3, w - 2, 2, c[0]);
      if (region === 'in') {
        rect(ctx, x + w - 19, y + 4, 9, 7, DEEP);
        rect(ctx, x + w - 18, y + 4, 7, 6, '#52646b');
        rect(ctx, x + w - 16, y + 2, 4, 2, '#6d7b78');
        rect(ctx, x + w - 17, y + 5, 5, 1, '#91a299');
        rect(ctx, x + 8, y + 8, 10, 2, c[0]);
      } else {
        for (let a = x + 9; a < x + w - 12; a += 15) {
          shape(
            ctx,
            [
              [a, y + 7],
              [a + 8, y + 3],
              [a + 10, y + 9],
              [a, y + 11],
            ],
            c[0]
          );
          rect(ctx, a + 3, y + 7, 5, 2, '#a1c4c4');
        }
      }
      return;
    }
    const raised = region === 'cn',
      gabled = region === 'eu' || region === 'us';
    let outline = [
      [x + 1, y + h - 3],
      [x + 7, y + 4],
      [x + 13, y + 1],
      [x + w - 13, y + 1],
      [x + w - 7, y + 4],
      [x + w - 1, y + h - 3],
      [x + w - 1, y + h],
      [x + 1, y + h],
    ];
    if (raised)
      outline = [
        [x, y + h - 7],
        [x + 4, y + h - 5],
        [x + 9, y + 6],
        [x + 11, y + 1],
        [x + 13, y + 2],
        [x + w - 14, y + 2],
        [x + w - 11, y + 1],
        [x + w - 9, y + 6],
        [x + w - 5, y + h - 5],
        [x + w, y + h - 7],
        [x + w, y + h - 2],
        [x + w - 4, y + h],
        [x + 4, y + h],
        [x, y + h - 2],
      ];
    shape(ctx, outline, DEEP);
    shape(
      ctx,
      [
        [x + 3, y + h - 3],
        [x + 9, y + 5],
        [x + 14, y + 3],
        [x + w - 14, y + 3],
        [x + w - 9, y + 5],
        [x + w - 3, y + h - 3],
      ],
      c[1]
    );
    shape(
      ctx,
      [
        [x + 7, y + h - 5],
        [x + 11, y + 6],
        [x + 15, y + 4],
        [x + w - 15, y + 4],
        [x + w - 12, y + 6],
        [x + w - 15, y + h - 5],
      ],
      c[2]
    );
    for (let j = 7; j < h - 3; j += 3) {
      const inset = Math.max(4, 13 - Math.floor((j - 3) / 2));
      rect(ctx, x + inset, y + j, w - 2 * inset, 1, c[1]);
      for (let i = inset + 2 + (j % 2) * 3; i < w - inset - 1; i += 6) {
        rect(ctx, x + i, y + j - 1, 1, 2, c[0]);
        rect(ctx, x + i + 1, y + j - 1, 2, 1, c[3]);
      }
    }
    rect(ctx, x + 13, y + 3, w - 26, 1, c[3]);
    rect(ctx, x + 5, y + h - 4, w - 10, 1, c[2]);
    rect(ctx, x + 3, y + h - 2, w - 6, 1, c[0]);
    if (raised) {
      rect(ctx, x + 1, y + h - 6, 3, 1, c[3]);
      rect(ctx, x + w - 4, y + h - 6, 3, 1, c[3]);
    }
    if (gabled && (kind === 'home' || kind === 'house' || kind === 'school' || kind === 'community')) {
      const dx = x + Math.floor(w * 0.32),
        dy = y + 4;
      shape(
        ctx,
        [
          [dx - 6, dy + 7],
          [dx, dy],
          [dx + 7, dy + 7],
          [dx + 6, dy + 11],
          [dx - 5, dy + 11],
        ],
        c[0]
      );
      shape(
        ctx,
        [
          [dx - 4, dy + 7],
          [dx, dy + 3],
          [dx + 5, dy + 7],
          [dx + 4, dy + 10],
          [dx - 4, dy + 10],
        ],
        p.wall[1]
      );
      rect(ctx, dx - 1, dy + 6, 3, 4, '#586c78');
      rect(ctx, dx, dy + 6, 1, 2, '#b0cdce');
    }
    if ((region === 'eu' || region === 'us') && w > 48) {
      rect(ctx, x + w - 18, y, 5, 8, c[0]);
      rect(ctx, x + w - 17, y + 1, 3, 5, p.wall[0]);
      rect(ctx, x + w - 19, y - 1, 7, 2, p.timber);
    }
  }
  function iconBoard(ctx, x, y, kind, p) {
    const bg =
      {
        school: '#406d72',
        work: '#456579',
        community: '#4d7854',
        eatery: '#a2503f',
        market: '#5d7f43',
        clinic: '#f3f5ea',
        college: '#5a5f86',
        leisure: '#84507a',
      }[kind] || '#865e49';
    rect(ctx, x, y, 10, 9, DEEP);
    rect(ctx, x + 1, y + 1, 8, 7, bg);
    rect(ctx, x + 1, y + 1, 8, 1, kind === 'clinic' ? '#ffffff' : '#b4bd8a');
    const cream = '#f8e5a7';
    if (kind === 'eatery') {
      // A bowl with two chopsticks.
      rect(ctx, x + 2, y + 4, 6, 1, cream);
      rect(ctx, x + 3, y + 5, 4, 2, cream);
      pixelLine(ctx, x + 5, y + 3, x + 7, y + 2, '#ffd27d');
    } else if (kind === 'market') {
      // A basket.
      rect(ctx, x + 2, y + 4, 6, 3, cream);
      rect(ctx, x + 3, y + 3, 1, 1, '#e8866a');
      rect(ctx, x + 5, y + 3, 2, 1, '#b7d67a');
      rect(ctx, x + 2, y + 5, 6, 1, '#c9b071');
    } else if (kind === 'clinic') {
      rect(ctx, x + 4, y + 2, 2, 6, '#2f8f86');
      rect(ctx, x + 2, y + 4, 6, 2, '#2f8f86');
    } else if (kind === 'college') {
      // A mortarboard.
      rect(ctx, x + 2, y + 3, 6, 1, cream);
      rect(ctx, x + 3, y + 4, 4, 2, cream);
      rect(ctx, x + 7, y + 4, 1, 3, '#ffd27d');
    } else if (kind === 'leisure') {
      // A musical note.
      rect(ctx, x + 6, y + 2, 1, 5, cream);
      rect(ctx, x + 4, y + 2, 3, 1, cream);
      rect(ctx, x + 3, y + 5, 3, 2, cream);
    } else if (kind === 'school' || kind === 'community') {
      rect(ctx, x + 2, y + 3, 2, 3, cream);
      rect(ctx, x + 6, y + 3, 2, 3, cream);
      rect(ctx, x + 4, y + 4, 1, 3, cream);
      rect(ctx, x + 5, y + 4, 1, 3, '#d8c782');
    } else if (kind === 'work') {
      pixelLine(ctx, x + 2, y + 6, x + 6, y + 2, cream);
      rect(ctx, x + 5, y + 2, 3, 2, cream);
    } else {
      rect(ctx, x + 2, y + 4, 6, 3, cream);
      rect(ctx, x + 4, y + 3, 2, 2, cream);
    }
  }
  function smallPlant(ctx, x, y, p) {
    rect(ctx, x + 1, y, 4, 3, '#56794a');
    rect(ctx, x + 3, y - 1, 3, 2, p.leaf[2]);
    rect(ctx, x, y + 3, 6, 1, '#7f5947');
    rect(ctx, x + 1, y + 4, 4, 2, '#b37e55');
  }
  const fronts = {
    clinic: ['#aebbb4', '#e4ebe1', '#f9fbf3'],
    college: ['#a29c8a', '#d2cbb5', '#eee8d3'],
  };
  function building(ctx, b, theme, region) {
    const p = fronts[b.kind] ? { ...theme, wall: fronts[b.kind] } : theme;
    const small = b.kind === 'house',
      x = b.x * TILE + 2,
      y = b.y * TILE + 1,
      w = b.w * TILE - 4,
      h = b.h * TILE - 3;
    const eave = y + Math.round(h * (small ? 0.51 : 0.49)),
      foot = y + h,
      wallY = eave - 4,
      wallH = foot - wallY - 2;
    const doorX = b.door ? b.door.x * TILE + 8 : x + Math.floor(w / 2),
      frontL = x + 4,
      frontR = x + w - 4;
    rect(ctx, x + 7, foot - 1, w - 6, 3, SHADOW);
    rect(ctx, x + w - 5, wallY + 4, 5, wallH - 3, SHADOW);
    rect(ctx, frontL, wallY, frontR - frontL, wallH, DEEP);
    rect(ctx, frontL + 1, wallY + 1, frontR - frontL - 2, wallH - 2, p.wall[0]);
    rect(ctx, frontL + 2, wallY + 1, frontR - frontL - 7, wallH - 4, p.wall[1]);
    rect(ctx, frontL + 2, eave + 2, 2, Math.max(2, wallH - 8), p.wall[2]);
    if (region === 'us') {
      for (let j = eave + 4; j < foot - 5; j += 3)
        for (let xx = frontL + 4 + (j % 2) * 3; xx < frontR - 4; xx += 6) {
          rect(ctx, xx, j, 3, 1, p.wall[0]);
          if ((xx + j) % 4 === 1) rect(ctx, xx + 3, j - 1, 1, 1, p.wall[2]);
        }
    }
    if (region === 'cn' || region === 'eu') {
      rect(ctx, frontL + 3, wallY, 2, wallH - 2, p.timber);
      rect(ctx, frontR - 5, wallY, 2, wallH - 2, p.timber);
      if (region === 'cn')
        rect(ctx, frontL + 1, foot - 6, frontR - frontL - 2, 3, '#8c978b');
    }
    const doorTop = foot - (small ? 10 : 15);
    const doorWidth = small ? 6 : 9;
    const dl = doorX - Math.floor(doorWidth / 2);
    rect(ctx, dl - 2, doorTop - 1, doorWidth + 4, foot - doorTop, p.timber);
    rect(ctx, dl, doorTop, doorWidth, foot - doorTop - 2, p.door);
    rect(ctx, dl + 1, doorTop + 1, doorWidth - 3, 2, p.wall[2]);
    rect(ctx, dl + 1, doorTop + 4, doorWidth - 2, 3, '#4c6668');
    rect(ctx, dl + 2, doorTop + 4, 2, 1, '#b1cdba');
    rect(ctx, dl + doorWidth - 2, foot - 6, 1, 2, '#e5ca87');
    rect(ctx, dl - 2, foot - 2, doorWidth + 4, 2, '#9e9381');
    rect(ctx, dl - 4, foot, doorWidth + 8, 1, p.path[2]);
    const windowW = small ? 6 : 9,
      windowH = small ? 5 : 8,
      wy = foot - windowH - 7;
    const windowPositions = small
      ? [frontL + 5, frontR - windowW - 5]
      : [
          frontL + 7,
          dl - windowW - 5,
          dl + doorWidth + 5,
          frontR - windowW - 6,
        ];
    let prior = -100;
    for (const i of windowPositions.sort((a, b) => a - b)) {
      if (
        i < prior + windowW + 2 ||
        i < frontL + 3 ||
        i + windowW > frontR - 2 ||
        (i < dl + doorWidth + 3 && i + windowW > dl - 3)
      )
        continue;
      windowBox(ctx, i, wy, windowW, windowH, p, region);
      prior = i;
    }
    roof(ctx, x, y, w, eave - y, b.kind, region, p);
    if (!small) {
      if (b.kind === 'school') {
        // Bell clock above the entrance.
        const cy = eave - 4;
        rect(ctx, doorX - 5, cy - 4, 10, 9, p.timber);
        rect(ctx, doorX - 4, cy - 5, 8, 11, p.timber);
        rect(ctx, doorX - 3, cy - 3, 6, 7, '#f1dfb4');
        rect(ctx, doorX - 4, cy - 2, 8, 5, '#f1dfb4');
        rect(ctx, doorX, cy - 2, 1, 4, DEEP);
        rect(ctx, doorX + 1, cy + 1, 2, 1, DEEP);
      } else if (b.kind === 'work') {
        rect(ctx, frontL + 6, eave - 1, 17, 3, p.timber);
        rect(ctx, frontL + 7, eave, 15, 1, '#dfb871');
        rect(ctx, frontR - 9, foot - 6, 4, 3, '#657783');
        rect(ctx, frontR - 8, foot - 7, 4, 2, '#91a59c');
      } else if ((region === 'in' || region === 'us') && b.kind === 'home') {
        const awningY = doorTop - 1;
        rect(ctx, dl - 4, awningY - 2, doorWidth + 8, 4, DEEP);
        for (let k = 0; k < doorWidth + 6; k += 3)
          rect(
            ctx,
            dl - 3 + k,
            awningY - 1,
            Math.min(3, doorWidth + 6 - k),
            2,
            k % 2 ? '#e9c89a' : p.door
          );
      }
      if (b.kind !== 'home')
        iconBoard(ctx, frontL + 4, Math.min(foot - 12, eave + 2), b.kind, p);
      if (b.kind === 'home' || b.kind === 'community' || b.kind === 'eatery') {
        smallPlant(ctx, frontR - 11, foot - 7, p);
        if (region === 'cn') {
          rect(ctx, frontL + 6, eave, 1, 2, WALL);
          rect(ctx, frontL + 4, eave + 2, 5, 4, '#be6554');
          rect(ctx, frontL + 6, eave + 6, 1, 2, '#edbd69');
        }
      }
    }
  }

  function groundVariation(ctx, l, p) {
    // A continuous field of low grass drifts keeps tile seams out of the meadow.
    for (let y = 0; y < l.height; y++)
      for (let x = 0; x < l.width; x++) {
        const code = tile(l, x, y);
        if (code !== '.' && code !== 'T' && code !== 'f' && code !== '#')
          continue;
        const xx = x * TILE,
          yy = y * TILE,
          n = hash(x, y, p.seed);
        const green = p.grass,
          light = p.grassLight;
        if ((x + 2 * y + p.seed) % 7 === 1 || code === 'T') {
          shape(
            ctx,
            [
              [xx + 1, yy + 8],
              [xx + 3, yy + 5],
              [xx + 7, yy + 5],
              [xx + 10, yy + 3],
              [xx + 15, yy + 4],
              [xx + 13, yy + 6],
              [xx + 15, yy + 8],
              [xx + 11, yy + 10],
              [xx + 6, yy + 10],
              [xx + 4, yy + 12],
              [xx + 1, yy + 12],
            ],
            p.meadow
          );
          rect(ctx, xx + 4, yy + 9, 2, 1, light);
          rect(ctx, xx + 10, yy + 6, 3, 1, green);
        }
        if (n % 5 === 0) {
          const bx = xx + 3 + ((n >>> 4) % 8),
            by = yy + 5 + ((n >>> 8) % 6);
          rect(ctx, bx, by, 1, 2, p.grassDark);
          rect(ctx, bx + 1, by - 2, 1, 3, light);
          rect(ctx, bx + 3, by - 1, 1, 2, p.grassDark);
        }
        if (n % 13 === 0) {
          const bx = xx + 5,
            by = yy + 8;
          rect(ctx, bx, by + 1, 5, 2, p.grassDark);
          rect(ctx, bx + 1, by, 3, 2, '#aeb18c');
          rect(ctx, bx + 1, by, 2, 1, '#c9cb9f');
        }
        if (n % 9 === 0) {
          const bx = xx + 3 + (n % 7),
            by = yy + 6;
          rect(ctx, bx, by + 1, 1, 2, p.grassDark);
          rect(ctx, bx, by, 2, 1, '#e8d99e');
        }
      }
  }

  function landmarkDetail(ctx, b, p, region) {
    if (b.kind === 'house') return;
    const x = b.x * TILE + 2,
      y = b.y * TILE + 1,
      w = b.w * TILE - 4,
      h = b.h * TILE - 3,
      foot = y + h;
    const eave = y + Math.round(h * 0.49),
      door = b.door.x * TILE + 8;
    if (b.kind === 'school') {
      const pole = x + w - 8;
      rect(ctx, pole, y - 4, 1, eave - y + 2, DEEP);
      rect(ctx, pole + 1, y - 4, 5, 3, '#f7c971');
      rect(ctx, pole + 5, y - 3, 3, 3, '#ce7958');
      rect(ctx, pole, y - 5, 2, 1, '#f5dda1');
      for (const dx of [x + 7, x + w - 19]) {
        rect(ctx, dx, foot - 3, 9, 2, '#785343');
        rect(ctx, dx + 1, foot - 4, 8, 2, '#718345');
        rect(ctx, dx + 2, foot - 5, 2, 2, p.flower);
        rect(ctx, dx + 5, foot - 5, 2, 2, '#eed08a');
      }
    }
    if (b.kind === 'work') {
      const left = x + 17;
      rect(ctx, left, eave + 4, 15, 11, DEEP);
      rect(ctx, left + 1, eave + 5, 13, 9, '#62979d');
      for (const dx of [0, 4, 9]) {
        rect(ctx, left + 1 + dx, eave + 5, 2, 1, '#b9d4c3');
        if (dx) rect(ctx, left + dx, eave + 4, 1, 11, '#485b5c');
      }
      rect(ctx, left, eave + 9, 15, 1, '#47555b');
      rect(ctx, x + w - 16, foot - 8, 9, 5, '#6c5141');
      rect(ctx, x + w - 15, foot - 7, 7, 3, '#be9864');
      pixelLine(ctx, x + w - 15, foot - 7, x + w - 10, foot - 5, '#94724f');
      rect(ctx, x + w - 13, foot - 11, 8, 3, '#75878a');
      if (region === 'cn' || region === 'eu') {
        const sx = x + w - 23,
          sy = y + 6;
        shape(
          ctx,
          [
            [sx, sy],
            [sx + 11, sy],
            [sx + 14, sy + 6],
            [sx - 2, sy + 6],
          ],
          DEEP
        );
        rect(ctx, sx + 1, sy + 1, 9, 4, '#568291');
        rect(ctx, sx + 5, sy + 1, 1, 4, '#bad0b7');
        rect(ctx, sx + 1, sy + 3, 10, 1, '#90ada7');
      }
    }
    if (b.kind === 'community') {
      const sy = eave + 3;
      rect(ctx, x + 6, sy - 2, w - 12, 2, p.timber);
      for (let d = 0; d < w - 14; d += 5) {
        rect(
          ctx,
          x + 7 + d,
          sy,
          Math.min(5, w - 14 - d),
          3,
          d % 2 ? '#ddbb83' : p.door
        );
      }
      for (const dx of [x + 7, x + w - 9])
        rect(ctx, dx, sy + 3, 2, foot - sy - 4, p.timber);
      if (region === 'eu' || region === 'cn') {
        for (const dx of [x + 5, x + w - 10]) {
          rect(ctx, dx, foot - 7, 5, 2, '#4d784e');
          rect(ctx, dx + 1, foot - 12, 4, 5, p.leaf[2]);
          rect(ctx, dx + 2, foot - 15, 2, 4, p.leaf[1]);
        }
      }
    }
    if (b.kind === 'home') {
      const sx = x + w - 19,
        sy = foot - 7;
      if (region === 'eu' || region === 'cn') {
        for (const k of [0, 7]) {
          rect(ctx, sx + k, sy + 2, 4, 5, DEEP);
          rect(ctx, sx + k + 1, sy + 1, 2, 7, DEEP);
          rect(ctx, sx + k + 1, sy + 3, 2, 3, p.wall[1]);
        }
        pixelLine(ctx, sx + 2, sy + 4, sx + 5, sy + 1, '#bd825d');
        pixelLine(ctx, sx + 5, sy + 1, sx + 9, sy + 4, '#bd825d');
        rect(ctx, sx + 4, sy - 1, 3, 1, DEEP);
        rect(ctx, sx + 9, sy - 1, 1, 5, DEEP);
        rect(ctx, sx + 8, sy - 2, 3, 1, DEEP);
      }
    }
    if (b.kind === 'home' && (region === 'us' || region === 'eu')) {
      rect(ctx, door - 11, foot - 4, 3, 4, p.timber);
      rect(ctx, door - 13, foot - 7, 6, 4, '#526d71');
      rect(ctx, door - 12, foot - 8, 4, 1, '#829694');
      rect(ctx, door - 8, foot - 7, 1, 1, '#da8f68');
    }
  }

  const accents = {
    cn: ['#b9473d', '#f1d08a'],
    in: ['#d9763c', '#f6dc8f'],
    eu: ['#4f7d5c', '#f1e4c0'],
    us: ['#8e3b3b', '#e9d9bd'],
  };
  function frame(b) {
    const x = b.x * TILE + 2,
      y = b.y * TILE + 1,
      w = b.w * TILE - 4,
      h = b.h * TILE - 3;
    return {
      x,
      y,
      w,
      h,
      foot: y + h,
      eave: y + Math.round(h * 0.49),
      door: b.door.x * TILE + 8,
    };
  }
  function stripes(ctx, x, y, w, h, a, b) {
    for (let d = 0; d < w; d += 4)
      rect(ctx, x + d, y, Math.min(4, w - d), h, (d / 4) % 2 ? b : a);
  }
  function lantern(ctx, x, y) {
    rect(ctx, x + 1, y - 2, 1, 2, WALL);
    rect(ctx, x, y, 3, 4, '#c8483c');
    rect(ctx, x, y + 1, 3, 1, '#e8735c');
    rect(ctx, x + 1, y + 4, 1, 2, '#edbd69');
  }

  // Street-facing details for the shops and services.
  function shopfront(ctx, b, p, region) {
    const f = frame(b),
      [accent, cream] = accents[region] || accents.eu;
    if (b.kind === 'eatery') {
      rect(ctx, f.x + 5, f.eave + 1, f.w - 10, 2, p.timber);
      stripes(ctx, f.x + 6, f.eave + 3, f.w - 12, 4, accent, cream);
      rect(ctx, f.door + 8, f.foot - 8, 6, 7, DEEP);
      rect(ctx, f.door + 9, f.foot - 7, 4, 4, '#3b5d55');
      rect(ctx, f.door + 10, f.foot - 6, 2, 1, cream);
      if (region === 'cn') {
        lantern(ctx, f.door - 10, f.eave + 9);
        lantern(ctx, f.door + 7, f.eave + 9);
      } else if (region === 'in') {
        rect(ctx, f.x + 6, f.foot - 9, 9, 8, DEEP);
        rect(ctx, f.x + 7, f.foot - 8, 7, 6, '#b9c2c0');
        rect(ctx, f.x + 8, f.foot - 8, 2, 5, '#e6ecea');
        rect(ctx, f.x + 9, f.foot - 11, 3, 2, '#8d9896');
      } else if (region === 'eu') {
        rect(ctx, f.x + f.w - 9, f.eave + 8, 6, 1, DEEP);
        rect(ctx, f.x + f.w - 8, f.eave + 9, 5, 5, DEEP);
        rect(ctx, f.x + f.w - 7, f.eave + 10, 3, 3, '#e3b85d');
      } else {
        rect(ctx, f.x + 4, f.eave - 1, f.w - 8, 2, '#d5dbe0');
        rect(ctx, f.x + 4, f.eave - 3, f.w - 8, 2, '#c9463f');
      }
    } else if (b.kind === 'market') {
      rect(ctx, f.x + 2, f.eave, f.w - 4, 2, p.timber);
      stripes(ctx, f.x + 3, f.eave + 2, f.w - 6, 6, '#5d8f55', cream);
      rect(ctx, f.x + 3, f.eave + 8, f.w - 6, 1, '#476f45');
      const goods = ['#d9574a', '#e9a23f', '#7fae4f', '#e7d36b'];
      [f.x + 6, f.x + 17, f.x + f.w - 26, f.x + f.w - 15].forEach((cx, i) => {
        if (cx < f.door + 7 && cx + 9 > f.door - 7) return;
        rect(ctx, cx, f.foot - 6, 9, 6, DEEP);
        rect(ctx, cx + 1, f.foot - 5, 7, 4, '#9a744e');
        rect(ctx, cx + 1, f.foot - 7, 7, 2, goods[i % goods.length]);
        rect(ctx, cx + 2, f.foot - 8, 2, 1, goods[(i + 1) % goods.length]);
        rect(ctx, cx + 5, f.foot - 8, 2, 1, goods[(i + 2) % goods.length]);
      });
    } else if (b.kind === 'clinic') {
      rect(ctx, f.x + 5, f.eave + 1, f.w - 10, 3, '#3a9c92');
      rect(ctx, f.x + 5, f.eave + 4, f.w - 10, 1, '#2b766f');
      const cx = f.x + f.w - 15,
        cy = f.eave - 9;
      rect(ctx, cx - 1, cy + 1, 11, 7, DEEP);
      rect(ctx, cx + 1, cy - 1, 7, 11, DEEP);
      rect(ctx, cx, cy + 2, 9, 5, '#ffffff');
      rect(ctx, cx + 2, cy, 5, 9, '#ffffff');
      rect(ctx, cx + 3, cy + 1, 3, 7, '#2f8f86');
      rect(ctx, cx + 1, cy + 3, 7, 3, '#2f8f86');
    } else if (b.kind === 'college') {
      const top = f.eave - 9;
      shape(
        ctx,
        [
          [f.door - 17, f.eave + 2],
          [f.door, top - 2],
          [f.door + 17, f.eave + 2],
        ],
        DEEP
      );
      shape(
        ctx,
        [
          [f.door - 14, f.eave + 1],
          [f.door, top + 1],
          [f.door + 14, f.eave + 1],
        ],
        p.wall[2] === undefined ? '#eee8d3' : '#eee8d3'
      );
      rect(ctx, f.door - 1, top + 5, 3, 3, '#5a5f86');
      rect(ctx, f.door - 16, f.eave + 2, 33, 2, '#cfc8b2');
      for (const dx of [-14, -9, 7, 12]) {
        rect(ctx, f.door + dx, f.eave + 4, 3, f.foot - f.eave - 6, '#f4efdd');
        rect(ctx, f.door + dx + 2, f.eave + 4, 1, f.foot - f.eave - 6, '#b9b29c');
      }
      rect(ctx, f.door - 17, f.foot - 3, 35, 2, '#d9d2bd');
      rect(ctx, f.door - 19, f.foot - 1, 39, 1, '#b9b29c');
    } else if (b.kind === 'leisure') {
      if (region === 'cn') {
        rect(ctx, f.x + 5, f.eave + 1, f.w - 10, 2, p.timber);
        for (let d = f.x + 8; d < f.x + f.w - 8; d += 9)
          lantern(ctx, d, f.eave + 5);
        rect(ctx, f.door + 8, f.eave + 6, 5, 12, '#a23f38');
        rect(ctx, f.door + 9, f.eave + 8, 3, 1, '#f1d08a');
        rect(ctx, f.door + 9, f.eave + 11, 3, 1, '#f1d08a');
        rect(ctx, f.door + 9, f.eave + 14, 3, 1, '#f1d08a');
      } else if (region === 'in') {
        rect(ctx, f.door - 15, f.eave - 3, 31, 9, DEEP);
        rect(ctx, f.door - 14, f.eave - 2, 29, 7, '#7a2f4f');
        for (let d = -13; d <= 13; d += 3) {
          rect(ctx, f.door + d, f.eave - 2, 1, 1, '#ffe08a');
          rect(ctx, f.door + d, f.eave + 4, 1, 1, '#ffe08a');
        }
        rect(ctx, f.door - 9, f.eave, 19, 3, '#f1c75b');
        for (const dx of [-22, 14]) {
          rect(ctx, f.door + dx, f.foot - 14, 8, 11, DEEP);
          rect(ctx, f.door + dx + 1, f.foot - 13, 6, 9, dx < 0 ? '#3f8fa6' : '#d9763c');
          rect(ctx, f.door + dx + 2, f.foot - 11, 4, 3, '#f6dc8f');
        }
      } else if (region === 'eu') {
        rect(ctx, f.x + 4, f.eave + 2, f.w - 8, 2, p.timber);
        for (let d = f.x + 5; d < f.x + f.w - 6; d += 3) {
          const n = hash(d, f.y, 31);
          rect(ctx, d, f.eave + 3 + (n % 3), 2, 2 + (n % 4), p.leaf[1 + (n % 3)]);
          if (n % 5 === 0) rect(ctx, d, f.eave + 6 + (n % 3), 2, 2, '#7a5a8c');
        }
        rect(ctx, f.x + 6, f.foot - 7, 8, 6, DEEP);
        rect(ctx, f.x + 7, f.foot - 6, 6, 4, '#8f6a48');
        rect(ctx, f.x + 7, f.foot - 4, 6, 1, '#5c4433');
        rect(ctx, f.x + f.w - 18, f.foot - 5, 9, 2, '#caa372');
        rect(ctx, f.x + f.w - 14, f.foot - 3, 1, 3, DEEP);
      } else {
        const px = f.x + f.w - 17,
          py = f.y - 4;
        bit(
          ctx,
          px,
          py,
          [
            '..ooo..',
            '.owwwo.',
            '.owwwo.',
            '.orrro.',
            '.owwwo.',
            'owwwwwo',
            'owwwwwo',
            'owwwwwo',
            'owwwwwo',
            '.owwwo.',
            '..ooo..',
          ],
          { o: DEEP, w: '#f7f3e4', r: '#c9463f' }
        );
        rect(ctx, px - 7, py + 6, 6, 6, DEEP);
        rect(ctx, px - 6, py + 7, 4, 4, '#3d5f8a');
        rect(ctx, px - 5, py + 8, 1, 1, '#f7f3e4');
        rect(ctx, f.x + 4, f.eave + 1, f.w - 8, 2, '#c9463f');
        rect(ctx, f.x + 4, f.eave + 3, f.w - 8, 1, '#f1d08a');
      }
    }
  }

  // The shopping building: a long low block with a sign band and glass bays.
  function arcade(ctx, b, p, region) {
    const f = frame(b),
      [accent, cream] = accents[region] || accents.eu;
    const top = f.y + 5,
      mid = f.y + 21;
    rect(ctx, f.x + 6, f.foot - 1, f.w - 4, 3, SHADOW);
    rect(ctx, f.x + f.w - 3, top + 6, 5, f.foot - top - 6, SHADOW);
    rect(ctx, f.x + 1, top, f.w - 2, f.foot - top, DEEP);
    rect(ctx, f.x + 2, top + 1, f.w - 4, mid - top, region === 'us' ? '#d9c9ad' : p.wall[1]);
    rect(ctx, f.x + 2, top + 1, f.w - 4, 3, region === 'us' ? '#b7a78c' : p.wall[0]);
    rect(ctx, f.x, top - 2, f.w, 4, DEEP);
    rect(ctx, f.x + 1, top - 1, f.w - 2, 2, p.roof[2]);
    rect(ctx, f.x + 9, top - 6, 9, 5, DEEP);
    rect(ctx, f.x + 10, top - 5, 7, 3, '#8fa3a3');
    rect(ctx, f.x + f.w - 24, top - 5, 12, 4, DEEP);
    rect(ctx, f.x + f.w - 23, top - 4, 10, 2, '#a9b6ae');
    rect(ctx, f.x + 8, top + 5, f.w - 16, 9, DEEP);
    rect(ctx, f.x + 9, top + 6, f.w - 18, 7, accent);
    for (let d = f.x + 12; d < f.x + f.w - 14; d += 7) {
      rect(ctx, d, top + 8, 4, 3, cream);
      rect(ctx, d + 1, top + 9, 2, 1, accent);
    }
    rect(ctx, f.x + 2, mid, f.w - 4, f.foot - mid - 1, '#3a5461');
    const bays = [f.x + 5, f.x + 21, f.x + f.w - 35, f.x + f.w - 19];
    const goods = ['#e8866a', '#f1c75b', '#8fc27a', '#9aa6d9'];
    bays.forEach((bx, i) => {
      if (bx < f.door + 9 && bx + 14 > f.door - 9) return;
      rect(ctx, bx, mid + 2, 14, f.foot - mid - 5, '#8fc3cc');
      rect(ctx, bx, mid + 2, 14, 1, '#d2ecec');
      rect(ctx, bx + 1, mid + 3, 1, 5, '#d2ecec');
      rect(ctx, bx + 3, f.foot - 9, 3, 6, goods[i]);
      rect(ctx, bx + 4, f.foot - 11, 1, 2, '#f2c29b');
      rect(ctx, bx + 8, f.foot - 8, 4, 5, goods[(i + 2) % 4]);
      if (region === 'eu') {
        rect(ctx, bx - 1, mid + 1, 16, 1, cream);
        rect(ctx, bx - 1, mid + 1, 2, 3, cream);
        rect(ctx, bx + 13, mid + 1, 2, 3, cream);
      }
    });
    rect(ctx, f.door - 8, mid - 2, 17, 3, DEEP);
    stripes(ctx, f.door - 7, mid - 1, 15, 2, accent, cream);
    rect(ctx, f.door - 6, mid + 2, 13, f.foot - mid - 3, '#b7dde0');
    rect(ctx, f.door, mid + 2, 1, f.foot - mid - 3, '#3a5461');
    rect(ctx, f.door - 6, mid + 2, 13, 1, '#e6f5f1');
    rect(ctx, f.door - 3, f.foot - 7, 2, 1, '#3a5461');
    rect(ctx, f.door + 2, f.foot - 7, 2, 1, '#3a5461');
    rect(ctx, f.door - 9, f.foot - 1, 19, 2, p.path[2]);
    if (region === 'cn') {
      lantern(ctx, f.door - 11, mid + 3);
      lantern(ctx, f.door + 9, mid + 3);
    }
    if (region === 'in')
      for (let d = f.x + 4; d < f.x + f.w - 4; d += 5)
        rect(ctx, d, top + 15, 3, 2, ['#e8866a', '#f1c75b', '#6fb0a8'][(d / 5) % 3 | 0]);
    if (region === 'us')
      for (const dx of [f.x + 2, f.x + f.w - 5]) {
        rect(ctx, dx, top + 1, 3, f.foot - top - 2, '#a2654f');
        rect(ctx, dx, top + 1, 1, f.foot - top - 2, '#c58a6c');
      }
  }

  // The office block: taller than its neighbours, glass on every floor.
  function tower(ctx, b, p, region) {
    const x = b.x * TILE + 4,
      w = b.w * TILE - 8,
      foot = (b.y + b.h) * TILE - 2,
      top = b.y * TILE - 5,
      door = b.door.x * TILE + 8,
      [accent, cream] = accents[region] || accents.eu;
    rect(ctx, x + 5, foot - 1, w, 3, SHADOW);
    rect(ctx, x + w - 1, top + 8, 5, foot - top - 8, SHADOW);
    rect(ctx, x, top + 3, w, foot - top - 3, DEEP);
    rect(ctx, x + 1, top + 4, w - 2, foot - top - 5, '#4b788c');
    rect(ctx, x + 1, top + 4, 3, foot - top - 5, '#6d9db0');
    for (let fy = top + 8; fy < foot - 16; fy += 9) {
      rect(ctx, x + 3, fy, w - 6, 6, '#83b9c8');
      rect(ctx, x + 3, fy, w - 6, 1, '#c9e8e6');
      for (let mx = x + 3; mx < x + w - 4; mx += 7) {
        rect(ctx, mx + 6, fy, 1, 6, '#3c6475');
        if (hash(mx, fy, p.seed) % 6 === 0) rect(ctx, mx + 1, fy + 2, 4, 3, '#f6dc94');
      }
      pixelLine(ctx, x + 6, fy + 5, x + 10, fy + 1, '#d9f0ec');
    }
    rect(ctx, x - 1, top, w + 2, 5, DEEP);
    rect(ctx, x, top + 1, w, 3, '#cfd4c8');
    rect(ctx, x, top + 3, w, 1, '#9ea79b');
    if (region === 'eu') {
      for (let sx = x + 4; sx < x + w - 12; sx += 13) {
        shape(ctx, [[sx, top + 1], [sx + 10, top + 1], [sx + 12, top - 5], [sx + 2, top - 5]], DEEP);
        shape(ctx, [[sx + 1, top], [sx + 9, top], [sx + 11, top - 4], [sx + 3, top - 4]], '#2f5f93');
        rect(ctx, sx + 5, top - 4, 1, 4, '#9cc4e4');
        rect(ctx, sx + 2, top - 2, 9, 1, '#9cc4e4');
      }
    } else if (region === 'cn') {
      rect(ctx, x + 8, top - 6, w - 16, 7, DEEP);
      rect(ctx, x + 9, top - 5, w - 18, 5, accent);
      for (let sx = x + 11; sx < x + w - 13; sx += 6) rect(ctx, sx, top - 4, 3, 3, cream);
    } else if (region === 'in') {
      rect(ctx, x + 6, top - 6, 11, 7, DEEP);
      rect(ctx, x + 7, top - 5, 9, 5, '#52646b');
      rect(ctx, x + 8, top - 4, 7, 1, '#91a299');
      rect(ctx, x + w - 14, top - 4, 6, 5, DEEP);
      rect(ctx, x + w - 13, top - 3, 4, 3, '#d6dbd2');
    } else {
      rect(ctx, x + w - 10, top - 12, 1, 13, DEEP);
      rect(ctx, x + w - 12, top - 9, 5, 1, DEEP);
      rect(ctx, x + w - 10, top - 13, 1, 1, '#e8735c');
      rect(ctx, x + 6, top - 4, 9, 5, DEEP);
      rect(ctx, x + 7, top - 3, 7, 3, '#a9b6ae');
    }
    rect(ctx, x + 1, foot - 15, w - 2, 14, '#35505f');
    rect(ctx, door - 10, foot - 16, 21, 3, DEEP);
    rect(ctx, door - 9, foot - 15, 19, 1, accent);
    rect(ctx, door - 6, foot - 12, 13, 11, '#b7dde0');
    rect(ctx, door, foot - 12, 1, 11, '#35505f');
    rect(ctx, door - 6, foot - 12, 13, 1, '#e6f5f1');
    for (const dx of [x + 4, x + w - 13]) {
      if (dx < door + 9 && dx + 9 > door - 9) continue;
      rect(ctx, dx, foot - 12, 9, 8, '#83b9c8');
      rect(ctx, dx, foot - 12, 9, 1, '#c9e8e6');
    }
    rect(ctx, door - 9, foot - 1, 19, 2, p.path[2]);
  }

  function ring(ctx, cx, cy, r, color) {
    for (let a = 0; a < 40; a++) {
      const t = (a / 40) * Math.PI * 2;
      rect(ctx, cx + Math.round(Math.cos(t) * r), cy + Math.round(Math.sin(t) * r), 1, 1, color);
    }
  }
  // The park is open ground inside a low fence, entered by the gate.
  function park(ctx, b, p, region) {
    const x = b.x * TILE,
      y = b.y * TILE,
      w = b.w * TILE,
      h = b.h * TILE,
      gate = b.door.x * TILE + 8,
      foot = y + h - 2;
    rect(ctx, x + 1, y + 2, w - 2, h - 4, p.grassDark);
    rect(ctx, x + 2, y + 3, w - 4, h - 6, p.grassLight);
    for (let d = 2; d < w - 4; d += 8) rect(ctx, x + d, y + 3, 4, h - 6, p.grass);
    const cx = x + w / 2,
      cy = y + h / 2;
    if (region === 'cn') {
      rect(ctx, x + 9, y + 13, 30, 14, p.water[0]);
      rect(ctx, x + 11, y + 11, 26, 18, p.water[0]);
      rect(ctx, x + 10, y + 14, 28, 12, p.water[1]);
      rect(ctx, x + 12, y + 12, 24, 16, p.water[1]);
      rect(ctx, x + 14, y + 15, 9, 1, p.water[2]);
      rect(ctx, x + 24, y + 22, 8, 1, p.water[2]);
      for (const [lx, ly] of [[17, 20], [29, 16], [31, 24]]) {
        rect(ctx, x + lx, y + ly, 4, 2, '#6fa35c');
        rect(ctx, x + lx + 1, y + ly - 1, 2, 2, p.flower);
      }
      const px = x + 54,
        py = y + 9;
      rect(ctx, px + 2, py + 18, 22, 3, '#b9b29c');
      rect(ctx, px + 4, py + 9, 2, 10, p.timber);
      rect(ctx, px + 20, py + 9, 2, 10, p.timber);
      rect(ctx, px + 12, py + 9, 2, 10, p.timber);
      shape(ctx, [[px - 3, py + 10], [px + 3, py + 6], [px + 8, py], [px + 18, py], [px + 23, py + 6], [px + 29, py + 10], [px + 29, py + 11], [px - 3, py + 11]], DEEP);
      shape(ctx, [[px, py + 9], [px + 5, py + 6], [px + 9, py + 2], [px + 17, py + 2], [px + 21, py + 6], [px + 26, py + 9]], p.roof[1]);
      rect(ctx, px + 9, py + 2, 8, 1, p.roof[3]);
      rect(ctx, px + 3, py + 8, 20, 1, p.roof[2]);
      rect(ctx, x + 56, y + 40, 18, 9, DEEP);
      rect(ctx, x + 57, y + 41, 16, 7, '#3d7260');
      rect(ctx, x + 64, y + 40, 2, 9, '#f2efdf');
      rect(ctx, x + 58, y + 49, 1, 3, DEEP);
      rect(ctx, x + 72, y + 49, 1, 3, DEEP);
      rect(ctx, gate - 2, y + 32, 4, foot - y - 32, p.path[1]);
      rect(ctx, x + 40, y + 30, gate - x - 40, 3, p.path[1]);
    } else if (region === 'in') {
      rect(ctx, x + 6, y + 7, w - 12, h - 16, '#a9bd68');
      for (let d = 8; d < w - 8; d += 4) {
        rect(ctx, x + d, y + 7, 2, 1, '#f4f1dc');
        rect(ctx, x + d, y + h - 10, 2, 1, '#f4f1dc');
      }
      rect(ctx, cx - 4, y + 15, 9, 30, '#dcc592');
      rect(ctx, cx - 4, y + 15, 9, 1, '#f4f1dc');
      rect(ctx, cx - 4, y + 44, 9, 1, '#f4f1dc');
      rect(ctx, cx - 4, y + 19, 9, 1, '#f4f1dc');
      rect(ctx, cx - 4, y + 40, 9, 1, '#f4f1dc');
      for (const sy of [y + 14, y + 44]) {
        rect(ctx, cx - 2, sy - 3, 1, 4, '#7b5a3c');
        rect(ctx, cx, sy - 3, 1, 4, '#7b5a3c');
        rect(ctx, cx + 2, sy - 3, 1, 4, '#7b5a3c');
      }
      rect(ctx, x + 8, y + 12, 16, 22, '#7f8f86');
      rect(ctx, x + 9, y + 13, 14, 20, '#a9bd68');
      for (let d = 0; d < 14; d += 3) rect(ctx, x + 9 + d, y + 13, 1, 20, '#c7d1c4');
      for (let d = 0; d < 20; d += 4) rect(ctx, x + 9, y + 13 + d, 14, 1, '#c7d1c4');
      rect(ctx, x + 14, y + 16, 5, 14, '#dcc592');
      rect(ctx, x + w - 22, y + 40, 12, 5, '#8f6a48');
      rect(ctx, x + w - 22, y + 39, 12, 1, '#c9a372');
    } else if (region === 'eu') {
      const l = x + 9,
        t = y + 8,
        pw = w - 18,
        ph = h - 22,
        white = '#f4f1dc';
      rect(ctx, l, t, pw, 1, white);
      rect(ctx, l, t + ph, pw, 1, white);
      rect(ctx, l, t, 1, ph, white);
      rect(ctx, l + pw - 1, t, 1, ph, white);
      rect(ctx, l + Math.floor(pw / 2), t, 1, ph, white);
      ring(ctx, l + Math.floor(pw / 2), t + Math.floor(ph / 2), 6, white);
      rect(ctx, l, t + Math.floor(ph / 2) - 7, 8, 1, white);
      rect(ctx, l, t + Math.floor(ph / 2) + 7, 8, 1, white);
      rect(ctx, l + 8, t + Math.floor(ph / 2) - 7, 1, 15, white);
      rect(ctx, l + pw - 9, t + Math.floor(ph / 2) - 7, 8, 1, white);
      rect(ctx, l + pw - 9, t + Math.floor(ph / 2) + 7, 8, 1, white);
      rect(ctx, l + pw - 9, t + Math.floor(ph / 2) - 7, 1, 15, white);
      rect(ctx, l - 3, t + Math.floor(ph / 2) - 4, 3, 9, '#dfe5e0');
      rect(ctx, l + pw, t + Math.floor(ph / 2) - 4, 3, 9, '#dfe5e0');
      rect(ctx, x + w - 26, y + h - 13, 16, 8, DEEP);
      rect(ctx, x + w - 25, y + h - 12, 14, 6, p.wall[1]);
      rect(ctx, x + w - 27, y + h - 15, 18, 3, p.roof[1]);
      rect(ctx, x + w - 21, y + h - 10, 3, 4, p.door);
    } else {
      const dx = x + 40,
        dy = y + 36;
      shape(ctx, [[dx, dy - 26], [dx + 26, dy], [dx, dy + 22], [dx - 26, dy]], '#d6b88a');
      shape(ctx, [[dx, dy - 15], [dx + 15, dy], [dx, dy + 12], [dx - 15, dy]], p.grassLight);
      rect(ctx, dx - 1, dy - 2, 3, 3, '#d6b88a');
      for (const [bx, by] of [[0, -22], [22, 0], [0, 18], [-22, 0]])
        rect(ctx, dx + bx - 1, dy + by - 1, 3, 3, '#f7f3e4');
      pixelLine(ctx, dx - 12, dy + 23, dx, dy + 27, '#8a968f');
      pixelLine(ctx, dx, dy + 27, dx + 12, dy + 23, '#8a968f');
      rect(ctx, dx - 12, dy + 19, 1, 5, '#8a968f');
      rect(ctx, dx + 12, dy + 19, 1, 5, '#8a968f');
      for (let d = 0; d < 3; d++) {
        rect(ctx, x + w - 24, y + 12 + d * 5, 16, 3, '#8f6a48');
        rect(ctx, x + w - 24, y + 12 + d * 5, 16, 1, '#c9a372');
      }
      rect(ctx, x + w - 22, y + 34, 12, 10, DEEP);
      rect(ctx, x + w - 21, y + 35, 10, 8, '#2f4d3f');
      rect(ctx, x + w - 19, y + 37, 2, 1, '#f1d08a');
      rect(ctx, x + w - 15, y + 37, 2, 1, '#f1d08a');
      rect(ctx, x + w - 19, y + 40, 6, 1, '#f1d08a');
    }
    // Fence and gate.
    const post = p.timber,
      rail = '#d8c8a6';
    rect(ctx, x + 1, y + 2, w - 2, 1, rail);
    rect(ctx, x + 1, y + 2, 1, h - 4, rail);
    rect(ctx, x + w - 2, y + 2, 1, h - 4, rail);
    rect(ctx, x + 1, foot - 1, gate - x - 8, 1, rail);
    rect(ctx, gate + 7, foot - 1, x + w - gate - 8, 1, rail);
    for (let d = 1; d < w; d += 6) {
      rect(ctx, x + d, y + 1, 1, 3, post);
      if (x + d < gate - 7 || x + d > gate + 6) rect(ctx, x + d, foot - 3, 1, 4, post);
    }
    for (let d = 2; d < h - 2; d += 6) {
      rect(ctx, x + 1, y + d, 1, 2, post);
      rect(ctx, x + w - 2, y + d, 1, 2, post);
    }
    rect(ctx, gate - 8, foot - 9, 2, 10, DEEP);
    rect(ctx, gate + 6, foot - 9, 2, 10, DEEP);
    rect(ctx, gate - 9, foot - 11, 18, 3, DEEP);
    rect(ctx, gate - 8, foot - 10, 16, 1, '#6f9a5c');
    rect(ctx, gate - 6, foot - 1, 12, 2, p.path[2]);
    for (const [tx, ty] of [[x + 2, y + 1], [x + w - 15, y + 1]]) {
      rect(ctx, tx + 2, ty + 9, 10, 2, SHADOW);
      shrub(ctx, tx, ty, p.leaf);
    }
  }

  function neighbourhood(ctx, l, p, region) {
    // Street-level details stay at the curb, leaving walking routes readable.
    const home = l.buildings.find((b) => b.kind === 'home'),
      school = l.buildings.find((b) => b.kind === 'school');
    if (region === 'eu' && home) {
      // Tram rails run the length of the main street past Tram Square.
      const row = home.door.y + 1,
        y = row * TILE + 4;
      for (let x = 1; x < l.width - 1; x++)
        if (tile(l, x, row) === '=') {
          rect(ctx, x * TILE, y + 1, 16, 1, '#9d9789');
          rect(ctx, x * TILE, y + 2, 16, 1, '#e5deca');
          rect(ctx, x * TILE, y + 7, 16, 1, '#a09988');
          rect(ctx, x * TILE, y + 8, 16, 1, '#e6ddc8');
        }
      const x = home.x * TILE + 5,
        sy = (home.y + home.h) * TILE - 3;
      rect(ctx, x, sy - 10, 2, 11, DEEP);
      rect(ctx, x - 2, sy - 11, 6, 5, '#617d55');
      rect(ctx, x - 1, sy - 10, 4, 3, '#c9d58d');
      rect(ctx, x, sy - 10, 1, 3, '#45754b');
    }
    if (region === 'in' && school) {
      const x = (school.x + school.w) * TILE - 19,
        y = (school.y + school.h) * TILE - 2;
      rect(ctx, x, y - 6, 15, 5, DEEP);
      rect(ctx, x + 2, y - 9, 9, 4, '#305847');
      rect(ctx, x + 2, y - 8, 8, 2, '#e8ba52');
      rect(ctx, x + 1, y - 5, 4, 2, '#6b9580');
      rect(ctx, x + 8, y - 5, 4, 2, '#d3bc75');
      rect(ctx, x + 2, y - 1, 3, 2, DEEP);
      rect(ctx, x + 10, y - 1, 3, 2, DEEP);
      rect(ctx, x + 13, y - 3, 2, 1, '#fff2a9');
    }
    if (region === 'us' && school) {
      const row = school.door.y + 1;
      for (let x = school.x - 2; x < school.x; x++)
        if (tile(l, x, row) === '=') {
          const xx = x * TILE,
            yy = row * TILE;
          for (let a = 2; a < 15; a += 4) {
            rect(ctx, xx + a, yy + 3, 1, 10, '#a79d8c');
            rect(ctx, xx + a + 1, yy + 3, 1, 10, p.path[2]);
          }
        }
    }
    if (region === 'cn') {
      // Small mooring fixtures are set into the stone embankment.
      for (let y = 1; y < l.height - 1; y++)
        for (let x = 1; x < l.width - 1; x++)
          if (
            tile(l, x, y) === '~' &&
            tile(l, x - 1, y) === '.' &&
            hash(x, y, p.seed) % 3 === 0
          ) {
            const xx = x * TILE,
              yy = y * TILE;
            rect(ctx, xx - 3, yy + 5, 2, 5, '#766d55');
            rect(ctx, xx - 4, yy + 4, 4, 2, '#c9bfa2');
          }
    }
  }
  function lamps(ctx, l, p) {
    for (let y = 1; y < l.height; y++)
      for (let x = 2; x < l.width - 1; x += 7) {
        const above = tile(l, x, y - 1);
        if (tile(l, x, y) !== '=' || (above !== '.' && above !== 'f')) continue;
        if (l.buildings.some((b) => b.door.x === x && b.door.y === y - 1)) continue;
        const xx = x * TILE + 7,
          yy = y * TILE;
        rect(ctx, xx - 1, yy + 1, 3, 1, '#7f8c7a');
        rect(ctx, xx, yy - 9, 1, 10, DEEP);
        rect(ctx, xx - 1, yy - 11, 3, 3, DEEP);
        rect(ctx, xx - 1, yy - 10, 3, 1, '#ffe7a3');
      }
  }
  function background(ctx, l, p, region) {
    ground(ctx, l, p);
    const objects = [];
    for (let y = 0; y < l.height; y++)
      for (let x = 0; x < l.width; x++) {
        const code = tile(l, x, y),
          xx = x * TILE,
          yy = y * TILE,
          n = hash(x, y, p.seed);
        if (code === 'B') bridge(ctx, l, p, region, x, y);
        else if (code === 'f') flowers(ctx, xx, yy, p, n);
        else if (code === 'T')
          objects.push({
            base: y + 1,
            draw: () => tree(ctx, x, y, p, n, region),
          });
        else if (code === '#')
          objects.push({
            base: y + 0.9,
            draw: () => {
              rect(ctx, xx + 1, yy + 11, 14, 2, SHADOW);
              shrub(ctx, xx + 1, yy + 3, p.leaf);
              if (n % 3 === 0) {
                rect(ctx, xx + 5, yy + 6, 1, 1, p.flower);
                rect(ctx, xx + 10, yy + 8, 1, 1, p.flower);
              }
            },
          });
      }
    for (const b of l.buildings)
      objects.push({
        base: b.y + b.h,
        draw: () => {
          if (b.kind === 'park') park(ctx, b, p, region);
          else if (b.kind === 'office') tower(ctx, b, p, region);
          else if (b.kind === 'mall') arcade(ctx, b, p, region);
          else {
            building(ctx, b, p, region);
            landmarkDetail(ctx, b, p, region);
            shopfront(ctx, b, p, region);
          }
        },
      });
    objects.sort((a, b) => a.base - b.base);
    for (const o of objects) o.draw();
    neighbourhood(ctx, l, p, region);
    lamps(ctx, l, p);
  }
  function waves(ctx, l, p, time) {
    const frame = Math.floor(time / 260) % 8;
    for (let y = 0; y < l.height; y++)
      for (let x = 0; x < l.width; x++) {
        if (tile(l, x, y) !== '~') continue;
        const n = hash(x, y, p.seed),
          t = (frame + n) % 8;
        const xx = x * TILE + 2 + (n % 5) + Math.floor(t / 3),
          yy = y * TILE + 5 + ((n >>> 7) % 7);
        rect(ctx, xx, yy, t < 3 ? 2 : 4, 1, p.water[2]);
        if (t === 4 || t === 5) {
          rect(ctx, xx + 4, yy - 1, 2, 1, p.water[3]);
          rect(ctx, xx + 6, yy, 2, 1, p.water[2]);
        }
      }
  }
  const skinTones = [
    ['#c78966', '#ebaf84'],
    ['#a4694f', '#cb8864'],
    ['#7a5144', '#a96d52'],
    ['#d89d79', '#f2c29b'],
    ['#aa735a', '#d5a17b'],
  ];
  const apparel = [
    ['#94534f', '#d17960'],
    ['#40677c', '#6a9eaa'],
    ['#5a6590', '#858ab7'],
    ['#5c795a', '#83a179'],
    ['#906444', '#c58d53'],
    ['#805976', '#b67e98'],
  ];
  function person(ctx, px, py, facing, age, seed, time, walking, player) {
    const cx = Math.round(px),
      base = Math.round(py);
    const pace = walking ? Math.floor(time / 95) % 4 : 0;
    const bob =
      (walking && (pace === 1 || pace === 3)) ||
      (!walking && Math.floor((time + (seed % 700)) / 850) % 3 === 1)
        ? 1
        : 0;
    const little = age >= 3 && age < 15,
      elder = age >= 65,
      baby = age < 3;
    const top = base - (little ? 15 : 19) - bob,
      skin = skinTones[(seed >>> 5) % skinTones.length];
    const cloth = apparel[seed % apparel.length],
      hair = elder
        ? '#c7c7b1'
        : ['#4b403a', '#654a3c', '#3e3e40', '#75533d'][(seed >>> 9) % 4];
    rect(ctx, cx - 5, base - 1, 10, 2, '#5e7657');
    rect(ctx, cx - 3, base - 2, 7, 3, '#596d55');
    if (player) {
      rect(ctx, cx - 7, base - 1, 3, 1, '#f9e0a3');
      rect(ctx, cx + 4, base - 1, 3, 1, '#f9e0a3');
      const shift = Math.floor(time / 450) % 2;
      bit(
        ctx,
        cx - 4,
        top - 9 + shift,
        [
          '.kkkkkkk.',
          'kgggggggk',
          '.kglllgk.',
          '..kgggk..',
          '...kgk...',
          '....k....',
        ],
        { k: '#3b3b3b', g: '#ffce58', l: '#fff1a4' }
      );
    }
    const dir =
      facing === 'up'
        ? 'up'
        : facing === 'left'
          ? 'left'
          : facing === 'right'
            ? 'right'
            : 'down';
    const face =
      dir === 'up'
        ? [
            '..oooo..',
            '.ohhhho.',
            'ohhhHHho',
            'ohHHHHho',
            'oshhhHso',
            '.ohhhho.',
            '..osso..',
          ]
        : [
            '..oooo..',
            '.ohhhho.',
            'ohhHHHho',
            'ohssSSho',
            'osSssSSo',
            'osdsseso',
            '.oSsSSo.',
            '..osso..',
          ];
    const faceInk = {
      o: DEEP,
      h: hair,
      H: elder ? '#e4e1c9' : hair,
      s: skin[0],
      S: skin[1],
      d: DEEP,
      e: DEEP,
    };
    const side = dir === 'left' || dir === 'right';
    if (side) {
      bit(
        ctx,
        cx - 4,
        top,
        [
          '..oooo..',
          '.ohhhho.',
          'ohhHHHho',
          'ohhhsSSo',
          'ohhsSSso',
          '.ohsSdeo',
          '..osSSo.',
          '...oso..',
        ],
        { ...faceInk, e: skin[0] },
        dir === 'left'
      );
    } else bit(ctx, cx - 4, top, face, faceInk);
    if (elder && dir !== 'up') rect(ctx, cx - 3, top + 5, 2, 1, '#bcc3af');
    const y = top + (little ? 7 : 8),
      torso = little ? 5 : 7;
    rect(ctx, cx - 4, y, 8, torso, DEEP);
    rect(ctx, cx - 5, y + 2, 10, torso - 2, DEEP);
    rect(ctx, cx - 3, y + 1, 6, torso - 1, cloth[0]);
    rect(ctx, cx - 2, y + 1, 4, torso - 2, cloth[1]);
    rect(ctx, cx - 4, y + 3, 2, torso - 3, cloth[1]);
    rect(ctx, cx + 3, y + 3, 1, torso - 3, cloth[0]);
    rect(ctx, cx - 4, y + torso - 1, 2, 2, skin[0]);
    rect(ctx, cx + 3, y + torso - 1, 1, 2, skin[1]);
    if (player) {
      rect(ctx, cx - 2, y + 1, 5, 1, '#f4ca78');
      rect(ctx, cx + 1, y + 2, 1, 2, '#e4ae60');
    }
    if (little) {
      if (dir === 'up') {
        rect(ctx, cx - 3, y + 1, 6, 4, '#724d40');
        rect(ctx, cx - 2, y + 1, 4, 3, '#c38b64');
      } else {
        pixelLine(ctx, cx + 2, y + 1, cx - 2, y + 4, '#70533e');
        rect(ctx, cx - 5, y + 3, 4, 4, DEEP);
        rect(ctx, cx - 4, y + 4, 3, 2, '#c88c55');
        rect(ctx, cx - 3, y + 4, 1, 1, '#f5bc76');
      }
    }
    if (baby) {
      // The baby's bonnet and face sit to one side of the caregiver's chest.
      const left = dir === 'left',
        bx = left ? cx - 8 : cx,
        by = y - 5;
      bit(
        ctx,
        bx,
        by,
        [
          '...oooo..',
          '..offffo.',
          '.ofsssffo',
          '.ofsdSsfo',
          '..osSSso.',
          '.olllllo.',
          'oLlLLlllo',
          'olLLllloo',
          '.olllLLo.',
          '..olLLo..',
          '...ooo...',
        ],
        {
          o: DEEP,
          f: '#f4e6c7',
          s: skin[0],
          S: skin[1],
          d: '#493a32',
          l: '#7faea7',
          L: '#c5e0c4',
        },
        left
      );
      const hand = left ? cx - 5 : cx + 3;
      rect(ctx, hand, by + 8, 3, 1, skin[1]);
    }
    const ly = y + torso,
      ll = walking && pace === 0 ? 1 : 0,
      lr = walking && pace === 2 ? 1 : 0;
    rect(ctx, cx - 3, ly, 3, 3 + ll, '#3d4d59');
    rect(ctx, cx + 1, ly, 3, 3 + lr, '#485761');
    rect(ctx, cx - 3, ly + 2 + ll, 3, 2, DEEP);
    rect(ctx, cx + 1, ly + 2 + lr, 3, 2, DEEP);
    if (little) {
      rect(ctx, cx - 3, ly + ll, 2, 1, '#cba584');
      rect(ctx, cx + 1, ly + lr, 2, 1, '#cba584');
    }
    if (!baby && !little && dir === 'down') {
      rect(ctx, cx - 2, y + torso - 1, 4, 1, '#5b625d');
      rect(ctx, cx, y + torso - 1, 1, 1, '#d7bc89');
    }
    if (elder) {
      rect(ctx, cx + 5, y + 4, 2, 1, '#7d5e40');
      rect(ctx, cx + 6, y + 5, 1, Math.max(2, base - y - 5), '#6c5842');
    }
  }
  function surfaceFor(canvas, l, region, p) {
    let entry = cache.get(l);
    if (!entry || entry.region !== region) {
      const w = l.width * TILE,
        h = l.height * TILE;
      const surface =
        canvas.ownerDocument?.createElement('canvas') ||
        (typeof OffscreenCanvas !== 'undefined'
          ? new OffscreenCanvas(w, h)
          : null);
      if (!surface) return null;
      surface.width = w;
      surface.height = h;
      const buffer = surface.getContext('2d');
      buffer.imageSmoothingEnabled = false;
      background(buffer, l, p, region);
      entry = { surface, region };
      cache.set(l, entry);
    }
    return entry.surface;
  }
  function people(ctx, state, p, time) {
    const l = state.layout;
    const characters = l.npcs.map((n) => ({
      x: n.x,
      y: n.y,
      age: [32, 45, 72, 12][n.style % 4],
      facing: 'down',
      portrait: hash(n.style, n.x + n.y, p.seed),
      player: false,
    }));
    if (state.position)
      characters.push({
        x: state.position.x,
        y: state.position.y,
        age: state.age || 0,
        facing: state.position.facing,
        portrait: state.portrait >>> 0,
        player: true,
      });
    characters.sort((a, b) => a.y - b.y || Number(a.player) - Number(b.player));
    for (const a of characters)
      person(
        ctx,
        a.x * TILE + 8,
        a.y * TILE + 14,
        a.facing,
        a.age,
        a.portrait,
        time,
        !!(a.player && state.walking),
        a.player
      );
  }
  // The pixel offset of the window onto the town, centred on a position.
  function camera(l, position) {
    const vw = Math.min(l.width, VIEW.w) * TILE,
      vh = Math.min(l.height, VIEW.h) * TILE;
    const clampTo = (value, max) => Math.max(0, Math.min(max, Math.round(value)));
    return {
      x: clampTo(position.x * TILE + 8 - vw / 2, l.width * TILE - vw),
      y: clampTo(position.y * TILE + 8 - vh / 2, l.height * TILE - vh),
      w: vw,
      h: vh,
    };
  }
  function draw(canvas, state) {
    const l = state.layout;
    if (!l || !canvas) return;
    const view = state.overview
      ? { x: 0, y: 0, w: l.width * TILE, h: l.height * TILE }
      : state.camera || camera(l, state.position || l.start);
    if (canvas.width !== view.w) canvas.width = view.w;
    if (canvas.height !== view.h) canvas.height = view.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const p = themes[state.region] || themes.eu;
    const time = Number.isFinite(state.time) ? state.time : 0;
    ctx.save();
    ctx.translate(-view.x, -view.y);
    const surface = surfaceFor(canvas, l, state.region, p);
    if (surface) ctx.drawImage(surface, 0, 0);
    else background(ctx, l, p, state.region);
    waves(ctx, l, p, time);
    people(ctx, state, p, time);
    ctx.restore();
  }

  function roomDesk(ctx, x, y, w, c, tools = false) {
    rect(ctx, x + 2, y + 8, w, 5, '#76664a');
    rect(ctx, x + 3, y + 7, 3, 6, '#4f463a');
    rect(ctx, x + w - 5, y + 8, 3, 5, '#4f463a');
    rect(ctx, x, y, w, 9, '#51483b');
    rect(ctx, x + 1, y + 1, w - 2, 4, c);
    rect(ctx, x + 1, y + 5, w - 2, 3, '#9e7955');
    rect(ctx, x + 2, y + 1, w - 4, 1, '#e2c090');
    if (tools) {
      rect(ctx, x + 3, y - 2, 6, 4, '#44666d');
      rect(ctx, x + 4, y - 2, 4, 2, '#b7cebf');
      rect(ctx, x + w - 9, y - 1, 5, 3, '#d5b38a');
    } else {
      rect(ctx, x + w - 12, y, 8, 4, '#786b51');
      rect(ctx, x + w - 12, y - 1, 7, 4, '#f3dfb6');
      rect(ctx, x + w - 11, y, 4, 1, '#ada88a');
    }
  }
  function seat(ctx, x, y, c) {
    rect(ctx, x + 1, y + 1, 9, 6, DEEP);
    rect(ctx, x + 2, y + 1, 7, 3, c);
    rect(ctx, x + 1, y + 5, 9, 2, c);
    rect(ctx, x + 1, y + 7, 2, 3, '#5c5142');
    rect(ctx, x + 8, y + 7, 2, 3, '#5c5142');
  }
  function roomShelf(ctx, x, y, w, h, p) {
    rect(ctx, x, y, w, h, '#4b453d');
    rect(ctx, x + 2, y + 1, w - 4, h - 3, '#80664c');
    rect(ctx, x + 3, y + 2, w - 6, h - 5, '#594f43');
    const covers = [
      '#c4896b',
      '#b8a66e',
      '#7e9990',
      '#798aa1',
      '#c5b8a3',
      '#ad838b',
    ];
    for (let j = 0; j < 2; j++) {
      const yy = y + Math.floor((h * (j + 1)) / 2) - 3;
      for (let k = 0; k < w - 9; k += 4) {
        const bh = 4 + ((k + 2 * j) % 3);
        rect(
          ctx,
          x + 4 + k,
          yy - bh,
          3,
          bh,
          covers[(k + j + p.seed) % covers.length]
        );
        rect(ctx, x + 4 + k, yy - bh + 1, 2, 1, '#d1ba96');
      }
      rect(ctx, x + 2, yy, w - 4, 2, '#ae8a63');
    }
  }
  function roomTable(ctx, x, y, w, top) {
    rect(ctx, x + 2, y + 6, w - 4, 6, '#6f5a43');
    rect(ctx, x + 3, y + 6, 2, 9, '#4f463a');
    rect(ctx, x + w - 5, y + 6, 2, 9, '#4f463a');
    rect(ctx, x, y, w, 7, '#51483b');
    rect(ctx, x + 1, y + 1, w - 2, 4, top);
    rect(ctx, x + 2, y + 1, w - 4, 1, '#ecd2a6');
  }
  function bowl(ctx, x, y, steam) {
    rect(ctx, x, y, 6, 1, '#f3ead2');
    rect(ctx, x + 1, y + 1, 4, 2, '#d9cdb0');
    if (steam) {
      rect(ctx, x + 2, y - 3, 1, 2, '#f7f3e4');
      rect(ctx, x + 3, y - 5, 1, 2, '#f7f3e4');
    }
  }
  function hangingLamp(ctx, x, len, color) {
    rect(ctx, x + 2, 4, 1, len, WALL);
    rect(ctx, x, 4 + len, 5, 3, DEEP);
    rect(ctx, x + 1, 4 + len, 3, 2, color);
    rect(ctx, x + 1, 7 + len, 3, 1, '#fff0b8');
  }

  const rooms = {
    eatery(ctx, p, region) {
      const [accent, cream] = accents[region] || accents.eu;
      rect(ctx, 12, 29, 86, 15, DEEP);
      rect(ctx, 13, 30, 84, 5, '#c79a67');
      rect(ctx, 13, 35, 84, 8, '#8d6a4b');
      for (let x = 16; x < 94; x += 9) rect(ctx, x, 37, 1, 5, '#6f5340');
      rect(ctx, 16, 10, 62, 15, p.timber);
      rect(ctx, 18, 12, 58, 11, '#35504a');
      for (let i = 0; i < 4; i++) {
        rect(ctx, 21 + i * 14, 14, 9, 1, cream);
        rect(ctx, 21 + i * 14, 17, 6, 1, '#b9c9a8');
        rect(ctx, 21 + i * 14, 20, 8, 1, '#b9c9a8');
      }
      rect(ctx, 22, 26, 9, 4, '#7f8f95');
      rect(ctx, 23, 24, 7, 2, '#b9c2c0');
      bowl(ctx, 40, 27, true);
      bowl(ctx, 52, 27, true);
      rect(ctx, 70, 24, 5, 6, '#a65544');
      rect(ctx, 78, 25, 4, 5, '#d9b86a');
      for (const x of [22, 38, 54, 70, 86]) {
        rect(ctx, x, 44, 7, 2, accent);
        rect(ctx, x + 3, 46, 1, 6, '#4f463a');
        rect(ctx, x + 1, 52, 5, 1, '#4f463a');
      }
      rect(ctx, 156, 12, 62, 26, p.timber);
      rect(ctx, 158, 14, 58, 22, p.wall[2]);
      for (let i = 0; i < 3; i++) {
        rect(ctx, 162 + i * 18, 17, 14, 10, ['#e8866a', '#8fb7a0', '#e9c46a'][i]);
        rect(ctx, 164 + i * 18, 19, 10, 6, '#f7f3e4');
        rect(ctx, 162 + i * 18, 30, 12, 1, '#8a7f66');
      }
      for (const [x, y] of [
        [34, 66],
        [108, 74],
        [174, 64],
      ]) {
        seat(ctx, x - 12, y + 4, accent);
        seat(ctx, x + 36, y + 4, accent);
        roomTable(ctx, x, y, 36, '#c49a6b');
        bowl(ctx, x + 6, y - 1, true);
        bowl(ctx, x + 23, y - 1, false);
      }
      if (region === 'cn') {
        for (const x of [100, 140, 228]) {
          rect(ctx, x + 2, 4, 1, 5, WALL);
          rect(ctx, x, 9, 5, 7, '#c8483c');
          rect(ctx, x, 11, 5, 1, '#e8735c');
          rect(ctx, x + 2, 16, 1, 3, '#edbd69');
        }
      } else {
        hangingLamp(ctx, 100, 8, accent);
        hangingLamp(ctx, 142, 8, accent);
      }
    },
    market(ctx, p, region) {
      const cream = (accents[region] || accents.eu)[1];
      rect(ctx, 0, 41, 240, 71, '#b9b3a0');
      for (let y = 45; y < 112; y += 9)
        for (let x = (y % 2) * 8; x < 240; x += 17) rect(ctx, x, y, 12, 1, '#a39c88');
      const goods = ['#d9574a', '#e9a23f', '#7fae4f', '#e7d36b', '#b56fa0', '#f2efdf'];
      [
        [10, 46, '#5d8f55'],
        [88, 52, '#c8663f'],
        [166, 46, '#3f7f99'],
      ].forEach(([x, y, awning], k) => {
        rect(ctx, x + 2, y - 22, 2, 46, p.timber);
        rect(ctx, x + 60, y - 22, 2, 46, p.timber);
        rect(ctx, x - 2, y - 26, 68, 3, DEEP);
        for (let d = 0; d < 66; d += 6) rect(ctx, x - 1 + d, y - 24, 6, 7, (d / 6) % 2 ? cream : awning);
        for (let d = 0; d < 66; d += 6) rect(ctx, x - 1 + d, y - 17, 6, 2, (d / 6) % 2 ? '#d9cfb4' : awning);
        rect(ctx, x, y, 64, 10, DEEP);
        rect(ctx, x + 1, y + 1, 62, 4, '#b8905f');
        rect(ctx, x + 1, y + 5, 62, 4, '#8a6a48');
        for (let c = 0; c < 4; c++) {
          const cx = x + 3 + c * 15;
          rect(ctx, cx, y - 5, 13, 6, '#6f5340');
          rect(ctx, cx + 1, y - 4, 11, 4, '#9a744e');
          for (let d = 0; d < 5; d++)
            rect(ctx, cx + 1 + d * 2, y - 7 + (d % 2), 2, 3, goods[(c + k * 2 + (d % 2)) % goods.length]);
        }
        rect(ctx, x + 6, y + 10, 3, 14, '#5c4a3a');
        rect(ctx, x + 55, y + 10, 3, 14, '#5c4a3a');
      });
      rect(ctx, 76, 86, 20, 12, DEEP);
      rect(ctx, 77, 87, 18, 10, '#9a744e');
      for (let d = 0; d < 6; d++) rect(ctx, 78 + d * 3, 84 + (d % 2), 3, 4, goods[d % 4]);
      rect(ctx, 150, 90, 16, 10, DEEP);
      rect(ctx, 151, 91, 14, 8, '#7f8f95');
      rect(ctx, 152, 89, 12, 3, '#cfe3e6');
    },
    mall(ctx, p, region) {
      const [accent, cream] = accents[region] || accents.eu;
      rect(ctx, 0, 41, 240, 71, '#cfcab8');
      for (let y = 41; y < 112; y += 12)
        for (let x = ((y / 12) % 2) * 12; x < 240; x += 24) rect(ctx, x, y, 12, 12, '#dcd8c8');
      rect(ctx, 0, 0, 240, 6, '#3a5461');
      rect(ctx, 0, 6, 240, 2, accent);
      for (const [x, tone] of [
        [8, '#e8866a'],
        [168, '#6fa8b5'],
      ]) {
        rect(ctx, x, 10, 64, 30, DEEP);
        rect(ctx, x + 2, 12, 60, 8, tone);
        for (let d = 0; d < 6; d++) rect(ctx, x + 6 + d * 9, 14, 5, 4, cream);
        rect(ctx, x + 2, 21, 60, 18, '#9fd0d4');
        rect(ctx, x + 2, 21, 60, 1, '#e6f5f1');
        for (let d = 0; d < 4; d++) {
          rect(ctx, x + 8 + d * 14, 26, 4, 3, '#f2c29b');
          rect(ctx, x + 7 + d * 14, 29, 6, 9, ['#d9574a', '#f1c75b', '#6f8fc9', '#8fc27a'][d]);
        }
      }
      shape(ctx, [[84, 100], [150, 44], [166, 44], [100, 100]], DEEP);
      shape(ctx, [[87, 100], [151, 46], [163, 46], [99, 100]], '#8a979a');
      for (let d = 0; d < 9; d++) {
        const sx = 90 + d * 7,
          sy = 96 - d * 6;
        rect(ctx, sx, sy, 9, 1, '#f1d08a');
        rect(ctx, sx, sy + 1, 9, 3, '#5d696c');
      }
      pixelLine(ctx, 82, 92, 148, 36, '#35505f');
      pixelLine(ctx, 102, 92, 168, 36, '#35505f');
      rect(ctx, 14, 60, 54, 3, DEEP);
      rect(ctx, 16, 63, 2, 26, '#5c5142');
      rect(ctx, 64, 63, 2, 26, '#5c5142');
      for (let d = 0; d < 8; d++) {
        const tone = ['#d9574a', '#f1c75b', '#6f8fc9', '#8fc27a', '#b56fa0', '#e9a23f', '#6fb0a8', '#f2efdf'][d];
        rect(ctx, 19 + d * 6, 63, 1, 2, '#3b3b3b');
        rect(ctx, 17 + d * 6, 65, 5, 13, tone);
        rect(ctx, 17 + d * 6, 65, 5, 2, '#f7f3e4');
      }
      rect(ctx, 176, 66, 48, 16, DEEP);
      rect(ctx, 177, 67, 46, 5, '#c9a372');
      rect(ctx, 177, 72, 46, 9, '#8d6a4b');
      rect(ctx, 182, 58, 12, 9, DEEP);
      rect(ctx, 183, 59, 10, 6, '#9fd0d4');
      rect(ctx, 204, 62, 10, 5, accent);
    },
    clinic(ctx, p) {
      rect(ctx, 0, 0, 240, 41, '#e6ede4');
      rect(ctx, 0, 30, 240, 8, '#bfe0d8');
      rect(ctx, 0, 38, 240, 4, '#3a9c92');
      rect(ctx, 0, 41, 240, 71, '#d6ddd3');
      for (let y = 41; y < 112; y += 14)
        for (let x = 0; x < 240; x += 14) rect(ctx, x, y, 13, 13, (x + y) % 28 ? '#dfe5dc' : '#cdd6cc');
      rect(ctx, 104, 7, 31, 24, '#f8faf2');
      rect(ctx, 106, 9, 27, 20, '#6f8f8a');
      rect(ctx, 108, 11, 23, 16, '#bfe6e2');
      rect(ctx, 119, 9, 2, 20, '#f8faf2');
      rect(ctx, 20, 8, 26, 26, DEEP);
      rect(ctx, 21, 9, 24, 24, '#fbfcf6');
      for (let r = 0; r < 5; r++)
        for (let c = 0; c <= r; c++) rect(ctx, 32 - r * 2 + c * 4, 12 + r * 4, 2 + (r < 2 ? 1 : 0), 2, DEEP);
      rect(ctx, 176, 8, 40, 30, DEEP);
      rect(ctx, 178, 10, 36, 26, '#f4f7ee');
      rect(ctx, 195, 10, 2, 26, '#c9d2c6');
      rect(ctx, 178, 22, 36, 1, '#c9d2c6');
      rect(ctx, 184, 13, 6, 6, '#ffffff');
      rect(ctx, 186, 14, 2, 4, '#2f8f86');
      rect(ctx, 185, 15, 4, 2, '#2f8f86');
      for (let d = 0; d < 4; d++) rect(ctx, 199 + d * 4, 14, 3, 6, ['#e8866a', '#8fc27a', '#6f8fc9', '#e9c46a'][d]);
      rect(ctx, 24, 60, 70, 4, DEEP);
      rect(ctx, 25, 56, 68, 6, '#f4f7ee');
      rect(ctx, 25, 55, 16, 4, '#bfe0d8');
      rect(ctx, 26, 64, 66, 6, '#9fb5b0');
      rect(ctx, 28, 70, 3, 16, '#6f807c');
      rect(ctx, 87, 70, 3, 16, '#6f807c');
      rect(ctx, 14, 44, 2, 44, '#8a968f');
      rect(ctx, 14, 44, 30, 2, '#8a968f');
      for (let d = 0; d < 26; d += 4) rect(ctx, 17 + d, 46, 3, 34, d % 8 ? '#bfe0d8' : '#a9d3ca');
      roomDesk(ctx, 138, 58, 54, '#d9d2bd');
      rect(ctx, 150, 46, 18, 12, DEEP);
      rect(ctx, 151, 47, 16, 9, '#9fd0d4');
      rect(ctx, 157, 58, 4, 2, DEEP);
      seat(ctx, 158, 76, '#3a9c92');
      seat(ctx, 204, 70, '#8fa39f');
      rect(ctx, 108, 76, 14, 20, DEEP);
      rect(ctx, 109, 77, 12, 4, '#f4f7ee');
      rect(ctx, 113, 81, 4, 12, '#8a968f');
      rect(ctx, 108, 93, 14, 3, '#6f807c');
    },
    office(ctx, p, region) {
      const accent = (accents[region] || accents.eu)[0];
      rect(ctx, 0, 0, 240, 41, '#dfe3da');
      rect(ctx, 0, 38, 240, 4, '#5f7480');
      rect(ctx, 0, 41, 240, 71, '#a9b0aa');
      for (let y = 41; y < 112; y += 10)
        for (let x = ((y / 10) % 2) * 10; x < 240; x += 20) rect(ctx, x, y, 10, 10, '#b5bbb4');
      for (let d = 0; d < 5; d++) {
        const x = 8 + d * 47;
        rect(ctx, x, 6, 40, 28, '#f4f6ee');
        rect(ctx, x + 2, 8, 36, 24, '#9fd0d4');
        rect(ctx, x + 2, 8, 36, 2, '#e6f5f1');
        rect(ctx, x + 19, 8, 2, 24, '#f4f6ee');
        rect(ctx, x + 2, 26, 36, 6, '#7fa7a0');
        rect(ctx, x + 6 + d * 3, 20, 5, 6, '#6c8f8a');
        rect(ctx, x + 24 - d * 2, 17, 6, 9, '#5d807b');
      }
      rect(ctx, 98, 9, 44, 24, DEEP);
      rect(ctx, 100, 11, 40, 20, '#fbfcf6');
      pixelLine(ctx, 104, 27, 112, 21, accent);
      pixelLine(ctx, 112, 21, 120, 24, accent);
      pixelLine(ctx, 120, 24, 134, 14, accent);
      rect(ctx, 104, 28, 32, 1, '#8a968f');
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 3; c++) {
          const x = 22 + c * 72,
            y = 54 + r * 28;
          roomDesk(ctx, x, y, 44, '#d2cbb5');
          rect(ctx, x + 6, y - 11, 16, 11, DEEP);
          rect(ctx, x + 7, y - 10, 14, 8, (r + c) % 2 ? '#9fd0d4' : '#cfe6b8');
          rect(ctx, x + 9, y - 8, 8, 1, '#35505f');
          rect(ctx, x + 9, y - 6, 5, 1, '#35505f');
          rect(ctx, x + 13, y, 3, 1, DEEP);
          seat(ctx, x + 14, y + 12, '#5f7480');
        }
      rect(ctx, 224, 52, 10, 26, DEEP);
      rect(ctx, 225, 53, 8, 10, '#bfe6e2');
      rect(ctx, 225, 63, 8, 14, '#f4f6ee');
    },
    college(ctx, p, region) {
      const accent = (accents[region] || accents.eu)[0];
      rect(ctx, 0, 0, 240, 41, '#e4decb');
      rect(ctx, 0, 38, 240, 4, p.timber);
      rect(ctx, 0, 41, 240, 71, '#8e7c63');
      rect(ctx, 44, 5, 152, 30, DEEP);
      rect(ctx, 46, 7, 148, 26, '#2f5348');
      rect(ctx, 52, 12, 40, 1, '#cfe3c8');
      rect(ctx, 52, 16, 56, 1, '#a9c9a8');
      rect(ctx, 52, 20, 30, 1, '#a9c9a8');
      ring(ctx, 150, 20, 8, '#cfe3c8');
      pixelLine(ctx, 142, 20, 158, 20, '#cfe3c8');
      pixelLine(ctx, 150, 12, 150, 28, '#cfe3c8');
      pixelLine(ctx, 166, 28, 176, 12, '#f1d08a');
      pixelLine(ctx, 176, 12, 186, 28, '#f1d08a');
      rect(ctx, 42, 34, 156, 2, '#c9a372');
      rect(ctx, 104, 42, 30, 14, DEEP);
      rect(ctx, 105, 43, 28, 12, '#8d6a4b');
      rect(ctx, 113, 46, 12, 6, accent);
      for (let r = 0; r < 4; r++) {
        const y = 60 + r * 13,
          inset = 26 - r * 7;
        rect(ctx, inset, y, 240 - inset * 2, 12, DEEP);
        rect(ctx, inset + 1, y + 1, 240 - inset * 2 - 2, 4, '#c9a372');
        rect(ctx, inset + 1, y + 5, 240 - inset * 2 - 2, 6, '#9a744e');
        for (let x = inset + 8; x < 240 - inset - 12; x += 16) {
          rect(ctx, x, y - 6, 9, 7, DEEP);
          rect(ctx, x + 1, y - 5, 7, 5, r % 2 ? '#6f8fa3' : '#7fa07a');
          rect(ctx, x + 3, y + 1, 5, 2, '#f3ead2');
        }
      }
    },
    leisure(ctx, p, region) {
      const [accent, cream] = accents[region] || accents.eu;
      if (region === 'cn') {
        rect(ctx, 72, 30, 96, 14, DEEP);
        rect(ctx, 73, 31, 94, 4, '#b8905f');
        rect(ctx, 73, 35, 94, 8, '#7a5a40');
        rect(ctx, 74, 6, 92, 26, DEEP);
        rect(ctx, 76, 8, 88, 22, '#a23f38');
        for (let d = 0; d < 5; d++) rect(ctx, 82 + d * 18, 12, 10, 14, '#b9473d');
        rect(ctx, 76, 8, 88, 2, '#f1d08a');
        roomTable(ctx, 108, 22, 24, '#5c4433');
        seat(ctx, 92, 22, '#3d6f5a');
        seat(ctx, 136, 22, '#3d6f5a');
        rect(ctx, 96, 12, 5, 9, '#f2c29b');
        rect(ctx, 95, 16, 7, 8, '#3d5f8a');
        rect(ctx, 139, 12, 5, 9, '#e2a87c');
        rect(ctx, 138, 16, 7, 8, '#a23f38');
        pixelLine(ctx, 146, 14, 152, 24, '#caa372');
        for (const x of [70, 164]) {
          rect(ctx, x + 2, 4, 1, 6, WALL);
          rect(ctx, x, 10, 5, 7, '#c8483c');
          rect(ctx, x + 2, 17, 1, 3, '#edbd69');
        }
        for (const [x, y] of [
          [20, 60],
          [96, 70],
          [176, 60],
          [58, 88],
          [142, 88],
        ]) {
          seat(ctx, x - 12, y + 3, p.door);
          seat(ctx, x + 30, y + 3, p.door);
          roomTable(ctx, x, y, 30, '#8f6a48');
          rect(ctx, x + 11, y - 4, 7, 5, '#5f7f6f');
          rect(ctx, x + 18, y - 3, 2, 1, '#5f7f6f');
          rect(ctx, x + 4, y - 1, 3, 2, '#f3ead2');
          rect(ctx, x + 22, y - 1, 3, 2, '#f3ead2');
        }
      } else if (region === 'in') {
        rect(ctx, 0, 0, 240, 112, '#2b2333');
        rect(ctx, 30, 6, 180, 44, DEEP);
        rect(ctx, 33, 9, 174, 38, '#e9e2cf');
        rect(ctx, 33, 30, 174, 17, '#8fb7c4');
        shape(ctx, [[60, 47], [96, 20], [128, 47]], '#6f8f6a');
        shape(ctx, [[110, 47], [150, 26], [196, 47]], '#587a5c');
        ring(ctx, 172, 18, 5, '#f1c75b');
        rect(ctx, 104, 34, 5, 13, accent);
        rect(ctx, 105, 30, 3, 4, '#a26c4e');
        rect(ctx, 0, 0, 24, 60, '#7a2f4f');
        rect(ctx, 216, 0, 24, 60, '#7a2f4f');
        for (let y = 4; y < 58; y += 6) {
          rect(ctx, 4, y, 1, 4, '#5d2039');
          rect(ctx, 12, y + 2, 1, 4, '#5d2039');
          rect(ctx, 222, y, 1, 4, '#5d2039');
          rect(ctx, 232, y + 2, 1, 4, '#5d2039');
        }
        for (let r = 0; r < 4; r++) {
          const y = 62 + r * 13,
            inset = 22 - r * 6;
          for (let x = inset; x < 240 - inset - 10; x += 15) {
            rect(ctx, x, y, 12, 12, DEEP);
            rect(ctx, x + 1, y + 1, 10, 6, '#a23f55');
            rect(ctx, x + 1, y + 7, 10, 4, '#7a2f4f');
            if ((x + r) % 4 === 0) {
              rect(ctx, x + 3, y - 6, 6, 7, '#3b3340');
              rect(ctx, x + 4, y - 9, 4, 4, '#4b4250');
            }
          }
        }
      } else if (region === 'eu') {
        rect(ctx, 0, 0, 240, 60, '#bfe0e6');
        rect(ctx, 0, 44, 240, 16, p.leaf[1]);
        for (let x = 0; x < 240; x += 13) shrub(ctx, x - 2, 38 + (x % 3), p.leaf);
        rect(ctx, 0, 58, 240, 54, '#c9b98f');
        for (let y = 62; y < 112; y += 7)
          for (let x = (y % 2) * 9; x < 240; x += 21) rect(ctx, x, y, 3, 1, '#b3a279');
        for (const x of [14, 120, 224]) rect(ctx, x, 6, 3, 60, p.timber);
        rect(ctx, 8, 6, 226, 3, p.timber);
        rect(ctx, 8, 14, 226, 2, p.timber);
        for (let x = 10; x < 232; x += 4) {
          const n = hash(x, 7, 31);
          rect(ctx, x, 8 + (n % 4), 3, 3 + (n % 5), p.leaf[1 + (n % 3)]);
          if (n % 6 === 0) {
            rect(ctx, x, 16 + (n % 3), 3, 4, '#7a5a8c');
            rect(ctx, x + 1, 20 + (n % 3), 1, 1, '#5d4470');
          }
        }
        for (let x = 22; x < 230; x += 22) {
          rect(ctx, x, 17, 1, 3, WALL);
          rect(ctx, x - 1, 20, 3, 3, ['#f1c75b', '#e8866a', '#f7f3e4'][(x / 22) % 3 | 0]);
        }
        for (const [x, y] of [
          [22, 66],
          [128, 70],
          [70, 90],
        ]) {
          rect(ctx, x, y + 12, 86, 3, '#6f5a43');
          rect(ctx, x + 2, y + 13, 82, 1, '#8f7355');
          rect(ctx, x, y - 6, 86, 3, '#6f5a43');
          roomTable(ctx, x + 4, y, 78, '#c9a372');
          for (let d = 0; d < 4; d++) {
            rect(ctx, x + 12 + d * 18, y - 5, 3, 5, d % 2 ? '#f1e9c9' : '#e9c46a');
            rect(ctx, x + 12 + d * 18, y - 5, 3, 1, '#f7f3e4');
          }
          rect(ctx, x + 38, y - 2, 8, 2, '#f3ead2');
        }
      } else {
        rect(ctx, 0, 0, 240, 41, '#3b3f55');
        rect(ctx, 0, 38, 240, 4, accent);
        rect(ctx, 0, 41, 240, 71, '#c9a372');
        for (let i = 0; i < 6; i++) {
          const x = 8 + i * 38;
          rect(ctx, x, 30, 34, 62, DEEP);
          rect(ctx, x + 2, 30, 30, 62, '#e3c48f');
          rect(ctx, x + 2, 30, 30, 10, '#8a6a48');
          for (let d = 0; d < 4; d++) rect(ctx, x + 6 + d * 6, 32 + (d % 2) * 3, 3, 5, '#f7f3e4');
          for (let d = 0; d < 4; d++) rect(ctx, x + 6 + d * 6, 33 + (d % 2) * 3, 3, 1, '#c9463f');
          rect(ctx, x + 16, 44, 1, 46, '#c9a877');
          pixelLine(ctx, x + 6, 84, x + 10, 78, '#b9976a');
          pixelLine(ctx, x + 26, 84, x + 22, 78, '#b9976a');
          rect(ctx, x + 4, 12, 26, 12, DEEP);
          rect(ctx, x + 5, 13, 24, 10, '#22303a');
          rect(ctx, x + 8, 16, 8, 1, '#8fe0b0');
          rect(ctx, x + 8, 19, 14, 1, '#f1d08a');
        }
        rect(ctx, 84, 62 + 12, 6, 6, '#3d5f8a');
        rect(ctx, 85, 75, 2, 2, '#9cc4e4');
        rect(ctx, 0, 92, 240, 20, '#7a5a40');
        rect(ctx, 0, 92, 240, 2, '#4f3d2e');
        for (const x of [30, 106, 182]) {
          rect(ctx, x, 96, 30, 9, DEEP);
          rect(ctx, x + 1, 97, 28, 7, '#8fa3a3');
          for (let d = 0; d < 3; d++) rect(ctx, x + 4 + d * 9, 95, 5, 5, ['#c9463f', '#3d5f8a', '#5d8f55'][d]);
        }
      }
    },
  };

  function parkScene(ctx, p, region) {
    rect(ctx, 0, 0, 240, 46, '#bfe0e6');
    rect(ctx, 26, 8, 30, 4, '#f4f7ee');
    rect(ctx, 34, 5, 16, 4, '#f4f7ee');
    rect(ctx, 160, 14, 26, 3, '#f4f7ee');
    rect(ctx, 0, 34, 240, 14, p.leaf[1]);
    for (let x = -4; x < 240; x += 15) shrub(ctx, x, 30 + ((x / 15) % 2) * 2, p.leaf);
    rect(ctx, 0, 46, 240, 66, p.grass);
    for (let y = 50; y < 112; y += 5)
      for (let x = (y % 3) * 7; x < 240; x += 19) {
        const n = hash(x, y, p.seed);
        rect(ctx, x + (n % 5), y, 3, 1, n % 2 ? p.grassLight : p.grassDark);
      }
    shape(ctx, [[96, 112], [112, 70], [128, 70], [150, 112]], p.path[1]);
    rect(ctx, 0, 70, 240, 7, p.path[1]);
    rect(ctx, 0, 70, 240, 1, p.path[0]);
    for (const x of [14, 206]) {
      rect(ctx, x + 8, 28, 5, 34, '#7b5a3c');
      rect(ctx, x + 9, 30, 2, 30, '#a17a52');
      for (const [dx, dy] of [
        [0, 8],
        [-7, 14],
        [7, 14],
        [0, 20],
      ])
        shrub(ctx, x + 4 + dx, dy, p.leaf);
    }
    if (region === 'cn') {
      rect(ctx, 150, 52, 44, 3, '#b9b29c');
      for (const x of [154, 170, 186]) rect(ctx, x, 30, 3, 23, p.timber);
      shape(ctx, [[138, 32], [150, 26], [158, 16], [186, 16], [194, 26], [206, 32], [206, 34], [138, 34]], DEEP);
      shape(ctx, [[144, 31], [153, 26], [160, 18], [184, 18], [191, 26], [200, 31]], p.roof[1]);
      rect(ctx, 160, 18, 24, 1, p.roof[3]);
      rect(ctx, 50, 82, 40, 20, DEEP);
      rect(ctx, 51, 83, 38, 12, '#3d7260');
      rect(ctx, 69, 82, 2, 14, '#f2efdf');
      rect(ctx, 51, 88, 38, 1, '#f2efdf');
      rect(ctx, 54, 95, 2, 9, DEEP);
      rect(ctx, 84, 95, 2, 9, DEEP);
    } else if (region === 'in') {
      rect(ctx, 100, 50, 40, 20, '#dcc592');
      rect(ctx, 100, 53, 40, 1, '#f4f1dc');
      for (const x of [116, 120, 124]) rect(ctx, x, 42, 1, 10, '#7b5a3c');
      rect(ctx, 115, 42, 11, 1, '#7b5a3c');
      rect(ctx, 150, 80, 56, 26, '#7f8f86');
      rect(ctx, 152, 82, 52, 24, p.grass);
      for (let x = 152; x < 204; x += 5) rect(ctx, x, 82, 1, 24, '#c7d1c4');
      for (let y = 82; y < 106; y += 5) rect(ctx, 152, y, 52, 1, '#c7d1c4');
      rect(ctx, 172, 86, 12, 20, '#dcc592');
    } else if (region === 'eu') {
      rect(ctx, 60, 84, 120, 1, '#f4f1dc');
      rect(ctx, 60, 84, 1, 28, '#f4f1dc');
      rect(ctx, 179, 84, 1, 28, '#f4f1dc');
      rect(ctx, 96, 46, 48, 1, '#f4f1dc');
      rect(ctx, 96, 46, 1, 20, '#f4f1dc');
      rect(ctx, 143, 46, 1, 20, '#f4f1dc');
      for (let x = 98; x < 143; x += 4) rect(ctx, x, 48, 1, 18, '#dfe5e0');
      for (let y = 50; y < 66; y += 4) rect(ctx, 97, y, 46, 1, '#dfe5e0');
      ring(ctx, 120, 96, 4, '#f7f3e4');
      rect(ctx, 118, 94, 2, 2, DEEP);
      rect(ctx, 121, 97, 2, 2, DEEP);
    } else {
      shape(ctx, [[120, 80], [176, 100], [120, 112], [64, 100]], '#d6b88a');
      for (const [x, y] of [
        [118, 79],
        [173, 98],
        [63, 98],
      ])
        rect(ctx, x, y, 5, 4, '#f7f3e4');
      rect(ctx, 150, 48, 60, 3, '#8f6a48');
      rect(ctx, 150, 54, 60, 3, '#8f6a48');
      rect(ctx, 150, 60, 60, 3, '#8f6a48');
      rect(ctx, 152, 48, 2, 20, '#5c4433');
      rect(ctx, 206, 48, 2, 20, '#5c4433');
    }
    for (const x of [70, 150]) {
      if (region === 'us' && x === 150) continue;
      rect(ctx, x, 60, 24, 3, '#8f6a48');
      rect(ctx, x, 55, 24, 2, '#a17a52');
      rect(ctx, x + 2, 63, 2, 5, DEEP);
      rect(ctx, x + 20, 63, 2, 5, DEEP);
    }
  }

  function drawRoom(canvas, region, index) {
    const p = themes[region] || themes.eu;
    if (canvas.width !== 240) canvas.width = 240;
    if (canvas.height !== 112) canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const kind = kinds[index] || 'home';
    index = Math.max(0, kinds.indexOf(kind));
    if (kind === 'park') {
      parkScene(ctx, p, region);
      return;
    }
    rect(ctx, 0, 0, 240, 112, p.wall[0]);
    rect(ctx, 0, 0, 240, 41, p.wall[1]);
    rect(ctx, 0, 0, 240, 4, p.timber);
    const floor =
      ['#bf9c72', '#c4ad8b', '#b3a58b', '#ada47b'][index] || '#c2ad8a';
    rect(ctx, 0, 41, 240, 71, floor);
    for (let y = 45; y < 112; y += 8) {
      rect(ctx, 0, y, 240, 1, '#a38e70');
      for (let x = (y % 3) * 9; x < 240; x += 31)
        rect(ctx, x, y + 1, 1, 7, '#ad9778');
    }
    rect(ctx, 0, 38, 240, 4, p.timber);
    rect(ctx, 0, 37, 240, 1, p.wall[2]);
    const windowY = 9,
      winX = 106;
    rect(ctx, winX - 2, windowY - 2, 31, 24, p.wall[0]);
    rect(ctx, winX, windowY, 27, 20, p.timber);
    rect(ctx, winX + 2, windowY + 2, 23, 16, '#9ed3cf');
    rect(ctx, winX + 2, windowY + 12, 23, 6, p.leaf[2]);
    rect(ctx, winX + 2, windowY + 15, 23, 3, p.leaf[1]);
    rect(ctx, winX + 5, windowY + 5, 6, 1, '#dce7d2');
    rect(ctx, winX + 12, windowY + 1, 2, 18, p.timber);
    rect(ctx, winX + 1, windowY + 9, 25, 1, p.timber);
    rect(ctx, winX - 2, windowY + 20, 31, 2, p.wall[2]);
    rect(ctx, 19, 9, 1, 27, p.wall[0]);
    rect(ctx, 217, 8, 1, 28, p.wall[0]);
    if (index === 0) {
      rect(ctx, 17, 44, 56, 37, DEEP);
      rect(ctx, 19, 45, 52, 33, '#dcc5a2');
      rect(ctx, 21, 45, 23, 8, '#f5dfba');
      rect(ctx, 19, 54, 52, 23, p.door);
      for (let x = 20; x < 71; x += 5) rect(ctx, x, 55, 2, 21, '#a2b497');
      rect(ctx, 17, 77, 56, 4, p.timber);
      roomDesk(ctx, 92, 58, 42, '#bb976d');
      seat(ctx, 107, 75, p.door);
      roomShelf(ctx, 166, 15, 48, 27, p);
      rect(ctx, 168, 53, 43, 12, p.timber);
      rect(ctx, 170, 54, 39, 8, p.wall[2]);
      rect(ctx, 173, 55, 13, 5, '#829397');
      rect(ctx, 174, 54, 1, 3, '#cfdbcb');
      rect(ctx, 194, 53, 6, 4, '#506d67');
      rect(ctx, 196, 51, 3, 2, '#7e9a82');
    } else if (index === 1) {
      rect(ctx, 23, 8, 63, 24, p.timber);
      rect(ctx, 25, 10, 59, 20, '#477466');
      rect(ctx, 30, 15, 13, 1, '#c4d2ab');
      rect(ctx, 30, 19, 20, 1, '#9eb69d');
      pixelLine(ctx, 56, 25, 63, 15, '#c4d2ab');
      pixelLine(ctx, 63, 15, 70, 25, '#c4d2ab');
      rect(ctx, 56, 25, 15, 1, '#c4d2ab');
      rect(ctx, 19, 31, 70, 2, '#b79a72');
      roomShelf(ctx, 176, 14, 34, 24, p);
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 3; c++) {
          const x = 27 + c * 70,
            y = 51 + r * 29;
          roomDesk(ctx, x, y, 35, '#bb986c');
          seat(ctx, x + 10, y + 12, p.door);
        }
    } else if (index === 2) {
      rect(ctx, 22, 8, 65, 25, p.timber);
      rect(ctx, 24, 10, 61, 21, '#af9777');
      for (let x = 29; x < 82; x += 7) {
        rect(ctx, x, 13, 1, 14, '#907a62');
        rect(ctx, x + 1, 14, 2, 8, '#626e72');
        rect(ctx, x, 15, 4, 2, '#7b8a89');
      }
      roomDesk(ctx, 17, 52, 70, '#bc9666', true);
      roomDesk(ctx, 137, 48, 74, '#b78c5c', true);
      rect(ctx, 169, 45, 20, 6, DEEP);
      rect(ctx, 172, 37, 9, 9, '#6b8c92');
      rect(ctx, 169, 35, 18, 3, '#527780');
      rect(ctx, 184, 37, 2, 6, '#a6b7ac');
      for (let k = 0; k < 4; k++) {
        rect(ctx, 101 + k, 80 - k * 3, 53, 3, '#704d3f');
        rect(ctx, 102 + k, 80 - k * 3, 51, 1, '#d1a879');
      }
    } else if (rooms[kind]) {
      rooms[kind](ctx, p, region);
      if (kind === 'leisure' && region !== 'cn') return;
      if (kind === 'market') return;
    } else {
      roomShelf(ctx, 17, 8, 60, 30, p);
      roomShelf(ctx, 158, 9, 61, 29, p);
      rect(ctx, 55, 59, 126, 32, '#7c7864');
      rect(ctx, 57, 60, 122, 29, p.door);
      rect(ctx, 60, 62, 116, 25, '#b0ab80');
      roomDesk(ctx, 93, 65, 44, '#be9d73');
      seat(ctx, 70, 69, p.roof[2]);
      seat(ctx, 150, 69, p.roof[2]);
      seat(ctx, 109, 82, p.roof[2]);
    }
    for (const [x, y] of [
      [4, 32],
      [225, 91],
    ]) {
      rect(ctx, x + 3, y + 10, 10, 6, '#915f48');
      rect(ctx, x + 2, y + 9, 12, 3, '#b87c56');
      rect(ctx, x + 7, y + 1, 2, 9, p.leaf[0]);
      shrub(ctx, x, y, p.leaf);
    }
  }

  globalThis.WorldArt = Object.freeze({ TILE, VIEW, draw, drawRoom, camera });
})();
