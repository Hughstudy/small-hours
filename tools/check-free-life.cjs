'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const game = vm.createContext({});
game.window = game;
for (const file of [
  'demography',
  'wealth',
  'stories',
  'engine',
  'life-course',
  'life-activities',
  'free-life',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, file + '.js'), 'utf8'), game, {
    filename: file + '.js',
  });
}
const engine = vm.runInContext('LifeEngine', game);
const life = game.FreeLife;
const course = game.LifeCourse;
const data = game.LifeData;
const copy = (value) => JSON.parse(JSON.stringify(value));
const regions = engine.regions;

function fresh(region, seed = 42) {
  const run = engine.createRun(seed, 1);
  if (region) run.region = region;
  run.lifespan = 100;
  life.ensure(run);
  return run;
}
function setAge(run, age) {
  run.age = age;
  return life.ensure(run);
}
function placeOf(run, kind) {
  return life.places(run).find((place) => place.kind === kind).index;
}
// Settle whatever the new year asks, taking the first choice that is open.
function resolve(run, choose = (open) => open[0]) {
  const seen = [];
  for (let guard = 0; guard < 12; guard++) {
    const decision = life.pending(run);
    if (!decision) return seen;
    const open = decision.options.filter((option) => !option.locked);
    assert(open.length, 'a decision with no open option: ' + decision.title);
    seen.push(decision);
    assert(life.decide(run, choose(open, decision).id));
  }
  assert.fail('decisions never settled');
}
function year(run, choose) {
  resolve(run, choose);
  assert(life.advance(run), 'advance failed at ' + run.age);
}
function checkState(run) {
  const L = run.life;
  for (const attr of course.attrs)
    assert(
      Number.isInteger(L.attrs[attr]) && L.attrs[attr] >= 0 && L.attrs[attr] <= 100,
      attr + ' out of range: ' + L.attrs[attr]
    );
  assert(Number.isInteger(L.money) && L.money >= 0, 'money ' + L.money);
  assert(Number.isInteger(L.debt) && L.debt >= 0, 'debt ' + L.debt);
  const fixed = life.fixed(run).reduce((n, item) => n + item.slots, 0);
  assert(fixed <= life.commitments);
  assert(life.remaining(run) >= 0 && life.remaining(run) <= life.commitments - fixed);
}

// ---- The data agrees with itself -------------------------------------------
for (const region of regions) {
  const reg = course.region(region);
  const creds = new Set(
    reg.programmes.map((p) => p.grants?.cred).filter(Boolean)
  );
  assert.equal(course.places(region).length, 12);
  assert.deepEqual(
    course.places(region).map((place) => place.kind),
    course.kinds
  );
  assert.equal(reg.programmes.filter((p) => Number.isInteger(p.auto)).length, 1);
  for (const p of reg.programmes) {
    assert(p.name && p.years >= 1 && [1, 2].includes(p.load), p.id);
    assert(course.kinds.includes(p.place), p.id + ' place');
    for (const cred of p.from || []) assert(creds.has(cred), p.id + ' from ' + cred);
    if (p.next) assert(course.programme(region, p.next), p.id + ' next');
    if (p.exam) assert(reg.exams[p.exam], p.id + ' exam');
    for (const exam of Object.keys(p.needs?.exam || {}))
      assert(reg.exams[exam], p.id + ' needs ' + exam);
    for (const field of p.fields || (p.field ? [p.field] : []))
      assert(course.fields[field], p.id + ' field ' + field);
    if (!p.compulsory) assert(p.role, p.id + ' role');
    if (p.grants?.trade || p.grants?.degree)
      assert(p.fields || p.field, p.id + ' grants a field');
  }
  for (const exam of Object.values(reg.exams))
    for (const p of [0, 35, 62, 100]) assert(exam.name && exam.show(p));
  assert(reg.legal.work <= reg.legal.heavy && reg.legal.heavy === 18);
  assert(reg.legal.leave <= 18 && reg.legal.marriage >= 18);
  assert(reg.course.every(([age, text], i, all) => text && (!i || age > all[i - 1][0])));
}
for (const job of course.jobs) {
  assert(course.kinds.includes(job.place), job.id);
  assert(course.attrs.includes(job.key), job.id);
  for (const level of job.levels) {
    for (const region of regions) assert(level.title[region], job.id);
    assert(level.pay > 0);
  }
  assert(job.levels.every((level, i, all) => !i || level.pay > all[i - 1].pay));
}
const activityIds = new Set();
for (const item of [...data.activities, data.rest]) {
  assert(!activityIds.has(item.id), 'duplicate activity ' + item.id);
  activityIds.add(item.id);
  assert(course.kinds.includes(item.kind), item.id);
  assert(item.min <= item.max);
  for (const region of regions) {
    const words = item.local?.[region] || [item.label, item.detail, item.outcome];
    assert(words.every(Boolean), item.id + ' text for ' + region);
  }
  for (const attr of Object.keys(item.fx || {})) assert(course.attrs.includes(attr));
  if (item.earn) assert(item.min >= 13, item.id + ' pays a child');
}
for (const event of data.events) {
  assert(event.title && event.body && event.options.length >= 2, event.id);
  assert(
    event.options.some((option) => !option.cost && !option.care),
    event.id + ' needs a choice that costs nothing'
  );
  for (const option of event.options) {
    if (option.check) assert(option.pass?.outcome && option.fail?.outcome, event.id);
    else assert(option.outcome, event.id + ' ' + option.id);
  }
}
assert.equal(course.money('in', 118), '₹2,95,000');
assert.equal(course.money('us', -4), '−$1,800');
assert.equal(course.money('eu', 100), '€35,000');

