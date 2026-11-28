'use strict';

const assert = require('node:assert/strict');
require('../world-model.js');
const grid = globalThis.WorldGrid;
const vectors = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

for (const region of ['cn', 'in', 'eu', 'us']) {
  const world = grid.layout(region);
  const start = world.start;
  assert.equal(world.width, 26);
  assert.equal(world.height, 16);
  assert.equal(world.tiles.length, world.height);
  assert(world.tiles.every((row) => /^[.=~BT#f]{26}$/.test(row)));
  assert.equal(world.entries.length, 4);
  assert.equal(new Set(world.entries.map((p) => p.x + ',' + p.y)).size, 4);
  assert(world.tiles.some((row) => row.includes('~')));
  assert(world.tiles.some((row) => row.includes('B')));
  assert(grid.isWalkable(world, start.x, start.y));

  const [home] = world.entries;
  const homeDistance = Math.abs(home.x - start.x) + Math.abs(home.y - start.y);
  assert(homeDistance >= 1 && homeDistance <= 3, region + ' home spawn');
  assert.deepEqual(grid.path(world, start, start), []);
  assert.equal(grid.path(world, start, { x: -1, y: 0 }), null);

  function follow(route) {
    assert(Array.isArray(route));
    return route.reduce((p, direction) => {
      const next = grid.step(world, p, direction);
      assert.equal(Math.abs(next.x - p.x) + Math.abs(next.y - p.y), 1);
      return next;
    }, start);
  }

  for (const building of world.buildings) {
    assert(building.x >= 0 && building.x + building.w <= world.width);
    assert(building.y >= 0 && building.y + building.h <= world.height);
    for (let y = building.y; y < building.y + building.h; y++) {
      for (let x = building.x; x < building.x + building.w; x++)
        assert(!grid.isWalkable(world, x, y));
    }
    if (building.place === null) continue;
    const entry = world.entries[building.place];
    assert.deepEqual(entry, { x: building.door.x, y: building.door.y + 1 });
    assert.equal(grid.path(world, start, building.door), null);
    const atEntry = follow(grid.path(world, start, entry));
    assert.equal(atEntry.x, entry.x);
    assert.equal(atEntry.y, entry.y);
    assert.deepEqual(grid.nearby(world, atEntry), {
      type: 'place',
      index: building.place,
    });
    assert.deepEqual(grid.step(world, atEntry, 'up'), {
      ...entry,
      facing: 'up',
    });
  }

  let reachable = 0;
  const neighbours = new Set();
  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      if (!grid.isWalkable(world, x, y)) continue;
      const route = grid.path(world, start, { x, y });
      assert(route, region + ': disconnected ground at ' + x + ',' + y);
      reachable++;
      const target = grid.nearby(world, { x, y });
      if (target?.type === 'npc') neighbours.add(target.index);
      for (const [direction, [dx, dy]] of Object.entries(vectors)) {
        const next = grid.step(world, { x, y }, direction);
        assert.equal(next.facing, direction);
        if (!grid.isWalkable(world, x + dx, y + dy))
          assert.deepEqual(next, { x, y, facing: direction });
      }
    }
  }
  for (const [index, npc] of world.npcs.entries()) {
    assert(!grid.isWalkable(world, npc.x, npc.y));
    assert(neighbours.has(index), region + ': cannot reach ' + npc.name);
  }
  assert(reachable > 175);
  console.log(
    region +
      ': ' +
      reachable +
      ' reachable tiles, 4 landmarks, ' +
      neighbours.size +
      ' neighbours'
  );
}
