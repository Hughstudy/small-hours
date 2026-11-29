'use strict';

// The people of each life's town: a fresh, sensible cast, a town that lives
// and dies by the life table, scenes that play without dead ends, and whole
// lives played to the end with the town alongside.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const game = vm.createContext({ console, Math, JSON, Date });
game.window = game;
game.globalThis = game;
for (const file of ['demography', 'wealth', 'stories', 'research', 'engine', 'life-course', 'life-activities', 'opportunities', 'free-life', 'pixel-font', 'town-gen', 'pixel-art', 'townsfolk', 'storylets'])
  vm.runInContext(fs.readFileSync(path.join(root, file + '.js'), 'utf8'), game, { filename: file + '.js' });
const engine = vm.runInContext('LifeEngine', game);
const life = game.FreeLife;
const folk = game.Townsfolk;
const stories = game.Storylets;
const gen = game.TownGen;
const clean = (s, what) => assert(typeof s === 'string' && s && !/undefined|NaN|\{|\}|null/.test(s), what + ': ' + s);

// The deck and the festivals are well formed.
for (const def of stories.deck) {
  assert(def.id && def.text && def.options?.length, 'storylet ' + def.id);
  for (const o of def.options) assert(o.label && (o.outcome || o.pass || o.reunion), def.id + ': option ' + o.label);
}
for (const region of engine.regions) {
  const fests = stories.festivals.filter((f) => f.region === region);
  assert.equal(fests.length, 3, region + ' has three festivals');
  assert.equal(new Set(fests.map((f) => f.season)).size, 3, 'in three different seasons');
}

// A new cast for each life.
for (const region of engine.regions) {
  for (let n = 0; n < 25; n++) {
    const run = engine.createRun((n * 7919 + 13) >>> 0, 1);
    run.region = region;
    life.ensure(run);
    const cast = folk.ensure(run);
    const twin = JSON.parse(JSON.stringify(cast));
    delete run.folk;
    assert.deepEqual(JSON.parse(JSON.stringify(folk.ensure(run))), twin, 'the same seed draws the same cast');
    const people = run.folk.people;
    assert(people.some((p) => p.role === 'mother' || p.role === 'father'), 'a parent');
    assert(people.filter((p) => p.role === 'peer').length >= 3, 'children of your age');
    assert(people.filter((p) => p.age >= 62).length >= 3, 'elders');
    const places = game.LifeCourse.places(region);
    for (const place of places.slice(1))
      assert.equal(people.filter((p) => p.host === place.index).length, 1, region + ': one host at ' + place.kind);
    for (const p of people) {
      clean(folk.display(run, p), 'name');
      clean(p.hook, 'hook');
      assert(p.traits.length >= 1 && p.traits.length <= 2);
      assert(p.age >= 0 && p.age < 105);
    }
    // People stand on open ground inside every map.
    const world = gen.world(region, run.seed);
    for (const mapId of Object.keys(world.maps))
      for (const season of [0, 1, 2, 3]) {
        const actors = folk.actors(run, world, mapId, season);
        const spots = new Set();
        for (const a of actors) {
          const map = world.maps[mapId];
          assert(gen.open(map, a.x, a.y), mapId + ': someone stands in a wall');
          assert(!gen.warpAt(map, a.x, a.y), mapId + ': someone blocks a door');
          assert(!spots.has(a.x + ',' + a.y), mapId + ': two people on one tile');
          spots.add(a.x + ',' + a.y);
        }
        if (mapId.startsWith('place:') && mapId !== 'place:0') assert(actors.some((a) => a.host === Number(mapId.slice(6))), mapId + ' has its host');
      }
  }
}

// Whole lives, with the town ageing beside them.
async function play(seed) {
  const run = engine.createRun(seed, 1);
  life.ensure(run);
  folk.ensure(run);
  const world = gen.world(run.region, run.seed);
  let r = seed >>> 0;
  const random = () => ((r = (Math.imul(r, 1103515245) + 12345) >>> 0) / 4294967296);
  const api = {
    say: async (lines) => [].concat(lines).forEach((l) => clean(l, 'scene text')),
    choose: async (q, options) => {
      const open = options.map((o, i) => [o, i]).filter(([o]) => !o.disabled);
      assert(open.length, 'a scene with no open option');
      return open[Math.floor(random() * open.length)][1];
    },
    toast() {},
    fx() {},
    save() {},
  };
  let scenes = 0;
  for (let year = 0; year < 110 && run.status === 'active'; year++) {
    const season = Math.floor(random() * 4);
    for (const mapId of ['town', 'place:0', 'place:' + Math.floor(random() * 12)]) {
      for (const a of folk.actors(run, world, mapId, season).slice(0, 4)) {
        const scene = stories.find(run, a.id, mapId, season);
        if (scene) {
          await stories.play(run, scene, a.id, api);
          scenes++;
        } else {
          const said = folk.talk(run, a.id, { season, map: mapId });
          said.lines.forEach((l) => clean(l, 'small talk'));
        }
      }
    }
    for (let k = 0; k < 2 && life.remaining(run); k++) {
      const place = Math.floor(random() * 12);
      const acts = life.activities(run, place).filter((a) => !a.locked);
      if (acts.length) life.doActivity(run, place, acts[Math.floor(random() * acts.length)].id);
    }
    for (let i = 0; i < 12 && life.pending(run); i++) {
      const d = life.pending(run);
      const open = d.options.filter((o) => !o.locked);
      assert(life.decide(run, open[Math.floor(random() * open.length)].id));
    }
    const age = run.age;
    assert(life.advance(run));
    if (run.status !== 'active') break;
    assert.equal(run.age, age + 1);
    const news = folk.yearly(run);
    news.forEach((n) => clean(n, 'news'));
    for (const scene of stories.yearStart(run)) {
      await stories.play(run, scene, scene.who, api);
      scenes++;
    }
    const living = run.folk.people.filter((p) => p.status === 'here').length;
    assert(living <= 52, 'the town stays a small town: ' + living);
    assert(run.folk.keepsakes.length <= 12);
  }
  assert.equal(run.status, 'complete', 'every life reaches its end');
  folk.epitaph(run).forEach((l) => clean(l, 'epitaph'));
  folk.known(run).forEach((p) => {
    clean(p.name, 'known name');
    p.memories.forEach((m) => clean(m, 'memory'));
  });
  JSON.parse(JSON.stringify(run));
  return { run, scenes };
}

(async () => {
  let lives = 0, scenes = 0, deaths = 0, partners = 0, friends = 0;
  for (let n = 1; n <= 48; n++) {
    const out = await play((n * 104729) >>> 0);
    lives++;
    scenes += out.scenes;
    deaths += out.run.folk.people.filter((p) => p.status === 'gone').length;
    if (out.run.life.partner?.npc) partners++;
    if (out.run.folk.roles.bestfriend) friends++;
  }
  assert(scenes > lives * 5, 'scenes come up often enough');
  assert(deaths > lives * 5, 'the town ages and loses people');
  assert(friends > lives * 0.5, 'most lives find a best friend');
  console.log(lives + ' lives with their towns, ' + scenes + ' scenes, ' + deaths + ' townsfolk died, ' + friends + ' best friends, ' + partners + ' partners from town');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
