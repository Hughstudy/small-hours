'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const game = vm.createContext({});
game.window = game;
for (const file of ['demography', 'wealth', 'stories', 'engine', 'free-life']) {
  vm.runInContext(fs.readFileSync(path.join(root, file + '.js'), 'utf8'), game);
}
const engine = vm.runInContext('LifeEngine', game);
const life = game.FreeLife;
const copy = (value) => JSON.parse(JSON.stringify(value));
const run = () => engine.createRun(42, 1);

// Previous milestone saves keep their characters, history, route and current age.
const legacy = run();
legacy.lifespan = 90;
for (let n = 0; n < 4; n++) {
  const chapter = engine.current(legacy);
  assert(
    engine.choose(
      legacy,
      chapter.choices.findIndex((c) => engine.canChoose(legacy, c))
    )
  );
}
const legacyFields = copy(legacy);
assert.equal(life.ensure(legacy), legacy);
assert.deepEqual(
  copy(
    Object.fromEntries(Object.entries(legacy).filter(([key]) => key !== 'free'))
  ),
  legacyFields
);
assert.equal(legacy.free.startedAge, legacy.age);
assert.equal(life.remaining(legacy), 4);
const initialized = copy(legacy);
life.ensure(legacy);
assert.deepEqual(copy(legacy), initialized);

// Every stage and landmark has agency. No work-for-pay choices before adulthood.
for (const age of [0, 1, 2, 3, 5, 6, 12, 13, 17, 18, 59, 60, 99, 100]) {
  const r = run();
  r.age = age;
  r.lifespan = 100;
  for (let place = 0; place < 4; place++) {
    const items = life.activities(r, place);
    assert(items.length >= 2);
    assert.equal(new Set(items.map((a) => a.id)).size, items.length);
    assert(items.every((a) => a.label && a.detail && a.outcome));
    assert(age >= 18 || items.every((a) => a.stat !== 'funds'));
    for (const item of items) {
      const trial = copy(r);
      assert(life.doActivity(trial, place, item.id));
      assert.equal(trial.age, age);
      assert.equal(life.remaining(trial), 3);
      assert.equal(trial.entries.at(-1).activityId, item.id);
    }
  }
  assert.equal(life.activities(r, -1).length, 0);
}

const r = run();
r.lifespan = 3;
life.ensure(r);
const before = copy(r);
assert(!life.doActivity(r, 0, 'nonexistent'));
assert(!life.doActivity(r, 2, 'rest'));
assert.deepEqual(copy(r), before);
const startingSkill = r.stats.skill;
assert(life.doActivity(r, 0, 'rest'));
assert(life.doActivity(r, 0, 'rest'));
assert.equal(r.free.interests.care, 2);
assert(life.advance(r)); // unused commitments may be discarded
assert.equal(r.age, 1);
assert.equal(life.remaining(r), 4);
assert(life.doActivity(r, 0, 'sounds'));
assert.equal(r.stats.skill, Math.min(12, startingSkill + 2));
assert.equal(r.free.rested, false);
for (let n = 0; n < 3; n++) assert(life.doActivity(r, 0, 'sounds'));
assert.equal(life.remaining(r), 0);
assert(!life.doActivity(r, 0, 'sounds'));
assert.equal(r.free.interests.nature, 4);
const loaded = copy(r);
life.ensure(loaded);
assert.equal(life.remaining(loaded), 0);
assert.equal(loaded.entries.length, 6);
assert(life.advance(loaded));
assert.equal(loaded.age, 2);
assert.equal(life.remaining(loaded), 4);