// ---- Earlier saves keep their history and pick up a school record ----------
const legacy = engine.createRun(42, 1);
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
    Object.fromEntries(
      Object.entries(legacy).filter(([key]) => key !== 'free' && key !== 'life')
    )
  ),
  legacyFields
);
assert.equal(legacy.free.startedAge, legacy.age);
assert.equal(legacy.life.v, 2);
assert.equal(legacy.life.edu.programme, null);
assert(legacy.life.edu.level >= 2, 'an adult from an old save finished school');
assert.equal(legacy.life.report, null);
checkState(legacy);
const initialized = copy(legacy);
life.ensure(legacy);
assert.deepEqual(copy(legacy), initialized);
for (const region of regions) {
  const pupil = engine.createRun(7, 1);
  pupil.region = region;
  pupil.age = 9;
  pupil.lifespan = 80;
  pupil.entries.push({ age: 6, title: 'Old entry', label: 'Old', outcome: 'Kept.' });
  life.ensure(pupil);
  const school = course.region(region).programmes.find((p) => p.auto === 6);
  const current = course.programme(region, pupil.life.edu.programme);
  assert(current && current.compulsory, region + ' nine-year-old is in school');
  assert(pupil.life.edu.done.includes(school.id) || current.id === school.id);
  assert.equal(life.remaining(pupil), 2);
}

// ---- Age decides which doors open ------------------------------------------
const firstCrossroads = {};
for (const region of regions) {
  const reg = course.region(region);
  const school = reg.programmes.find((p) => Number.isInteger(p.auto));
  const run = fresh(region);
  assert(run.life.report?.born, 'a new life opens with its birth');
  const baby = Object.fromEntries(life.places(run).map((p) => [p.kind, p]));
  for (const kind of ['school', 'work', 'office', 'college'])
    assert(!baby[kind].open && baby[kind].lock, region + ' newborn at ' + kind);
  for (const kind of ['home', 'community', 'market', 'clinic', 'park'])
    assert(baby[kind].open, region + ' newborn kept out of ' + kind);
  assert.equal(life.activities(run, baby.school.index).length, 0);
  assert(!life.doActivity(run, baby.school.index, 'shapes'));
  assert.equal(life.remaining(run), 2);

  while (run.status === 'active' && run.age <= 99) {
    const age = run.age;
    const decisions = resolve(run);
    for (const decision of decisions)
      if (decision.kind === 'crossroads') firstCrossroads[region] ??= age;
    checkState(run);
    const places = life.places(run);
    let paidJob = false;
    for (const place of places) {
      assert.equal(place.open, age >= course.opens(region, place.kind));
      const items = life.activities(run, place.index);
      if (!place.open) {
        assert.equal(items.length, 0);
        assert.equal(life.jobs(run, place.index).length, 0);
        continue;
      }
      assert(items.length >= 1, region + ' nothing to do at ' + place.name + ' aged ' + age);
      assert.equal(new Set(items.map((a) => a.id)).size, items.length);
      assert(items.every((a) => a.label && a.detail && a.outcome));
      const jobs = life.jobs(run, place.index);
      if (age < reg.legal.work) {
        assert(
          items.every((a) => !a.earn || a.locked),
          region + ' paid activity open at ' + age
        );
        assert(jobs.every((job) => job.locked), region + ' job open at ' + age);
      }
      if (age < 18)
        assert(
          jobs.every((job) => job.locked || job.level === 0),
          region + ' senior post offered to a minor'
        );
      if (jobs.some((job) => !job.locked)) paidJob = true;
      if (age >= reg.legal.pension)
        assert(
          jobs.every((job) => job.locked || job.own || job.partOnly),
          region + ' full-time post offered to a pensioner aged ' + age
        );
      if (age >= course.working.lastHire)
        assert(jobs.every((job) => job.locked), region + ' new post offered at ' + age);
      if (age < reg.legal.leave) assert.equal(life.study(run, place.index).length, 0);
    }
    if (age >= 18 && age < reg.legal.pension)
      assert(paidJob, region + ' no job open to an adult aged ' + age);
    if (age >= reg.legal.pension) {
      assert(run.life.retired, region + ' nobody without work stays unretired at ' + age);
      assert(run.life.pension >= reg.basicPension);
    }
    const fixed = life.fixed(run);
    if (age < 3)
      assert(fixed.some((item) => item.kind === 'care' && item.slots === 2));
    if (age >= reg.kinder.from && age < school.auto)
      assert(fixed.some((item) => item.kind === 'school' && item.slots === 1));
    if (age >= school.auto && age < reg.legal.leave) {
      const p = course.programme(region, run.life.edu.programme);
      assert(p && p.compulsory, region + ' child out of school at ' + age);
      assert(fixed.some((item) => item.kind === 'school' && item.slots === 2));
      assert.equal(life.remaining(run), 2);
    }
    if (age < school.auto) assert.equal(run.life.edu.programme, null);
    assert(life.role(run));
    assert(life.course(run).ahead.every((item) => item.age > age));
    assert(life.advance(run));
  }
}
assert.deepEqual(firstCrossroads, { cn: 15, in: 14, eu: 10, us: 14 });

