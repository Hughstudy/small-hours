/* Original pixel artwork for Small Hours. Every coordinate is measured in native pixels. */
(() => {
  'use strict';

  const TILE = 16;
  const INK = '#273c37';
  const DEEP = '#273440';
  const SHADOW = '#61764c';
  const WALL = '#594d44';
  const cache = new WeakMap();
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
    if (gabled && kind !== 'work') {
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
      kind === 'school'
        ? '#406d72'
        : kind === 'work'
          ? '#456579'
          : kind === 'community'
            ? '#4d7854'
            : '#865e49';
    rect(ctx, x, y, 10, 9, DEEP);
    rect(ctx, x + 1, y + 1, 8, 7, bg);
    rect(ctx, x + 1, y + 1, 8, 1, '#b4bd8a');
    const cream = '#f8e5a7';
    if (kind === 'school' || kind === 'community') {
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
  function building(ctx, b, p, region) {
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
      if (b.kind === 'home' || b.kind === 'community') {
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

  function neighbourhood(ctx, l, p, region) {
    // Street-level details stay at the curb, leaving walking routes readable.
    const home = l.buildings.find((b) => b.kind === 'home'),
      school = l.buildings.find((b) => b.kind === 'school');
    if (region === 'eu') {
      const y = 5 * TILE + 4;
      for (let x = 1; x < 25; x++)
        if (tile(l, x, 5) === '=') {
          rect(ctx, x * TILE, y + 1, 16, 1, '#9d9789');
          rect(ctx, x * TILE, y + 2, 16, 1, '#e5deca');
          rect(ctx, x * TILE, y + 7, 16, 1, '#a09988');
          rect(ctx, x * TILE, y + 8, 16, 1, '#e6ddc8');
        }
      if (home) {
        const x = home.x * TILE + 5,
          y = (home.y + home.h) * TILE - 3;
        rect(ctx, x, y - 10, 2, 11, DEEP);
        rect(ctx, x - 2, y - 11, 6, 5, '#617d55');
        rect(ctx, x - 1, y - 10, 4, 3, '#c9d58d');
        rect(ctx, x, y - 10, 1, 3, '#45754b');
      }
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
    if (region === 'us') {
      for (let x = 1; x < 6; x++)
        if (tile(l, x, 12) === '=') {
          const xx = x * TILE,
            yy = 12 * TILE;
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
          building(ctx, b, p, region);
          landmarkDetail(ctx, b, p, region);
        },
      });
    objects.sort((a, b) => a.base - b.base);
    for (const o of objects) o.draw();
    neighbourhood(ctx, l, p, region);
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
  function draw(canvas, state) {
    const l = state.layout;
    if (!l || !canvas) return;
    const w = l.width * TILE,
      h = l.height * TILE;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const p = themes[state.region] || themes.eu;
    let entry = cache.get(l);
    if (!entry || entry.region !== state.region) {
      const surface =
        canvas.ownerDocument?.createElement('canvas') ||
        (typeof OffscreenCanvas !== 'undefined'
          ? new OffscreenCanvas(w, h)
          : null);
      if (surface) {
        surface.width = w;
        surface.height = h;
        const buffer = surface.getContext('2d');
        buffer.imageSmoothingEnabled = false;
        background(buffer, l, p, state.region);
        entry = { surface, region: state.region };
        cache.set(l, entry);
      }
    }
    if (entry) ctx.drawImage(entry.surface, 0, 0);
    else background(ctx, l, p, state.region);
    const time = Number.isFinite(state.time) ? state.time : 0;
    waves(ctx, l, p, time);
    const characters = l.npcs.map((n) => ({
      x: n.x,
      y: n.y,
      age: [32, 45, 72, 10][n.style % 4],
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
  function drawRoom(canvas, region, index) {
    const p = themes[region] || themes.eu;
    if (canvas.width !== 240) canvas.width = 240;
    if (canvas.height !== 112) canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    index = Number.isInteger(index) && index >= 0 && index <= 3 ? index : 0;
    rect(ctx, 0, 0, 240, 112, p.wall[0]);
    rect(ctx, 0, 0, 240, 41, p.wall[1]);
    rect(ctx, 0, 0, 240, 4, p.timber);
    const floor = ['#bf9c72', '#c4ad8b', '#b3a58b', '#ada47b'][index];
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

  globalThis.WorldArt = Object.freeze({ draw, drawRoom });
})();
