'use strict';

// One life, a year at a time. School, work and small children take fixed parts
// of each year; what is left is the player's to spend. Health, intelligence,
// craft, social ties and happiness move with those choices and decide which
// schools, jobs and outcomes are open later.
globalThis.FreeLife = (() => {
  const commitments = 4;
  const C = () => globalThis.LifeCourse;
  const D = () => globalThis.LifeData;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const R = (run) => C().region(run.region);
  const cash = (run, units) => C().money(run.region, units);

  const partnerNames = {
    cn: ['Wen', 'Hui', 'Lei', 'Qing', 'Bo', 'Xia', 'Jun', 'Mei'],
    in: ['Riya', 'Arjun', 'Kavita', 'Rohan', 'Sana', 'Vikram', 'Pooja', 'Farhan'],
    eu: ['Lena', 'Paul', 'Aylin', 'Felix', 'Marie', 'Emre', 'Clara', 'Luca'],
    us: ['Taylor', 'Alex', 'Sam', 'Dana', 'Chris', 'Robin', 'Quinn', 'Jesse'],
  };
  const childNames = {
    cn: ['An', 'Rui', 'Xin', 'Tao', 'Lan', 'Hao', 'Yi', 'Chen'],
    in: ['Asha', 'Kabir', 'Meera', 'Dev', 'Zoya', 'Ishaan', 'Tara', 'Aman'],
    eu: ['Mia', 'Noah', 'Ella', 'Ben', 'Lina', 'Emil', 'Ida', 'Malik'],
    us: ['Harper', 'Eli', 'Nora', 'Miles', 'Ruby', 'Owen', 'Ivy', 'Theo'],
  };

  // A repeatable random stream for one year of one life, so reloading a save
  // cannot re-roll an exam or an event.
  function rng(run, salt) {
    let seed =
      (run.seed ^
        Math.imul(run.age + 1, 0x9e3779b1) ^
        Math.imul(salt + 7, 0x85ebca6b)) >>>
      0;
    seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) >>> 0;
    return LifeEngine.generator(seed);
  }

  function blank(run) {
    const random = LifeEngine.generator((run.seed ^ 0x5eed1e55) >>> 0);
    const z = ((run.aptitude || 100) - 100) / 15;
    return {
      v: 2,
      attrs: {
        health: 58 + Math.floor(random() * 25),
        smarts: clamp(Math.round(50 + 12 * z), 15, 88),
        skill: 5,
        social: 26 + Math.floor(random() * 14),
        mood: 62 + Math.floor(random() * 10),
      },
      money: (run.wealth?.funds || 2) * 2,
      debt: 0,
      edu: {
        programme: null,
        year: 0,
        effort: 0,
        field: null,
        level: 0,
        trade: null,
        degree: null,
        creds: [],
        scores: {},
        done: [],
        elite: false,
      },
      job: null,
      work: { total: 0, best: 0, title: '' },
      home: 'family',
      rent: 0,
      mortgage: 0,
      partner: null,
      children: [],
      expecting: false,
      retired: false,
      pension: 0,
      busy: [],
      pending: [],
      report: null,
      path: [],
      seen: {},
      bonus: 0,
      checkup: -1,
      last: null,
    };
  }

  function firstSchool(reg) {
    return reg.programmes.find((p) => Number.isInteger(p.auto));
  }

  function grant(L, p, field) {
    const g = p.grants;
    if (!L.edu.done.includes(p.id)) L.edu.done.push(p.id);
    if (!g) return;
    if (g.cred && !L.edu.creds.includes(g.cred)) L.edu.creds.push(g.cred);
    if (g.level) L.edu.level = Math.max(L.edu.level, g.level);
    if (g.trade) L.edu.trade = field || p.field || L.edu.trade || 'tech';
    if (g.degree) L.edu.degree = field || p.field || L.edu.degree || 'business';
    if (p.elite) L.edu.elite = true;
  }

  // An earlier save knows the character's age but not their schooling. Assume
  // the compulsory years went as the law describes and leave the rest open.
  function placeInSchool(run, L) {
    const reg = R(run);
    let p = firstSchool(reg);
    let start = p.auto;
    while (p) {
      if (run.age < start) return;
      if (run.age < start + p.years) {
        L.edu.programme = p.id;
        L.edu.year = run.age - start + 1;
        return;
      }
      grant(L, p);
      start += p.years;
      const cred = p.grants?.cred;
      p = p.next
        ? C().programme(run.region, p.next)
        : run.age < reg.legal.leave
          ? reg.programmes.find(
              (next) =>
                next.from?.includes(cred) && next.load === 2 && !next.needs?.exam
            )
          : null;
    }
  }

  function migrate(run) {
    const L = blank(run);
    const stats = run.stats || {};
    const age = run.age;
    L.attrs.skill = clamp(5 + (stats.skill || 0) * 6, 0, 90);
    L.attrs.social = clamp(22 + (stats.bonds || 0) * 5, 0, 90);
    L.attrs.smarts = clamp(L.attrs.smarts + Math.min(12, age), 0, 92);
    L.attrs.health = clamp(
      L.attrs.health - Math.floor(Math.max(0, age - 45) * 0.6),
      20,
      100
    );
    L.money = (stats.funds || 0) * (age < 18 ? 5 : 18);
    placeInSchool(run, L);
    return L;
  }

  function ensure(run) {
    if (!run.free || typeof run.free !== 'object' || Array.isArray(run.free))
      run.free = {};
    const state = run.free;
    state.version = 2;
    if (!Number.isInteger(state.startedAge)) state.startedAge = run.age;
    if (state.year !== run.age) {
      state.year = run.age;
      state.spent = 0;
      state.dismissed = [];
    }
    if (!Number.isInteger(state.spent)) state.spent = 0;
    state.spent = clamp(state.spent, 0, commitments);
    if (typeof state.rested !== 'boolean') state.rested = false;
    if (
      !state.interests ||
      typeof state.interests !== 'object' ||
      Array.isArray(state.interests)
    )
      state.interests = {};
    for (const key of ['flags', 'accepted', 'dismissed']) {
      if (!Array.isArray(state[key])) state[key] = [];
    }
    if (!run.life || run.life.v !== 2) {
      const fresh = run.age === 0 && !run.entries.length;
      run.life = fresh ? blank(run) : migrate(run);
      if (fresh) birthReport(run);
    }
    return run;
  }

  function birthReport(run) {
    const reg = R(run);
    run.life.report = {
      age: 0,
      born: true,
      major: true,
      notes: [
        {
          k: 'home',
          t:
            'You were born in ' +
            TOWNS[run.region].name +
            ', in ' +
            reg.country +
            '. Your family is in the ' +
            run.wealth.label.toLowerCase() +
            ' of households by wealth.',
        },
        {
          k: 'course',
          t:
            reg.kinder.name +
            ' starts at ' +
            reg.kinder.from +
            ' and school at ' +
            firstSchool(reg).auto +
            '. Until then a caregiver carries you around town.',
        },
        {
          k: 'rest',
          t: 'Each year has four time slots. Spend the free ones at places around town, then choose Advance year.',
        },
      ],
      deltas: {},
    };
  }

  // ---- Reading the state ----------------------------------------------

  function programmeOf(run) {
    const id = run.life.edu.programme;
    return id ? C().programme(run.region, id) : null;
  }
  function jobDef(run) {
    const job = run.life.job;
    if (!job) return null;
    return job.id === 'own'
      ? C().business
      : C().jobs.find((item) => item.id === job.id);
  }
  function jobLabel(run) {
    const job = run.life.job,
      def = jobDef(run);
    if (!def) return '';
    if (job.id === 'own') return def.title[run.region];
    return C().jobTitle(run.region, def, job.level, job.field);
  }
  function placeOfKind(run, kind) {
    return C()
      .places(run.region)
      .findIndex((place) => place.kind === kind);
  }
  function placeDef(run, place) {
    return Number.isInteger(place) ? C().places(run.region)[place] : undefined;
  }
  function inKindergarten(run) {
    const reg = R(run);
    return (
      !run.life.edu.programme &&
      run.age >= reg.kinder.from &&
      run.age < firstSchool(reg).auto
    );
  }
  function youngest(run) {
    return run.life.children.reduce(
      (found, child) => (!found || child.born > found.born ? child : found),
      null
    );
  }

  function fixed(run) {
    ensure(run);
    if (run.status !== 'active') return [];
    const L = run.life,
      list = [],
      p = programmeOf(run);
    if (run.age < 3)
      list.push({ kind: 'care', label: 'Sleeping, feeding and growing', slots: 2 });
    if (p) list.push({ kind: 'school', label: p.name, slots: p.load });
    else if (inKindergarten(run))
      list.push({ kind: 'school', label: R(run).kinder.name, slots: 1 });
    if (L.job)
      list.push({ kind: 'job', label: jobLabel(run), slots: L.job.part ? 1 : 2 });
    const little = youngest(run);
    if (little && run.age - little.born < 6)
      list.push({ kind: 'care', label: 'Caring for ' + little.name, slots: 1 });
    for (const label of L.busy) list.push({ kind: 'busy', label, slots: 1 });
    let left = commitments;
    for (const item of list) {
      item.slots = Math.min(item.slots, left);
      left -= item.slots;
    }
    return list.filter((item) => item.slots > 0);
  }
  const fixedSlots = (run) => fixed(run).reduce((n, item) => n + item.slots, 0);

  function remaining(run) {
    ensure(run);
    if (run.status !== 'active') return 0;
    return Math.max(0, commitments - fixedSlots(run) - run.free.spent);
  }

  // ---- Changing attributes and money -----------------------------------

  // Gains shrink near the top of the scale. Losses always land in full.
  function shifted(before, delta) {
    let change = delta;
    if (change > 0)
      change =
        before >= 90
          ? 1
          : before >= 75
            ? Math.ceil(change / 2)
            : before >= 60
              ? Math.max(1, change - 1)
              : change;
    return clamp(before + change, 0, 100);
  }
  function bump(L, attr, delta) {
    const before = L.attrs[attr];
    L.attrs[attr] = shifted(before, delta);
    return L.attrs[attr] - before;
  }
  // What an effect would do right now, without doing it.
  function preview(L, fx) {
    const out = {};
    for (const [attr, delta] of Object.entries(fx || {})) {
      if (!(attr in L.attrs) || !delta) continue;
      const change = shifted(L.attrs[attr], delta) - L.attrs[attr];
      if (change) out[attr] = change;
    }
    return out;
  }
  function applyFx(L, fx, tally = {}) {
    for (const [attr, delta] of Object.entries(fx || {})) {
      if (!(attr in L.attrs) || !delta) continue;
      const change = bump(L, attr, delta);
      if (change) tally[attr] = (tally[attr] || 0) + change;
    }
    return tally;
  }
  function countInterest(state, interest) {
    if (interest)
      state.interests[interest] = (state.interests[interest] || 0) + 1;
  }
  function mark(run, title, label, outcome, extra = {}) {
    run.entries.push({
      kind: 'milestone',
      age: run.age,
      title,
      label,
      outcome,
      ...extra,
    });
    run.life.path.push({ age: run.age, text: title });
  }

  // ---- Requirements ------------------------------------------------------

  const levelNames = [
    '',
    'primary schooling',
    'lower-secondary schooling',
    'an upper-secondary certificate',
    'a college diploma',
    'a degree',
  ];
  function credName(run, cred) {
    const p = R(run).programmes.find((item) => item.grants?.cred === cred);
    return p ? p.grants.name : cred;
  }
  function attrGaps(run, wanted) {
    const names = C().attrNames;
    return Object.entries(wanted || {})
      .filter(([attr, min]) => run.life.attrs[attr] < min)
      .map(
        ([attr, min]) =>
          'Needs ' + names[attr] + ' ' + min + ' (you have ' + run.life.attrs[attr] + ')'
      );
  }
  function jobGaps(run, needs = {}) {
    const L = run.life,
      reg = R(run),
      fields = C().fields,
      gaps = [];
    if (needs.heavy && run.age < reg.legal.heavy)
      gaps.push('Workshop floor jobs start at ' + reg.legal.heavy);
    if (needs.adult && run.age < 18) gaps.push('Open to adults from 18');
    if (
      needs.level &&
      L.edu.level < needs.level &&
      !(needs.orTrade && L.edu.trade === needs.orTrade)
    )
      gaps.push(
        'Needs ' +
          levelNames[needs.level] +
          (needs.orTrade
            ? ' or a vocational certificate in ' + fields[needs.orTrade].trade
            : '')
      );
    if (needs.trade && L.edu.trade !== needs.trade)
      gaps.push(
        'Needs a vocational certificate in ' + fields[needs.trade].trade
      );
    if (needs.degree && !needs.degree.includes(L.edu.degree))
      gaps.push(
        'Needs a degree in ' +
          needs.degree.map((f) => fields[f].degree).join(' or ')
      );
    if (needs.care && L.edu.trade !== 'care' && L.edu.degree !== 'care')
      gaps.push('Needs a nursing qualification');
    if (needs.master && run.region === 'eu' && !L.edu.creds.includes('de-meister'))
      gaps.push('Needs the Meister certificate');
    if (needs.work && L.work.total < needs.work)
      gaps.push(
        'Needs ' + needs.work + ' years of work experience (you have ' + L.work.total + ')'
      );
    return gaps.concat(attrGaps(run, needs.attrs));
  }
  // The oldest age at which a course takes a new entrant. Full-time places go
  // to people under the pension age. Evening and open routes have no limit.
  function entryAge(run, p) {
    return Math.min(
      p.needs?.maxAge ?? Infinity,
      p.load === 2 ? R(run).legal.pension - 1 : Infinity
    );
  }
  function studyGaps(run, p) {
    const L = run.life,
      reg = R(run),
      needs = p.needs || {},
      gaps = [];
    if (p.from && !p.from.some((cred) => L.edu.creds.includes(cred)))
      gaps.push('Needs the ' + credName(run, p.from[0]));
    if (needs.exam) {
      const pairs = Object.entries(needs.exam);
      const sat = pairs.filter(([id]) => id in L.edu.scores);
      if (!sat.some(([id, min]) => L.edu.scores[id] >= min)) {
        const [id, min] = sat[0] || pairs[0];
        gaps.push(
          sat.length
            ? reg.exams[id].name +
                ': needs ' +
                reg.exams[id].show(min) +
                ', you have ' +
                reg.exams[id].show(L.edu.scores[id])
            : 'Needs a ' + reg.exams[id].name + ' result'
        );
      }
    }
    if (needs.level && L.edu.level < needs.level)
      gaps.push('Needs ' + levelNames[needs.level]);
    if (needs.minAge && run.age < needs.minAge)
      gaps.push('Open from age ' + needs.minAge);
    if (run.age > entryAge(run, p))
      gaps.push('Takes entrants up to age ' + entryAge(run, p));
    if (needs.work && L.work.total < needs.work)
      gaps.push(
        'Needs ' + needs.work + ' years of work experience (you have ' + L.work.total + ')'
      );
    return gaps.concat(attrGaps(run, needs.attrs));
  }
  // Does finishing this programme give anything the character lacks?
  function adds(run, p) {
    const L = run.life,
      g = p.grants;
    if (!g) return true;
    if (g.cred && L.edu.creds.includes(g.cred)) return false;
    return (
      (g.level || 0) > L.edu.level ||
      (!!g.trade && !L.edu.trade) ||
      (!!g.degree && !L.edu.degree)
    );
  }

  // ---- Places and everyday activities ------------------------------------

  function places(run) {
    ensure(run);
    const reg = R(run);
    return C()
      .places(run.region)
      .map((place) => {
        const from = C().opens(run.region, place.kind);
        const open = run.age >= from;
        let lock = null;
        if (!open)
          lock =
            place.kind === 'school'
              ? reg.kinder.name +
                ' takes children from ' +
                reg.kinder.from +
                ', and school starts at ' +
                firstSchool(reg).auto +
                '.'
              : place.kind === 'work'
                ? 'The workshop lets children visit from ' + from + '.'
                : place.kind === 'office'
                  ? 'The offices run careers days for pupils from ' + from + '.'
                  : place.kind === 'college'
                    ? 'The college opens its doors to visitors from ' + from + '.'
                    : 'Children are welcome here from ' + from + '.';
        return { ...place, open, from, lock };
      });
  }

  function text(run, item) {
    const local = item.local?.[run.region];
    return local
      ? { label: local[0], detail: local[1], outcome: local[2] }
      : { label: item.label, detail: item.detail, outcome: item.outcome };
  }
  // A school place has to be settled before the year's free time is spent.
  function atCrossroads(run) {
    const current = pending(run);
    return !!current && current.kind !== 'event';
  }
  function childInRange(run, range) {
    return run.life.children.some((child) => {
      const age = run.age - child.born;
      return age >= range[0] && age <= range[1];
    });
  }
  function applies(run, item, kind) {
    const L = run.life,
      needs = item.needs || {};
    if (needs.partner && !L.partner) return false;
    if (needs.child && !childInRange(run, needs.child)) return false;
    if (needs.enrolled) {
      const p = programmeOf(run);
      if (!p || p.place !== kind) return false;
    }
    return true;
  }
  function view(run, item, kind) {
    const L = run.life,
      reg = R(run);
    const cost = (item.cost || 0) + Math.round((item.care || 0) * reg.clinic);
    let locked = null;
    if (atCrossroads(run)) locked = 'Choose your next step first.';
    else if (item.needs?.work && run.age < reg.legal.work) locked = reg.law.work;
    else if (item.earn && !item.needs?.work && run.age < reg.legal.work)
      locked = reg.law.work;
    else if (cost > L.money)
      locked =
        'Costs ' + cash(run, cost) + '. You have ' + cash(run, Math.max(0, L.money)) + '.';
    let label = text(run, item).label;
    if (item.id === 'rest' && run.age < 3) label = 'Keep a quiet routine';
    return {
      ...text(run, item),
      label,
      id: item.id,
      kind,
      fx: item.fx || {},
      gain: preview(L, item.fx),
      tag: item.tag,
      cost,
      earn: item.earn || 0,
      study: item.study || 0,
      bond: item.bond || 0,
      merit: item.merit || 0,
      checkup: !!item.checkup,
      locked,
    };
  }

  function activities(run, place) {
    if (run.status !== 'active') return [];
    ensure(run);
    const def = placeDef(run, place);
    if (!def || run.age < C().opens(run.region, def.kind)) return [];
    const items = D()
      .activities.filter(
        (item) =>
          item.kind === def.kind &&
          run.age >= item.min &&
          run.age <= item.max &&
          applies(run, item, def.kind)
      )
      .map((item) => view(run, item, def.kind));
    if (def.kind === 'home') items.push(view(run, D().rest, def.kind));
    const job = jobDef(run);
    if (job && job.place === def.kind && run.life.job.id !== 'own')
      items.push(view(run, D().overtime, def.kind));
    return items;
  }

  function doActivity(run, place, id) {
    if (remaining(run) === 0) return false;
    const item = activities(run, place).find((option) => option.id === id);
    if (!item || item.locked) return false;
    const L = run.life,
      before = L.money;
    const tally = applyFx(L, item.fx);
    L.money += item.earn - item.cost;
    if (item.study && L.edu.programme) L.edu.effort += item.study;
    if (item.bond && L.partner)
      L.partner.bond = clamp(L.partner.bond + item.bond, 0, 100);
    if (item.merit && L.job) L.job.merit += item.merit;
    if (item.checkup) L.checkup = run.age;
    countInterest(run.free, item.tag);
    run.free.spent++;
    L.last = { fx: tally, money: L.money - before };
    run.entries.push({
      kind: 'activity',
      activityId: id,
      age: run.age,
      place,
      title: item.label,
      label: placeDef(run, place).name,
      outcome: item.outcome,
    });
    return true;
  }

  // ---- Source-linked opportunities ----------------------------------------

  function opportunities(run, place) {
    const state = ensure(run).free;
    if (
      run.status !== 'active' ||
      (place !== undefined && !placeDef(run, place))
    )
      return [];
    const L = run.life;
    return (globalThis.OpportunityBook || []).filter((item) => {
      if (
        item.region !== run.region ||
        (place !== undefined && place !== item.place)
      )
        return false;
      if (run.age < item.minAge || run.age > item.maxAge) return false;
      if (state.accepted.includes(item.id) || state.dismissed.includes(item.id))
        return false;
      const req = item.requires || {};
      return (
        C().attrs.every((attr) => L.attrs[attr] >= (req[attr] || 0)) &&
        L.money >= (req.money || 0) &&
        Object.entries(req.interests || {}).every(
          ([interest, min]) => (state.interests[interest] || 0) >= min
        ) &&
        (req.flags || []).every((flag) => state.flags.includes(flag))
      );
    });
  }

  function take(run, id) {
    if (remaining(run) === 0 || atCrossroads(run)) return false;
    const item = opportunities(run).find((op) => op.id === id);
    if (!item) return false;
    const state = run.free,
      L = run.life,
      effects = item.effects || {},
      before = L.money;
    const tally = applyFx(L, effects);
    if (effects.money) L.money = Math.max(0, L.money + effects.money);
    if (effects.study && L.edu.programme) L.edu.effort += effects.study;
    countInterest(state, effects.interest);
    if (effects.flag && !state.flags.includes(effects.flag))
      state.flags.push(effects.flag);
    if (effects.route) run.route = effects.route;
    state.spent++;
    state.accepted.push(id);
    L.last = { fx: tally, money: L.money - before };
    run.entries.push({
      kind: 'opportunity',
      opportunityId: id,
      age: run.age,
      place: item.place,
      title: item.title,
      label: item.actionLabel,
      outcome: item.outcome,
    });
    return true;
  }

  function dismiss(run, id) {
    if (!opportunities(run).some((item) => item.id === id)) return false;
    run.free.dismissed.push(id);
    return true;
  }

  // ---- Study ---------------------------------------------------------------

  function costLine(run, p) {
    if (p.cost > 0) return cash(run, p.cost) + ' a year';
    if (p.cost < 0) return 'Pays ' + cash(run, -p.cost) + ' a year';
    return 'No fees';
  }
  function programmeView(run, p) {
    const L = run.life,
      gaps = studyGaps(run, p);
    const current = L.edu.programme === p.id;
    if (!current && L.edu.programme)
      gaps.push('You are already enrolled in ' + programmeOf(run).name + '.');
    if (!current && !gaps.length) {
      const jobSlots = L.job ? (L.job.part ? 1 : 2) : 0;
      if (p.load === 2 && jobSlots === 2)
        gaps.push('A full-time course does not fit beside a full-time job.');
      else if (remaining(run) < p.load)
        gaps.push(
          'Needs ' + p.load + ' free time slot' + (p.load > 1 ? 's' : '') + ' this year.'
        );
    }
    return {
      id: p.id,
      name: p.name,
      blurb: p.blurb || '',
      years: p.years,
      load: p.load,
      cost: p.cost,
      costLine: costLine(run, p),
      fields: p.field ? null : p.fields || null,
      current,
      locked: gaps[0] || null,
      gaps,
    };
  }
  // Courses a visitor can sign up for at this place.
  function study(run, place) {
    if (run.status !== 'active') return [];
    ensure(run);
    const def = placeDef(run, place);
    if (!def || run.age < R(run).legal.leave) return [];
    const L = run.life;
    return R(run)
      .programmes.filter(
        (p) =>
          p.place === def.kind &&
          !p.compulsory &&
          (L.edu.programme === p.id ||
            (adds(run, p) &&
              !(p.needs?.maxLevel < L.edu.level) &&
              !(entryAge(run, p) + 5 < run.age) &&
              (p.id !== 'cn-retake' || !L.edu.done.includes(p.id))))
      )
      .map((p) => programmeView(run, p))
      .filter((item) => item.current || !item.locked || item.gaps.length < 3);
  }

  function startProgramme(run, p, field) {
    const L = run.life;
    L.edu.programme = p.id;
    L.edu.year = 1;
    L.edu.effort = 0;
    L.edu.field = p.field || field || null;
    if (L.job && !L.job.part && p.load === 2) L.job = null;
    const where = placeDef(run, placeOfKind(run, p.place));
    mark(
      run,
      'Started ' + lower(p.name),
      where.name,
      p.years +
        (p.years === 1 ? ' year' : ' years') +
        (L.edu.field
          ? ' in ' + C().fields[L.edu.field].name.toLowerCase()
          : '') +
        '. ' +
        costLine(run, p) +
        '.',
      { place: where.index }
    );
  }
  const lower = (s) => (/^[A-Z][a-z]/.test(s) && !/^(Gymnasium|Realschule|Werkrealschule|Grundschule|Meister|ITI|Abitur)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

  function enrol(run, id, field) {
    if (run.status !== 'active') return false;
    ensure(run);
    const p = C().programme(run.region, id);
    if (!p || p.compulsory || p.auto) return false;
    const item = programmeView(run, p);
    if (item.locked || item.current) return false;
    if (item.fields && !item.fields.includes(field)) return false;
    startProgramme(run, p, field);
    return true;
  }

  function leaveCourse(run) {
    const p = programmeOf(run);
    if (!p || p.compulsory) return false;
    run.life.edu.programme = null;
    run.life.edu.year = 0;
    mark(run, 'Left ' + lower(p.name), 'Unfinished', 'The place went to someone on the waiting list.');
    unwind(run, 'Started ' + lower(p.name));
    return true;
  }

  function examScore(run, p) {
    const L = run.life,
      a = L.attrs;
    const effort = Math.min(100, 20 + (80 * L.edu.effort) / (p.years * 2));
    const noise = (rng(run, 11)() - 0.5) * 12;
    return clamp(
      Math.round(
        0.6 * a.smarts + 0.3 * effort + 0.05 * a.mood + 0.05 * a.health + noise
      ),
      0,
      100
    );
  }

  // ---- Work ----------------------------------------------------------------

  function payFor(run, def, state) {
    if (state.id === 'own') return state.income || 0;
    const base = def.levels[state.level].pay;
    const elite = run.life.edu.elite && def.id === 'office' ? 1.1 : 1;
    return Math.round(
      base *
        (1 + Math.min(0.3, (state.years || 0) * 0.02)) *
        (1 + (state.raise || 0)) *
        elite *
        (state.part ? 0.5 : 1)
    );
  }
  function ageGap(run) {
    const reg = R(run);
    return run.age < reg.legal.work ? reg.law.work : null;
  }
  function mustBePartTime(run) {
    const p = programmeOf(run);
    return (p && p.load === 2) || (run.age < 18 && !!p);
  }
  // Work on the workshop floor or on a delivery round.
  const heavyWork = (job, level) =>
    job.key === 'health' || !!job.levels[level]?.needs.heavy;
  // From the pension age on employers offer less. Returns why a post is closed.
  function lateGap(run, job) {
    const reg = R(run),
      rules = C().working,
      health = run.life.attrs.health;
    if (run.age < reg.legal.pension) return null;
    if (run.age >= rules.lastHire)
      return 'Nobody is taken on for a new post from ' + rules.lastHire + '.';
    if (job.formal && reg.mandatory) return reg.law.retire;
    if (heavyWork(job, 0)) return 'Heavy work stops at the pension age.';
    if (health < rules.health)
      return 'Past the pension age a post needs Health ' + rules.health + ' (you have ' + health + ').';
    return null;
  }
  function jobs(run, place) {
    if (run.status !== 'active') return [];
    ensure(run);
    const def = placeDef(run, place);
    if (!def || run.age < C().opens(run.region, def.kind)) return [];
    const L = run.life,
      reg = R(run),
      young = ageGap(run),
      late = run.age >= reg.legal.pension;
    if (run.age < reg.legal.work - 2) return [];
    // Time a new post could use: what is free, plus what the present job takes.
    const room = remaining(run) + (L.job ? (L.job.part ? 1 : 2) : 0);
    const closed = run.age >= C().working.lastHire;
    const list = C()
      .jobs.filter(
        (job) => job.place === def.kind && (!closed || L.job?.id === job.id)
      )
      .map((job) => {
        let level = -1;
        for (let i = job.levels.length - 1; i >= 0; i--)
          if (!jobGaps(run, job.levels[i].needs).length) {
            level = i;
            break;
          }
        const student = mustBePartTime(run);
        if (student && level > 0) level = 0;
        // A pensioner is taken on for ordinary work, not to lead a team.
        if (late && level > 1) level = 1;
        const shown = Math.max(0, level);
        const gaps = level < 0 ? jobGaps(run, job.levels[0].needs) : [];
        if (young) gaps.unshift(young);
        const field = L.edu.degree || L.edu.trade;
        const current = L.job?.id === job.id;
        const old = current ? null : lateGap(run, job);
        if (old) gaps.unshift(old);
        if (!current && !gaps.length && room < 1)
          gaps.push('Needs a free time slot this year.');
        // A pensioner is taken on part-time, and the ladder stops there.
        const partOnly = student || late;
        const next = late ? null : job.levels[shown + 1];
        return {
          id: job.id,
          level: shown,
          title: C().jobTitle(run.region, job, shown, field),
          pay: payFor(run, job, { id: job.id, level: shown }),
          partPay: payFor(run, job, { id: job.id, level: shown, part: true }),
          partOnly,
          tight: !partOnly && room < 2,
          current,
          locked: gaps[0] || null,
          next: next
            ? {
                title: C().jobTitle(run.region, job, shown + 1, field),
                gaps: jobGaps(run, next.needs),
              }
            : null,
        };
      });
    if (def.kind === C().business.place && run.age >= 18 && (!closed || L.job?.id === 'own')) {
      const b = C().business,
        gaps = jobGaps(run, b.needs);
      if (L.money < b.capital)
        gaps.push(
          'Needs ' + cash(run, b.capital) + ' to set up. You have ' + cash(run, Math.max(0, L.money)) + '.'
        );
      if (L.job?.id !== 'own' && !gaps.length && room < 2)
        gaps.push('Needs 2 free time slots this year.');
      list.push({
        id: 'own',
        level: 0,
        title: b.title[run.region],
        pay: 0,
        capital: b.capital,
        own: true,
        current: L.job?.id === 'own',
        locked: gaps[0] || null,
        next: null,
      });
    }
    return list;
  }

  function takeJob(run, place, id, part = false) {
    const offer = jobs(run, place).find((item) => item.id === id);
    if (!offer || offer.locked || offer.current) return false;
    const L = run.life;
    if (offer.partOnly) part = true;
    if (offer.own) part = false;
    const held = L.job ? (L.job.part ? 1 : 2) : 0;
    if (remaining(run) + held < (part ? 1 : 2)) return false;
    if (offer.own) L.money -= offer.capital;
    const began = offer.own
      ? 'Opened ' + lower(offer.title)
      : 'Started work as ' + article(offer.title);
    L.job = {
      id,
      level: offer.level,
      part,
      years: 0,
      merit: 0,
      raise: 0,
      field: L.edu.degree || L.edu.trade || null,
      income: 0,
      since: run.age,
      began,
    };
    L.work.title = jobLabel(run);
    const where = placeDef(run, place);
    mark(
      run,
      began,
      where.name,
      offer.own
        ? 'You put ' + cash(run, offer.capital) + ' into stock, a counter and a sign.'
        : (part ? 'Part-time, ' : 'Full-time, ') + cash(run, payFor(run, jobDef(run), L.job)) + ' a year.',
      { place }
    );
    return true;
  }
  const article = (s) => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + lower(s);

  // A post or a course given up in the year it began stays in the journal and
  // leaves the life course as it was.
  function unwind(run, began) {
    const path = run.life.path;
    const at = path.findLastIndex(
      (step) => step.age === run.age && step.text === began
    );
    if (at < 0) return;
    path.pop();
    path.splice(at, 1);
  }
  function leaveJob(run, why) {
    const L = run.life,
      job = L.job;
    if (!job) return false;
    const label = jobLabel(run);
    L.job = null;
    if (why !== 'quiet') {
      mark(run, why || 'Left work as ' + article(label), label, 'You handed back the keys.');
      if (!why && job.since === run.age && job.began) unwind(run, job.began);
    }
    return true;
  }

  function pensionFor(run) {
    const L = run.life;
    return Math.max(
      R(run).basicPension,
      Math.round(L.work.best * Math.min(0.5, (L.work.total / 40) * 0.55))
    );
  }
  // The pension is drawn from the pension age whether or not work goes on.
  // Retiring ends the work. A pensioner who later stops a casual job has
  // already retired once, so the life course records only the job ending.
  function retire(run) {
    const L = run.life,
      own = L.job?.id === 'own',
      label = L.job ? jobLabel(run) : '',
      again = L.retired;
    L.job = null;
    L.retired = true;
    L.pension = Math.max(L.pension || 0, pensionFor(run));
    if (again) {
      if (label)
        mark(
          run,
          own ? 'Closed ' + lower(label) : 'Stopped work as ' + article(label),
          'Retired',
          'The pension of ' + cash(run, L.pension) + ' a year carries on.'
        );
      return;
    }
    mark(
      run,
      'Retired',
      label || 'Pension age',
      'A pension of ' + cash(run, L.pension) + ' a year, after ' + L.work.total + ' working years.'
    );
  }
  // Lenders want a home loan repaid by a set age, so an older buyer pays more
  // of the same price at the start and the rest over fewer years.
  function homeLoan(run) {
    const home = R(run).home;
    const years = clamp(C().working.loanBy - run.age, 0, home.years);
    return { years, deposit: home.deposit + (home.years - years) * home.mortgage };
  }

  // ---- Home, partner and family -------------------------------------------

  function actions(run, place) {
    if (run.status !== 'active') return [];
    ensure(run);
    const def = placeDef(run, place);
    if (!def) return [];
    const L = run.life,
      reg = R(run),
      living = C().living,
      list = [],
      free = remaining(run);
    const need = (cost, slots = 1) =>
      cost > L.money
        ? 'Costs ' + cash(run, cost) + '. You have ' + cash(run, Math.max(0, L.money)) + '.'
        : free < slots
          ? 'Needs a free time slot this year.'
          : null;
    if (def.kind === 'home') {
      if (run.age >= 18 && L.home === 'family')
        list.push({
          id: 'move-out',
          label: 'Move into a place of your own',
          detail: 'Rent, food and bills come to about ' + cash(run, living.rent + living.basics) + ' a year.',
          cost: 8,
          slots: 1,
          locked: need(8),
        });
      if (run.age >= 18 && L.home !== 'own') {
        const loan = homeLoan(run),
          by = C().working.loanBy;
        list.push({
          id: 'buy-home',
          label: 'Buy a home',
          detail: loan.years
            ? (loan.years < reg.home.years
                ? 'Lenders want a home loan repaid by ' + by + '. '
                : '') +
              'A deposit of ' +
              cash(run, loan.deposit) +
              ', then ' +
              cash(run, reg.home.mortgage) +
              ' a year for ' +
              loan.years +
              (loan.years === 1 ? ' year' : ' years') +
              ' in place of rent.'
            : 'Lenders want a home loan repaid by ' +
              by +
              ', so the whole price of ' +
              cash(run, loan.deposit) +
              ' is due at once.',
          cost: loan.deposit,
          slots: 1,
          locked: need(loan.deposit),
        });
      }
      if (L.partner && !L.partner.married)
        list.push({
          id: 'marry',
          label: 'Marry ' + L.partner.name,
          detail: 'A wedding costs about ' + cash(run, reg.wedding) + '. You share a household afterwards.',
          cost: reg.wedding,
          slots: 1,
          locked:
            run.age < reg.legal.marriage
              ? reg.law.marriage
              : run.age - L.partner.since < 1
                ? 'You have only just met.'
                : L.partner.bond < 60
                  ? 'Spend more time together first.'
                  : need(reg.wedding),
        });
      if (L.partner && run.age >= 18 && run.age <= 45 && L.children.length < 3)
        list.push({
          id: 'try-child',
          label: L.expecting ? 'Hoping for a child' : 'Plan for a child',
          detail: L.expecting
            ? 'You and ' + L.partner.name + ' are hoping for a child next year.'
            : 'A small child takes one time slot a year until school age and costs about ' +
              cash(run, living.child) +
              ' a year until 18.',
          cost: 0,
          slots: 0,
          locked: L.expecting ? 'Already decided.' : null,
        });
      if (L.job && run.age >= reg.legal.pension)
        list.push({
          id: 'retire',
          label: L.retired ? 'Stop working' : 'Retire',
          detail:
            'Stop work and live on your pension of about ' +
            cash(run, Math.max(L.pension || 0, pensionFor(run))) +
            ' a year.',
          cost: 0,
          slots: 0,
          locked: null,
        });
    }
    const job = jobDef(run);
    if (job && job.place === def.kind && L.job.id !== 'own') {
      if (L.job.part)
        list.push({
          id: 'full-time',
          label: 'Go full-time',
          detail: 'Two time slots a year for the full wage. Promotion needs full-time years.',
          cost: 0,
          slots: 0,
          locked: mustBePartTime(run)
            ? run.age < 18
              ? 'Pupils under 18 may only work part-time.'
              : 'A full-time course leaves room for part-time work only.'
            : run.age >= reg.legal.pension
              ? 'Past the pension age a part-time post stays part-time.'
              : free < 1
                ? 'Needs another free time slot this year.'
                : null,
        });
      else
        list.push({
          id: 'part-time',
          label: 'Cut to part-time',
          detail: 'One time slot a year for half the wage.',
          cost: 0,
          slots: 0,
          locked: null,
        });
    }
    if (job && job.place === def.kind)
      list.push({
        id: 'quit',
        label: L.job.id === 'own' ? 'Close the business' : 'Hand in your notice',
        detail: 'Free the time this job takes.',
        cost: 0,
        slots: 0,
        locked: null,
      });
    const p = programmeOf(run);
    if (p && p.place === def.kind && !p.compulsory)
      list.push({
        id: 'leave-course',
        label: 'Leave the course',
        detail: 'Stop ' + lower(p.name) + ' without the certificate.',
        cost: 0,
        slots: 0,
        locked: null,
      });
    return list;
  }

  function doAction(run, place, id) {
    const item = actions(run, place).find((action) => action.id === id);
    if (!item || item.locked) return false;
    const L = run.life,
      reg = R(run),
      where = placeDef(run, place);
    L.money -= item.cost;
    run.free.spent += item.slots;
    if (id === 'move-out') {
      L.home = 'rent';
      const tally = applyFx(L, { mood: 6, social: 2 });
      L.last = { fx: tally, money: -item.cost };
      mark(run, 'Moved into a place of your own', where.name, 'One set of keys, and the rent in your own name.');
    } else if (id === 'buy-home') {
      const loan = homeLoan(run);
      L.home = 'own';
      L.rent = 0;
      L.mortgage = loan.years;
      L.last = { fx: applyFx(L, { mood: 8 }), money: -item.cost };
      mark(
        run,
        'Bought a home',
        where.name,
        loan.years
          ? 'You paid the deposit, signed the mortgage and hung the first picture.'
          : 'You paid the whole price and hung the first picture.'
      );
    } else if (id === 'marry') {
      L.partner.married = true;
      L.partner.bond = clamp(L.partner.bond + 10, 0, 100);
      L.last = { fx: applyFx(L, { mood: 10, social: 4 }), money: -item.cost };
      mark(run, 'Married ' + L.partner.name, where.name, 'Two families at one long table.');
    } else if (id === 'try-child') {
      L.expecting = true;
      L.last = { fx: {}, money: 0 };
    } else if (id === 'retire') {
      retire(run);
      L.last = { fx: applyFx(L, { mood: 4 }), money: 0 };
    } else if (id === 'full-time' || id === 'part-time') {
      L.job.part = id === 'part-time';
      L.last = { fx: {}, money: 0 };
    } else if (id === 'quit') {
      leaveJob(run);
      L.last = { fx: {}, money: 0 };
    } else if (id === 'leave-course') {
      leaveCourse(run);
      L.last = { fx: {}, money: 0 };
    }
    return true;
  }

  // ---- Decisions: crossroads and events -----------------------------------

  function crossroadOptions(run, after) {
    const L = run.life,
      reg = R(run);
    const cred =
      after.grants?.cred ||
      (after.from && after.from[0]); // a retake year reopens the same doors
    const options = reg.programmes
      .filter(
        (p) =>
          p.from?.includes(cred) &&
          p.load === 2 &&
          p.id !== after.id &&
          !(entryAge(run, p) < run.age) &&
          (adds(run, p) || !p.grants) &&
          !(p.id === 'cn-retake' && L.edu.done.includes(p.id))
      )
      .map((p) => {
        const gaps = studyGaps(run, p);
        return {
          id: 'study:' + p.id,
          label: p.name,
          detail:
            (p.blurb ? p.blurb + ' ' : '') +
            p.years +
            (p.years === 1 ? ' year. ' : ' years. ') +
            costLine(run, p) +
            '.',
          locked: gaps[0] || null,
        };
      });
    if (run.age >= reg.legal.leave)
      options.push({
        id: 'work',
        label: run.age >= reg.legal.work ? 'Look for work' : 'Leave school',
        detail:
          run.age >= reg.legal.work
            ? 'Workplaces around town list the jobs you qualify for.'
            : reg.law.work,
        locked: null,
      });
    return options;
  }

  function fill(run, textValue, item) {
    const L = run.life;
    return String(textValue)
      .replaceAll('{partner}', item.name || L.partner?.name || 'your partner')
      .replaceAll('{place}', item.place || 'the market')
      .replaceAll('{child}', item.child || 'Your child');
  }

  function eventView(run, item) {
    const L = run.life,
      reg = R(run);
    const def = D().events.find((event) => event.id === item.id);
    if (!def) return null;
    const local = def.local?.[run.region] || {};
    const job = jobDef(run);
    return {
      kind: 'event',
      id: def.id,
      title: fill(run, local.title || def.title, item),
      body: fill(run, local.body || def.body, item),
      options: def.options.map((option) => {
        const cost = (option.cost || 0) + Math.round((option.care || 0) * reg.clinic);
        let check = null;
        if (option.check) {
          const attr =
            option.check.attr === 'key' ? job?.key || 'skill' : option.check.attr;
          check = {
            attr,
            name: C().attrNames[attr],
            min: option.check.min,
            have: L.attrs[attr],
            pass: L.attrs[attr] >= option.check.min,
          };
        }
        return {
          id: option.id,
          label: fill(run, option.label, item),
          detail: cost ? 'Costs ' + cash(run, cost) + '.' : '',
          cost,
          check,
          locked:
            cost > L.money
              ? 'Costs ' + cash(run, cost) + '. You have ' + cash(run, Math.max(0, L.money)) + '.'
              : null,
        };
      }),
    };
  }

  function pending(run) {
    if (run.status !== 'active') return null;
    ensure(run);
    const L = run.life;
    while (L.pending.length) {
      const item = L.pending[0];
      let viewed = null;
      if (item.type === 'crossroads') {
        const after = C().programme(run.region, item.after);
        const options = after ? crossroadOptions(run, after) : [];
        if (options.some((option) => !option.locked)) {
          const reg = R(run);
          const exam = after.exam && reg.exams[after.exam];
          viewed = {
            kind: 'crossroads',
            title: after.crossroads?.title || 'What next?',
            body: after.crossroads?.body || '',
            result:
              exam && after.exam in L.edu.scores
                ? exam.name + ': ' + exam.show(L.edu.scores[after.exam]) + '.'
                : '',
            options,
          };
        }
      } else if (item.type === 'field') {
        const p = C().programme(run.region, item.programme);
        if (p?.fields)
          viewed = {
            kind: 'field',
            title: 'Choose a field',
            body: p.name + ' asks you to choose what to train in. Jobs later ask for the field as well as the certificate.',
            result: '',
            options: p.fields.map((field) => ({
              id: 'field:' + field,
              label: C().fields[field].name,
              detail: fieldHint(field),
              locked: null,
            })),
          };
      } else if (item.type === 'event') viewed = eventView(run, item);
      if (viewed) return viewed;
      L.pending.shift();
    }
    return null;
  }
  function fieldHint(field) {
    return {
      tech: 'Workshops and engineering offices hire from this field.',
      care: 'Clinics hire nurses from this field.',
      business: 'Offices, shops and kitchens hire from this field.',
      teach: 'Schools hire teachers from this field.',
    }[field];
  }

  function special(run, effects, item) {
    const L = run.life;
    if (!effects) return;
    if (effects.busy) L.busy.push(fill(run, effects.busy, item));
    if (effects.partner === 'start') {
      L.partner = { name: item.name, since: run.age, bond: 45, married: false };
      if (item.npc) L.partner.npc = item.npc;
    }
    if (effects.partner === 'end') {
      const was = L.partner;
      L.partner = null;
      L.expecting = false;
      if (was?.married) L.money = Math.round(L.money * 0.7);
      mark(run, was?.married ? 'Divorced' : 'Parted from ' + (was?.name || 'a partner'), was?.name || '', 'You wished each other well.');
    }
    if (effects.bond && L.partner)
      L.partner.bond = clamp(L.partner.bond + effects.bond, 0, 100);
    if (effects.job === 'lose' && L.job) leaveJob(run, 'Lost your post as ' + article(jobLabel(run)));
    if (effects.job === 'severance' && L.job) {
      L.money += Math.round(payFor(run, jobDef(run), L.job) * 0.4);
      leaveJob(run, 'Took severance as ' + article(jobLabel(run)));
    }
    if (effects.raise && L.job) L.job.raise = (L.job.raise || 0) + effects.raise;
    if (effects.rent) L.rent = Math.max(-10, L.rent + effects.rent);
  }

  function decide(run, optionId) {
    const current = pending(run);
    if (!current) return false;
    const option = current.options.find((item) => item.id === optionId);
    if (!option || option.locked) return false;
    const L = run.life,
      item = L.pending[0],
      before = L.money;
    if (current.kind === 'crossroads') {
      if (optionId === 'work') {
        L.pending.shift();
        const grown = run.age >= R(run).legal.work;
        mark(
          run,
          run.age >= 18 ? 'Went looking for work' : 'Left school',
          current.title,
          grown
            ? 'Workplaces around town list the jobs you qualify for.'
            : R(run).law.work
        );
        L.last = {
          fx: {},
          money: 0,
          text: grown
            ? 'School is behind you. Visit a workplace to see who is hiring.'
            : 'School is behind you. ' + R(run).law.work,
        };
        return true;
      }
      const p = C().programme(run.region, optionId.slice(6));
      if (p.fields && !p.field) {
        L.pending[0] = { type: 'field', programme: p.id };
        return true;
      }
      L.pending.shift();
      startProgramme(run, p);
      L.last = { fx: {}, money: 0, text: 'You enrolled. ' + p.name + ' starts this year.' };
      return true;
    }
    if (current.kind === 'field') {
      const p = C().programme(run.region, item.programme);
      L.pending.shift();
      startProgramme(run, p, optionId.slice(6));
      L.last = { fx: {}, money: 0, text: 'You enrolled. ' + p.name + ' starts this year.' };
      return true;
    }
    const def = D().events.find((event) => event.id === item.id);
    const raw = def.options.find((choice) => choice.id === optionId);
    const branch = raw.check ? (option.check.pass ? raw.pass : raw.fail) : raw;
    L.pending.shift();
    const tally = applyFx(L, { ...(raw.check ? {} : raw.fx), ...(branch.fx || {}) });
    L.money += (branch.earn || raw.earn || 0) - option.cost;
    if (branch.effort && L.edu.programme) L.edu.effort += branch.effort;
    special(run, raw.check ? branch.special : raw.special, item);
    const outcome = fill(run, branch.outcome || '', item);
    L.last = { fx: tally, money: L.money - before, text: outcome };
    run.entries.push({
      kind: 'event',
      eventId: def.id,
      age: run.age,
      title: current.title,
      label: option.label,
      outcome,
    });
    return true;
  }

  function seenLately(run, id, years) {
    const last = run.life.seen[id];
    return Number.isInteger(last) && run.age - last < years;
  }
  function eventFits(run, def) {
    const L = run.life,
      a = L.attrs,
      reg = R(run);
    if (def.forced) return false;
    if (run.age < def.min || run.age > def.max) return false;
    if (def.once ? def.id in L.seen : seenLately(run, def.id, 8)) return false;
    switch (def.when) {
      case 'poor-teen':
        return (
          run.wealth.funds <= 2 &&
          run.age >= reg.legal.work &&
          L.money < 14 &&
          !!L.edu.programme
        );
      case 'valued': {
        const job = jobDef(run);
        return !!job && L.job.id !== 'own' && L.job.level >= 1 && a[job.key] >= 65;
      }
      case 'renting':
        return L.home === 'rent';
      case 'has-savings':
        return L.money >= 30;
      case 'known':
        return a.social >= 55;
      case 'handy':
        return a.skill >= 50;
      default:
        return true;
    }
  }

  // At most one event a year. Some are consequences of the character's state,
  // the rest are drawn from the deck for their age.
  function drawEvent(run) {
    const L = run.life,
      a = L.attrs,
      random = rng(run, 3);
    const add = (id, extra = {}) => {
      L.seen[id] = run.age;
      L.pending.push({ type: 'event', id, ...extra });
      return true;
    };
    if (run.age >= 16 && a.mood < 22 && !seenLately(run, 'burnout', 3))
      return add('burnout');
    const sick =
      0.03 +
      Math.max(0, 55 - a.health) * 0.006 +
      Math.max(0, run.age - 60) * 0.004 -
      (L.checkup === run.age - 1 ? 0.03 : 0);
    if (random() < Math.max(0.01, sick) && !seenLately(run, 'ill', 2))
      return add('ill');
    if (L.partner && L.partner.bond < 20) return add('growing-apart');
    if (
      L.job &&
      L.job.id !== 'own' &&
      L.job.years >= 1 &&
      random() < (L.job.level ? 0.03 : 0.05) &&
      !seenLately(run, 'layoff', 4)
    )
      return add('layoff');
    const grown = L.children.find((child) => run.age - child.born >= 27);
    if (grown && !('grandchild' in L.seen) && random() < 0.3)
      return add('grandchild', { child: grown.name });
    if (
      !L.partner &&
      run.age >= 17 &&
      run.age <= 55 &&
      random() < 0.05 + a.social * 0.002 &&
      !seenLately(run, 'meet-someone', 2)
    ) {
      const names = partnerNames[run.region];
      const spots = places(run).filter((place) =>
        ['eatery', 'leisure', 'park', 'community', 'market'].includes(place.kind)
      );
      // When the town knows its people, the someone is one of them.
      const local = hooks.partner ? hooks.partner(run, random) : null;
      return add('meet-someone', {
        name: local ? local.name : names[Math.floor(random() * names.length)],
        npc: local ? local.id : undefined,
        place: spots[Math.floor(random() * spots.length)].name,
      });
    }
    if (random() >= 0.4) return false;
    const pool = D().events.filter((def) => eventFits(run, def));
    let point = random() * pool.reduce((sum, def) => sum + def.weight, 0);
    for (const def of pool) {
      point -= def.weight;
      if (point < 0) return add(def.id);
    }
    return false;
  }

  // ---- The turn of the year -------------------------------------------------

  function finishProgramme(run, p, notes) {
    const L = run.life,
      reg = R(run);
    let line = 'You finished ' + lower(p.name) + '.';
    if (p.exam) {
      const score = examScore(run, p);
      L.edu.scores[p.exam] = Math.max(L.edu.scores[p.exam] ?? 0, score);
      line += ' ' + reg.exams[p.exam].name + ': ' + reg.exams[p.exam].show(score) + '.';
    }
    const field = L.edu.field;
    grant(L, p, field);
    L.edu.programme = null;
    L.edu.year = 0;
    L.edu.effort = 0;
    notes.push({ major: true, k: 'school', t: line });
    if (p.grants)
      mark(
        run,
        'Finished ' + lower(p.name),
        p.grants.name,
        (p.exam ? reg.exams[p.exam].name + ': ' + reg.exams[p.exam].show(L.edu.scores[p.exam]) + '. ' : '') +
          (field && (p.grants.trade || p.grants.degree)
            ? 'Field: ' + C().fields[field].name.toLowerCase() + '.'
            : 'Another certificate for the folder.')
      );
    applyFx(L, { mood: p.compulsory && !p.exam ? 1 : 4 });
    if (p.next) {
      const next = C().programme(run.region, p.next);
      L.edu.programme = next.id;
      L.edu.year = 1;
      notes.push({ major: true, k: 'school', t: 'Next comes ' + lower(next.name) + '.' });
      L.path.push({ age: run.age + 1, text: 'Started ' + lower(next.name) });
    } else if (p.load === 2 && (p.crossroads || crossroadOptions(run, p).length > 1)) {
      // Evening and part-time courses end without a fork: the next step is
      // found at the school, the college or a workplace.
      L.pending.push({ type: 'crossroads', after: p.id });
    }
  }

  function settle(run, notes) {
    const L = run.life,
      reg = R(run),
      living = C().living,
      a = L.attrs;
    const idle = remaining(run);
    if (idle > 0 && run.age >= 3) {
      applyFx(L, { mood: Math.min(2, idle), health: idle >= 2 ? 1 : 0 });
      notes.push({
        k: 'rest',
        t: 'You left ' + idle + ' time slot' + (idle > 1 ? 's' : '') + ' free and rested.',
      });
    }

    const p = programmeOf(run);
    if (inKindergarten(run)) applyFx(L, { social: 1, smarts: 1 });
    if (p) {
      applyFx(L, p.gains);
      if (p.cost > 0) {
        if (L.money >= p.cost) L.money -= p.cost;
        else {
          const loan = p.cost - Math.max(0, L.money);
          L.money = 0;
          L.debt += loan;
          notes.push({ major: true,
            k: 'money',
            t: 'Fees of ' + cash(run, p.cost) + ' were more than you had. ' + cash(run, loan) + ' went on a student loan.',
          });
        }
      } else if (p.cost < 0) L.money -= p.cost;
      if (L.edu.year >= p.years) finishProgramme(run, p, notes);
      else {
        L.edu.year++;
        notes.push({
          k: 'school',
          t: p.name + ': year ' + L.edu.year + ' of ' + p.years + ' begins.',
        });
      }
    }

    let income = 0;
    const def = jobDef(run);
    if (def) {
      const job = L.job;
      if (job.id === 'own') {
        const noise = (rng(run, 5)() - 0.5) * 50;
        job.income = Math.max(
          20,
          Math.round(45 + 0.55 * a.skill + 0.45 * a.social + 0.3 * a.smarts + noise)
        );
        applyFx(L, { mood: job.income >= 90 ? 2 : -2, social: 1 });
      } else applyFx(L, def.yearly);
      const pay = payFor(run, def, job);
      income += pay;
      L.money += pay;
      job.years++;
      L.work.total++;
      if (!job.part) L.work.best = Math.max(L.work.best, pay);
      notes.push({
        k: 'work',
        t: jobLabel(run) + ': you earned ' + cash(run, pay) + '.',
      });
      if (job.id !== 'own') {
        const key = a[def.key];
        job.merit += 1 + (key >= 60 ? 0.5 : 0) + (key >= 80 ? 0.5 : 0);
        const next = def.levels[job.level + 1];
        if (next && job.merit >= 4 && !job.part && run.age < reg.legal.pension) {
          const gaps = jobGaps(run, next.needs);
          if (!gaps.length) {
            job.level++;
            job.merit = 0;
            job.years = 0;
            applyFx(L, { mood: 5 });
            const label = jobLabel(run);
            L.work.title = label;
            notes.push({ major: true, k: 'work', t: 'Promoted to ' + lower(label) + '.' });
            mark(run, 'Promoted to ' + lower(label), placeDef(run, placeOfKind(run, def.place)).name, cash(run, payFor(run, def, job)) + ' a year from now on.');
          } else if (!job.passed) {
            job.passed = true;
            notes.push({ major: true,
              k: 'work',
              t: 'You were passed over for ' + lower(C().jobTitle(run.region, def, job.level + 1, job.field)) + '. ' + gaps[0] + '.',
            });
          }
        }
      }
    }

    if (L.pension) {
      income += L.pension;
      L.money += L.pension;
      notes.push({ k: 'money', t: 'Pension: ' + cash(run, L.pension) + '.' });
    }

    if (run.age < 18) {
      L.money += run.wealth?.funds || 2;
      if (income > 0) {
        const share = Math.round(income / 2);
        L.money -= share;
        notes.push({ k: 'money', t: 'Half your wages, ' + cash(run, share) + ', went to the household.' });
      }
    } else {
      const tax = Math.round(Math.max(0, income - living.allowance) * living.tax);
      let housing =
        L.home === 'own'
          ? living.own + (L.mortgage > 0 ? reg.home.mortgage : 0)
          : L.home === 'rent'
            ? living.rent + L.rent
            : Math.min(living.family, Math.round(income * 0.25));
      if (L.home === 'own' && L.mortgage > 0 && --L.mortgage === 0)
        notes.push({ major: true, k: 'home', t: 'The last mortgage payment went out. The home is paid for.' });
      if (L.partner && L.home !== 'family') housing = Math.round(housing / 2);
      const dependants = L.children.filter(
        (child) => run.age - child.born < 18
      ).length;
      const needs =
        housing +
        (L.home === 'family' ? 0 : living.basics) +
        dependants * living.child;
      const spare = income - tax - needs;
      const everyday = spare > 0 ? Math.round(spare * living.lifestyle) : 0;
      L.money -= tax + needs + everyday;
      if (income > 0 || needs > 0)
        notes.push({
          k: 'money',
          t:
            (tax ? 'Tax and insurance ' + cash(run, tax) + '. ' : '') +
            (needs
              ? 'Housing, food' +
                (dependants ? ' and ' + (dependants > 1 ? 'children' : 'child') : '') +
                ' ' +
                cash(run, needs) +
                '. '
              : '') +
            (everyday ? 'Everyday spending ' + cash(run, everyday) + '. ' : '') +
            (spare - everyday >= 0
              ? 'You put ' + cash(run, spare - everyday) + ' aside.'
              : 'You drew ' + cash(run, everyday - spare) + ' from savings.'),
        });
      if (L.debt > 0 && income > 0) {
        const pay = Math.min(L.debt, Math.round(income * 0.12));
        L.debt -= pay;
        L.money -= pay;
        notes.push({
          k: 'money',
          t: 'Student loan repayment: ' + cash(run, pay) + (L.debt ? '. ' + cash(run, L.debt) + ' left.' : '. The loan is cleared.'),
        });
      }
    }
    if (L.money < 0 && L.home === 'rent' && run.age < 60 && !L.partner) {
      L.home = 'family';
      L.rent = 0;
      L.money = 0;
      applyFx(L, { mood: -4 });
      notes.push({ major: true, k: 'money', t: 'The rent outran your savings. You gave up the flat and moved back in with family.' });
      mark(run, 'Moved back in with family', 'Money ran short', 'Your old room still had the same curtains.');
    }
    if (L.money < 0) {
      if (run.age >= 60 && L.children.some((child) => run.age - child.born >= 22)) {
        notes.push({ k: 'money', t: 'Your pension did not stretch. Your children covered the difference.' });
      } else if (a.social >= 60) {
        applyFx(L, { social: -3 });
        notes.push({ major: true, k: 'money', t: 'Money ran out. Friends and family carried you through the gap.' });
      } else {
        applyFx(L, { mood: -6, health: -3 });
        notes.push({ major: true, k: 'money', t: 'Money ran out before the year did. You went without.' });
      }
      L.money = 0;
    }

    if (L.partner) {
      L.partner.bond = clamp(L.partner.bond - (L.partner.married ? 4 : 5), 0, 100);
      if (L.partner.bond >= 50) applyFx(L, { mood: 2 });
    }
    const adultKids = L.children.filter((child) => run.age - child.born >= 18).length;
    if (run.age >= 65 && adultKids) applyFx(L, { mood: Math.min(2, adultKids) });
    else if (L.children.length) applyFx(L, { mood: 1 });

    const adrift =
      run.age >= 18 && !L.job && !L.edu.programme && !L.retired &&
      !(youngest(run) && run.age - youngest(run).born < 6);
    if (adrift) {
      applyFx(L, { mood: -3 });
      notes.push({ k: 'work', t: 'You had no work or course this year.' });
    }
    if (run.age >= 12 && a.social < 25) applyFx(L, { mood: -2 });
    L.attrs.mood = clamp(a.mood + Math.round((55 - a.mood) * 0.15), 0, 100);
    if (run.age >= 6)
      for (const attr of ['smarts', 'skill', 'social'])
        if (a[attr] > 60) L.attrs[attr] -= a[attr] > 85 ? 2 : 1;
    const wear =
      run.age >= 80
        ? -3
        : run.age >= 65
          ? -2
          : run.age >= 45 || (run.age >= 30 && a.health > 70)
            ? -1
            : 0;
    applyFx(L, {
      health: wear + (a.mood >= 80 ? 1 : 0) - (a.mood < 25 ? 1 : 0),
    });
    if (run.age >= 75) applyFx(L, { smarts: -1 });
  }

  // Sampled lifespans come from the life table. Good health can add a few late
  // years, and very poor health can end a life early.
  function dies(run) {
    const L = run.life,
      health = L.attrs.health;
    if (run.age >= 100) return true;
    if (run.age >= run.lifespan) {
      const cap = clamp(Math.floor((health - 50) / 7), 0, 6);
      if (run.lifespan >= 60 && health >= 62 && L.bonus < cap) {
        L.bonus++;
        return false;
      }
      return true;
    }
    return run.age >= 35 && health <= 8 && rng(run, 23)() < 0.35;
  }

  // From the pension age on. The pension is drawn, a formal post ends where
  // contracts say so, heavy work stops, and other work goes on only while
  // health carries it.
  function lateYear(run, notes) {
    const L = run.life,
      reg = R(run),
      def = jobDef(run),
      arriving = !L.pension,
      law = arriving ? reg.law.pension + ' ' : '';
    if (arriving) L.pension = pensionFor(run);
    if (run.age === C().working.lastHire)
      notes.push({
        major: true,
        k: 'course',
        t:
          'You are ' +
          run.age +
          '. Nobody is taken on for a new post or starts a business from this age. Work you already have can carry on while your health holds.',
      });
    if (!L.job) {
      if (!L.retired) retire(run);
      if (arriving)
        notes.push({ major: true, k: 'course', t: law + 'Your pension is ' + cash(run, L.pension) + ' a year.' });
      return;
    }
    const own = L.job.id === 'own',
      label = jobLabel(run),
      ended = own ? 'You closed ' + lower(label) : 'Your years as ' + article(label) + ' are over';
    if (!own && def.formal && reg.mandatory) {
      retire(run);
      notes.push({ major: true, k: 'course', t: law + reg.law.retire + ' ' + ended + ', and your pension is ' + cash(run, L.pension) + ' a year.' });
    } else if (!own && heavyWork(def, L.job.level)) {
      retire(run);
      notes.push({ major: true, k: 'course', t: law + 'Heavy work stops at the pension age. ' + ended + ', and your pension is ' + cash(run, L.pension) + ' a year.' });
    } else if (L.attrs.health < C().working.health) {
      retire(run);
      notes.push({ major: true, k: 'health', t: law + 'Your health no longer carries the work. ' + ended + ', and you live on your pension of ' + cash(run, L.pension) + ' a year.' });
    } else if (arriving)
      notes.push({
        major: true,
        k: 'course',
        t:
          law +
          'You now draw a pension of ' +
          cash(run, L.pension) +
          ' a year. ' +
          (reg.mandatory ? '' : reg.law.retire + ' ') +
          'You can keep working while your health holds, or retire from home.',
      });
  }

  function begin(run, notes) {
    const L = run.life,
      reg = R(run),
      age = run.age;
    L.busy = [];
    if (L.expecting && L.partner) {
      if (rng(run, 17)() < 0.8) {
        const names = childNames[run.region].filter(
          (name) => !L.children.some((child) => child.name === name)
        );
        const name = names[Math.floor(rng(run, 19)() * names.length)];
        L.children.push({ name, born: age });
        L.expecting = false;
        applyFx(L, { mood: 10 });
        notes.push({ major: true, k: 'home', t: name + ' was born. A small child takes one time slot each year until school age.' });
        mark(run, name + ' was born', 'Family', 'You and ' + L.partner.name + ' brought ' + name + ' home.');
      } else notes.push({ k: 'home', t: 'No child yet. You are still hoping.' });
    } else L.expecting = false;
    for (const child of L.children) {
      const years = age - child.born;
      if (years === 6) notes.push({ major: true, k: 'home', t: child.name + ' starts school.' });
      if (years === 18) notes.push({ major: true, k: 'home', t: child.name + ' is grown up now.' });
    }

    if (age === reg.kinder.from)
      notes.push({ major: true, k: 'school', t: 'You start ' + lower(reg.kinder.name) + '. It takes one time slot a year.' });
    const school = firstSchool(reg);
    if (age === school.auto && !L.edu.programme && !L.edu.done.includes(school.id)) {
      L.edu.programme = school.id;
      L.edu.year = 1;
      L.edu.effort = 0;
      notes.push({ major: true, k: 'school', t: 'School is compulsory from ' + school.auto + '. You start ' + lower(school.name) + ', which takes two time slots a year.' });
      mark(run, 'Started ' + lower(school.name), placeDef(run, placeOfKind(run, 'school')).name, 'A bag, a seat and a name on a peg.');
    }
    if (age === reg.legal.work)
      notes.push({ major: true, k: 'course', t: 'You are ' + age + '. ' + reg.law.work });
    if (age === 18 && age !== reg.legal.work)
      notes.push({ major: true, k: 'course', t: 'You are 18, an adult. Your family’s budget is now your own money.' });
    if (age === reg.legal.marriage)
      notes.push({ major: true, k: 'course', t: 'You are ' + age + '. ' + reg.law.marriage });
    if (age >= reg.legal.pension) lateYear(run, notes);
    if (L.attrs.health < 25 && age >= 16)
      notes.push({ major: true, k: 'health', t: 'Your health is poor. The clinic and the park would help.' });
    drawEvent(run);
  }

  function advance(run) {
    ensure(run);
    if (run.status !== 'active' || pending(run)) return false;
    const L = run.life,
      notes = [],
      before = { ...L.attrs },
      wallet = L.money;
    settle(run, notes);
    if (dies(run)) {
      run.status = 'complete';
      L.pending = [];
      L.report = null;
      return true;
    }
    if (L.bonus && run.age >= run.lifespan)
      notes.push({ k: 'health', t: 'Good health carried you into another year.' });
    run.age++;
    ensure(run);
    begin(run, notes);
    const deltas = {};
    for (const attr of C().attrs)
      if (L.attrs[attr] !== before[attr]) deltas[attr] = L.attrs[attr] - before[attr];
    L.report = {
      age: run.age,
      notes,
      deltas,
      money: L.money - wallet,
      major: notes.some((note) => note.major),
    };
    L.last = null;
    return true;
  }

  // ---- Summaries for the screen ---------------------------------------------

  function role(run) {
    ensure(run);
    const L = run.life,
      reg = R(run),
      p = programmeOf(run);
    if (run.status !== 'active') return 'Remembered';
    if (L.job && !(p && p.load === 2)) return jobLabel(run);
    if (p) return p.role || 'Student';
    if (run.age < 1) return 'Newborn';
    if (run.age < reg.kinder.from) return 'Toddler';
    if (run.age < firstSchool(reg).auto) return reg.kinder.role;
    if (L.retired) return 'Retired';
    if (run.age < 18) return 'School leaver';
    const little = youngest(run);
    return little && run.age - little.born < 6 ? 'At home with family' : 'Between jobs';
  }

  function qualification(run) {
    const L = run.life,
      reg = R(run);
    const best = reg.programmes
      .filter((p) => p.grants && L.edu.done.includes(p.id))
      .sort(
        (x, y) =>
          (y.grants.level || 0) - (x.grants.level || 0) ||
          Number(!!y.grants.trade) - Number(!!x.grants.trade)
      )[0];
    return best ? best.grants.name : '';
  }

  function sheet(run) {
    ensure(run);
    const L = run.life,
      p = programmeOf(run),
      def = jobDef(run),
      facts = [];
    if (p) facts.push(['School', p.name + ', year ' + L.edu.year + ' of ' + p.years]);
    else if (inKindergarten(run)) facts.push(['School', R(run).kinder.name]);
    if (def)
      facts.push([
        'Work',
        jobLabel(run) + (L.job.part ? ', part-time' : ''),
      ]);
    const paper = qualification(run);
    if (paper) facts.push(['Qualification', paper]);
    if (L.edu.trade) facts.push(['Trained in', C().fields[L.edu.trade].name]);
    if (L.edu.degree && L.edu.degree !== L.edu.trade)
      facts.push(['Degree in', C().fields[L.edu.degree].degree]);
    if (run.age >= 18)
      facts.push([
        'Home',
        {
          family: 'With family',
          rent: 'Rented',
          own: L.mortgage > 0 ? 'Owned, ' + L.mortgage + ' mortgage years left' : 'Owned outright',
        }[L.home],
      ]);
    if (L.partner)
      facts.push([L.partner.married ? 'Married to' : 'Partner', L.partner.name]);
    if (L.children.length)
      facts.push([
        L.children.length > 1 ? 'Children' : 'Child',
        L.children
          .map((child) => child.name + ' (' + Math.max(0, run.age - child.born) + ')')
          .join(', '),
      ]);
    if (L.pension) facts.push(['Pension', cash(run, L.pension) + ' a year']);
    if (L.debt) facts.push(['Student loan', cash(run, L.debt)]);
    return {
      role: role(run),
      facts,
      attrs: { ...L.attrs },
      money: L.money,
      moneyLabel: run.age < 18 ? 'Family budget' : 'Savings',
      moneyText: cash(run, L.money),
    };
  }

  // What has happened so far, then what this country's calendar holds next.
  function course(run) {
    ensure(run);
    const L = run.life,
      reg = R(run);
    const past = [{ age: 0, text: 'Born in ' + TOWNS[run.region].name, state: 'past' }].concat(
      L.path.filter((item) => item.age <= run.age).map((item) => ({ ...item, state: 'past' }))
    );
    const ahead = reg.course
      .filter(([age]) => age > run.age)
      .map(([age, textValue]) => ({ age, text: textValue, state: 'ahead' }));
    return { past, now: { age: run.age, text: role(run), state: 'now' }, ahead };
  }

  // A scene from the town's stories: its effects, an optional slot of time,
  // and a journal entry. Returns false when the time or money is not there.
  function story(run, eff = {}) {
    ensure(run);
    if (run.status !== 'active') return false;
    const L = run.life,
      before = L.money;
    if (eff.slot) {
      if (remaining(run) <= 0) return false;
      run.free.spent++;
    }
    if (eff.money < 0 && L.money < -eff.money) return false;
    const tally = applyFx(L, eff.fx || {});
    if (eff.money) L.money += eff.money;
    if (eff.effort && L.edu.programme) L.edu.effort += eff.effort;
    if (eff.merit && L.job) L.job.merit += eff.merit;
    if (eff.partner === 'start' && !L.partner) {
      L.partner = { name: eff.name || 'your partner', since: run.age, bond: 55, married: false };
      if (eff.npc) L.partner.npc = eff.npc;
      L.seen['meet-someone'] = run.age;
    }
    if (eff.bond && L.partner) L.partner.bond = clamp(L.partner.bond + eff.bond, 0, 100);
    L.last = { fx: tally, money: L.money - before, text: eff.outcome || '' };
    if (eff.title)
      run.entries.push({
        kind: 'story',
        storyId: eff.id,
        age: run.age,
        title: eff.title,
        label: eff.label || '',
        outcome: eff.outcome || '',
      });
    return true;
  }
  // Other modules can offer the people of the town to the simulation.
  const hooks = { partner: null };

  // The first conversation of a year is worth a little. Talking stays free.
  function chat(run) {
    if (run.status !== 'active' || run.age < 1) return null;
    ensure(run);
    if (run.free.chatted === run.age) return null;
    run.free.chatted = run.age;
    const fx = applyFx(run.life, { social: 1 });
    run.life.last = { fx, money: 0 };
    return fx;
  }
  function report(run) {
    return run.life?.report || null;
  }
  function clearReport(run) {
    if (run.life?.report) run.life.report.seen = true;
  }
  function lastChange(run) {
    return run.life?.last || null;
  }

  return {
    commitments,
    ensure,
    remaining,
    fixed,
    places,
    activities,
    doActivity,
    study,
    enrol,
    jobs,
    takeJob,
    actions,
    doAction,
    pending,
    decide,
    advance,
    opportunities,
    take,
    dismiss,
    role,
    sheet,
    course,
    chat,
    report,
    clearReport,
    lastChange,
    story,
    hooks,
    money: cash,
  };
})();
