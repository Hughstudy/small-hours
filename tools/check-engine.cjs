const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const context = { console };
context.window = context;
vm.createContext(context);
for (const file of ['stories', 'demography', 'wealth', 'engine']) {
  vm.runInContext(
    fs.readFileSync(path.join(root, file + '.js'), 'utf8'),
    context
  );
}
vm.runInContext(
  'Object.assign(globalThis,{LifeEngine,TOWNS,DEMOGRAPHY})',
  context
);
const { LifeEngine: E, DEMOGRAPHY: D, TOWNS: T, WEALTH: W } = context;
let simulations = 0,
  completed = 0,
  seenLocked = 0,
  seenContacts = 0,
  earlyEndings = 0,
  oldestEndings = 0;
const census = {},
  ranks = {},
  stories = new Set(),
  routes = new Set(),
  seenBranches = new Set();
for (const id of E.regions) {
  const d = D[id];
  assert.equal(d.ages.length, d.survivors.length);
  assert.equal(d.ages[0], 0);
  assert.equal(d.survivors[0], 100000);
  assert.equal(d.ages.at(-1), 100);
  assert(d.ages.every((x, i, a) => i === 0 || x > a[i - 1]));
  assert(d.survivors.every((x, i, a) => i === 0 || x <= a[i - 1]));
  assert.equal(
    W[id].bands.reduce((s, b) => s + b.probability, 0),
    1
  );
  census[id] = 0;
  ranks[id] = [0, 0, 0];
  for (const c of T[id].chapters) {
    assert(c.choices.length >= 2);
    assert(T[id].places[c.place]);
    stories.add(id + c.title);
  }
}
assert.equal(stories.size, 36);
for (let seed = 0; seed < 100000; seed++) {
  const r = E.createRun(seed, 1);
  ++simulations;
  census[r.region]++;
  assert(r.lifespan >= 0 && r.lifespan <= 100);
  ranks[r.region][
    W[r.region].bands.findIndex((b) => b.label === r.wealth.label)
  ]++;
  if (seed >= 12000) continue;
  assert.equal(JSON.stringify(r), JSON.stringify(E.createRun(seed, 1)));
  const rand = E.generator(seed + 9789);
  while (r.status === 'active') {
    const ch = E.current(r);
    assert(ch.age <= r.lifespan);
    assert(ch.choices.every((c) => !c.onlyRoute || c.onlyRoute === r.route));
    const choices = ch.choices
      .map((c, i) => (E.canChoose(r, c) ? i : -1))
      .filter((i) => i >= 0);
    assert(choices.length >= 2);
    const locked = ch.choices.findIndex((c) => !E.canChoose(r, c));
    if (locked >= 0) {
      seenLocked++;
      assert(!E.choose(r, locked));
    }
    if (
      ch.choices.some(
        (c) =>
          c.minFunds &&
          r.stats.funds < c.minFunds &&
          r.stats.bonds >= 6 &&
          E.canChoose(r, c)
      )
    )
      seenContacts++;
    const choice = choices[Math.floor(rand() * choices.length)];
    if (ch.choices[choice].onlyRoute)
      seenBranches.add(r.region + ch.choices[choice].onlyRoute);
    assert(E.choose(r, choice));
    assert(
      Object.values(r.stats).every(
        (v) => Number.isInteger(v) && v >= 0 && v <= 12
      )
    );
    if (r.route) routes.add(r.region + r.route);
    assert(r.step <= 12);
  }
  if (r.lifespan < 6) {
    earlyEndings++;
    assert.equal(r.entries.length, 1);
  }
  if (r.lifespan === 100) {
    oldestEndings++;
    assert(r.entries.some((e) => e.age === 88));
  }
  assert.equal(r.status, 'complete');
  assert.equal(r.age, r.lifespan);
  assert(!E.choose(r, 0));
  completed++;
}
for (const key of E.regions) {
  const expected =
    D[key].births / Object.values(D).reduce((n, d) => n + d.births, 0);
  assert(Math.abs(census[key] / simulations - expected) < 0.005);
  ranks[key].forEach((n, i) =>
    assert(Math.abs(n / census[key] - W[key].bands[i].probability) < 0.018)
  );
}
assert(earlyEndings > 10 && oldestEndings > 0);
assert.equal(routes.size, 12);
assert.equal(seenBranches.size, 12);
assert(seenLocked > 20);
assert(seenContacts > 20);
console.log(
  JSON.stringify(
    {
      simulations,
      completed,
      earlyEndings,
      oldestEndings,
      census,
      regionalWealthBandDraws: ranks,
      allCareerRoutes: routes.size,
      personalisedWorkChoices: seenBranches.size,
      lockedEvents: seenLocked,
      supportNetworkAccess: seenContacts,
    },
    null,
    2
  )
);