// ---- Time is limited, and some things cost money ----------------------------
const pupil = fresh('cn');
while (pupil.age < 8) year(pupil);
resolve(pupil);
const homeIndex = placeOf(pupil, 'home');
const mallIndex = placeOf(pupil, 'mall');
assert.equal(life.remaining(pupil), 2);
const before = copy(pupil);
assert(!life.doActivity(pupil, homeIndex, 'nonexistent'));
assert(!life.doActivity(pupil, mallIndex, 'rest'));
assert.deepEqual(copy(pupil), before);
pupil.life.money = 0;
const tutoring = life.activities(pupil, mallIndex).find((a) => a.id === 'tutoring');
assert(tutoring.locked && tutoring.cost > 0);
assert(!life.doActivity(pupil, mallIndex, 'tutoring'));
pupil.life.money = 40;
const smartsBefore = pupil.life.attrs.smarts;
assert(life.doActivity(pupil, mallIndex, 'tutoring'));
assert.equal(pupil.life.money, 40 - tutoring.cost);
assert(pupil.life.attrs.smarts > smartsBefore);
assert.equal(pupil.life.edu.effort, 2);
assert.deepEqual(copy(life.lastChange(pupil).fx), copy(tutoring.gain));
assert(life.doActivity(pupil, homeIndex, 'rest'));
assert.equal(life.remaining(pupil), 0);
assert(!life.doActivity(pupil, homeIndex, 'rest'));
assert.equal(pupil.free.interests.learning, 1);
assert.equal(pupil.entries.at(-1).activityId, 'rest');
const reloaded = copy(pupil);
life.ensure(reloaded);
assert.equal(life.remaining(reloaded), 0);
const socialBefore = pupil.life.attrs.social;
assert.equal(life.chat(pupil).social, 1);
assert.equal(life.chat(pupil), null, 'one chat a year counts');
assert.equal(pupil.life.attrs.social, socialBefore + 1);
assert.equal(life.remaining(pupil), 0, 'talking takes no time');
year(pupil);
assert.equal(pupil.age, 9);
assert(life.chat(pupil));
assert.equal(life.remaining(pupil), 2);
assert(life.report(pupil).notes.length >= 1);

// ---- Ability and effort decide what an exam opens ---------------------------
function sitZhongkao(smarts, effort) {
  const run = fresh('cn', 11);
  while (run.age < 14) year(run);
  resolve(run);
  assert.equal(run.life.edu.programme, 'cn-junior');
  run.life.attrs.smarts = smarts;
  run.life.edu.effort = effort;
  assert(life.advance(run));
  return run;
}
const strong = sitZhongkao(85, 6);
const weak = sitZhongkao(25, 0);
assert(strong.life.edu.scores.zhongkao >= weak.life.edu.scores.zhongkao + 30);
const open = life.pending(strong);
const shut = life.pending(weak);
assert.equal(open.kind, 'crossroads');
assert(open.result.includes('Zhongkao'));
assert.equal(open.options.find((o) => o.id === 'study:cn-senior').locked, null);
assert.match(shut.options.find((o) => o.id === 'study:cn-senior').locked, /Zhongkao/);
assert.equal(shut.options.find((o) => o.id === 'study:cn-voc').locked, null);
assert(life.decide(weak, 'study:cn-voc'));
assert.equal(life.pending(weak).kind, 'field');
assert(life.decide(weak, 'field:tech'));
assert.equal(weak.life.edu.programme, 'cn-voc');
assert.equal(weak.life.edu.field, 'tech');
assert(!life.advance(strong), 'a crossroads has to be settled first');
assert(
  life.activities(strong, placeOf(strong, 'home')).every((a) => a.locked),
  'free time waits for the crossroads'
);
assert(!life.doActivity(strong, placeOf(strong, 'home'), 'rest'));
assert(life.decide(strong, 'study:cn-senior'));
assert.equal(strong.entries.at(-1).kind, 'milestone');
while (weak.life.edu.programme === 'cn-voc') year(weak, (options) => options.at(-1));
assert.equal(weak.life.edu.trade, 'tech');
assert.equal(weak.life.edu.level, 3);

// ---- Qualifications and ability decide which jobs will have you -------------
const worker = fresh('eu', 5);
setAge(worker, 25);
worker.life.edu.level = 2;
worker.life.attrs = { health: 70, smarts: 60, skill: 30, social: 40, mood: 60 };
const officeIndex = placeOf(worker, 'office');
const yardIndex = placeOf(worker, 'work');
let desk = life.jobs(worker, officeIndex).find((job) => job.id === 'office');
assert.match(desk.locked, /upper-secondary/);
assert(!life.takeJob(worker, officeIndex, 'office'));
assert.equal(life.jobs(worker, yardIndex).find((job) => job.id === 'yard').level, 0);
worker.life.edu.trade = 'tech';
assert.equal(life.jobs(worker, yardIndex).find((job) => job.id === 'yard').level, 1);
worker.life.edu.level = 5;
worker.life.edu.degree = 'tech';
desk = life.jobs(worker, officeIndex).find((job) => job.id === 'office');
assert.equal(desk.level, 1);
assert.match(desk.next.gaps.join(' '), /work experience|Intelligence/);
worker.life.attrs.smarts = 50;
assert.equal(life.jobs(worker, officeIndex).find((job) => job.id === 'office').level, 0);
worker.life.attrs.smarts = 78;
worker.life.attrs.social = 60;
worker.life.money = 50;
assert(life.takeJob(worker, officeIndex, 'office'));
assert.equal(worker.life.job.level, 1);
assert.equal(life.remaining(worker), 2);
assert(!life.takeJob(worker, officeIndex, 'office'), 'already held');
assert(life.activities(worker, officeIndex).some((a) => a.id === 'overtime'));
year(worker);
assert(worker.life.money > 50, 'a salary leaves something over');
assert(life.report(worker).notes.some((note) => note.k === 'work'));
assert.equal(worker.life.work.total, 1);
worker.life.work.total = 6;
worker.life.job.merit = 4;
worker.life.attrs.smarts = 80;
worker.life.attrs.social = 60;
year(worker);
if (worker.life.job) assert.equal(worker.life.job.level, 2, 'promotion follows merit');
// A part-time job fits beside a full-time course; a full-time one does not.
const student = fresh('us', 9);
while (student.age < 16) year(student);
resolve(student);
const dinerIndex = placeOf(student, 'eatery');
const kitchen = life.jobs(student, dinerIndex).find((job) => job.id === 'kitchen');
assert.equal(kitchen.locked, null);
assert(kitchen.partOnly);
assert(life.takeJob(student, dinerIndex, 'kitchen', false));
assert.equal(student.life.job.part, true);
assert.equal(life.remaining(student), 1);

