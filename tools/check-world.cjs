'use strict';

const assert = require('node:assert/strict');
require('../world-model.js');
require('../life-course.js');
const grid = globalThis.WorldGrid;
const course = globalThis.LifeCourse;
const vectors = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// The walkable town and the life-course data must agree on what each place is.
assert.deepEqual(grid.landmarks, course.kinds);

for (const region of ['cn', 'in', 'eu', 'us']) {
  const world = grid.layout(region);
  const start = world.start;
  assert.equal(grid.layout(region), world, 'layouts are built once');
  assert.equal(world.width, 42);
  assert.equal(world.height, 26);
  assert.equal(world.tiles.length, world.height);
  assert(world.tiles.every((row) => /^[.=~BT#f]{42}$/.test(row)));
  assert.equal(world.entries.length, 12);
  assert.equal(new Set(world.entries.map((p) => p.x + ',' + p.y)).size, 12);
  assert(world.tiles.some((row) => row.includes('~')));
  assert(world.tiles.some((row) => row.includes('B')));
  assert(grid.isWalkable(world, start.x, start.y));

  const places = course.places(region);
  assert.equal(places.length, 12);
  for (const place of places) {
    const building = world.buildings.find((b) => b.place === place.index);
    assert(building, region + ' has no ' + place.kind);
    assert.equal(building.kind, place.kind);
    assert(place.name && place.blurb);
  }
  assert.equal(
    world.buildings.filter((b) => b.place !== null).length,
    12,
    region + ' has one building for each place'
  );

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

  for (const [i, a] of world.buildings.entries()) {
    assert(a.x >= 0 && a.x + a.w <= world.width);
    assert(a.y >= 0 && a.y + a.h <= world.height);
    for (const b of world.buildings.slice(i + 1))
      assert(
        a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y,
        region + ': ' + a.kind + ' overlaps ' + b.kind
      );
    for (let y = a.y; y < a.y + a.h; y++) {
      for (let x = a.x; x < a.x + a.w; x++)
        assert(!grid.isWalkable(world, x, y));
    }
    if (a.place === null) continue;
    const entry = world.entries[a.place];
    assert.deepEqual(entry, { x: a.door.x, y: a.door.y + 1 });
    assert.equal(grid.path(world, start, a.door), null);
    const atEntry = follow(grid.path(world, start, entry));
    assert.equal(atEntry.x, entry.x);
    assert.equal(atEntry.y, entry.y);
    assert.deepEqual(grid.nearby(world, atEntry), {
      type: 'place',
      index: a.place,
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
  assert(world.npcs.length >= 6);
  for (const [index, npc] of world.npcs.entries()) {
    assert(!grid.isWalkable(world, npc.x, npc.y));
    assert(npc.name && npc.line);
    assert(
      !world.entries.some((e) => e.x === npc.x && e.y === npc.y),
      region + ': ' + npc.name + ' blocks a doorway'
    );
    assert(neighbours.has(index), region + ': cannot reach ' + npc.name);
  }
  assert(reachable > 600);
  console.log(
    region +
      ': ' +
      reachable +
      ' reachable tiles, 12 places, ' +
      neighbours.size +
      ' neighbours'
  );
}