// With and without place filters, opportunities enforce age, town, interests,
// stat thresholds, prerequisite flags, lifetime acceptance and yearly dismissal.
const oppRun = run();
oppRun.age = 20;
oppRun.lifespan = 95;
oppRun.stats = { skill: 4, bonds: 3, funds: 3 };
const common = {
  region: oppRun.region,
  place: 2,
  minAge: 18,
  maxAge: 30,
  title: 'An open bench',
  actionLabel: 'Attend',
  outcome: 'You returned to the workshop.',
};
game.OpportunityBook = [
  {
    ...common,
    id: 'intro',
    requires: { skill: 4, funds: 3, bonds: 3, interests: { craft: 1 } },
    effects: {
      skill: 20,
      funds: -20,
      interest: 'craft',
      flag: 'introduced',
      route: 'repair',
    },
  },
  {
    ...common,
    id: 'followup',
    requires: { flags: ['introduced'] },
    effects: { bonds: 1 },
  },
  { ...common, id: 'other-town', region: 'unavailable', effects: {} },
  { ...common, id: 'later', minAge: 31, effects: {} },
];
assert.equal(life.opportunities(oppRun).length, 0);
assert(life.doActivity(oppRun, 2, 'practise-trade'));
assert.equal(life.opportunities(oppRun, 0).length, 0);
assert.equal(life.opportunities(oppRun, 2)[0].id, 'intro');
assert(life.dismiss(oppRun, 'intro'));
assert(!life.take(oppRun, 'intro'));
assert.equal(life.remaining(oppRun), 3);
assert(life.advance(oppRun));
assert(life.take(oppRun, 'intro'));
assert.equal(life.remaining(oppRun), 3);
assert.equal(oppRun.stats.skill, 12);
assert.equal(oppRun.stats.funds, 0);
assert.equal(oppRun.free.interests.craft, 2);
assert.equal(oppRun.route, 'repair');
assert(oppRun.free.flags.includes('introduced'));
assert(!life.take(oppRun, 'intro'));
assert.equal(oppRun.entries.at(-1).kind, 'opportunity');
assert.equal(oppRun.entries.at(-1).opportunityId, 'intro');
for (let i = 0; i < 3; i++) assert(life.doActivity(oppRun, 2, 'paid-shifts'));
assert.equal(life.remaining(oppRun), 0);
assert.equal(life.opportunities(oppRun, 2)[0].id, 'followup');
assert(!life.take(oppRun, 'followup'));
assert(life.advance(oppRun));
assert(life.take(oppRun, 'followup'));
assert.equal(oppRun.free.accepted.length, 2);
const oldFlags = copy(oppRun.free.flags);
life.ensure(oppRun);
assert.deepEqual(copy(oppRun.free.flags), oldFlags);

// Every seed can ignore all activities. Death is reached at the engine's
// original completed-year draw, including 0 and 100+, without overshooting.
for (let seed = 0; seed < 300; seed++) {
  const trial = engine.createRun(seed, 1);
  if (seed < 2) trial.lifespan = seed === 0 ? 0 : 100;
  const lifespan = trial.lifespan;
  for (let year = 0; year < lifespan; year++) {
    assert(life.advance(trial));
    assert.equal(trial.age, year + 1);
    assert.equal(trial.status, 'active');
  }
  assert(life.advance(trial));
  assert.equal(trial.age, lifespan);
  assert.equal(trial.status, 'complete');
  assert.equal(life.remaining(trial), 0);
  assert.equal(trial.entries.length, 0);
  assert(!life.advance(trial));
  assert(!life.doActivity(trial, 0, 'rest'));
  assert(!life.take(trial, 'intro'));
}
const abandoned = run();
abandoned.status = 'retired';
assert.equal(life.remaining(abandoned), 0);
assert(!life.advance(abandoned));

// Exercise the shipped data through normal age windows, visit filters, interest
// practice and flag grants. No progression rule depends on story order.
vm.runInContext(
  fs.readFileSync(path.join(root, 'opportunities.js'), 'utf8'),
  game
);
const sampler = run();
sampler.region = 'cn';
sampler.age = 6;
sampler.lifespan = 75;
assert(!life.take(sampler, 'cn-turning-stitches'));
assert(life.take(sampler, 'cn-first-stitch'));
assert.equal(sampler.free.interests.craft, 1);
assert(!life.take(sampler, 'cn-turning-stitches'));
const practice = life
  .activities(sampler, 2)
  .find((a) => a.interest === 'craft');
assert(life.doActivity(sampler, 2, practice.id));
assert(life.take(sampler, 'cn-turning-stitches'));
assert(!life.take(sampler, 'cn-turning-stitches'));

const seenOpportunities = new Set();
for (const region of engine.regions) {
  const townRun = run();
  townRun.region = region;
  townRun.lifespan = 100;
  let visits = 0;
  while (townRun.status === 'active') {
    while (life.remaining(townRun) > 0) {
      const item = life.opportunities(townRun)[0];
      if (item) {
        assert(
          life
            .opportunities(townRun, item.place)
            .some((local) => local.id === item.id)
        );
        assert(life.take(townRun, item.id));
        assert(!life.take(townRun, item.id));
        seenOpportunities.add(item.id);
      } else {
        const place = visits % 4;
        const options = life.activities(townRun, place);
        const selected = options[Math.floor(visits / 4) % options.length];
        assert(life.doActivity(townRun, place, selected.id));
        visits++;
      }
    }
    assert(life.advance(townRun));
  }
}
assert.deepEqual(
  [...seenOpportunities].sort(),
  Array.from(game.OpportunityBook, (o) => o.id).sort()
);

console.log(
  'Free-life checks passed: old saves, 14 milestone ages, four landmarks, yearly time, rest, ' +
    seenOpportunities.size +
    ' real-world opportunities and 300 lifetimes.'
);