// ---- Home, family and retirement follow the calendar ------------------------
const adult = fresh('cn', 3);
setAge(adult, 20);
adult.life.money = 400;
adult.life.partner = { name: 'Wen', since: 17, bond: 80, married: false };
const adultHome = placeOf(adult, 'home');
let wedding = life.actions(adult, adultHome).find((a) => a.id === 'marry');
assert.match(wedding.locked, /22/);
assert(!life.doAction(adult, adultHome, 'marry'));
setAge(adult, 22);
wedding = life.actions(adult, adultHome).find((a) => a.id === 'marry');
assert.equal(wedding.locked, null);
assert(life.doAction(adult, adultHome, 'marry'));
assert(adult.life.partner.married);
assert.equal(adult.life.money, 400 - wedding.cost);
assert(life.doAction(adult, adultHome, 'move-out'));
assert.equal(adult.life.home, 'rent');
assert(life.doAction(adult, adultHome, 'try-child'));
for (let n = 0; n < 8 && !adult.life.children.length; n++) {
  adult.life.money = 300;
  adult.life.partner.bond = 80;
  adult.life.expecting = true;
  year(adult);
}
assert.equal(adult.life.children.length, 1);
assert(life.fixed(adult).some((item) => item.kind === 'care'));
assert(life.sheet(adult).facts.some(([label]) => label === 'Child'));
adult.life.money = 400;
assert(life.doAction(adult, adultHome, 'buy-home'));
assert.equal(adult.life.home, 'own');
assert.equal(adult.life.mortgage, course.region('cn').home.years);
const elder = fresh('us', 4);
setAge(elder, 66);
elder.life.work = { total: 30, best: 120, title: 'Machinist' };
elder.life.edu.level = 3;
elder.life.attrs.health = 60;
assert(life.takeJob(elder, placeOf(elder, 'eatery'), 'kitchen'));
assert(!life.actions(elder, placeOf(elder, 'home')).some((a) => a.id === 'retire'));
setAge(elder, 67);
assert(life.doAction(elder, placeOf(elder, 'home'), 'retire'));
assert(elder.life.retired && !elder.life.job);
assert(elder.life.pension >= course.region('us').basicPension);
assert.equal(life.role(elder), 'Retired');

