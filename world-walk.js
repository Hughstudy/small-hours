'use strict';

// Movement belongs to the current town view. Disposing the controller also
// cancels a path in progress when a journal, another life or a new save opens.
const TownWalk = (() => {
  const directions = ['up', 'down', 'left', 'right'];
  const keyDirections = {
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    w: 'up',
    s: 'down',
    a: 'left',
    d: 'right',
  };
  const walkMs = 130;
  const hurryMs = 70;

  function mount({
    canvas,
    run,
    savePosition,
    updatePrompt,
    visit,
    say,
    lookAround,
    placeName,
  }) {
    const layout = WorldGrid.layout(run.region);
    const saved = run.walk;
    const origin =
      saved &&
      Number.isInteger(saved.x) &&
      Number.isInteger(saved.y) &&
      WorldGrid.isWalkable(layout, saved.x, saved.y)
        ? saved
        : layout.start;
    let position = {
      x: origin.x,
      y: origin.y,
      facing: directions.includes(origin.facing) ? origin.facing : 'down',
    };
    let animation = null;
    let route = [];
    let destination = null;
    let held = null;
    let repeatAt = 0;
    let stepMs = walkMs;
    let view = WorldArt.camera(layout, position);
    const pad = canvas.closest('.world-panel').querySelector('.pad');
    let frame = 0;
    let lastDraw = -Infinity;
    let lastPrompt = '';
    let disposed = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function describe() {
      const nearby = WorldGrid.nearby(layout, position);
      let label = 'Look around';
      if (nearby?.type === 'place') label = 'Visit ' + placeName(nearby.index);
      if (nearby?.type === 'npc')
        label = 'Talk to ' + layout.npcs[nearby.index].name;
      if (label !== lastPrompt) {
        updatePrompt(label);
        lastPrompt = label;
      }
    }
    function stop() {
      route = [];
      destination = null;
      held = null;
      stepMs = walkMs;
    }
    function move(direction, now) {
      const next = WorldGrid.step(layout, position, direction);
      const previous = position;
      position = next;
      if (next.x === previous.x && next.y === previous.y) {
        if (next.facing !== previous.facing) savePosition(position);
        describe();
        return false;
      }
      animation = { from: previous, start: now };
      savePosition(position);
      describe();
      return true;
    }
    function inspect() {
      stop();
      const near = WorldGrid.nearby(layout, position);
      if (near) return visit(near);
      lookAround();
    }
    function frameUpdate(now) {
      if (disposed) return;
      if (animation && now >= animation.start + stepMs) animation = null;
      if (!animation && !document.querySelector('dialog[open]')) {
        if (held && now >= repeatAt) {
          move(held, now);
          repeatAt = now + stepMs;
        } else if (route.length) {
          if (!move(route.shift(), now)) stop();
        } else if (destination) {
          const arrived = destination;
          destination = null;
          stepMs = walkMs;
          visit(arrived);
        }
      }
      if (
        !document.hidden &&
        (animation || now - lastDraw >= (reduced ? 700 : 180))
      ) {
        const progress =
          animation && !reduced
            ? Math.min(1, (now - animation.start) / stepMs)
            : 1;
        const visual = animation
          ? {
              x: animation.from.x + (position.x - animation.from.x) * progress,
              y: animation.from.y + (position.y - animation.from.y) * progress,
              facing: position.facing,
            }
          : position;
        view = WorldArt.camera(layout, visual);
        WorldArt.draw(canvas, {
          layout,
          region: run.region,
          age: run.age,
          portrait: run.portrait,
          position: visual,
          camera: view,
          time: reduced ? 0 : now,
          walking: Boolean(animation) && !reduced,
        });
        lastDraw = now;
      }
      frame = requestAnimationFrame(frameUpdate);
    }
    function go(goal, interaction = null) {
      const steps = WorldGrid.path(layout, position, goal);
      if (!steps) return false;
      stop();
      route = steps;
      destination = interaction;
      // Long walks across town are taken at a jog.
      stepMs = steps.length > 8 ? hurryMs : walkMs;
      return true;
    }
    function goPlace(index) {
      const entry = layout.entries[index];
      return entry && go(entry, { type: 'place', index });
    }
    function goNpc(index) {
      const npc = layout.npcs[index];
      const options = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ].map(([dx, dy]) => ({ x: npc.x + dx, y: npc.y + dy }));
      const paths = options
        .map((goal) => ({
          goal,
          steps: WorldGrid.path(layout, position, goal),
        }))
        .filter((item) => item.steps !== null)
        .sort((a, b) => a.steps.length - b.steps.length);
      if (paths.length) go(paths[0].goal, { type: 'npc', index });
    }
    function tap(event) {
      const bounds = canvas.getBoundingClientRect();
      const x = Math.floor(
        (((event.clientX - bounds.left) / bounds.width) * view.w + view.x) /
          WorldArt.TILE
      );
      const y = Math.floor(
        (((event.clientY - bounds.top) / bounds.height) * view.h + view.y) /
          WorldArt.TILE
      );
      if (x === position.x && y === position.y) {
        inspect();
        return;
      }
      const building = layout.buildings.find(
        (b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h
      );
      if (building && Number.isInteger(building.place)) {
        goPlace(building.place);
        return;
      }
      const npc = layout.npcs.findIndex((n) => n.x === x && n.y === y);
      if (npc >= 0) {
        goNpc(npc);
        return;
      }
      const entrance = layout.entries.findIndex((e) => e.x === x && e.y === y);
      if (entrance >= 0) {
        goPlace(entrance);
        return;
      }
      if (!go({ x, y }))
        say('The way is blocked. Try a path or tap a building.');
    }
    function manual(direction) {
      if (!directions.includes(direction)) return;
      stop();
      const now = performance.now();
      if (animation && now - animation.start < stepMs - 15) return;
      move(direction, now);
    }
    function key(event) {
      const direction =
        keyDirections[event.key] || keyDirections[event.key.toLowerCase()];
      if (direction) {
        event.preventDefault();
        manual(direction);
        return true;
      }
      const nativeButton = event.target.closest?.('button,a,summary');
      if (
        event.key.toLowerCase() === 'e' ||
        (!nativeButton && ['Enter', ' '].includes(event.key))
      ) {
        event.preventDefault();
        if (!event.repeat) inspect();
        return true;
      }
      return false;
    }
    function hold(event) {
      const button = event.target.closest('[data-dir]');
      if (!button || !event.isPrimary || event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      manual(button.dataset.dir);
      held = button.dataset.dir;
      repeatAt = performance.now() + 270;
    }
    function release() {
      held = null;
    }
    pad.addEventListener('pointerdown', hold);
    pad.addEventListener('lostpointercapture', release);
    window.addEventListener('blur', release);
    canvas.addEventListener('click', tap);
    describe();
    frameUpdate(performance.now());
    return {
      goPlace,
      goNpc,
      manual,
      inspect,
      stop,
      key,
      position: () => ({ ...position }),
      dispose() {
        disposed = true;
        cancelAnimationFrame(frame);
        window.removeEventListener('blur', release);
        pad.removeEventListener('pointerdown', hold);
        pad.removeEventListener('lostpointercapture', release);
        canvas.removeEventListener('click', tap);
        stop();
      },
    };
  }
  return { mount };
})();
