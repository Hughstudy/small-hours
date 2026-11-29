'use strict';

// The playable screen: an 8-bit town you walk around, doors that fade into
// rooms, a text box at the bottom, choice windows, a START menu and the turn
// of each year. All drawing happens on one small canvas that the page scales
// up in whole pixels; the life itself is simulated by FreeLife.
globalThis.Game = (() => {
  const W = 256;
  const H = 192;
  const TILE = 16;
  const WALK_MS = 250;
  const RUN_MS = 130;
  const NPC_MS = 360;
  const INK = '#211a2b';
  const PAPER = '#fbf7ef';
  const GREY = '#9a94a0';
  const RED = '#c0392b';
  const GREEN = '#2f8a4a';
  const ATTR_COLORS = { health: '#d9645a', smarts: '#4f86c6', skill: '#c98a2e', social: '#4f9c4a', mood: '#d8a520' };
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const keyMap = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
    z: 'A', Z: 'A', e: 'A', E: 'A', Enter: 'A', ' ': 'A',
    x: 'B', X: 'B', Escape: 'ESC', Backspace: 'B',
    m: 'START', M: 'START', Tab: 'START',
  };
  const F = () => globalThis.FreeLife;
  const C = () => globalThis.LifeCourse;
  const Folk = () => globalThis.Townsfolk;
  const Story = () => globalThis.Storylets;

  // ---- Small drawing helpers ------------------------------------------------
  function rect(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function win(ctx, x, y, w, h, fill = PAPER) {
    rect(ctx, x + 1, y, w - 2, h, INK);
    rect(ctx, x, y + 1, w, h - 2, INK);
    rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
    rect(ctx, x + 2, y + 2, w - 4, 1, '#d9d0c4');
    rect(ctx, x + 2, y + h - 3, w - 4, 1, '#d9d0c4');
    rect(ctx, x + 2, y + 2, 1, h - 4, '#d9d0c4');
    rect(ctx, x + w - 3, y + 2, 1, h - 4, '#d9d0c4');
  }
  function text(ctx, s, x, y, c = INK) {
    return PixelFont.draw(ctx, s, x, y, c);
  }
  const big = new Map();
  function bigText(ctx, s, cx, y, color = PAPER, scale = 2) {
    const key = s + '|' + color;
    let img = big.get(key);
    if (!img) {
      img = document.createElement('canvas');
      img.width = Math.max(1, PixelFont.measure(s));
      img.height = PixelFont.HEIGHT;
      PixelFont.draw(img.getContext('2d'), s, 0, 0, color);
      if (big.size > 60) big.clear();
      big.set(key, img);
    }
    ctx.drawImage(img, Math.round(cx - (img.width * scale) / 2), Math.round(y), img.width * scale, img.height * scale);
  }
  function wrap(s, width) {
    return PixelFont.wrap(String(s || ''), width);
  }
  const esc = (s) => String(s ?? '');

  // ---- Formatting ------------------------------------------------------------
  function fxText(run, fx = {}, money = 0) {
    const names = C().attrNames;
    const parts = C().attrs.filter((a) => fx && fx[a]).map((a) => names[a] + ' ' + (fx[a] > 0 ? '+' : '−') + Math.abs(fx[a]));
    if (money) parts.push((money > 0 ? '+' : '') + F().money(run, money));
    return parts.join(' · ');
  }

  // ---- UI views ----------------------------------------------------------------
  // Each view draws itself and answers to A, B and the arrows. Views stack;
  // the top one has the input. `done(value)` resolves the promise that opened it.
  function makeUI(game) {
    const stack = [];
    let blinkAt = 0;
    const push = (view) =>
      new Promise((resolve) => {
        view.done = (value) => {
          const at = stack.indexOf(view);
          if (at >= 0) stack.splice(at, 1);
          resolve(value);
        };
        stack.push(view);
        view.opened = performance.now();
        if (view.announce) game.announce(view.announce);
      });

    // A message: pages of up to four lines, typed out.
    function say(lines, opts = {}) {
      const all = (Array.isArray(lines) ? lines : [lines]).filter((l) => l !== null && l !== undefined && l !== '');
      if (!all.length) return Promise.resolve();
      const width = W - 22;
      const pages = [];
      for (const para of all) {
        const wrapped = wrap(para, width);
        for (let i = 0; i < wrapped.length; i += 4) pages.push(wrapped.slice(i, i + 4));
      }
      const view = {
        kind: 'say',
        name: opts.name || '',
        pages,
        page: 0,
        shown: 0,
        start: performance.now(),
        announce: (opts.name ? opts.name + ': ' : '') + all.join(' '),
        total() {
          return this.pages[this.page].join(' ').length;
        },
        update(now) {
          const speed = game.settings.textSpeed || 1.5;
          this.shown = Math.min(this.total(), Math.floor((now - this.start) / (16 / speed)));
          if (this.shown < this.total() && now - (this.lastBlip || 0) > 70) {
            this.lastBlip = now;
          }
        },
        press(button) {
          if (button !== 'A' && button !== 'B') return;
          if (this.shown < this.total()) {
            this.start = -1e9;
            return;
          }
          if (this.page < this.pages.length - 1) {
            this.page++;
            this.start = performance.now();
            this.shown = 0;
          } else this.done();
        },
        draw(ctx, now) {
          drawMessage(ctx, this, now);
        },
        click() {
          this.press('A');
        },
      };
      return push(view);
    }
    function drawMessage(ctx, view, now, still = false) {
      const y = H - 54;
      win(ctx, 3, y, W - 6, 51);
      if (view.name) {
        const w = PixelFont.measure(view.name) + 10;
        win(ctx, 8, y - 12, w, 14);
        text(ctx, view.name, 13, y - 10, INK);
      }
      let budget = still ? Infinity : view.shown;
      const lines = view.pages[view.page] || [];
      lines.forEach((line, i) => {
        const part = budget >= line.length ? line : line.slice(0, Math.max(0, budget));
        budget -= line.length + 1;
        text(ctx, part, 11, y + 6 + i * 11);
      });
      if (!still && view.shown >= view.total() && Math.floor(now / 400) % 2 === 0) {
        text(ctx, '▼', W - 16, y + 39, INK);
      }
    }
    // A question in the text box with a choice window above it.
    function choose(question, options, opts = {}) {
      const width = W - 22;
      const qLines = question ? wrap(question, width).slice(-4) : [];
      const view = {
        kind: 'choose',
        name: opts.name || '',
        pages: [qLines],
        page: 0,
        shown: Infinity,
        options: options.map((o) => (typeof o === 'string' ? { label: o } : o)),
        cursor: Math.max(0, options.findIndex((o) => !(o && o.disabled))),
        cancel: opts.cancel !== false,
        announce: (question ? question + ' ' : '') + 'Choices: ' + options.map((o) => (typeof o === 'string' ? o : o.label)).join(', '),
        total() {
          return Infinity;
        },
        move(delta) {
          const n = this.options.length;
          this.cursor = (this.cursor + delta + n) % n;
          const o = this.options[this.cursor];
          game.announce(o.label + (o.disabled ? ', not available' : '') + (o.hint ? '. ' + o.hint : ''));
        },
        press(button) {
          if (button === 'up') return this.move(-1);
          if (button === 'down') return this.move(1);
          if (button === 'B' && this.cancel) {
            return this.done(-1);
          }
          if (button === 'A') {
            const o = this.options[this.cursor];
            if (o.disabled) {
              if (o.hint) game.toast(o.hint, RED);
              return;
            }
            this.done(this.cursor);
          }
        },
        layout() {
          const labels = this.options.map((o) => o.label);
          const w = Math.min(W - 8, Math.max(...labels.map((l) => PixelFont.measure(l))) + 22);
          const h = this.options.length * 12 + 8;
          return { x: W - 4 - w, y: opts.top ? 4 : H - 56 - h, w, h };
        },
        draw(ctx, now) {
          if (qLines.length || this.name) drawMessage(ctx, this, now, true);
          const { x, y, w, h } = this.layout();
          win(ctx, x, y, w, h);
          this.options.forEach((o, i) => {
            const ty = y + 5 + i * 12;
            if (i === this.cursor) text(ctx, '▶', x + 5, ty, INK);
            text(ctx, PixelFont.fit(o.label, w - 20), x + 13, ty, o.disabled ? GREY : INK);
          });
          const hint = this.options[this.cursor]?.hint;
          if (hint && !qLines.length) {
            win(ctx, 3, H - 54, W - 6, 51);
            wrap(hint, W - 22).slice(0, 4).forEach((line, i) => text(ctx, line, 11, H - 48 + i * 11));
          }
        },
        click(px, py) {
          const { x, y, w, h } = this.layout();
          if (px < x || px > x + w || py < y || py > y + h) {
            if (py > H - 56) return;
            if (this.cancel) this.done(-1);
            return;
          }
          const i = Math.floor((py - y - 4) / 12);
          if (i < 0 || i >= this.options.length) return;
          this.cursor = i;
          this.press('A');
        },
      };
      return push(view);
    }
    // A scrolling list with a detail box, like a shop counter.
    function list(title, rows, opts = {}) {
      const view = {
        kind: 'list',
        title,
        rows,
        cursor: Math.max(0, opts.start ?? 0),
        top: 0,
        footer: opts.footer || '',
        announce: title + '. ' + rows.length + ' choices. ' + (rows[0] ? rows[0].label : ''),
        visible: 8,
        move(delta) {
          if (!this.rows.length) return;
          this.cursor = Math.max(0, Math.min(this.rows.length - 1, this.cursor + delta));
          if (this.cursor < this.top) this.top = this.cursor;
          if (this.cursor >= this.top + this.visible) this.top = this.cursor - this.visible + 1;
          const r = this.rows[this.cursor];
          game.announce(r.label + (r.right ? ', ' + r.right : '') + '. ' + (r.detail || ''));
        },
        press(button) {
          if (button === 'up') return this.move(-1);
          if (button === 'down') return this.move(1);
          if (button === 'left') return this.move(-this.visible);
          if (button === 'right') return this.move(this.visible);
          if (button === 'B') {
            return this.done(-1);
          }
          if (button === 'A' && this.rows.length) {
            this.done(this.cursor);
          }
        },
        draw(ctx) {
          const top = 15, height = H - 54 - top;
          this.visible = Math.floor((height - 8) / 12);
          win(ctx, 3, top, W - 6, height);
          const tw = PixelFont.measure(this.title) + 10;
          win(ctx, 8, 3, tw, 14);
          text(ctx, this.title, 13, 5);
          if (this.footer) {
            const fw = PixelFont.measure(this.footer) + 10;
            win(ctx, W - 8 - fw, 3, fw, 14);
            text(ctx, this.footer, W - 3 - fw, 5);
          }
          const shown = this.rows.slice(this.top, this.top + this.visible);
          shown.forEach((r, i) => {
            const at = this.top + i;
            const y = top + 5 + i * 12;
            if (at === this.cursor) {
              rect(ctx, 6, y - 2, W - 12, 12, '#efe6d2');
              text(ctx, '▶', 8, y, INK);
            }
            const right = r.right || '';
            const rw = right ? PixelFont.measure(right) : 0;
            text(ctx, PixelFont.fit(r.label, W - 34 - rw - 6), 16, y, r.disabled ? GREY : INK);
            if (right) text(ctx, right, W - 10 - rw, y, r.disabled ? GREY : r.rightColor || INK);
          });
          if (this.top > 0) text(ctx, '▲', W - 14, top + 1, GREY);
          if (this.top + this.visible < this.rows.length) text(ctx, '▼', W - 14, top + height - 10, GREY);
          if (!this.rows.length) text(ctx, 'Nothing here right now.', 16, top + 6, GREY);
          const r = this.rows[this.cursor];
          win(ctx, 3, H - 54, W - 6, 51);
          if (r) {
            const lines = wrap(r.detail || '', W - 22);
            lines.slice(0, 4).forEach((line, i) => text(ctx, line, 11, H - 48 + i * 11, i === 3 && lines.length > 4 ? GREY : INK));
          }
        },
        click(px, py) {
          const top = 15;
          if (py > H - 56) {
            this.press('A');
            return;
          }
          const i = Math.floor((py - top - 3) / 12);
          if (i < 0 || i >= this.visible) return;
          const at = this.top + i;
          if (at >= this.rows.length) return;
          if (at === this.cursor) this.press('A');
          else {
            this.cursor = at;
          }
        },
      };
      return push(view);
    }
    // A full-screen panel drawn by a callback, with optional pages.
    function panel(title, render, opts = {}) {
      const view = {
        kind: 'panel',
        title,
        page: 0,
        pages: opts.pages || 1,
        announce: opts.announce || title,
        press(button) {
          if (button === 'left' && this.page > 0) {
            this.page--;
          } else if (button === 'right' && this.page < this.pages - 1) {
            this.page++;
          } else if (button === 'A' || button === 'B' || button === 'START') {
            this.done();
          }
        },
        draw(ctx, now) {
          win(ctx, 3, 3, W - 6, H - 6);
          text(ctx, title, 10, 8);
          rect(ctx, 8, 19, W - 16, 1, '#d9d0c4');
          render(ctx, this.page, now);
          if (this.pages > 1) {
            const label = (this.page > 0 ? '◀ ' : '') + (this.page + 1) + '/' + this.pages + (this.page < this.pages - 1 ? ' ▶' : '');
            text(ctx, label.replace('◀', '<').replace('▶', '>'), W - 10 - PixelFont.measure(label), 8, GREY);
          }
        },
        click(px) {
          if (this.pages > 1 && px < 40 && this.page > 0) return this.press('left');
          if (this.pages > 1 && px > W - 40 && this.page < this.pages - 1) return this.press('right');
          this.press('B');
        },
      };
      return push(view);
    }
    return {
      say, choose, list, panel, custom: push,
      get top() {
        return stack[stack.length - 1] || null;
      },
      get open() {
        return stack.length > 0;
      },
      update(now) {
        const t = stack[stack.length - 1];
        if (t?.update) t.update(now);
        blinkAt = now;
      },
      draw(ctx, now) {
        // Panels hide what is under them; messages and lists stack.
        let from = 0;
        for (let i = stack.length - 1; i >= 0; i--)
          if (stack[i].kind === 'panel' || stack[i].kind === 'list') {
            from = i;
            break;
          }
        for (let i = from; i < stack.length; i++) stack[i].draw(ctx, now);
        void blinkAt;
      },
      press(button) {
        stack[stack.length - 1]?.press(button);
      },
      click(x, y) {
        stack[stack.length - 1]?.click?.(x, y);
      },
      clear() {
        while (stack.length) stack[stack.length - 1].done(-1);
      },
    };
  }

  // ---- The game ------------------------------------------------------------------
  function mount(opts) {
    const { canvas, run } = opts;
    const ctx = canvas.getContext('2d');
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const world = TownGen.world(run.region, run.seed);
    const game = {
      settings: opts.settings || { textSpeed: 1.5 },
      announce: opts.announce || (() => {}),
      toast,
    };
    const ui = makeUI(game);
    let disposed = false;
    let raf = 0;
    let mapId = 'town';
    let map = world.maps.town;
    let actors = [];
    const player = { x: world.start.x, y: world.start.y, facing: 'down' };
    let move = null;
    let route = [];
    let routeDone = null;
    let routeGoal = null;
    let routeRetries = 0;
    let routeWaitUntil = 0;
    let routeRun = false;
    function follow(steps, goal, done = null) {
      route = steps;
      routeGoal = goal;
      routeDone = done;
      routeRetries = 0;
      routeRun = steps.length > 6;
      if (!steps.length && done) {
        routeDone = null;
        done();
      }
    }
    const held = [];
    let turnAt = 0;
    let queued = null;
    let running = false;
    let fade = null;
    let banner = null;
    const toasts = [];
    let busy = false;
    let lastBump = 0;
    let lastPrompt = '';
    let seasonShown = -1;
    let memorial = run.status !== 'active';

    // ---- Season and festival -----------------------------------------------
    function season() {
      if (run.status !== 'active') return 3;
      const free = F().remaining(run);
      const spent = run.free?.spent || 0;
      const total = free + spent;
      if (!total) return 0;
      return Math.min(3, Math.floor((spent * 4) / total));
    }
    function seasonName() {
      return PixelArt.seasonNames[run.region][season()];
    }
    function festival() {
      return Story()?.festival?.(run, season()) || null;
    }

    // ---- Maps and people ------------------------------------------------------
    function placeOf(id) {
      if (id.startsWith('place:')) return Number(id.slice(6));
      return null;
    }
    function mapName(id) {
      if (id === 'town') return TOWNS[run.region].name;
      const p = placeOf(id);
      if (p !== null) return F().places(run)[p].name;
      if (id.startsWith('house:')) return Folk()?.houseName?.(run, Number(id.slice(6))) || 'A neighbour’s house';
      return '';
    }
    function loadActors() {
      const list = Folk()?.actors?.(run, world, mapId, season()) || fallbackActors();
      actors = list.map((a) => ({
        ...a,
        home: { x: a.x, y: a.y },
        nextAt: performance.now() + 600 + Math.random() * 2500,
        move: null,
      }));
      // Nobody stands on the player.
      actors = actors.filter((a) => !(a.x === player.x && a.y === player.y));
    }
    function fallbackActors() {
      if (!map.host) return [];
      const p = placeOf(mapId);
      if (p === null) return [];
      return [{ id: 'host:' + p, name: 'Host', x: map.host.x, y: map.host.y, facing: 'down', look: PixelArt.look(p * 977 + run.seed, run.region), age: 40, host: p, radius: 0 }];
    }
    function setMap(id, at) {
      mapId = id;
      map = world.maps[id] || world.maps.town;
      player.x = at.x;
      player.y = at.y;
      player.facing = at.facing || player.facing;
      move = null;
      route = [];
      loadActors();
      remember();
      showBanner(mapName(id));
    }
    function remember() {
      run.walk = { map: mapId, x: player.x, y: player.y, facing: player.facing };
    }
    function restore() {
      const saved = run.walk;
      if (saved && world.maps[saved.map] && TownGen.open(world.maps[saved.map], saved.x, saved.y)) {
        mapId = saved.map;
        map = world.maps[mapId];
        player.x = saved.x;
        player.y = saved.y;
        player.facing = dirs[saved.facing] ? saved.facing : 'down';
      } else if (saved && !saved.map && world.maps.town) {
        // A position from the old town layout cannot be trusted.
        Object.assign(player, { x: world.start.x, y: world.start.y, facing: 'down' });
      }
      loadActors();
      showBanner(mapName(mapId));
    }

    // ---- Banner, toasts and fades -------------------------------------------------
    function showBanner(label) {
      if (!label) return;
      banner = { text: label, t: performance.now() };
    }
    function toast(message, color = GREEN) {
      const now = performance.now();
      const last = toasts[toasts.length - 1];
      const at = last ? Math.max(now, last.t + 350) : now;
      toasts.push({ text: message, color, t: at });
    }
    function fxToasts(fx = {}, money = 0) {
      const names = C().attrNames;
      for (const a of C().attrs)
        if (fx[a]) toast(names[a] + ' ' + (fx[a] > 0 ? '+' : '−') + Math.abs(fx[a]), fx[a] > 0 ? GREEN : RED);
      if (money) toast((money > 0 ? '+' : '') + F().money(run, money), money > 0 ? GREEN : RED);
    }
    function fadeTo(midway) {
      return new Promise((resolve) => {
        fade = { start: performance.now(), midway, resolve, done: false };
      });
    }

    // ---- Movement -------------------------------------------------------------------
    const blockers = () => actors.map((a) => (a.move ? { x: a.move.tx, y: a.move.ty } : a));
    function actorAt(x, y) {
      return actors.find((a) => (a.move ? a.move.tx === x && a.move.ty === y : a.x === x && a.y === y)) || null;
    }
    function closedDoor(x, y) {
      const warp = TownGen.warpAt(map, x, y);
      if (!warp || warp.kind !== 'door' || warp.place === undefined) return null;
      const place = F().places(run)[warp.place];
      return place && !place.open ? place : null;
    }
    function tryStep(dir) {
      const [dx, dy] = dirs[dir];
      player.facing = dir;
      const nx = player.x + dx, ny = player.y + dy;
      // Leaving a room by its doormat.
      if (!TownGen.inside(map, nx, ny)) {
        const warp = TownGen.warpAt(map, player.x, player.y);
        if (warp && warp.kind === 'mat' && dir === 'down') {
          leaveRoom(warp);
          return true;
        }
        bump();
        return false;
      }
      const locked = closedDoor(nx, ny);
      if (locked) {
        bump();
        if (!busy) say(locked.name + ' is closed to you for now. ' + (locked.lock || 'It opens at ' + locked.from + '.'));
        return false;
      }
      if (!TownGen.open(map, nx, ny, blockers())) {
        bump();
        return false;
      }
      const dur = running || (routeRun && (route.length || routeDone)) ? RUN_MS : WALK_MS;
      move = { fx: player.x, fy: player.y, tx: nx, ty: ny, t0: performance.now(), dur };
      player.x = nx;
      player.y = ny;
      return true;
    }
    function bump() {
      const now = performance.now();
      if (now - lastBump > 260) {
        lastBump = now;
      }
      route = [];
      routeDone = null;
    }
    function arrive() {
      remember();
      opts.save?.();
      const warp = TownGen.warpAt(map, player.x, player.y);
      if (warp && warp.kind === 'door' && warp.to) enter(warp);
      else if (warp && warp.kind === 'exit') leaveTownEdge();
      else if (!route.length && routeDone) {
        const next = routeDone;
        routeDone = null;
        next();
      }
      describe();
    }
    async function enter(warp) {
      route = [];
      routeDone = null;
      busy = true;
      await fadeTo(() => setMap(warp.to.map, { x: warp.to.x, y: warp.to.y, facing: 'up' }));
      busy = false;
      opts.save?.();
      afterEnter();
    }
    async function leaveRoom(warp) {
      busy = true;
      await fadeTo(() => setMap('town', { x: warp.to.x, y: warp.to.y, facing: 'down' }));
      busy = false;
      opts.save?.();
    }
    async function leaveTownEdge() {
      busy = true;
      const line = Folk()?.edgeLine?.(run) || 'The bus to the city stops here. A life in another town is a story for later.';
      await ui.say(line);
      // Step back into town.
      tryStep('up');
      busy = false;
    }
    function afterEnter() {
      const p = placeOf(mapId);
      if (p !== null) {
        const host = actors.find((a) => a.host === p);
        if (host) host.facing = 'down';
      }
      describe();
    }

    // ---- What is in front of the player ------------------------------------------------
    function facingCell() {
      const [dx, dy] = dirs[player.facing];
      return { x: player.x + dx, y: player.y + dy };
    }
    function target() {
      const { x, y } = facingCell();
      const actor = actorAt(x, y);
      if (actor) return { type: 'actor', actor };
      const thing = TownGen.thingAt(map, x, y);
      if (thing && thing.type === 'counter') {
        const [dx, dy] = dirs[player.facing];
        const across = actorAt(x + dx, y + dy);
        if (across) return { type: 'actor', actor: across };
      }
      const sign = TownGen.signAt(map, x, y);
      if (sign) return { type: 'sign', sign };
      if (thing) return { type: 'thing', thing };
      const warp = TownGen.warpAt(map, x, y);
      if (warp && warp.kind === 'door') return { type: 'door', warp };
      const b = TownGen.buildingAt(map, x, y);
      if (b && mapId === 'town') return { type: 'building', building: b };
      const t = TownGen.tileAt(map, x, y);
      if (t === 'w' || t === 'c') return { type: 'water' };
      return null;
    }
    function promptFor(t) {
      if (!t) return '';
      if (t.type === 'actor') return t.actor.host !== undefined ? 'Talk to ' + t.actor.name : 'Talk to ' + t.actor.name;
      if (t.type === 'sign') return t.sign.kind === 'bus' ? 'Read the bus stop' : 'Read the sign';
      if (t.type === 'door') {
        const place = t.warp.place !== undefined ? F().places(run)[t.warp.place] : null;
        return place ? (place.open ? 'Enter ' + place.name : place.name + ' opens at ' + place.from) : 'Knock';
      }
      if (t.type === 'thing') {
        return {
          bed: 'Go to bed', tv: 'Watch the news', shelf: 'Read', mailbox: 'Read the mailbox',
          stove: 'Look', fridge: 'Look', table: 'Look', plant: 'Look', bench: 'Sit',
        }[t.thing.type] || 'Look';
      }
      if (t.type === 'water') return 'Look at the water';
      return '';
    }
    function describe() {
      if (memorial) return;
      const label = ui.open ? '' : promptFor(target());
      if (label !== lastPrompt) {
        lastPrompt = label;
        opts.prompt?.(label);
      }
    }

    // ---- Conversations -----------------------------------------------------------------
    async function say(lines, o) {
      busy = true;
      await ui.say(lines, o);
      busy = false;
      describe();
    }
    async function interact() {
      if (busy || ui.open || move || fade) return;
      const t = target();
      if (!t) return;
      busy = true;
      try {
        if (t.type === 'actor') await talk(t.actor);
        else if (t.type === 'sign') await readSign(t.sign);
        else if (t.type === 'thing') await useThing(t.thing);
        else if (t.type === 'door') {
          const closed = t.warp.place !== undefined && closedDoor(t.warp.x, t.warp.y);
          if (closed) await ui.say(closed.name + ' is closed to you for now. ' + (closed.lock || ''));
          else {
            busy = false;
            tryStep(player.facing);
            return;
          }
        } else if (t.type === 'water') await ui.say(Folk()?.waterLine?.(run, seasonName()) || 'The water moves slowly past the town.');
      } finally {
        busy = false;
        describe();
      }
    }
    async function talk(actor) {
      const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[player.facing];
      actor.facing = back;
      actor.nextAt = performance.now() + 5000;
      if (actor.host !== undefined && actor.host !== null) {
        await hostMenu(actor.host, actor);
        return;
      }
      const story = Story()?.find?.(run, actor.id, mapId, season());
      if (story) {
        await Story().play(run, story, actor.id, scriptApi());
        afterChange();
        return;
      }
      const chat = Folk()?.talk?.(run, actor.id, { map: mapId, season: season(), seasonName: seasonName() });
      if (chat) {
        await ui.say(chat.lines, { name: actor.name });
        if (chat.gain) {
          fxToasts(chat.gain, 0);
        }
        if (chat.hearts) toast('♥ ' + actor.name, '#e0457a');
        opts.save?.();
        loadEmotes();
        return;
      }
      await ui.say('…', { name: actor.name });
    }
    // What a story script may do on screen.
    function scriptApi() {
      return {
        say: (lines, o) => ui.say(lines, o),
        choose: (q, options, o) => ui.choose(q, options, o),
        toast,
        fx: (fx, money) => fxToasts(fx, money),
        save: () => opts.save?.(),
        name: (id) => actors.find((a) => a.id === id)?.name,
      };
    }
    function loadEmotes() {
      for (const a of actors) a.emote = Folk()?.emote?.(run, a.id, mapId, season()) || null;
    }
    async function readSign(sign) {
      if (sign.kind === 'bus') {
        await ui.say(Folk()?.edgeLine?.(run) || 'BUS STOP. Buses to the city every half hour.');
        return;
      }
      const place = F().places(run)[sign.place];
      if (!place) return;
      const lines = [place.name.toUpperCase() + '. ' + place.blurb];
      lines.push(place.open ? 'Open to you.' : place.lock || 'Opens at age ' + place.from + '.');
      await ui.say(lines);
    }
    async function useThing(thing) {
      const p = placeOf(mapId);
      const home = p !== null && F().places(run)[p].kind === 'home';
      if (thing.type === 'bed' && home) return endYear('bed');
      if (thing.type === 'bed') return ui.say('A neatly made bed. It is not yours.');
      if (thing.type === 'tv') return news();
      if (thing.type === 'shelf') return journalPeek();
      if (thing.type === 'mailbox') return ui.say(Folk()?.mailbox?.(run, thing.house) || 'A mailbox with a hand-painted name.');
      const flavour = Folk()?.thingLine?.(run, thing.type, p !== null ? F().places(run)[p].kind : 'town');
      if (flavour) return ui.say(flavour);
    }
    async function news() {
      const items = Folk()?.news?.(run) || [];
      if (!items.length) return ui.say('The local news: nothing much happened in town this year.');
      await ui.say(['TOWN NEWS', ...items.slice(0, 4)]);
    }
    async function journalPeek() {
      const recent = run.entries.slice(-3).reverse();
      const lines = recent.length
        ? recent.map((e) => 'Age ' + e.age + ': ' + e.title + '. ' + (e.outcome || ''))
        : ['Your journal is still empty.'];
      await ui.say(lines);
      const c = await ui.choose('Open your whole life journal?', ['Yes', 'No']);
      if (c === 0) opts.openJournal?.();
    }

    // ---- A place's host and what can be done there ------------------------------------------
    function greeting(place, actor) {
      const line = Folk()?.hostLine?.(run, place.index, actor.id) || 'Welcome to ' + place.name + '.';
      const free = F().remaining(run);
      return line + ' ' + (free ? 'You have ' + free + ' free ' + (free === 1 ? 'slot' : 'slots') + ' of time left this year.' : 'Your time is spoken for this year.');
    }
    async function hostMenu(index, actor) {
      for (;;) {
        const place = F().places(run)[index];
        if (!place) return;
        const acts = F().activities(run, index);
        const jobs = F().jobs(run, index);
        const courses = F().study(run, index);
        const actions = F().actions(run, index);
        const notices = F().opportunities(run, index);
        const options = [];
        if (acts.length) options.push({ id: 'spend', label: 'Spend time' });
        if (jobs.length) options.push({ id: 'work', label: 'Work here' });
        if (courses.length) options.push({ id: 'study', label: 'Study here' });
        if (actions.length) options.push({ id: 'life', label: place.kind === 'home' ? 'Home and family' : 'Life decisions' });
        if (notices.length) options.push({ id: 'notice', label: 'Notices (' + notices.length + ')' });
        options.push({ id: 'chat', label: 'Chat' });
        options.push({ id: 'leave', label: 'Leave' });
        const pick = await ui.choose(greeting(place, actor), options, { name: actor.name });
        if (pick < 0 || options[pick].id === 'leave') {
          await ui.say(Folk()?.byeLine?.(run, index) || 'Come again.', { name: actor.name });
          return;
        }
        const id = options[pick].id;
        if (id === 'spend') await spendMenu(index, actor);
        else if (id === 'work') await workMenu(index, actor);
        else if (id === 'study') await studyMenu(index, actor);
        else if (id === 'life') await lifeMenu(index, actor);
        else if (id === 'notice') await noticeMenu(index, actor);
        else if (id === 'chat') {
          const chat = Folk()?.talk?.(run, actor.id, { map: mapId, season: season(), seasonName: seasonName(), host: true });
          await ui.say(chat?.lines || ['People come and go all year. It is good to see you.'], { name: actor.name });
          if (chat?.gain) fxToasts(chat.gain, 0);
          opts.save?.();
        }
      }
    }
    function activityRow(a) {
      const price = a.cost ? F().money(run, a.cost) : a.earn ? '+' + F().money(run, a.earn) : 'Free';
      const effects = fxText(run, a.gain || a.fx || {});
      const extras = [];
      if (a.bond && run.life.partner) extras.push('Closer to ' + run.life.partner.name);
      if (a.study && run.life.edu.programme) extras.push('Counts as exam preparation');
      if (a.merit) extras.push('Counts towards promotion');
      const detail = [a.detail, effects, extras.join('. '), a.locked].filter(Boolean).join(' ');
      return { label: a.label, right: price, detail, disabled: !!a.locked };
    }
    async function spendMenu(index, actor) {
      let start = 0;
      for (;;) {
        const acts = F().activities(run, index);
        const free = F().remaining(run);
        const pick = await ui.list('Spend time', acts.map(activityRow), { start, footer: 'Free ' + '◆'.repeat(free) + (free ? '' : '—') });
        if (pick < 0) return;
        start = pick;
        const a = acts[pick];
        if (a.locked) {
          await ui.say(a.locked);
          continue;
        }
        if (!free) {
          await ui.say('You have no free time left this year. Sleep at home to start the next one.');
          continue;
        }
        const ok = await ui.choose(a.label + '? This uses one slot of your free time.', ['Yes', 'No']);
        if (ok !== 0) continue;
        await doAndReport(() => F().doActivity(run, index, a.id), actor);
        if (!F().remaining(run)) return;
      }
    }
    async function doAndReport(fn, actor, fallback) {
      const before = run.entries.length;
      const seasonBefore = season();
      run.life.last = null;
      if (!fn()) {
        await ui.say('That did not work out this time.');
        return false;
      }
      const last = F().lastChange(run) || {};
      const entry = run.entries.length > before ? run.entries.at(-1) : null;
      Folk()?.shared?.(run, actors.map((a) => a.id), entry);
      opts.save?.();
      const line = fallback || (entry ? (entry.kind === 'milestone' ? entry.title + '. ' : '') + (entry.outcome || '') : last.text || 'Done.');
      fxToasts(last.fx, last.money);
      await ui.say(line);
      afterChange(seasonBefore);
      return true;
    }
    function afterChange(seasonBefore) {
      const now = season();
      if (seasonBefore !== undefined && now !== seasonBefore) {
        showBanner(seasonName());
        loadActors();
      }
      loadEmotes();
      describe();
    }
    async function workMenu(index, actor) {
      for (;;) {
        const jobs = F().jobs(run, index);
        const rows = jobs.map((j) => {
          const pay = j.own
            ? 'Income depends on Craft, Social and Intelligence. Set-up costs ' + F().money(run, j.capital) + '.'
            : j.partOnly
              ? F().money(run, j.partPay) + ' a year part-time.'
              : F().money(run, j.pay) + ' a year full-time, or part-time for less.';
          const next = j.next && !j.locked ? ' Next step: ' + j.next.title + (j.next.gaps.length ? '. ' + j.next.gaps[0] : '') + '.' : '';
          const why = j.locked || (j.tight && !j.current ? ' Full-time needs two free slots this year.' : '');
          return { label: j.title, right: j.current ? 'Yours' : '', detail: pay + next + (why ? ' ' + why : ''), disabled: !!j.locked };
        });
        const pick = await ui.list('Work here', rows);
        if (pick < 0) return;
        const j = jobs[pick];
        if (j.current) {
          await ui.say('This is your job now.', { name: actor.name });
          continue;
        }
        if (j.locked) {
          await ui.say(j.locked, { name: actor.name });
          continue;
        }
        const choices = [];
        if (j.own) choices.push({ label: 'Open it', part: false });
        else {
          if (!j.partOnly) choices.push({ label: 'Full-time', part: false, disabled: !!j.tight, hint: j.tight ? 'Needs two free slots this year.' : '' });
          choices.push({ label: 'Part-time', part: true });
        }
        choices.push({ label: 'Not now' });
        const c = await ui.choose('Take the post of ' + j.title + '?', choices, { name: actor.name });
        if (c < 0 || choices[c].part === undefined) continue;
        await doAndReport(() => F().takeJob(run, index, j.id, choices[c].part), actor);
      }
    }
    async function studyMenu(index, actor) {
      for (;;) {
        const courses = F().study(run, index);
        const rows = courses.map((c) => ({
          label: c.name,
          right: c.current ? 'Enrolled' : c.years + (c.years === 1 ? ' yr' : ' yrs'),
          detail: c.blurb + ' ' + c.years + (c.years === 1 ? ' year' : ' years') + ', ' + c.costLine + ', ' + c.load + ' time ' + (c.load === 1 ? 'slot' : 'slots') + ' a year.' + (c.locked ? ' ' + c.locked : ''),
          disabled: !!c.locked,
        }));
        const pick = await ui.list('Study here', rows);
        if (pick < 0) return;
        const c = courses[pick];
        if (c.current) {
          await ui.say('You are already enrolled.', { name: actor.name });
          continue;
        }
        if (c.locked) {
          await ui.say(c.locked, { name: actor.name });
          continue;
        }
        let field;
        if (c.fields) {
          const hints = {
            tech: 'Workshops and engineering offices hire from this field.',
            care: 'Clinics hire nurses from this field.',
            business: 'Offices, shops and kitchens hire from this field.',
            teach: 'Schools hire teachers from this field.',
          };
          const f = await ui.list('Choose a field', c.fields.map((id) => ({ label: C().fields[id].name, detail: hints[id] })));
          if (f < 0) continue;
          field = c.fields[f];
        }
        const ok = await ui.choose('Enrol in ' + c.name + '?', ['Yes', 'No'], { name: actor.name });
        if (ok !== 0) continue;
        await doAndReport(() => F().enrol(run, c.id, field), actor);
      }
    }
    async function lifeMenu(index, actor) {
      for (;;) {
        const actions = F().actions(run, index);
        const rows = actions.map((a) => ({
          label: a.label,
          right: a.cost ? F().money(run, a.cost) : '',
          detail: [a.detail, a.slots ? 'Uses one slot of free time.' : '', a.locked].filter(Boolean).join(' '),
          disabled: !!a.locked,
        }));
        const pick = await ui.list(F().places(run)[index].kind === 'home' ? 'Home and family' : 'Life decisions', rows);
        if (pick < 0) return;
        const a = actions[pick];
        if (a.locked) {
          await ui.say(a.locked);
          continue;
        }
        const ok = await ui.choose(a.label + '?', ['Yes', 'No']);
        if (ok !== 0) continue;
        const told = {
          'try-child': 'You are hoping for a child.',
          'full-time': 'You moved to full-time hours.',
          'part-time': 'You cut back to part-time hours.',
        }[a.id];
        await doAndReport(() => F().doAction(run, index, a.id), actor, told);
      }
    }
    async function noticeMenu(index, actor) {
      for (;;) {
        const notices = F().opportunities(run, index);
        if (!notices.length) return;
        const pick = await ui.list('Notices', notices.map((o) => ({ label: o.title, detail: o.detail })));
        if (pick < 0) return;
        const o = notices[pick];
        await ui.say([o.detail, 'From a real account: ' + o.evidence + ' (' + o.sourceName + '. The link is in the life journal and field guide.)']);
        const free = F().remaining(run);
        const c = await ui.choose(o.title, [
          { label: o.actionLabel + ' · 1 slot', disabled: !free, hint: free ? '' : 'Needs a free slot this year.' },
          { label: 'Pass this year' },
          { label: 'Back' },
        ]);
        if (c === 0) await doAndReport(() => F().take(run, o.id), actor);
        else if (c === 1) await doAndReport(() => F().dismiss(run, o.id), actor, 'You passed on this opportunity for the year.');
      }
    }

    // ---- The turn of the year --------------------------------------------------------------------
    async function decisions() {
      for (let guard = 0; guard < 12; guard++) {
        const d = F().pending(run);
        if (!d) return;
        const label = d.kind === 'event' ? 'This year' : d.kind === 'field' ? 'Your field' : 'A crossroads';
        const body = [label.toUpperCase() + ': ' + d.title, d.body];
        if (d.result) body.push(d.result);
        await ui.say(body);
        const options = d.options.map((o) => {
          const check = o.check ? (o.check.pass ? 'You have what it takes: ' : 'A stretch for you: ') + o.check.name + ' ' + o.check.have + ', takes ' + o.check.min + '.' : '';
          return { label: o.label, disabled: !!o.locked, hint: [o.detail, check, o.locked].filter(Boolean).join(' '), id: o.id };
        });
        let pick = -1;
        if (options.length > 4 || options.some((o) => PixelFont.measure(o.label) > 150)) {
          pick = await ui.list(d.title, options.map((o) => ({ label: o.label, detail: o.hint, disabled: o.disabled })));
          if (pick >= 0 && options[pick].disabled) {
            await ui.say(options[pick].hint);
            continue;
          }
        } else pick = await ui.choose(d.title, options, { cancel: false });
        if (pick < 0) continue;
        if (!F().decide(run, options[pick].id)) continue;
        const last = F().lastChange(run) || {};
        opts.save?.();
        if (last.text) {
          fxToasts(last.fx, last.money);
          await ui.say(last.text);
        }
      }
    }
    async function endYear(from) {
      if (F().pending(run)) {
        await decisions();
        return;
      }
      const free = F().remaining(run);
      const question = from === 'bed'
        ? 'Sleep and end the year?' + (free ? ' Your ' + free + ' free ' + (free === 1 ? 'slot becomes' : 'slots become') + ' rest.' : '')
        : 'End the year now?' + (free ? ' Your ' + free + ' free ' + (free === 1 ? 'slot becomes' : 'slots become') + ' rest.' : '');
      const ok = await ui.choose(question, ['Yes', 'Not yet']);
      if (ok !== 0) return;
      const age = run.age;
      if (!F().advance(run)) return;
      const news = run.status === 'active' ? Folk()?.yearly?.(run) || [] : [];
      opts.save?.();
      if (run.status === 'complete') {
        await fadeTo(() => {});
        memorial = true;
        opts.onEnd?.();
        return;
      }
      const homeRoom = world.maps['place:0'];
      const bed = homeRoom.things.find((t) => t.type === 'bed');
      await fadeTo(async () => {
        setMap('place:0', bed ? { x: bed.x + 1, y: bed.y + 1, facing: 'down' } : world.places[0].inside);
        await titleCard(age + 1);
      });
      await yearReport(news);
      await decisions();
      const scenes = Story()?.yearStart?.(run) || [];
      for (const scene of scenes) await Story().play(run, scene, scene.who, scriptApi());
      opts.save?.();
      afterChange();
    }
    let card = null;
    function titleCard(age) {
      return new Promise((resolve) => {
        card = { age, t: performance.now(), resolve };
      });
    }
    async function yearReport(news) {
      const report = F().report(run);
      const lines = [];
      if (report) {
        for (const n of report.notes) lines.push(n.t);
      }
      for (const item of news) lines.push(item);
      if (report) {
        const change = fxText(run, report.deltas, report.money);
        if (change) lines.push('Over the year: ' + change + '.');
      }
      if (lines.length) await ui.say(lines);
      F().clearReport(run);
      opts.save?.();
    }

    // ---- START menu -------------------------------------------------------------------------------
    async function startMenu() {
      if (busy || ui.open || fade) return;
      busy = true;
      try {
        for (;;) {
          const items = [
            { id: 'me', label: 'Me' },
            { id: 'people', label: 'People' },
            { id: 'path', label: 'Life path' },
            { id: 'map', label: 'Town map' },
            { id: 'journal', label: 'Journal' },
            { id: 'year', label: 'End the year' },
            { id: 'guide', label: 'Field guide' },
            { id: 'new', label: 'New life' },
            { id: 'close', label: 'Close' },
          ];
          const pick = await ui.choose('', items, { top: true });
          if (pick < 0 || items[pick].id === 'close') return;
          const id = items[pick].id;
          if (id === 'me') await profile();
          else if (id === 'people') await people();
          else if (id === 'path') await lifePath();
          else if (id === 'map') {
            const goal = await townMap();
            if (goal !== null) {
              busy = false;
              walkToPlace(goal);
              return;
            }
          } else if (id === 'journal') await journalPeek();
          else if (id === 'year') {
            await endYear('menu');
            return;
          } else if (id === 'guide') {
            opts.openGuide?.();
            return;
          } else if (id === 'new') {
            const c = await ui.choose('Begin another life? This one closes at age ' + run.age + '. Its memories stay in the journal.', ['Begin a new life', 'Keep playing']);
            if (c === 0) {
              opts.newLife?.();
              return;
            }
          }
        }
      } finally {
        busy = false;
        describe();
      }
    }
    function bar(ctx, x, y, w, value, color) {
      rect(ctx, x, y, w, 5, INK);
      rect(ctx, x + 1, y + 1, w - 2, 3, '#e8e0d0');
      rect(ctx, x + 1, y + 1, Math.round(((w - 2) * value) / 100), 3, color);
    }
    async function profile() {
      const info = F().sheet(run);
      const names = C().attrNames;
      await ui.panel(run.name, (c, page) => {
        if (page === 0) {
          const lk = Folk()?.playerLook?.(run) || PixelArt.look(run.portrait, run.region);
          const img = PixelArt.frame(lk, run.age < 13 ? 'child' : run.age >= 70 ? 'elder' : 'adult', 'down', 0);
          if (img) c.drawImage(img, 12, 26, 32, 32);
          text(c, F().role(run), 52, 26);
          text(c, 'Age ' + run.age + ' · ' + TOWNS[run.region].name, 52, 37, GREY);
          text(c, info.moneyLabel + ': ' + info.moneyText, 52, 48);
          C().attrs.forEach((a, i) => {
            const y = 66 + i * 14;
            text(c, names[a], 12, y);
            text(c, String(info.attrs[a]), 222, y);
            bar(c, 90, y + 2, 126, info.attrs[a], ATTR_COLORS[a]);
          });
          text(c, 'Gains slow near the top. Above 60 needs upkeep.', 12, 140, GREY);
          text(c, 'Arrows for more', 12, 170, GREY);
        } else {
          const facts = [['Nationality', { in: 'Indian', cn: 'Chinese', eu: 'German', us: 'American' }[run.region]], ['Family wealth', run.wealth.label], ...info.facts];
          facts.slice(0, 11).forEach(([k, v], i) => {
            text(c, k, 12, 26 + i * 13, GREY);
            text(c, PixelFont.fit(String(v), 130), 108, 26 + i * 13);
          });
          const keeps = Folk()?.keepsakes?.(run) || [];
          if (keeps.length) text(c, 'Keepsakes: ' + PixelFont.fit(keeps.join(', '), 170), 12, 172, INK);
        }
      }, { pages: 2, announce: run.name + ', ' + F().role(run) });
    }
    async function people() {
      const list = Folk()?.known?.(run) || [];
      if (!list.length) {
        await ui.say('You have not got to know anyone yet. Talk to the people around town.');
        return;
      }
      for (;;) {
        const rows = list.map((p) => ({
          label: p.name,
          right: '♥'.repeat(p.hearts) + '♡'.repeat(Math.max(0, 5 - p.hearts)),
          rightColor: '#e0457a',
          detail: p.detail,
        }));
        const pick = await ui.list('People you know', rows);
        if (pick < 0) return;
        const p = list[pick];
        await ui.say(p.memories?.length ? p.memories : [p.detail]);
      }
    }
    async function lifePath() {
      const course = F().course(run);
      const items = [...course.past.slice(-5), course.now, ...course.ahead.slice(0, 5)];
      await ui.panel('Life path · ' + C().region(run.region).country, (c) => {
        items.forEach((item, i) => {
          const y = 26 + i * 14;
          const color = item.state === 'now' ? INK : item.state === 'past' ? GREY : '#4f6f9f';
          text(c, String(item.age).padStart(2, ' '), 12, y, color);
          text(c, (item.state === 'now' ? '▶ ' : '') + PixelFont.fit(item.text, 200), 30, y, color);
        });
      });
    }
    function townMap() {
      const places = F().places(run);
      let cursor = 0;
      const town = world.maps.town;
      const surf = PixelArt.surface(town, run.region, season(), festival());
      const scale = Math.min(150 / (town.w * TILE), 168 / (town.h * TILE));
      const mapW = Math.round(town.w * TILE * scale);
      const lx = 8 + mapW + 6;
      return ui.custom({
        kind: 'panel',
        announce: 'Town map. Choose a place to walk there.',
        press(button) {
          if (button === 'up') cursor = (cursor + places.length - 1) % places.length;
          else if (button === 'down') cursor = (cursor + 1) % places.length;
          else if (button === 'B' || button === 'START') return this.done(null);
          else if (button === 'A') {
            if (!places[cursor].open) {
              toast(places[cursor].name + ' opens at ' + places[cursor].from, RED);
              return;
            }
            return this.done(cursor);
          } else return;
          game.announce(places[cursor].name + (places[cursor].open ? '' : ', opens at ' + places[cursor].from));
        },
        draw(c, now) {
          win(c, 3, 3, W - 6, H - 6);
          if (surf) c.drawImage(surf, 8, 12, mapW, Math.round(town.h * TILE * scale));
          places.forEach((p, i) => {
            const b = world.places[i].building;
            const mx = 8 + (b.x + b.w / 2) * TILE * scale, my = 12 + (b.y + b.h / 2) * TILE * scale;
            const on = i === cursor;
            rect(c, mx - 2, my - 2, 5, 5, INK);
            rect(c, mx - 1, my - 1, 3, 3, on ? (Math.floor(now / 250) % 2 ? '#ff5e5e' : '#ffe46b') : p.open ? PAPER : GREY);
          });
          const me = mapId === 'town' ? player : world.places[0].entry;
          rect(c, 7 + me.x * TILE * scale, 11 + me.y * TILE * scale, 4, 4, INK);
          rect(c, 8 + me.x * TILE * scale, 12 + me.y * TILE * scale, 2, 2, '#6fb0ff');
          places.forEach((p, i) => {
            const y = 10 + i * 13;
            if (i === cursor) text(c, '▶', lx, y);
            text(c, PixelFont.fit(p.name, W - lx - 18), lx + 8, y, p.open ? INK : GREY);
          });
          text(c, 'A: walk there', lx, H - 18, GREY);
        },
        click(px, py) {
          if (px >= lx) {
            const i = Math.floor((py - 8) / 13);
            if (i >= 0 && i < places.length) {
              if (i === cursor) this.press('A');
              else cursor = i;
            }
          } else this.press('B');
        },
      });
    }
    const uiOpen = () => ui.open;

    function walkToPlace(index) {
      const go = () => {
        const entry = world.places[index].entry;
        const steps = TownGen.path(map, player, entry, blockers());
        if (!steps) {
          say('The way there is blocked right now.');
          return;
        }
        follow(steps, entry, () => {
          player.facing = 'up';
          tryStep('up');
        });
      };
      if (mapId !== 'town') {
        const warp = map.warps.find((w) => w.kind === 'mat');
        busy = true;
        fadeTo(() => setMap('town', { x: warp.to.x, y: warp.to.y, facing: 'down' })).then(() => {
          busy = false;
          go();
        });
      } else go();
    }

    // ---- Memorial ------------------------------------------------------------------------------------
    async function showMemorial() {
      busy = true;
      const lines = Folk()?.epitaph?.(run) || [opts.ending?.(run) || 'A life lived in ' + TOWNS[run.region].name + '.'];
      await ui.panel('Remembering ' + run.name, (c) => {
        const age = opts.deathAge?.(run) || String(run.age);
        bigText(c, run.name, W / 2, 26, INK, 1);
        text(c, 'Age ' + age + ' · ' + TOWNS[run.region].name, W / 2 - PixelFont.measure('Age ' + age + ' · ' + TOWNS[run.region].name) / 2, 38, GREY);
        let y = 54;
        for (const para of lines) {
          for (const line of wrap(para, W - 28)) {
            if (y > H - 26) break;
            text(c, line, 14, y);
            y += 11;
          }
          y += 4;
        }
        text(c, 'A: continue', W - 14 - PixelFont.measure('A: continue'), H - 18, GREY);
      }, { announce: 'Remembering ' + run.name + '. ' + lines.join(' ') });
      for (;;) {
        const c = await ui.choose('What next?', ['Begin another life', 'Read the journal', 'Look again'], { cancel: false });
        if (c === 0) return opts.newLife?.(true);
        if (c === 1) return opts.openJournal?.();
        if (c === 2) return showMemorial();
      }
    }

    // ---- Update and draw ------------------------------------------------------------------------------
    function updateActors(now) {
      if (uiOpen() || fade || busy) return;
      for (const a of actors) {
        if (a.move) {
          if (now - a.move.t0 >= NPC_MS) {
            a.x = a.move.tx;
            a.y = a.move.ty;
            a.move = null;
          }
          continue;
        }
        if (!a.radius || a.waiting || now < a.nextAt) continue;
        // People stay put while you stand beside them.
        if (Math.abs(a.x - player.x) + Math.abs(a.y - player.y) <= 1) {
          a.nextAt = now + 1500;
          continue;
        }
        a.nextAt = now + 900 + Math.random() * 3200;
        const options = Object.entries(dirs);
        const [dir, [dx, dy]] = options[Math.floor(Math.random() * 4)];
        const nx = a.x + dx, ny = a.y + dy;
        a.facing = dir;
        if (Math.abs(nx - a.home.x) > a.radius || Math.abs(ny - a.home.y) > a.radius) continue;
        if (nx === player.x && ny === player.y) continue;
        if (move && move.tx === nx && move.ty === ny) continue;
        if (!TownGen.open(map, nx, ny)) continue;
        if (TownGen.warpAt(map, nx, ny)) continue;
        if (actors.some((o) => o !== a && ((o.x === nx && o.y === ny) || (o.move && o.move.tx === nx && o.move.ty === ny)))) continue;
        if (mapId === 'town' && world.places.some((p) => p.entry.x === nx && p.entry.y === ny)) continue;
        a.move = { fx: a.x, fy: a.y, tx: nx, ty: ny, t0: now };
      }
    }
    function updatePlayer(now) {
      if (move) {
        if (now - move.t0 >= move.dur) {
          move = null;
          arrive();
        } else return;
      }
      if (busy || uiOpen() || fade || memorial) return;
      if (route.length) {
        const dir = route[0];
        const [dx, dy] = dirs[dir];
        const ahead = { x: player.x + dx, y: player.y + dy };
        if (actorAt(ahead.x, ahead.y) && routeGoal) {
          // Someone stepped into the way: wait a moment, then go around.
          if (now < (routeWaitUntil || 0)) return;
          const again = TownGen.path(map, player, routeGoal, blockers());
          if (again && routeRetries++ < 8) {
            route = again;
            routeWaitUntil = now + 250;
            return;
          }
        }
        route.shift();
        if (!tryStep(dir)) {
          route = [];
          routeDone = null;
        }
        return;
      }
      if (queued) {
        const dir = queued;
        queued = null;
        tryStep(dir);
        describe();
        return;
      }
      const dir = held[held.length - 1];
      if (!dir) return;
      if (player.facing !== dir) {
        player.facing = dir;
        turnAt = now;
        describe();
        return;
      }
      // A fresh turn waits a moment, so a tap turns without walking.
      if (now - turnAt < 90) return;
      tryStep(dir);
      describe();
    }
    function cameraFor(px, py) {
      const mw = map.w * TILE, mh = map.h * TILE;
      const cx = mw <= W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, px + 8 - W / 2));
      const cy = mh <= H - 0 ? (mh - H) / 2 : Math.max(0, Math.min(mh - H, py + 8 - H / 2));
      return { x: Math.round(cx), y: Math.round(cy), w: W, h: H };
    }
    function visual(entity, mv, dur, now) {
      if (!mv) return { x: entity.x * TILE, y: entity.y * TILE, walking: false };
      const t = reduced ? 1 : Math.min(1, (now - mv.t0) / dur);
      return { x: (mv.fx + (mv.tx - mv.fx) * t) * TILE, y: (mv.fy + (mv.ty - mv.fy) * t) * TILE, walking: t < 1 };
    }
    function draw(now) {
      rect(ctx, 0, 0, W, H, '#000000');
      const pv = visual(player, move, move?.dur || WALK_MS, now);
      const cam = cameraFor(pv.x, pv.y);
      const s = season();
      const fest = mapId === 'town' ? festival() : null;
      const surf = PixelArt.surface(map, run.region, s, fest);
      ctx.save();
      ctx.translate(-cam.x, -cam.y);
      if (surf) ctx.drawImage(surf, 0, 0);
      PixelArt.animate(ctx, map, run.region, s, reduced ? 0 : now, cam);
      const people = actors.map((a) => {
        const v = visual(a, a.move, NPC_MS, now);
        return { y: v.y, draw: () => {
          PixelArt.person(ctx, v.x, v.y, a.look, { facing: a.facing, walking: v.walking, time: now, age: a.age });
          if (a.emote && !uiOpen()) PixelArt.emote(ctx, v.x, v.y, a.emote, now);
        } };
      });
      if (!memorial) {
        const lk = Folk()?.playerLook?.(run) || PixelArt.look(run.portrait, run.region, { top: '#e05f45' });
        const carried = run.age < 3;
        const carer = carried ? Folk()?.carerLook?.(run) || PixelArt.look(run.seed ^ 77, run.region, { sex: 'f' }) : null;
        people.push({ y: pv.y + 0.1, draw: () => {
          PixelArt.person(ctx, pv.x, pv.y, carried ? carer : lk, { facing: player.facing, walking: pv.walking, time: now, age: carried ? 32 : run.age, carried });
        } });
      }
      people.sort((a, b) => a.y - b.y).forEach((p) => p.draw());
      ctx.restore();

      // Toasts rise above the player, stacked when several arrive together.
      let stack = 0;
      for (let i = 0; i < toasts.length; i++) {
        const t = toasts[i];
        const age = now - t.t;
        if (age < 0) continue;
        if (age > 1700) {
          toasts.splice(i, 1);
          i--;
          continue;
        }
        const tx = pv.x - cam.x + 8 - PixelFont.measure(t.text) / 2;
        const ty = pv.y - cam.y - 14 - age / 70 - stack * 10;
        stack++;
        PixelFont.shadowed(ctx, t.text, Math.max(2, Math.min(W - 2 - PixelFont.measure(t.text), tx)), ty, t.color === GREEN ? '#b8f5a0' : t.color === RED ? '#ffb0a0' : '#ffd0e0');
      }
      if (!uiOpen() && !memorial && !card) drawHud(now);
      if (banner) {
        const age = now - banner.t;
        if (age > 2600) banner = null;
        else {
          const slide = age < 250 ? age / 250 : age > 2300 ? (2600 - age) / 300 : 1;
          const w = PixelFont.measure(banner.text) + 14;
          const y = Math.round(-16 + slide * 36);
          if (!uiOpen()) {
            win(ctx, W - w - 4, y, w, 15);
            text(ctx, banner.text, W - w + 3, y + 3);
          }
        }
      }
      ui.draw(ctx, now);
      if (card) {
        const age = now - card.t;
        rect(ctx, 0, 0, W, H, '#000000');
        bigText(ctx, 'AGE ' + card.age, W / 2, 66, PAPER, 3);
        const sub = PixelArt.seasonNames[run.region][0] + ' · ' + F().role(run);
        text(ctx, sub, W / 2 - PixelFont.measure(sub) / 2, 106, '#c9c2d4');
        if (age > (reduced ? 600 : 1500)) {
          const r = card.resolve;
          card = null;
          r();
        }
      }
      if (fade) {
        const age = now - fade.start;
        const stepMs = reduced ? 30 : 70;
        let level;
        if (age < stepMs * 4) level = Math.floor(age / stepMs) + 1;
        else {
          if (!fade.done) {
            fade.done = true;
            const midway = fade.midway;
            fade.waiting = true;
            Promise.resolve(midway && midway()).then(() => {
              if (fade) {
                fade.waiting = false;
                fade.back = performance.now();
              }
            });
          }
          if (fade.waiting) level = 4;
          else {
            const back = now - fade.back;
            level = 4 - Math.floor(back / stepMs);
            if (back >= stepMs * 4) {
              const r = fade.resolve;
              fade = null;
              r();
              level = 0;
            }
          }
        }
        if (level > 0 && !card) rect(ctx, 0, 0, W, H, ['rgba(0,0,0,0)', 'rgba(16,12,24,0.35)', 'rgba(16,12,24,0.62)', 'rgba(16,12,24,0.86)', '#000000'][Math.min(4, level)]);
      }
    }
    function drawHud() {
      if (run.status !== 'active') return;
      const free = F().remaining(run);
      const label = 'Age ' + run.age + ' · ' + seasonName() + ' · ' + (free ? '◆'.repeat(free) : 'busy');
      const w = PixelFont.measure(label) + 12;
      win(ctx, 4, 4, w, 15);
      text(ctx, label, 10, 7);
      if (F().pending(run)) {
        const t = '! A decision waits: open the menu';
        const tw = PixelFont.measure(t) + 12;
        win(ctx, 4, 21, tw, 15, '#fff2c8');
        text(ctx, t, 10, 24, RED);
      }
    }
    function frame(now) {
      if (disposed) return;
      if (!document.hidden) {
        ui.update(now);
        updatePlayer(now);
        updateActors(now);
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    }

    // ---- Input ------------------------------------------------------------------------------------------
    function press(button) {
      if (card) return;
      if (uiOpen()) {
        if (['up', 'down', 'left', 'right', 'A', 'B', 'START'].includes(button)) ui.press(button);
        return;
      }
      if (memorial) {
        if (button === 'A' || button === 'START') showMemorial();
        return;
      }
      if (button === 'A') return interact();
      if (button === 'START') return startMenu();
      if (button === 'B') running = true;
    }
    function dirDown(dir) {
      if (uiOpen() || card) {
        press(dir);
        return;
      }
      if (!held.includes(dir)) held.push(dir);
      route = [];
      routeDone = null;
      if (move || busy || fade) {
        queued = dir;
        return;
      }
      if (player.facing !== dir) {
        player.facing = dir;
        turnAt = performance.now();
        remember();
        describe();
      } else queued = dir;
    }
    function dirUp(dir) {
      const i = held.indexOf(dir);
      if (i >= 0) held.splice(i, 1);
    }
    function keydown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return false;
      if (event.key === 'Shift') {
        running = true;
        return true;
      }
      const button = keyMap[event.key];
      if (!button) return false;
      event.preventDefault();
      if (dirs[button]) {
        if (event.repeat && (uiOpen() || card)) press(button);
        else if (!event.repeat) dirDown(button);
        return true;
      }
      if (event.repeat) return true;
      if (button === 'ESC') {
        press(uiOpen() ? 'B' : 'START');
        return true;
      }
      if (button === 'B' && !uiOpen()) {
        running = true;
        return true;
      }
      press(button);
      return true;
    }
    function keyup(event) {
      if (event.key === 'Shift') running = false;
      const button = keyMap[event.key];
      if (button === 'B') running = false;
      if (button && dirs[button]) dirUp(button);
    }
    function pointerToPixel(event) {
      const r = canvas.getBoundingClientRect();
      return { x: ((event.clientX - r.left) / r.width) * W, y: ((event.clientY - r.top) / r.height) * H };
    }
    function click(event) {
      const p = pointerToPixel(event);
      if (card) return;
      if (uiOpen()) return ui.click(p.x, p.y);
      if (memorial) return showMemorial();
      if (busy || fade) return;
      const pv = visual(player, move, move?.dur || WALK_MS, performance.now());
      const cam = cameraFor(pv.x, pv.y);
      const tx = Math.floor((p.x + cam.x) / TILE), ty = Math.floor((p.y + cam.y) / TILE);
      tapTile(tx, ty);
    }
    function tapTile(tx, ty) {
      if (tx === player.x && ty === player.y) return interact();
      const adjacent = Math.abs(tx - player.x) + Math.abs(ty - player.y) === 1;
      const face = () => {
        const dx = tx - player.x, dy = ty - player.y;
        player.facing = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
      };
      const actor = actorAt(tx, ty);
      const thing = TownGen.thingAt(map, tx, ty);
      const sign = TownGen.signAt(map, tx, ty);
      if (adjacent && (actor || thing || sign)) {
        face();
        interact();
        return;
      }
      if (actor || sign || (thing && thing.solid !== false)) {
        // Walk next to it, then interact. A person waits for you.
        for (const a of actors) a.waiting = false;
        if (actor) actor.waiting = true;
        const spots = Object.values(dirs)
          .map(([dx, dy]) => ({ x: tx + dx, y: ty + dy }))
          .map((goal) => ({ goal, steps: TownGen.path(map, player, goal, blockers()) }))
          .filter((o) => o.steps)
          .sort((a, b) => a.steps.length - b.steps.length);
        if (thing && thing.type === 'counter') {
          const host = actors.find((a) => a.host !== undefined);
          if (host) return tapTile(host.x, host.y);
        }
        if (!spots.length) return bump();
        follow(spots[0].steps, spots[0].goal, () => {
          const dx = tx - player.x, dy = ty - player.y;
          player.facing = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
          interact().finally(() => {
            if (actor) actor.waiting = false;
          });
        });
        return;
      }
      const b = mapId === 'town' ? TownGen.buildingAt(map, tx, ty) : null;
      if (b) {
        const entry = b.place !== null ? world.places[b.place].entry : world.houses.find((h) => h.index === b.house)?.entry;
        if (!entry) return;
        const steps = TownGen.path(map, player, entry, blockers());
        if (!steps) return bump();
        follow(steps, entry, () => {
          player.facing = 'up';
          if (b.place !== null && closedDoor(b.door.x, b.door.y)) {
            const place = F().places(run)[b.place];
            say(place.name + ' is closed to you for now. ' + (place.lock || ''));
            return;
          }
          tryStep('up');
        });
        return;
      }
      const steps = TownGen.path(map, player, { x: tx, y: ty }, blockers());
      if (steps) follow(steps, { x: tx, y: ty });
      else bump();
    }

    // ---- Start ----------------------------------------------------------------------------------------
    restore();
    loadEmotes();
    describe();
    raf = requestAnimationFrame(frame);
    if (memorial) setTimeout(() => !disposed && showMemorial(), 400);

    return {
      keydown,
      keyup,
      click,
      press,
      dirDown,
      dirUp,
      interact,
      startMenu,
      walkToPlace,
      intro: async (report) => {
        busy = true;
        if (report) {
          await ui.say(report.notes.map((n) => n.t), { name: report.born ? 'A life begins' : '' });
          F().clearReport(run);
          opts.save?.();
        }
        busy = false;
        await decisions();
        describe();
      },
      decisions: async () => {
        busy = true;
        await decisions();
        busy = false;
        describe();
      },
      release(button) {
        if (button === 'B') running = false;
      },
      // For tests and debugging in the browser console.
      state: () => ({ map: mapId, player: { ...player }, moving: !!move, route: route.slice(), busy, ui: ui.open, top: ui.top?.kind || null, season: season(), actors: actors.map((a) => ({ id: a.id, name: a.name, x: a.x, y: a.y, emote: a.emote })) }),
      tap: (x, y) => tapTile(x, y),
      stop() {
        route = [];
        held.length = 0;
      },
      blurred() {
        held.length = 0;
        running = false;
      },
      dispose() {
        disposed = true;
        cancelAnimationFrame(raf);
        ui.clear();
      },
    };
  }

  return { mount, W, H };
})();