// ---- Later life: the pension age, casual work and the last hire --------------
function veteran(region, age, seed = 6) {
  const run = fresh(region, seed);
  setAge(run, age);
  run.life.attrs = { health: 70, smarts: 70, skill: 70, social: 70, mood: 60 };
  run.life.edu.level = 3;
  run.life.work = { total: 30, best: 120, title: 'Clerk' };
  run.life.money = 100;
  return run;
}
const late = course.working;
for (const region of regions) {
  const reg = course.region(region);
  const pension = reg.legal.pension;
  // A salaried post ends at the pension age where contracts say so.
  const clerk = veteran(region, pension - 1);
  assert(life.takeJob(clerk, placeOf(clerk, 'office'), 'office'));
  year(clerk);
  assert.equal(clerk.age, pension);
  assert(clerk.life.pension >= reg.basicPension, region + ' pension starts at the pension age');
  assert(life.sheet(clerk).facts.some(([label]) => label === 'Pension'));
  const told = clerk.life.report.notes.map((note) => note.t).join(' ');
  assert(told.includes(reg.law.pension));
  if (reg.mandatory) {
    assert.equal(clerk.life.job, null, region + ' contract ends at ' + pension);
    assert(clerk.life.retired);
    assert(told.includes(reg.law.retire));
    assert.equal(clerk.life.path.at(-1).text, 'Retired');
  } else {
    assert.equal(clerk.life.job.id, 'office', region + ' may keep the post');
    assert(!clerk.life.retired);
    const wallet = clerk.life.money;
    year(clerk);
    assert(clerk.life.report.notes.some((note) => /^Pension: /.test(note.t)), 'pension beside the wage');
    assert(clerk.life.money > wallet);
    const stop = life.actions(clerk, placeOf(clerk, 'home')).find((a) => a.id === 'retire');
    assert.equal(stop.label, 'Retire');
  }
  // Casual work carries on beside the pension while health holds.
  const cook = veteran(region, pension - 1);
  assert(life.takeJob(cook, placeOf(cook, 'eatery'), 'kitchen'));
  year(cook);
  assert.equal(cook.life.job.id, 'kitchen', region + ' casual work carries on');
  assert(cook.life.pension > 0 && !cook.life.retired);
  cook.life.job.merit = 12;
  cook.life.job.level = 0;
  year(cook);
  assert.equal(cook.life.job.level, 0, region + ' no promotion from the pension age');
  cook.life.attrs.health = late.health - 5;
  year(cook);
  assert.equal(cook.life.job, null, region + ' poor health ends late work');
  assert(cook.life.retired);
  assert(cook.life.report.notes.some((note) => note.k === 'health' && /no longer carries/.test(note.t)));
  // New posts for a pensioner are part-time and light.
  const retiree = veteran(region, pension + 2);
  life.advance(retiree);
  resolve(retiree);
  retiree.life.attrs.health = 70;
  assert(retiree.life.retired && retiree.life.pension > 0);
  const offers = (kind) => life.jobs(retiree, placeOf(retiree, kind));
  const desk = offers('office').find((job) => job.id === 'office');
  if (reg.mandatory) assert.equal(desk.locked, reg.law.retire);
  else assert(!desk.locked && desk.partOnly);
  assert.match(offers('eatery').find((job) => job.id === 'rider').locked, /Heavy work/);
  // Heavy work stops at the pension age even where a post may be kept.
  for (const [kind, id, trade, kept] of [
    ['eatery', 'rider', null, false],
    ['work', 'yard', null, false],
    ['work', 'yard', 'tech', !reg.mandatory],
  ]) {
    const hand = veteran(region, pension - 1);
    hand.life.edu.trade = trade;
    assert(life.takeJob(hand, placeOf(hand, kind), id), region + ' ' + id);
    year(hand);
    assert.equal(!!hand.life.job, kept, region + ' ' + id + ' at ' + pension + ' with trade ' + trade);
    if (!kept && !(reg.mandatory && id === 'yard'))
      assert(hand.life.report.notes.some((note) => /Heavy work stops/.test(note.t)));
  }
  const tables = offers('leisure').find((job) => job.id === 'usher');
  assert(!tables.locked && tables.partOnly && tables.next === null);
  assert.equal(tables.partPay, Math.round(tables.pay / 2));
  const stove = offers('eatery').find((job) => job.id === 'kitchen');
  assert(!stove.locked);
  assert.equal(stove.level, 1, region + ' a pensioner is not hired to lead the kitchen');
  assert(life.takeJob(retiree, placeOf(retiree, 'leisure'), 'usher', false));
  assert.equal(retiree.life.job.part, true, region + ' a pensioner is taken on part-time');
  assert.match(
    life.actions(retiree, placeOf(retiree, 'leisure')).find((a) => a.id === 'full-time').locked,
    /stays part-time/
  );
  assert.notEqual(life.role(retiree), 'Retired');
  const before = retiree.life.path.length;
  const stop = life.actions(retiree, placeOf(retiree, 'home')).find((a) => a.id === 'retire');
  assert.equal(stop.label, 'Stop working');
  year(retiree);
  assert(retiree.life.job, region + ' a healthy pensioner keeps a casual job');
  assert(life.doAction(retiree, placeOf(retiree, 'home'), 'retire'));
  assert.equal(life.role(retiree), 'Retired');
  assert.match(retiree.life.path.at(-1).text, /^Stopped work as /);
  assert.equal(retiree.life.path.length, before + 1);
  assert.equal(retiree.life.path.filter((step) => step.text === 'Retired').length, 1);
  retiree.life.attrs.health = late.health - 1;
  assert.match(offers('leisure').find((job) => job.id === 'usher').locked, /Health/);
  // Nobody is taken on, and no business is started, from the last hiring age.
  const oldest = veteran(region, late.lastHire - 1);
  oldest.life.money = 500;
  oldest.life.pension = 20;
  oldest.life.retired = true;
  assert.equal(life.jobs(oldest, placeOf(oldest, 'market')).find((job) => job.own).locked, null);
  assert(life.takeJob(oldest, placeOf(oldest, 'leisure'), 'usher', true));
  year(oldest);
  assert.equal(oldest.age, late.lastHire);
  assert(oldest.life.report.notes.some((note) => /Nobody is taken on/.test(note.t)));
  for (const place of life.places(oldest)) {
    const listed = life.jobs(oldest, place.index);
    assert(
      listed.every((job) => job.current),
      region + ' a new post is listed at ' + late.lastHire
    );
    assert.equal(listed.length, place.kind === 'leisure' ? 1 : 0);
  }
  assert.equal(oldest.life.job.id, 'usher', region + ' work already held carries on');
}

// A new post needs time in the year, and full-time work needs two slots.
const busy = veteran('us', 30);
busy.free.spent = 3;
const squeezed = life.jobs(busy, placeOf(busy, 'eatery')).find((job) => job.id === 'kitchen');
assert.equal(squeezed.locked, null);
assert(squeezed.tight, 'one free slot leaves room for part-time work only');
assert(!life.takeJob(busy, placeOf(busy, 'eatery'), 'kitchen', false));
assert(life.takeJob(busy, placeOf(busy, 'eatery'), 'kitchen', true));
const full = veteran('us', 30);
full.free.spent = 4;
assert.match(
  life.jobs(full, placeOf(full, 'eatery')).find((job) => job.id === 'kitchen').locked,
  /free time slot/
);

