'use strict';

// Every generated town must be playable: twelve places with doors on a road,
// all ground connected, rooms that lead back out, and the same town for the
// same seed.
const assert = require('node:assert/strict');
require('../town-gen.js');
require('../life-course.js');
const gen = globalThis.TownGen;
const course = globalThis.LifeCourse;
const dirs = gen.dirs;

assert.deepEqual(gen.landmarks, course.kinds, 'place order matches the life course');

function follow(map, start, route) {
  return route.reduce((at, dir) => {
    const [dx, dy] = dirs[dir];
    const next = { x: at.x + dx, y: at.y + dy };
    assert(gen.open(map, next.x, next.y), 'a route steps onto blocked ground at ' + next.x + ',' + next.y);
    return next;
  }, start);
}
function flood(map, start) {
  const seen = new Set([start.y * map.w + start.x]);
  const queue = [start];
  while (queue.length) {
    const { x, y } = queue.shift();
    for (const [dx, dy] of Object.values(dirs)) {
      const nx = x + dx, ny = y + dy;
      if (!gen.open(map, nx, ny) || seen.has(ny * map.w + nx)) continue;
      seen.add(ny * map.w + nx);
      queue.push({ x: nx, y: ny });
    }
  }
  return seen;
}

const layouts = new Set();
let towns = 0;
for (const region of ['cn', 'in', 'eu', 'us']) {
  for (let n = 0; n < 60; n++) {
    const seed = (n * 2654435761 + 17) >>> 0;
    const world = gen.build(region, seed);
    const again = gen.build(region, seed);
    assert.deepEqual(again.maps.town.tiles, world.maps.town.tiles, 'the same seed builds the same town');
    const town = world.maps.town;
    layouts.add(town.tiles.join(''));
    assert.equal(town.w, gen.W);
    assert.equal(town.h, gen.H);
    assert.equal(world.places.length, 12);
    assert(world.houses.length >= 1, region + ' has houses for townsfolk');

    // Places: one building each, a door on a road, and a way in from home.
    const start = { x: world.start.x, y: world.start.y };
    assert(gen.open(town, start.x, start.y), 'the start is open ground');
    assert.deepEqual(start, world.places[0].entry, 'a life starts at the home door');
    const reach = flood(town, start);
    for (const [i, place] of world.places.entries()) {
      assert.equal(place.kind, course.kinds[i]);
      const b = place.building;
      assert.equal(b.place, i);
      assert.equal(b.door.y, b.y + b.h - 1, 'doors are on the front wall');
      assert(gen.open(town, b.door.x, b.door.y), 'a door can be walked into');
      const warp = gen.warpAt(town, b.door.x, b.door.y);
      assert(warp && warp.kind === 'door' && warp.place === i);
      assert.equal(warp.to.map, 'place:' + i);
      assert.deepEqual(place.entry, { x: b.door.x, y: b.door.y + 1 });
      assert.equal(gen.tileAt(town, place.entry.x, place.entry.y), 'r', 'every door opens onto a road');
      assert(reach.has(place.entry.y * town.w + place.entry.x), region + ' ' + place.kind + ' is reachable');
      const route = gen.path(town, start, place.entry);
      assert(route, 'a route to ' + place.kind);
      assert.deepEqual(follow(town, start, route), place.entry);

      // The room behind the door.
      const room = world.maps['place:' + i];
      assert(room, 'a room for ' + place.kind);
      const mat = room.warps.find((w) => w.kind === 'mat');
      assert(mat, place.kind + ' has a doormat');
      assert.equal(mat.y, room.h - 1, 'the doormat is on the bottom row');
      assert.deepEqual({ x: mat.to.x, y: mat.to.y }, place.entry, 'the doormat leads back to the door');
      assert.equal(warp.to.x, mat.x);
      assert.equal(warp.to.y, mat.y);
      const inside = flood(room, mat);
      if (place.kind !== 'home') {
        assert(room.host, place.kind + ' has a host spot');
        const nearHost = Object.values(dirs).some(([dx, dy]) => {
          const x = room.host.x + dx, y = room.host.y + dy;
          const counter = gen.thingAt(room, x, y)?.type === 'counter';
          if (counter) return [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([ex, ey]) => inside.has((y + ey) * room.w + x + ex));
          return inside.has(y * room.w + x);
        });
        assert(nearHost, region + ' ' + place.kind + ': the host can be reached');
      } else {
        assert(room.things.some((t) => t.type === 'bed'), 'home has a bed to end the year');
      }
      for (const s of room.spots) assert(inside.has(s.y * room.w + s.x), place.kind + ': a visitor spot is reachable');
    }
    // Houses lead to their own rooms and back.
    for (const h of world.houses) {
      const warp = gen.warpAt(town, h.building.door.x, h.building.door.y);
      assert(warp && warp.house === h.index);
      const room = world.maps['house:' + h.index];
      assert(room && room.warps.some((w) => w.kind === 'mat' && w.to.x === h.entry.x && w.to.y === h.entry.y));
    }
    // Buildings never overlap and are solid apart from their doors.
    for (const [i, a] of town.buildings.entries()) {
      for (const b of town.buildings.slice(i + 1))
        assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, region + ': buildings overlap');
      for (let y = a.y; y < a.y + a.h; y++)
        for (let x = a.x; x < a.x + a.w; x++)
          if (!(x === a.door.x && y === a.door.y)) assert(!gen.open(town, x, y), 'building walls are solid');
    }
    // All open ground is connected to home.
    for (let y = 0; y < town.h; y++)
      for (let x = 0; x < town.w; x++)
        if (gen.open(town, x, y)) assert(reach.has(y * town.w + x), region + ': cut-off ground at ' + x + ',' + y);
    assert(reach.size > 500, region + ' has room to walk');
    towns++;
  }
}
assert(layouts.size > towns * 0.9, 'different seeds make different towns');
console.log(towns + ' generated towns checked, ' + layouts.size + ' distinct layouts');