// Full-time courses take entrants up to the pension age. Evening routes stay open.
const mature = fresh('cn', 14);
setAge(mature, 64);
mature.life.edu.creds = ['cn-primary', 'cn-junior', 'cn-senior'];
mature.life.edu.done = ['cn-primary', 'cn-junior', 'cn-senior'];
mature.life.edu.level = 3;
mature.life.edu.scores = { zhongkao: 80, gaokao: 70 };
mature.life.pension = 20;
mature.life.retired = true;
let campus = life.study(mature, placeOf(mature, 'college'));
assert.match(campus.find((c) => c.id === 'cn-uni').locked, /up to age 62/);
assert.equal(campus.find((c) => c.id === 'cn-adult').locked, null);
setAge(mature, 70);
campus = life.study(mature, placeOf(mature, 'college'));
assert(!campus.some((c) => c.id === 'cn-uni'));
assert.equal(campus.find((c) => c.id === 'cn-adult').locked, null);
setAge(mature, 45);
assert.equal(
  life.study(mature, placeOf(mature, 'college')).find((c) => c.id === 'cn-uni').locked,
  null
);

// A home loan has to be repaid by a set age, so the deposit grows with age.
for (const [age, years] of [[40, 20], [late.loanBy - 15, 15], [late.loanBy - 1, 1], [late.loanBy + 5, 0]]) {
  const buyer = veteran('eu', age);
  const home = course.region('eu').home;
  buyer.life.money = 1000;
  buyer.life.pension = age >= 67 ? 30 : 0;
  buyer.life.retired = age >= 67;
  const offer = life.actions(buyer, placeOf(buyer, 'home')).find((a) => a.id === 'buy-home');
  assert.equal(offer.cost, home.deposit + (home.years - years) * home.mortgage);
  assert.equal(/repaid by/.test(offer.detail), years < home.years);
  assert(life.doAction(buyer, placeOf(buyer, 'home'), 'buy-home'));
  assert.equal(buyer.life.mortgage, years);
  assert.equal(buyer.life.money, 1000 - offer.cost);
  if (!years) assert(life.sheet(buyer).facts.some(([, value]) => value === 'Owned outright'));
}

// Day schools take young entrants. Adults have evening and open routes.
const returner = fresh('cn', 12);
setAge(returner, 24);
returner.life.edu.creds = ['cn-primary', 'cn-junior'];
returner.life.edu.done = ['cn-primary', 'cn-junior'];
returner.life.edu.level = 2;
returner.life.edu.scores = { zhongkao: 80 };
let dayCourses = life.study(returner, placeOf(returner, 'school'));
assert.match(dayCourses.find((c) => c.id === 'cn-senior').locked, /up to age 21/);
assert(!life.enrol(returner, 'cn-senior'));
assert.equal(
  life.study(returner, placeOf(returner, 'college')).find((c) => c.id === 'cn-adult').locked,
  null
);
setAge(returner, 30);
dayCourses = life.study(returner, placeOf(returner, 'school'));
assert(!dayCourses.some((c) => c.id === 'cn-senior' || c.id === 'cn-voc'));
setAge(returner, 20);
assert.equal(
  life.study(returner, placeOf(returner, 'school')).find((c) => c.id === 'cn-senior').locked,
  null
);
const openPupil = fresh('in', 12);
setAge(openPupil, 28);
openPupil.life.edu.creds = ['in-primary', 'in-upper', 'in-ssc'];
openPupil.life.edu.done = ['in-primary', 'in-upper', 'in-secondary'];
openPupil.life.edu.level = 2.5;
openPupil.life.edu.scores = { ssc: 70 };
const pune = life.study(openPupil, placeOf(openPupil, 'school'));
assert(!pune.some((c) => c.id === 'in-hsc'), 'junior college is for the young');
assert.equal(pune.find((c) => c.id === 'in-open-hsc').locked, null);
assert(life.enrol(openPupil, 'in-open-hsc'));
year(openPupil);
year(openPupil);
assert.equal(openPupil.life.edu.level, 3);
assert('hsc' in openPupil.life.edu.scores);
assert(openPupil.life.edu.creds.includes('in-hsc'));

// A post or course dropped in the year it began leaves the life course as it was.
const drifter = veteran('us', 30);
const pathBefore = copy(drifter.life.path);
const journalBefore = drifter.entries.length;
assert(life.takeJob(drifter, placeOf(drifter, 'eatery'), 'kitchen'));
assert(life.doAction(drifter, placeOf(drifter, 'eatery'), 'quit'));
assert.deepEqual(copy(drifter.life.path), pathBefore);
assert.equal(drifter.entries.length, journalBefore + 2);
drifter.life.edu.creds.push('us-diploma');
assert(life.enrol(drifter, 'us-cc-part', course.programme('us', 'us-cc-part').fields[0]));
assert(life.doAction(drifter, placeOf(drifter, 'college'), 'leave-course'));
assert.deepEqual(copy(drifter.life.path), pathBefore);
assert(life.takeJob(drifter, placeOf(drifter, 'eatery'), 'kitchen'));
year(drifter);
assert(life.doAction(drifter, placeOf(drifter, 'eatery'), 'quit'));
assert.deepEqual(
  Array.from(drifter.life.path.slice(-2), (step) => step.text.slice(0, 12)),
  ['Started work', 'Left work as']
);

// ---- Health reaches into the length of a life -------------------------------
const hale = fresh('eu', 21);
hale.lifespan = 70;
while (hale.status === 'active') {
  hale.life.attrs.health = 95;
  year(hale);
}
assert(hale.age > 70 && hale.age <= 76, 'good health adds late years: ' + hale.age);
const frail = fresh('eu', 21);
frail.lifespan = 90;
while (frail.status === 'active') {
  if (frail.age >= 35) frail.life.attrs.health = 3;
  year(frail);
}
assert(frail.age < 90, 'very poor health can end a life early');
const infant = fresh('in', 21);
infant.lifespan = 2;
infant.life.attrs.health = 100;
while (infant.status === 'active') year(infant);
assert.equal(infant.age, 2, 'a sampled early death is never postponed');

// ---- Optional opportunities: age, town, interests, ability, flags -----------
const oppRun = fresh(undefined, 42);
setAge(oppRun, 20);
oppRun.life.attrs = { health: 60, smarts: 50, skill: 40, social: 30, mood: 60 };
oppRun.life.money = 30;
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
    requires: { skill: 40, social: 30, money: 30, interests: { craft: 1 } },
    effects: {
      skill: 200,
      money: -500,
      interest: 'craft',
      flag: 'introduced',
      route: 'repair',
    },
  },
  {
    ...common,
    id: 'followup',
    requires: { flags: ['introduced'] },
    effects: { social: 3 },
  },
  { ...common, id: 'other-town', region: 'unavailable', effects: {} },
  { ...common, id: 'later', minAge: 31, effects: {} },
  { ...common, id: 'too-able', requires: { smarts: 99 }, effects: {} },
];
assert.equal(life.opportunities(oppRun).length, 0);
assert(life.doActivity(oppRun, 2, 'practise-trade'));
assert.equal(life.opportunities(oppRun, 0).length, 0);
assert.equal(life.opportunities(oppRun, 2)[0].id, 'intro');
assert(life.dismiss(oppRun, 'intro'));
assert(!life.take(oppRun, 'intro'));
assert.equal(life.remaining(oppRun), 3);
year(oppRun);
resolve(oppRun);
oppRun.life.attrs.skill = 45;
oppRun.life.money = 30;
const free = life.remaining(oppRun);
assert(life.take(oppRun, 'intro'));
assert.equal(life.remaining(oppRun), free - 1);
assert.equal(oppRun.life.attrs.skill, 100);
assert.equal(oppRun.life.money, 0);
assert.equal(oppRun.free.interests.craft, 2);
assert.equal(oppRun.route, 'repair');
assert(oppRun.free.flags.includes('introduced'));
assert(!life.take(oppRun, 'intro'));
assert.equal(oppRun.entries.at(-1).kind, 'opportunity');
assert.equal(oppRun.entries.at(-1).opportunityId, 'intro');
while (life.remaining(oppRun)) assert(life.doActivity(oppRun, 2, 'paid-shifts'));
assert.equal(life.opportunities(oppRun, 2)[0].id, 'followup');
assert(!life.take(oppRun, 'followup'));
year(oppRun);
resolve(oppRun);
assert(life.take(oppRun, 'followup'));
assert.equal(oppRun.free.accepted.length, 2);
const oldFlags = copy(oppRun.free.flags);
life.ensure(oppRun);
assert.deepEqual(copy(oppRun.free.flags), oldFlags);

// ---- Every seed reaches its end --------------------------------------------
for (let seed = 0; seed < 300; seed++) {
  const trial = engine.createRun(seed, 1);
  if (seed < 2) trial.lifespan = seed === 0 ? 0 : 100;
  const lifespan = trial.lifespan;
  life.ensure(trial);
  let years = 0;
  while (trial.status === 'active') {
    year(trial);
    assert(++years <= 101);
  }
  assert(trial.age <= Math.min(100, lifespan + 6), 'outlived the cap');
  assert(trial.age >= Math.min(lifespan, 35), 'died before the rules allow');
  if (lifespan < 35 || lifespan === 100) assert.equal(trial.age, lifespan);
  assert.equal(life.remaining(trial), 0);
  assert.equal(life.pending(trial), null);
  assert(!life.advance(trial));
  assert(!life.doActivity(trial, 0, 'rest'));
  assert(!life.take(trial, 'intro'));
  assert.equal(life.role(trial), 'Remembered');
}
const abandoned = fresh();
abandoned.status = 'retired';
assert.equal(life.remaining(abandoned), 0);
assert(!life.advance(abandoned));

// ---- Whole lives with the shipped data, played at random ---------------------
vm.runInContext(
  fs.readFileSync(path.join(root, 'opportunities.js'), 'utf8'),
  game
);
for (const item of game.OpportunityBook) {
  assert(item.place >= 0 && item.place <= 3, item.id);
  for (const key of Object.keys(item.requires || {}))
    assert(
      ['interests', 'flags', 'money', ...course.attrs].includes(key),
      item.id + ' requires ' + key
    );
  for (const key of Object.keys(item.effects || {}))
    assert(
      ['interest', 'flag', 'route', 'money', 'study', ...course.attrs].includes(key),
      item.id + ' effect ' + key
    );
}
const sampler = fresh('cn');
setAge(sampler, 6);
sampler.life.edu.programme = 'cn-primary';
sampler.life.edu.year = 1;
assert(!life.take(sampler, 'cn-turning-stitches'));
assert(life.take(sampler, 'cn-first-stitch'));
assert.equal(sampler.free.interests.craft, 1);
assert(!life.take(sampler, 'cn-turning-stitches'));
const practice = life.activities(sampler, 2).find((a) => a.tag === 'craft');
assert(life.doActivity(sampler, 2, practice.id));
assert.equal(life.remaining(sampler), 0);
year(sampler);
resolve(sampler);
assert(life.take(sampler, 'cn-turning-stitches'));
assert(!life.take(sampler, 'cn-turning-stitches'));

const seenOpportunities = new Set();
const seenEvents = new Set();
// Overwork is rare in random play, so it is set up by hand.
const tired = fresh('us', 8);
setAge(tired, 30);
tired.life.attrs.mood = 8;
assert(life.advance(tired));
const burnout = life.pending(tired);
assert.equal(burnout.id, 'burnout');
assert(life.decide(tired, 'off'));
assert(life.fixed(tired).some((item) => item.kind === 'busy'));
assert(tired.life.attrs.mood > 20);
assert.equal(tired.entries.at(-1).kind, 'event');
seenEvents.add('burnout');
const reached = { degree: 0, trade: 0, married: 0, parent: 0, retired: 0, owner: 0, lateJob: 0 };
let lives = 0;
for (const region of regions) {
  for (let seed = 1; seed <= 30; seed++) {
    const run = fresh(region, seed * 977);
    run.lifespan = 40 + ((seed * 7) % 60);
    const random = engine.generator(seed * 31 + 5);
    const pick = (list) => list[Math.floor(random() * list.length)];
    let visits = 0;
    while (run.status === 'active') {
      resolve(run, (options, decision) => {
        if (decision.kind === 'event') seenEvents.add(decision.id);
        return seed % 3 ? pick(options) : options[0];
      });
      const places = life.places(run).filter((place) => place.open);
      const L = run.life;
      if (!L.job && random() < (L.retired ? 0.3 : 0.7)) {
        const offers = places.flatMap((place) =>
          life
            .jobs(run, place.index)
            .filter((job) => !job.locked && !job.current && !job.own)
            .map((job) => ({ place, job }))
        );
        if (offers.length) {
          const best = offers.sort((a, b) => b.job.pay - a.job.pay)[0];
          life.takeJob(run, best.place.index, best.job.id, random() < 0.2);
        }
      }
      if (!L.edu.programme && random() < 0.25) {
        const courses = places.flatMap((place) =>
          life.study(run, place.index).filter((c) => !c.locked && !c.current)
        );
        if (courses.length) {
          const chosen = pick(courses);
          assert(life.enrol(run, chosen.id, chosen.fields ? pick(chosen.fields) : undefined));
          assert.equal(L.edu.programme, chosen.id);
        }
      }
      for (const place of places)
        for (const { id } of life.actions(run, place.index)) {
          // An earlier choice may have used the money or time this one needs.
          const action = life.actions(run, place.index).find((a) => a.id === id);
          if (!action || action.locked) continue;
          if (['quit', 'leave-course', 'part-time'].includes(id) && random() > 0.03)
            continue;
          if (random() < 0.4) continue;
          assert(life.doAction(run, place.index, id), id);
        }
      while (life.remaining(run) > 0) {
        const offer = life.opportunities(run)[0];
        if (offer) {
          assert(life.opportunities(run, offer.place).some((o) => o.id === offer.id));
          assert(life.take(run, offer.id));
          assert(!life.take(run, offer.id));
          seenOpportunities.add(offer.id);
          continue;
        }
        const place = places[visits % places.length];
        const options = life.activities(run, place.index).filter((a) => !a.locked);
        visits++;
        if (!options.length) {
          if (visits % places.length === 0 && random() < 0.5) break;
          continue;
        }
        const chosen = options[Math.floor(visits / places.length) % options.length];
        assert(life.doActivity(run, place.index, chosen.id), chosen.id);
      }
      checkState(run);
      const snapshot = copy(run);
      life.ensure(snapshot);
      assert.deepEqual(copy(snapshot), copy(run), 'a save survives a reload');
      if (L.edu.degree) reached.degree = 1;
      if (L.edu.trade) reached.trade = 1;
      if (L.partner?.married) reached.married = 1;
      if (L.children.length) reached.parent = 1;
      if (L.retired) reached.retired = 1;
      if (L.home === 'own') reached.owner = 1;
      const pensionAge = course.region(region).legal.pension;
      if (run.age >= pensionAge) {
        assert(L.pension >= course.region(region).basicPension, 'a pension from the pension age');
        const held = L.job && course.jobs.find((job) => job.id === L.job.id);
        if (held)
          assert(
            !(held.formal && course.region(region).mandatory),
            region + ' salaried post held at ' + run.age
          );
        if (held)
          assert(
            held.key !== 'health' && !held.levels[L.job.level].needs.heavy,
            region + ' heavy work at ' + run.age
          );
        if (L.job && L.job.since >= pensionAge) {
          reached.lateJob = 1;
          assert(L.job.since < course.working.lastHire, 'hired at ' + L.job.since);
          assert(L.job.part || L.job.id === 'own', 'a pensioner hired full-time');
        }
      }
      assert(life.advance(run));
    }
    lives++;
  }
}
assert.deepEqual(
  [...seenOpportunities].sort(),
  Array.from(game.OpportunityBook, (o) => o.id).sort()
);
assert.deepEqual(
  [...seenEvents].sort(),
  Array.from(data.events, (event) => event.id).sort(),
  'every event in the deck can come up'
);
assert.deepEqual(reached, {
  degree: 1,
  trade: 1,
  married: 1,
  parent: 1,
  retired: 1,
  owner: 1,
  lateJob: 1,
});

console.log(
  'Life checks passed: old saves, age gates in four settings, exams, jobs, family, later life, ' +
    seenOpportunities.size +
    ' real-world opportunities, ' +
    seenEvents.size +
    ' events, 300 lifetimes and ' +
    lives +
    ' full lives played at random.'
);
