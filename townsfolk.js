'use strict';

// The people of one life's town. A fresh cast is drawn for every run: your
// family, the households in the town's houses, a host for every place and the
// children who grow up beside you. Everyone ages a year when you do. Deaths
// follow the country's 2023 life table; marriages, births, moves, returns and
// retirements are game rules tuned to look like each country's patterns.
globalThis.Townsfolk = (() => {
  const MAX_PTS = 500; // Five hearts of 100 points.
  const C = () => globalThis.LifeCourse;
  const F = () => globalThis.FreeLife;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  // ---- Names and words ------------------------------------------------------------
  const names = {
    cn: {
      family: ['Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Zhao', 'Huang', 'Zhou', 'Wu', 'Xu', 'Sun', 'Zhu', 'Ma', 'Hu', 'Guo', 'Lin', 'He', 'Gao', 'Shen', 'Gu', 'Lu', 'Jiang', 'Qian'],
      f: ['Mei', 'Jing', 'Yan', 'Hui', 'Xiu', 'Ling', 'Fang', 'Yun', 'Xin', 'Rui', 'Yue', 'Ting', 'Qing', 'Lan', 'Na', 'Wen'],
      m: ['Wei', 'Lei', 'Jun', 'Hao', 'Bo', 'Tao', 'Peng', 'Yong', 'Jie', 'Ming', 'Kai', 'Hang', 'Yu', 'Chen', 'Zhen', 'Gang'],
      familyFirst: true,
    },
    in: {
      family: ['Patil', 'Kulkarni', 'Deshmukh', 'Joshi', 'Shinde', 'Pawar', 'Jadhav', 'Gaikwad', 'More', 'Kale', 'Bhosale', 'Deshpande', 'Gokhale', 'Shaikh', 'Sayyed', 'Pathan', 'D’Souza', 'Fernandes', 'Iyer', 'Nair'],
      f: ['Anuja', 'Neha', 'Aditi', 'Priya', 'Sneha', 'Pooja', 'Shruti', 'Kavya', 'Meera', 'Tanvi', 'Ayesha', 'Zainab', 'Asha', 'Sunita', 'Rohini', 'Gauri'],
      m: ['Nikhil', 'Sameer', 'Rohan', 'Aniket', 'Omkar', 'Sagar', 'Rahul', 'Amit', 'Imran', 'Faisal', 'Siddharth', 'Pranav', 'Yash', 'Vikram', 'Ganesh', 'Sunil'],
    },
    eu: {
      family: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Koch', 'Richter', 'Wolf', 'Braun', 'Keller', 'Beck', 'Yilmaz', 'Kaya', 'Rossi', 'Nowak', 'Haddad', 'Popescu'],
      f: ['Lena', 'Mia', 'Hannah', 'Emma', 'Clara', 'Sophie', 'Marie', 'Anna', 'Laura', 'Aylin', 'Elif', 'Zeynep', 'Nina', 'Ida', 'Greta', 'Paula'],
      m: ['Lukas', 'Felix', 'Jonas', 'Leon', 'Paul', 'Max', 'Elias', 'Noah', 'Ben', 'Emil', 'Tim', 'Emre', 'Mehmet', 'Luca', 'Jan', 'Moritz'],
    },
    us: {
      family: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Kowalski', 'Novak', 'O’Brien', 'Murphy', 'Rossi', 'Washington', 'Jackson', 'Nguyen', 'Patel', 'Kim', 'Lee', 'Hernandez', 'Romano', 'Wilson'],
      f: ['Emma', 'Olivia', 'Ava', 'Sophia', 'Mia', 'Grace', 'Chloe', 'Maya', 'Aaliyah', 'Zoe', 'Hannah', 'Lily', 'Nora', 'Ella', 'Rosa', 'Kayla'],
      m: ['Liam', 'Noah', 'Mason', 'Ethan', 'Logan', 'Jacob', 'Lucas', 'Owen', 'Jayden', 'Caleb', 'Isaac', 'Marcus', 'Andre', 'Tyler', 'Ryan', 'Daniel'],
    },
  };
  // How a child addresses family and neighbours in each place.
  const kin = {
    cn: { mother: 'Mama', father: 'Baba', grandmother: 'Nainai', grandfather: 'Yeye', aunt: (f) => 'Auntie ' + f, uncle: (f) => 'Uncle ' + f, grandma: (f) => 'Grandma ' + f, grandpa: (f) => 'Grandpa ' + f },
    in: { mother: 'Aai', father: 'Baba', grandmother: 'Aaji', grandfather: 'Ajoba', aunt: (f) => f + ' Kaku', uncle: (f) => f + ' Kaka', grandma: (f) => f + ' Aaji', grandpa: (f) => f + ' Ajoba' },
    eu: { mother: 'Mama', father: 'Papa', grandmother: 'Oma', grandfather: 'Opa', aunt: (f) => 'Frau ' + f, uncle: (f) => 'Herr ' + f, grandma: (f) => 'Frau ' + f, grandpa: (f) => 'Herr ' + f },
    us: { mother: 'Mom', father: 'Dad', grandmother: 'Grandma', grandfather: 'Grandpa', aunt: (f) => 'Mrs. ' + f, uncle: (f) => 'Mr. ' + f, grandma: (f) => 'Mrs. ' + f, grandpa: (f) => 'Mr. ' + f },
  };
  // Titles for the person who runs each place.
  const hostTitles = {
    cn: { school: 'Teacher', work: 'Master', community: 'Director', eatery: 'Auntie', market: 'Uncle', mall: 'Manager', clinic: 'Dr', park: 'Coach', office: 'Manager', college: 'Professor', leisure: 'Teacher' },
    in: { school: (f) => f + ' Ma’am', work: (f) => f + ' Kaka', community: (f) => f + ' Tai', eatery: (f) => f + ' Bhau', market: (f) => f + ' Mavshi', mall: 'Mr', clinic: 'Dr', park: 'Coach', office: 'Mr', college: 'Prof.', leisure: (f) => f + ' Kaka' },
    eu: { school: 'Frau', work: 'Meister', community: 'Frau', eatery: 'Herr', market: 'Frau', mall: 'Herr', clinic: 'Dr', park: 'Trainer', office: 'Dr', college: 'Prof.', leisure: 'Frau' },
    us: { school: 'Ms.', work: 'Mr.', community: 'Ms.', eatery: 'Mrs.', market: 'Mr.', mall: 'Ms.', clinic: 'Dr.', park: 'Coach', office: 'Mr.', college: 'Prof.', leisure: 'Mr.' },
  };
  const jobs = {
    cn: ['a factory engineer', 'a delivery rider', 'an accountant', 'a shopkeeper', 'a nurse', 'a bus driver', 'a programmer', 'a civil servant', 'a tailor', 'a hotel cook'],
    in: ['an auto-rickshaw driver', 'a software engineer', 'a shopkeeper', 'a tailor', 'a nurse', 'a bank clerk', 'a mechanic', 'a pharmacist', 'a contractor', 'a bus conductor'],
    eu: ['a carpenter', 'a nurse', 'an engineer', 'a baker', 'a social worker', 'a tram driver', 'a researcher', 'an electrician', 'a pharmacist', 'a hotel receptionist'],
    us: ['a nurse', 'a bus driver', 'a software developer', 'a line cook', 'an electrician', 'a hospital clerk', 'a barber', 'a mail carrier', 'a pharmacist', 'a welder'],
  };
  const traitPairs = [
    ['warm', 'reserved'], ['bold', 'careful'], ['curious', 'content'], ['tidy', 'easygoing'],
    ['cheerful', 'wistful'], ['ambitious', 'relaxed'], ['funny', 'earnest'], ['generous', 'thrifty'],
  ];
  const likesFor = {
    warm: 'care', reserved: 'learning', bold: 'community', careful: 'craft', curious: 'learning', content: 'nature',
    tidy: 'craft', easygoing: 'nature', cheerful: 'community', wistful: 'nature', ambitious: 'work', relaxed: 'nature',
    funny: 'community', earnest: 'learning', generous: 'care', thrifty: 'craft',
  };
  const hooks = {
    all: [
      'keeps a notebook of the birds seen from the window', 'fixes bicycles for anyone who asks', 'never misses the morning walk',
      'is saving up for a trip to the sea', 'writes letters to a cousin abroad', 'grows chillies in old paint tins',
      'knows every bus timetable by heart', 'collects postcards', 'sings while cooking', 'keeps a jar of sweets for children',
      'is learning an instrument late in life', 'feeds the street cats', 'bakes for every birthday on the street',
      'cannot resist a crossword', 'keeps the street’s spare keys', 'studies to code at night', 'repairs old radios',
      'remembers everyone’s birthday', 'draws the street in pencil', 'is always first at the market', 'keeps bees on the roof',
    ],
    cn: ['practises calligraphy on the pavement with a water brush', 'plays Chinese chess under the bridge', 'dances with the square-dance group at dusk', 'keeps crickets in bamboo cages', 'knows every pingtan ballad'],
    in: ['never misses the Ganpati procession', 'runs the building’s message group', 'plays cricket every Sunday morning', 'makes the best modak on the lane', 'drives an auto-rickshaw with a painted roof'],
    eu: ['never misses the Sunday hike in the forest', 'sings in the minster choir', 'tends an allotment by the tram line', 'carves wooden masks for the Fasnet', 'presses apple juice every autumn'],
    us: ['never misses the Sunday football game', 'climbs the city steps for exercise', 'makes pierogies with the church group', 'rides the incline for the view', 'volunteers at the food bank on Saturdays'],
  };

  // ---- Random helpers -----------------------------------------------------------
  function generator(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let n = Math.imul(state ^ (state >>> 15), 1 | state);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }
  function yearRng(run, salt) {
    return generator((run.seed ^ Math.imul(run.age + 3, 0x27d4eb2d) ^ Math.imul(salt + 11, 0x165667b1)) >>> 0);
  }
  const pick = (list, random) => list[Math.floor(random() * list.length)];
  function normal(random, mean, sd) {
    const z = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    return mean + sd * z;
  }

  // ---- Life table ------------------------------------------------------------------
  function survival(region, age) {
    const d = typeof DEMOGRAPHY !== 'undefined' ? DEMOGRAPHY[region] : null;
    if (!d) return Math.max(0, 1 - age / 100);
    const { ages, survivors } = d;
    if (age >= ages[ages.length - 1]) return survivors[survivors.length - 1] / survivors[0] * Math.pow(0.6, age - ages[ages.length - 1]);
    for (let i = 1; i < ages.length; i++)
      if (age < ages[i]) {
        const t = (age - ages[i - 1]) / (ages[i] - ages[i - 1]);
        return (survivors[i - 1] + (survivors[i] - survivors[i - 1]) * t) / survivors[0];
      }
    return 0;
  }
  // The chance someone who has reached `age` dies before their next birthday.
  function deathChance(region, age) {
    const now = survival(region, age), next = survival(region, age + 1);
    return now > 0 ? clamp(1 - next / now, 0, 1) : 1;
  }

  // ---- Making people -------------------------------------------------------------------
  function surnameOf(run) {
    const parts = run.name.split(' ');
    return names[run.region].familyFirst ? parts[0] : parts[parts.length - 1];
  }
  function fullName(region, given, family) {
    return names[region].familyFirst ? family + ' ' + given : given + ' ' + family;
  }
  function person(folk, region, random, o) {
    const sex = o.sex || (random() < 0.5 ? 'f' : 'm');
    const used = new Set(folk.people.map((p) => p.given));
    let given = o.given;
    for (let tries = 0; !given || (used.has(given) && tries < 12); tries++) given = pick(names[region][sex], random);
    const pair1 = pick(traitPairs, random);
    const traits = [pair1[random() < 0.5 ? 0 : 1]];
    if (random() < 0.6) {
      const pair2 = pick(traitPairs.filter((p) => p !== pair1), random);
      traits.push(pair2[random() < 0.5 ? 0 : 1]);
    }
    const p = {
      id: 'p' + folk.next++,
      given,
      family: o.family,
      sex,
      age: Math.max(0, Math.round(o.age)),
      traits,
      likes: likesFor[traits[0]],
      hook: random() < 0.3 ? pick(hooks[region], random) : pick(hooks.all, random),
      role: o.role,
      rel: o.rel || 'town',
      home: o.home ?? null,
      host: o.host ?? null,
      job: o.job || null,
      status: 'here',
      spouse: null,
      kids: [],
      pts: o.pts || 0,
      met: !!o.met,
      talked: -1,
      mem: [],
      seed: Math.floor(random() * 0xffffffff),
      arrived: o.arrived ?? 0,
    };
    folk.people.push(p);
    return p;
  }

  function generate(run) {
    const region = run.region;
    const random = generator((run.seed ^ 0xf01c5eed) >>> 0);
    const world = TownGen.world(region, run.seed);
    const folk = { v: 1, next: 1, people: [], news: [], roles: {}, story: { done: {}, flags: {}, last: {}, count: {} }, keepsakes: [], future: [], startedAt: run.age };
    const fam = surnameOf(run);
    const age0 = run.age;
    // Parents. Mean ages at birth are game rules close to each country's average.
    const motherAt = { cn: 28, in: 25, eu: 31, us: 29 }[region];
    const singleShare = { cn: 0.04, in: 0.05, eu: 0.15, us: 0.22 }[region];
    const mAge = clamp(Math.round(normal(random, motherAt, 3.5)), 19, 42);
    const single = random() < singleShare;
    const singleDad = single && random() < 0.2;
    const parentPts = 260;
    let mother = null, father = null;
    if (!singleDad) mother = person(folk, region, random, { sex: 'f', family: fam, age: mAge + age0, role: 'mother', rel: 'family', home: 'home', pts: parentPts, met: true, job: pick(jobs[region], random) });
    if (!single || singleDad) father = person(folk, region, random, { sex: 'm', family: fam, age: mAge + 1 + Math.floor(random() * 4) + age0, role: 'father', rel: 'family', home: 'home', pts: parentPts, met: true, job: pick(jobs[region], random) });
    if (mother && father) {
      mother.spouse = father.id;
      father.spouse = mother.id;
    }
    // Grandparents: living with the family is common in Chinese and Indian
    // households and rare in German and American ones.
    const together = { cn: 0.45, in: 0.55, eu: 0.04, us: 0.08 }[region];
    const nearby = { cn: 0.35, in: 0.25, eu: 0.35, us: 0.3 }[region];
    const parentAge = (mother || father).age;
    const gpRoll = random();
    if (gpRoll < together + nearby) {
      const withUs = gpRoll < together;
      const houseIndex = withUs ? 'home' : world.houses.length ? world.houses[world.houses.length - 1].index : 'home';
      const gAge = parentAge + 25 + Math.floor(random() * 8);
      const both = random() < 0.55 && gAge < 80;
      if (survival(region, gAge) > 0.25 || random() < 0.5)
        person(folk, region, random, { sex: 'f', family: fam, age: gAge, role: 'grandmother', rel: 'family', home: houseIndex, pts: 220, met: true, job: 'retired' });
      if (both) person(folk, region, random, { sex: 'm', family: fam, age: gAge + 2, role: 'grandfather', rel: 'family', home: houseIndex, pts: 200, met: true, job: 'retired' });
    }
    // Brothers and sisters, older ones now and younger ones later.
    const sibWeights = { cn: [0.6, 0.35, 0.05], in: [0.25, 0.5, 0.25], eu: [0.25, 0.45, 0.3], us: [0.2, 0.4, 0.4] }[region];
    let roll = random();
    const sibs = roll < sibWeights[0] ? 0 : roll < sibWeights[0] + sibWeights[1] ? 1 : 2;
    for (let i = 0; i < sibs; i++) {
      if (random() < 0.5 && mAge > 22) person(folk, region, random, { family: fam, age: age0 + 1 + Math.floor(random() * 6), role: 'sibling', rel: 'family', home: 'home', pts: 200, met: true });
      else folk.future.push({ at: age0 + 1 + Math.floor(random() * 5), kind: 'sibling' });
    }

    // Households in the town's houses.
    const houses = world.houses.map((h) => h.index);
    const used = new Set([fam]);
    const familyName = () => {
      let f;
      for (let i = 0; i < 20; i++) {
        f = pick(names[region].family, random);
        if (!used.has(f)) break;
      }
      used.add(f);
      return f;
    };
    let peers = 0;
    houses.forEach((house, i) => {
      if (folk.people.some((p) => p.home === house && p.rel === 'family')) return;
      const f = familyName();
      const aAge = 26 + Math.floor(random() * 20) + Math.max(0, age0 - 10);
      const elderHouse = i === houses.length - 1 && random() < 0.5;
      if (elderHouse) {
        const e = person(folk, region, random, { family: f, age: 66 + Math.floor(random() * 14), role: 'elder', home: house, job: 'retired' });
        if (random() < 0.5) {
          const e2 = person(folk, region, random, { family: f, sex: e.sex === 'f' ? 'm' : 'f', age: e.age + 2 - Math.floor(random() * 4), role: 'elder', home: house, job: 'retired' });
          e.spouse = e2.id;
          e2.spouse = e.id;
        }
        return;
      }
      const a = person(folk, region, random, { family: f, age: aAge, role: 'adult', home: house, job: pick(jobs[region], random) });
      if (random() < 0.8) {
        const b = person(folk, region, random, { family: f, sex: a.sex === 'f' ? 'm' : 'f', age: aAge + Math.floor(random() * 6) - 2, role: 'adult', home: house, job: pick(jobs[region], random) });
        a.spouse = b.id;
        b.spouse = a.id;
      }
      // Children: the first ones near your age, so they grow up beside you.
      const kids = peers < 3 ? 1 + (random() < 0.4 ? 1 : 0) : random() < 0.5 ? 1 : 0;
      for (let k = 0; k < kids; k++) {
        const near = peers < 3;
        const kAge = near ? Math.max(0, age0 + Math.floor(random() * 5) - 2) : Math.max(0, age0 - 1 - Math.floor(random() * 4));
        if (kAge > aAge - 18) continue;
        const kid = person(folk, region, random, { family: f, age: kAge, role: near ? 'peer' : 'younger', home: house });
        a.kids.push(kid.id);
        if (near) peers++;
      }
      if (random() < 0.3) person(folk, region, random, { family: f, age: aAge + 28 + Math.floor(random() * 8), role: 'elder', home: house, job: 'retired' });
    });
    // Make sure there are three children near your age.
    while (peers < 3) {
      const f = familyName();
      person(folk, region, random, { family: f, age: Math.max(0, age0 + Math.floor(random() * 5) - 2), role: 'peer', home: null });
      peers++;
    }
    // A host for every place but home. Some are neighbours with jobs in town.
    const kinds = C().places(region).map((p) => p.kind);
    kinds.forEach((kind, index) => {
      if (kind === 'home') return;
      const candidates = folk.people.filter((p) => p.role === 'adult' && p.host === null && p.rel === 'town' && !p.hostTaken);
      let host = random() < 0.45 && candidates.length ? pick(candidates, random) : null;
      if (!host) host = person(folk, region, random, { family: familyName(), age: 30 + Math.floor(random() * 26), role: 'adult', home: null });
      host.host = index;
      host.hostTaken = true;
      host.job = null;
    });
    // At least three elders in town.
    let elders = folk.people.filter((p) => p.age >= 62 && p.rel === 'town').length;
    while (elders < 3) {
      person(folk, region, random, { family: familyName(), age: 64 + Math.floor(random() * 16), role: 'elder', home: null, job: 'retired' });
      elders++;
    }
    for (const p of folk.people) delete p.hostTaken;
    return folk;
  }

  function ensure(run) {
    if (!run || !run.region) return null;
    if (!run.folk || run.folk.v !== 1) run.folk = generate(run);
    return run.folk;
  }
  const get = (run, id) => ensure(run)?.people.find((p) => p.id === id) || null;
  const here = (run) => ensure(run).people.filter((p) => p.status === 'here');
  const hearts = (p) => Math.floor((p?.pts || 0) / 100);

  // ---- How people are named --------------------------------------------------------------
  function display(run, p) {
    const k = kin[run.region];
    if (p.rel === 'family') {
      if (p.role === 'mother') return k.mother;
      if (p.role === 'father') return k.father;
      if (p.role === 'grandmother') return k.grandmother;
      if (p.role === 'grandfather') return k.grandfather;
      return p.given;
    }
    if (p.role === 'spouse-of-player') return p.given;
    if (p.host !== null && p.host !== undefined) {
      const kind = C().places(run.region)[p.host].kind;
      const t = hostTitles[run.region][kind];
      if (typeof t === 'function') return t(p.family);
      if (run.region === 'cn' && (t === 'Teacher' || t === 'Master' || t === 'Director' || t === 'Manager' || t === 'Coach' || t === 'Professor' || t === 'Auntie' || t === 'Uncle' || t === 'Dr')) return t + ' ' + p.family;
      return t + ' ' + p.family;
    }
    const gap = p.age - run.age;
    if (gap < 12 || p.age < 18 || run.age >= 30 && gap < 20) return p.given;
    if (p.age >= 65) return p.sex === 'f' ? k.grandma(p.family) : k.grandpa(p.family);
    return p.sex === 'f' ? k.aunt(p.family) : k.uncle(p.family);
  }
  function relation(run, p) {
    if (p.role === 'mother' || p.role === 'father' || p.role === 'grandmother' || p.role === 'grandfather') return { mother: 'Your mother', father: 'Your father', grandmother: 'Your grandmother', grandfather: 'Your grandfather' }[p.role];
    if (p.role === 'sibling') return p.age > run.age ? 'Your older ' + (p.sex === 'f' ? 'sister' : 'brother') : 'Your younger ' + (p.sex === 'f' ? 'sister' : 'brother');
    if (p.role === 'child-of-player') return 'Your ' + (p.sex === 'f' ? 'daughter' : 'son');
    const roles = ensure(run).roles;
    for (const [role, id] of Object.entries(roles))
      if (id === p.id) return { bestfriend: 'Your best friend', rival: 'Your rival', mentor: 'Your mentor', sweetheart: 'Your sweetheart', partner: 'Your partner' }[role] || '';
    if (p.host !== null && p.host !== undefined) return 'Runs ' + C().places(run.region)[p.host].name;
    if (Math.abs(p.age - run.age) <= 2 && run.age < 25) return 'From your year at school';
    return 'Neighbour';
  }
  function houseName(run, index) {
    const people = ensure(run).people.filter((p) => p.home === index && p.status === 'here');
    if (!people.length) return 'An empty house';
    const f = people[0].family;
    if (run.region === 'cn') return 'The ' + f + ' family home';
    if (run.region === 'eu') return 'Familie ' + f;
    return 'The ' + f + (f.endsWith('s') ? 'es’' : 's’') + ' house';
  }
  function mailbox(run, index) {
    const people = ensure(run).people.filter((p) => p.home === index && p.status === 'here');
    if (!people.length) return 'The mailbox is empty. Someone new will move in soon.';
    return houseName(run, index) + '. ' + people.map((p) => p.given).join(', ') + '.';
  }

  // ---- Looks ---------------------------------------------------------------------------
  function lookOf(run, p) {
    return PixelArt.look(p.seed, run.region, { sex: p.sex, elder: p.age >= 65 });
  }
  function playerLook(run) {
    const folk = ensure(run);
    if (!folk.playerLook) {
      const lk = PixelArt.look(run.portrait >>> 0, run.region, { top: ['#e05f45', '#3e6fb5', '#ffb02e', '#2f9a9a'][run.portrait % 4] });
      folk.playerLook = lk;
    }
    const lk = { ...folk.playerLook };
    if (run.age >= 65) lk.hair = '#d8d8d0';
    return lk;
  }
  function carerPerson(run) {
    const folk = ensure(run);
    return folk.people.find((p) => p.role === 'mother' && p.status === 'here') || folk.people.find((p) => p.role === 'father' && p.status === 'here') || folk.people.find((p) => p.rel === 'family' && p.status === 'here') || null;
  }
  function carerLook(run) {
    const carer = carerPerson(run);
    return carer ? lookOf(run, carer) : PixelArt.look(run.seed ^ 77, run.region, { sex: 'f' });
  }

  // ---- Where people are this season ---------------------------------------------------------
  function spotFor(run, p, season) {
    const r = generator((p.seed ^ Math.imul(run.age * 4 + season + 1, 0x9e3779b1)) >>> 0)();
    const places = C().places(run.region);
    const idx = (kind) => places.findIndex((pl) => pl.kind === kind);
    if (p.host !== null && p.host !== undefined) return { map: 'place:' + p.host, host: true };
    if (p.age < 3) return null;
    if (p.home === 'home') {
      if (p.age < 18 && p.age >= 6 && r < 0.3) return { map: 'place:' + idx('school') };
      if (p.age >= 65 && r < 0.35) return { map: 'place:' + idx('park') };
      if (r < 0.75) return { map: 'place:0' };
      return { map: 'town' };
    }
    if (p.age < 18) {
      if (p.age >= 3 && r < 0.4) return { map: 'place:' + idx('school') };
      if (r < 0.6) return { map: 'place:' + idx('park') };
      if (r < 0.85 || p.home === null) return { map: 'town' };
      return { map: 'house:' + p.home };
    }
    if (p.age >= 65) {
      if (r < 0.25) return { map: 'place:' + idx('park') };
      if (r < 0.4) return { map: 'place:' + idx('community') };
      if (r < 0.52) return { map: 'place:' + idx('leisure') };
      if (r < 0.8 || p.home === null) return { map: 'town' };
      return { map: 'house:' + p.home };
    }
    const outs = ['eatery', 'market', 'mall', 'leisure', 'community', 'clinic', 'park'];
    if (r < 0.4) return { map: 'place:' + idx(outs[Math.floor(r * 100) % outs.length]) };
    if (r < 0.8 || p.home === null) return { map: 'town' };
    return { map: 'house:' + p.home };
  }
  function actors(run, world, mapId, season) {
    const folk = ensure(run);
    const map = world.maps[mapId];
    if (!map) return [];
    const list = [];
    const taken = new Set();
    const free = (x, y) => !taken.has(x + ',' + y) && TownGen.open(map, x, y) && !TownGen.warpAt(map, x, y);
    const add = (p, x, y, extra = {}) => {
      taken.add(x + ',' + y);
      list.push({ id: p.id, name: display(run, p), x, y, facing: 'down', look: lookOf(run, p), age: p.age, radius: 0, ...extra });
    };
    // A caregiver carrying the baby is drawn as the player, not twice.
    const carer = run.age < 3 ? carerPerson(run) : null;
    const people = folk.people.filter((p) => p.status === 'here' && p !== carer);
    const spots = new Map(people.map((p) => [p.id, spotFor(run, p, season)]));
    // The host of a place stands at the counter.
    if (map.host) {
      const hostPerson = people.find((p) => p.host === map.place);
      if (hostPerson) add(hostPerson, map.host.x, map.host.y, { host: map.place });
    }
    const visitors = people.filter((p) => spots.get(p.id)?.map === mapId && !spots.get(p.id)?.host);
    if (map.kind === 'town') {
      const anchors = map.anchors.slice();
      const r = generator((run.seed ^ Math.imul(run.age * 4 + season + 7, 0x85ebca6b)) >>> 0);
      for (const p of visitors.slice(0, 11)) {
        for (let tries = 0; tries < 12 && anchors.length; tries++) {
          const at = Math.floor(r() * anchors.length);
          const a = anchors.splice(at, 1)[0];
          if (free(a.x, a.y)) {
            add(p, a.x, a.y, { radius: 2, facing: ['down', 'left', 'right', 'up'][Math.floor(r() * 4)] });
            break;
          }
        }
      }
    } else {
      const room = map.spots.slice();
      for (const p of visitors) {
        const at = room.findIndex((s) => free(s.x, s.y));
        if (at < 0) break;
        const s = room.splice(at, 1)[0];
        add(p, s.x, s.y, { radius: map.kind === 'park' ? 2 : 1 });
      }
    }
    return list;
  }

  // ---- What people say --------------------------------------------------------------------------
  const L = {
    baby: [
      'Look at those cheeks! Is the little one sleeping at night yet?',
      'Hello, small person. You will have this whole street running after you soon.',
      'I brought a little something for the baby. Every child on this lane got one from me.',
      'They are watching everything. That one will be curious, you mark my words.',
      'Bring the baby by in the evening. It is cooler then.',
      'When mine was this size I thought I would never sleep again. It passes.',
    ],
    child: [
      'Want to see the rock I found? It has a stripe right round it.',
      'I can run to the corner and back faster than anyone. Almost anyone.',
      'My teeth are coming out one at a time. I got a coin for the last one.',
      'Do you think the fish in the water can hear us talking?',
      'I am not allowed past the lamp post on my own. You?',
      'I drew a map of the whole street. Your house is on it.',
    ],
    teen: [
      'Exams, exams, exams. I dream in practice questions.',
      'I want to get out and see a big city. Then maybe come back. Maybe.',
      'Everyone keeps asking what I will be. I have a list of seven things.',
      'I have been practising the same song for a month. It is nearly good.',
      'My parents want one thing for me. I want another. We are negotiating.',
      'I saved enough for new shoes. Then I bought a book instead.',
    ],
    elder: [
      'When I was your age this whole street was fields and one shop.',
      'My knees tell me the weather before the radio does.',
      'I have buried friends and held their grandchildren. That is a long life.',
      'Sit a minute. Nobody sits any more. Everyone is going somewhere.',
      'The secret is to walk every day and to argue with somebody once a week.',
      'I wrote down the names of everyone who ever lived on this lane. It is a long list.',
    ],
    trait: {
      warm: ['Have you eaten? You look like you have not eaten.', 'Come by whenever you like. The door is open.', 'It does me good to see you about.'],
      reserved: ['…Oh. Hello. I was miles away.', 'I like the street best early, before the noise starts.', 'I do not say much. I notice a lot.'],
      bold: ['Life is short. I say yes first and work out the details later.', 'Somebody has to speak up at the residents’ meeting. Usually me.', 'Race you to the corner. No? Next time.'],
      careful: ['Measure twice, cut once. My father said that about everything.', 'I check the weather three times before I hang the washing.', 'There is always a sensible way to do a thing. It is usually slower.'],
      curious: ['Did you know the water here was once a busier road than the street?', 'I took the clock apart to see how it works. Putting it back is the hard part.', 'Ask me anything. If I do not know, I will find out.'],
      content: ['I have what I need and a bit more. That is plenty.', 'The same walk every day and I still see something new.', 'Nothing much happened today. A good day, then.'],
      tidy: ['Someone keeps leaving bicycles across the path. I have a note ready.', 'Everything in its place. That is half the work done.', 'I swept the step twice today. The wind disagrees with me.'],
      easygoing: ['It will sort itself out. Things usually do.', 'I meant to do something today. It can wait for tomorrow.', 'No rush. The street will still be here.'],
      cheerful: ['What a day! Even the pigeons look pleased.', 'I laughed so much at lunch I forgot to eat it.', 'Good to see you! Good to see anybody, honestly.'],
      wistful: ['This corner used to have a bakery. I still smell bread sometimes.', 'Funny how the years fold up when you look back at them.', 'I keep meaning to write to an old friend. Tomorrow, maybe.'],
      ambitious: ['I have a five-year plan. And a ten-year one.', 'Promotion list comes out next month. Fingers crossed.', 'Night classes on Tuesdays and Thursdays. I will get there.'],
      relaxed: ['Work to live, not live to work. That is my motto.', 'Tea first. Everything else after tea.', 'The best part of the week is the hour after dinner.'],
      funny: ['I told my boss a joke so bad he gave me the afternoon off.', 'My cooking is famous. Mostly as a warning.', 'If you see a goose loose on the street, it is not mine. Probably.'],
      earnest: ['I think we owe something to the place that raised us.', 'I keep my promises, even small ones. Especially small ones.', 'If a job is worth doing, it is worth doing properly.'],
      generous: ['I made too much again. Take some home with you.', 'If you ever need a hand, you know where I live.', 'I keep a spare umbrella for whoever needs it.'],
      thrifty: ['Why buy new when the old one only needs a screw?', 'I know which stall drops its prices at six.', 'Every coin has a job. That is how you sleep well.'],
    },
    region: {
      cn: [
        'The bridge stones hold the warmth long after the sun moves on.',
        'The repair club meets on the quay. Bring the whole lamp, even the broken pieces.',
        'I take the longer way to the market. It has the better shade.',
        'Tai chi at six, ping-pong at seven. The park is busiest before breakfast.',
        'The tutoring rooms upstairs are full every weekend before the zhongkao.',
        'My gaokao score chose the college for me. The field I chose myself.',
        'The boats used to carry rice along here. Now they carry tourists and wedding photographers.',
        'Osmanthus season! The whole lane smells sweet in the evening.',
      ],
      in: [
        'My bus comes just after the school bell. Most mornings the driver waves.',
        'I keep one small spanner in my pocket. Somebody always needs it.',
        'At the bridge I can tell how much rain the hills have had.',
        'Cutting chai, two glasses? The tiffin house wants a helper who can count change.',
        'Coaching class on the second floor, six in the morning. Boards are in March.',
        'Nets are free until five. After that the club boys take the ground.',
        'The ITI takes you after Std 8. My grandson learned fitting there.',
        'The IT park buses go past at seven. You can set your watch by them.',
      ],
      eu: [
        'The little channel carries a bark boat much faster after a shower.',
        'We water the allotments in pairs. There is always more news than watering.',
        'A good chair sounds quiet when you lean back. That is what my Meister said.',
        'Asparagus until St John’s Day, then cherries. The market tells you the month.',
        'With the Mittlere Reife I started an apprenticeship. The Abitur came later, in the evenings.',
        'Youth training is Tuesdays and Thursdays. Bring boots and a water bottle.',
        'New wine and onion tart from September. Children get apple spritzer.',
        'They say if you step in the street channel by accident, you will marry someone from here.',
      ],
      us: [
        'Some mornings the river is so still you can count the bridge supports twice.',
        'The library keeps a drawer of old street maps. Our steps are on every one.',
        'There is another staircase two blocks over. The landing has a good view.',
        'Pierogies on Fridays. They hire at fourteen for the counter, sixteen for the grill.',
        'SAT prep is by the food court. Half the class is in there on Saturdays.',
        'Little League sign-ups are in March. They find a glove for anyone who needs one.',
        'Forty years on those machines. The apprentices get paid to learn now, same as I did.',
        'My grandfather worked the mill when the sky was orange at night. Now look at it. Blue.',
      ],
    },
    season: {
      cn: [['The plum trees are out. Spring comes early by the canal.'], ['This heat! Even the cicadas sound tired.'], ['Mooncake season again. Everyone gives everyone the same box.'], ['Cold and damp. No heating south of the river, so we wear everything.']],
      in: [['Forty degrees by noon. Stay in the shade, drink water.'], ['The rain came all at once! The river is high and brown.'], ['The air is clean after the rains. Festival season is coming.'], ['Lovely cool mornings. This is the best weather in Pune.']],
      eu: [['The first warm day. Everyone is sitting outside at once.'], ['Lake or forest, everyone has gone somewhere this weekend.'], ['Grape harvest. The whole hillside smells of crushed fruit.'], ['Snow on the hills and mulled wine in the square.']],
      us: [['Spring at last. The trees on the slope are all coming out at once.'], ['Hot and sticky. The swimming pool is full by ten.'], ['Look at those hills. Red, gold, orange, all of it.'], ['Salt the steps! Somebody is going to slip.']],
    },
    host: {
      home: ['Home again.'],
      school: ['Quiet in the corridor, please. Oh, it is you.', 'Learning is the one thing nobody can take from you.'],
      work: ['Mind the benches. Everything here is sharp or heavy or both.', 'Good work is mostly patience.'],
      community: ['Sign the visitors’ book. Everyone is welcome here.', 'There is always somebody here who needs a hand.'],
      eatery: ['Sit anywhere. Today’s special is good.', 'Hungry? You look hungry.'],
      market: ['Fresh this morning. Feel the weight of that.', 'Best prices on the street, ask anyone.'],
      mall: ['Welcome in. Let me know if you need help finding anything.', 'Busy day. Everyone is buying for something.'],
      clinic: ['Please take a seat. How are you feeling?', 'Prevention is cheaper than cure. Mostly.'],
      park: ['Fresh air does more than medicine.', 'Stretch first, then play.'],
      office: ['Do you have an appointment? Oh, just visiting.', 'Deadlines, deadlines.'],
      college: ['Admissions office is this way. Questions are always welcome.', 'Never too old to learn something new.'],
      leisure: ['Come in, come in. The next show starts soon.', 'Everyone needs an evening off.'],
    },
    bye: ['Come again.', 'See you around.', 'Take care now.', 'Mind how you go.'],
    // Family, by how old you are.
    parentBaby: ['Who is awake? Who is awake?', 'Shh. Everyone else is finally asleep.', 'You have your grandmother’s frown, do you know that?', 'One day you will run all over this town. Not yet, please.', 'Look at those fingers. Holding on so tight.'],
    parentChild: ['Did you finish your homework? Show me.', 'Wash your hands, dinner is nearly ready.', 'I am proud of you, you know. I do not say it enough.', 'Who were you playing with today?', 'Back before the street lights come on.'],
    parentTeen: ['Are you eating properly? You look thin.', 'Exams are important. So is sleep.', 'You can tell me things, you know. Anything.', 'When I was your age I thought I knew everything too.', 'Your room. Today. Please.'],
    parentAdult: ['Call more often. Your mother worries. I worry.', 'Are you sleeping enough? You look tired.', 'Bring something home for the weekend. I will cook.', 'You turned out well. Do not let it go to your head.', 'The house is quiet without you.'],
    grand: ['Come here, let me look at you. Taller again!', 'Did they feed you? Sit, I will make you something.', 'In my day we walked to school. Both ways uphill.', 'Every year you look more like your grandfather did.', 'Sit with me a while. My stories are getting longer and my days shorter.'],
    sibling: ['Stay out of my room.', 'Do not tell anyone, but I am glad you are around.', 'Want to know a secret? Promise first.', 'Mum and Dad asked about you again. Call them.', 'Remember when we used to fight over the window seat?'],
    ownChild: ['Can we go to the park? Please?', 'Look what I made at school!', 'I love you this much. No, MORE.', 'Why is the sky that colour?', 'Can I stay up late tonight? Just this once?'],
  };
  // Reactions to something you did this year, matched on the journal title.
  const reactions = [
    [/^Started /i, 'I heard you started {thing}. How is it going?'],
    [/^Finished /i, 'Finished {thing}! Your family must be proud.'],
    [/^Married /i, 'Congratulations on the wedding! What a day that was.'],
    [/was born$/i, 'A new baby in the family! Bring them round to meet everyone.'],
    [/ job|hired|Hired|new post|Promoted/i, 'I hear you have a new job. Good for you.'],
    [/Retired/i, 'Retired! Now you can finally sleep in.'],
    [/Moved/i, 'You moved! Do you like the new place?'],
  ];

  function talk(run, id, ctx = {}) {
    const p = get(run, id);
    if (!p) return null;
    const folk = ensure(run);
    const random = yearRng(run, (p.seed % 997) + (ctx.season || 0) * 31);
    const lines = [];
    let gain = null, hearted = false;
    if (p.talked !== run.age) {
      const before = hearts(p);
      p.talked = run.age;
      p.met = true;
      let add = 20;
      if (p.traits.includes('warm')) add += 6;
      if (p.traits.includes('reserved')) add -= 6;
      p.pts = clamp(p.pts + add, 0, MAX_PTS);
      hearted = hearts(p) > before;
      gain = F()?.chat?.(run) || null;
    }
    // Something happened to them lately.
    const recent = folk.news.find((n) => n.who?.includes(p.id) && run.age - n.age <= 1 && n.say);
    if (recent) lines.push(recent.say);
    // Something you did this year.
    const yours = run.entries.filter((e) => e.age >= run.age - 1 && e.kind === 'milestone').at(-1);
    if (yours && hearts(p) >= 1 && random() < 0.6) {
      for (const [re, line] of reactions)
        if (re.test(yours.title)) {
          lines.push(line.replace('{thing}', yours.title.replace(/^(Started|Finished)\s+/i, '').toLowerCase()));
          break;
        }
    }
    // A shared memory, when you are close.
    if (!lines.length && hearts(p) >= 2 && p.mem.length && random() < 0.45) {
      const m = p.mem[Math.floor(random() * p.mem.length)];
      lines.push('Remember when we ' + m.t + '? I still think about that.');
    }
    if (!lines.length && p.rel === 'family') {
      let pool;
      if (p.role === 'mother' || p.role === 'father') pool = run.age < 3 ? L.parentBaby : run.age < 13 ? L.parentChild : run.age < 20 ? L.parentTeen : L.parentAdult;
      else if (p.role === 'grandmother' || p.role === 'grandfather') pool = L.grand;
      else if (p.role === 'child-of-player') pool = p.age < 18 ? L.ownChild : L.parentAdult.map((l) => l.replace('Your mother worries. I worry.', 'I worry about you too, you know.'));
      else if (p.role === 'sibling') pool = p.age < 3 ? ['…'] : L.sibling;
      else pool = L.sibling;
      if (pool) lines.push(pick(pool, random));
    }
    if (!lines.length) {
      const pool = [];
      if (run.age < 3 && p.age >= 12) pool.push(...L.baby, ...L.baby);
      if (p.age < 13) pool.push(...L.child);
      else if (p.age < 20) pool.push(...L.teen);
      else if (p.age >= 65) pool.push(...L.elder);
      for (const t of p.traits) pool.push(...(L.trait[t] || []));
      pool.push(...L.region[run.region], ...L.region[run.region]);
      if (ctx.season !== undefined) pool.push(...L.season[run.region][ctx.season]);
      if (ctx.host && p.host !== null) pool.push(...L.host[C().places(run.region)[p.host].kind]);
      lines.push(pick(pool, random));
      if (hearts(p) >= 3 && random() < 0.35) lines.push('I ' + p.hook + ', you know. Not many people ask about it.');
    }
    return { lines, gain, hearts: hearted };
  }
  function hostLine(run, placeIndex, id) {
    const p = get(run, id);
    const place = C().places(run.region)[placeIndex];
    const random = yearRng(run, placeIndex * 13 + (p?.seed || 0) % 101);
    const base = pick(L.host[place.kind] || ['Welcome.'], random);
    return base;
  }
  function byeLine(run, placeIndex) {
    return pick(L.bye, yearRng(run, placeIndex + 991));
  }
  const edge = {
    cn: 'BUS 54 · Old Town to the High-Speed Rail Station. Many people your age take this bus one day and only come back for the Spring Festival.',
    in: 'PMPML BUS STOP · Swargate, Shivajinagar, Hinjewadi IT Park. Half the street takes the 7:10 to work.',
    eu: 'TRAM AND BUS · Hauptbahnhof every ten minutes. Trains to Basel, Strasbourg and the rest of Europe from there.',
    us: 'BUS 54 · Downtown via the bridge. The airport bus leaves from downtown every hour.',
  };
  function edgeLine(run) {
    return edge[run.region] + ' A life somewhere else is a story for later.';
  }
  function waterLine(run, season) {
    return {
      cn: 'The canal is green and slow. A boat with a striped awning drifts under the bridge.',
      in: season === 'Monsoon' ? 'The river is high and fast and brown with the rain from the hills.' : 'The river runs low between the stones. Someone has left marigolds on the steps.',
      eu: 'The little channel chatters along beside the street, cold and clear from the hills.',
      us: 'The river is wide and slow. A barge pushes upstream under the yellow bridge.',
    }[run.region];
  }
  function thingLine(run, type, kind) {
    const lines = {
      stove: 'Something is simmering. It smells wonderful.',
      fridge: 'Leftovers, a jar of pickles and somebody’s birthday cake.',
      'counter-k': 'A neat row of jars, each one labelled by hand.',
      table: 'The table has been wiped until it shines.',
      plant: 'A well-loved plant. Someone talks to it, you can tell.',
      desk: kind === 'school' ? 'Somebody has carved their initials under the lid.' : 'A tidy desk with a cold cup of tea.',
      stall: 'Fresh produce, stacked in careful pyramids.',
      goods: 'Rows of things nobody needs and everybody wants.',
      cot: 'A clean cot with a crisp white sheet.',
      seats: 'Worn seats, shaped by years of visitors.',
      'bench-work': 'Tools laid out in order of size.',
      machine: run.region === 'cn' ? 'A silk embroidery frame with a half-finished peony.' : 'A machine with a hand-written list of safety rules taped to it.',
      pingpong: 'The net sags a little in the middle. Nobody minds.',
      tree: 'An old tree. Generations of children have climbed it.',
      nets: 'Cricket nets, patched with string in a dozen places.',
      goal: 'A goal with a torn net. Practice is on Thursday.',
      pavilion: 'Old men play cards here every afternoon.',
      bed: 'A neatly made bed.',
      shelf: 'Books and a photo album.',
      tv: 'The evening news is on.',
      counter: 'A counter worn smooth by elbows.',
    };
    return lines[type] || null;
  }

  // ---- Friendship and memory ----------------------------------------------------------------------
  function bond(run, id, delta) {
    const p = get(run, id);
    if (!p) return 0;
    const before = hearts(p);
    p.pts = clamp(p.pts + delta, 0, MAX_PTS);
    p.met = true;
    return hearts(p) - before;
  }
  function remember(run, id, t, imp = 1) {
    const p = get(run, id);
    if (!p) return;
    p.mem.push({ t, y: run.age, imp });
    // Keep the eight that matter most, fading with time.
    p.mem.sort((a, b) => b.imp * Math.pow(0.9, run.age - b.y) - a.imp * Math.pow(0.9, run.age - a.y));
    p.mem = p.mem.slice(0, 8);
  }
  // People who were there when you spent time somewhere grow closer to you.
  function shared(run, ids, entry) {
    if (!entry || entry.kind !== 'activity') return;
    const def = globalThis.LifeData?.activities.find((a) => a.id === entry.activityId);
    for (const id of ids) {
      const p = get(run, id);
      if (!p) continue;
      const likes = def && def.tag === p.likes;
      bond(run, id, likes ? 35 : 12);
      if (likes) remember(run, id, lowerFirst(entry.title) + ' together at ' + entry.label, 1);
    }
  }
  const lowerFirst = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
  function keepsake(run, name, from, text) {
    const folk = ensure(run);
    if (folk.keepsakes.some((k) => k.name === name) || folk.keepsakes.length >= 12) return false;
    folk.keepsakes.push({ name, from, age: run.age, text });
    return true;
  }
  function keepsakes(run) {
    return (ensure(run)?.keepsakes || []).map((k) => k.name);
  }

  // ---- The year turns -----------------------------------------------------------------------------
  function news(run, text, opts = {}) {
    const folk = ensure(run);
    folk.news.unshift({ age: run.age, text, major: !!opts.major, who: opts.who || [], say: opts.say || null });
    folk.news = folk.news.slice(0, 60);
    return text;
  }
  function yearly(run) {
    const folk = ensure(run);
    const region = run.region;
    const random = yearRng(run, 5);
    const out = [];
    const tell = (text, opts = {}) => {
      news(run, text, opts);
      if (opts.major || out.length < 4) out.push(text);
    };
    const name = (p) => (p.rel === 'family' ? display(run, p) : display(run, p));
    const pension = C().region(region).legal.pension;
    const living = folk.people.filter((p) => p.status !== 'gone');
    for (const p of living) {
      p.age++;
      // Friendships fade a little without contact, but not the deepest ones.
      if (p.talked < run.age - 1 && p.pts < 400 && p.rel !== 'family') p.pts = Math.max(0, p.pts - 15);
    }
    // Deaths, from the life table.
    for (const p of living) {
      if (random() >= deathChance(region, p.age)) continue;
      p.status = 'gone';
      p.diedAt = run.age;
      const close = p.rel === 'family' || hearts(p) >= 2;
      const who = name(p);
      if (p.rel === 'family') tell(relation(run, p) + ', ' + p.given + ', died at ' + p.age + '.', { major: true, who: [p.id] });
      else if (close) tell(who + ' died at ' + p.age + '. The whole street came to say goodbye.', { major: true, who: [p.id] });
      else tell(who + ' died at ' + p.age + '.', { who: [p.id] });
      const weight = (p.rel === 'family' ? 1000 : 0) + p.pts;
      if (close && (!folk.story.mourning || folk.story.mourning.age !== run.age || folk.story.mourning.weight < weight))
        folk.story.mourning = { id: p.id, age: run.age, close: p.rel === 'family' || hearts(p) >= 3, weight };
      const spouse = p.spouse && get(run, p.spouse);
      if (spouse) spouse.spouse = null;
      // A host is replaced.
      if (p.host !== null && p.host !== undefined) succeed(run, p, random, tell);
    }
    // Retirement for hosts.
    for (const p of folk.people.filter((q) => q.status === 'here' && q.host !== null && q.host !== undefined && q.age >= pension + (q.traits.includes('ambitious') ? 3 : 0))) {
      if (random() < 0.5) succeed(run, p, random, tell, true);
    }
    // Moving away for study or work, and coming back.
    for (const p of folk.people.filter((q) => q.status === 'here' && q.age >= 18 && q.age <= 30 && q.host === null)) {
      const base = { cn: 0.09, in: 0.07, eu: 0.08, us: 0.08 }[region] + (p.traits.includes('bold') || p.traits.includes('ambitious') ? 0.05 : 0) - (p.traits.includes('content') ? 0.04 : 0);
      if (random() < base) {
        p.status = 'away';
        p.leftAt = run.age;
        const city = pick({ cn: ['Shanghai', 'Hangzhou', 'Shenzhen', 'Beijing'], in: ['Mumbai', 'Bengaluru', 'Hyderabad', 'Dubai'], eu: ['Berlin', 'Munich', 'Zurich', 'Hamburg'], us: ['Philadelphia', 'New York', 'Chicago', 'Columbus'] }[region], random);
        p.away = city;
        const close = p.rel === 'family' || hearts(p) >= 2;
        tell(name(p) + ' moved to ' + city + (p.age < 23 ? ' to study.' : ' for work.'), { major: close, who: [p.id] });
        if (folk.roles.bestfriend === p.id) folk.story.flags.bfLeft = run.age;
      }
    }
    for (const p of folk.people.filter((q) => q.status === 'away' && q.age >= 28 && q.age <= 62)) {
      if (random() < 0.05) {
        p.status = 'here';
        p.returnedAt = run.age;
        tell(name(p) + ' is back from ' + (p.away || 'the city') + '.', { major: hearts(p) >= 2 || p.rel === 'family', who: [p.id], say: 'The city was something. But this is home. I am back for good.' });
      }
    }
    // Marriages and babies in the town.
    const marryRate = { cn: 0.12, in: 0.15, eu: 0.06, us: 0.07 }[region];
    const singles = folk.people.filter((q) => q.status === 'here' && !q.spouse && q.age >= 23 && q.age <= 45 && q.rel === 'town' && folk.roles.partner !== q.id);
    for (const p of singles) {
      if (p.spouse || random() >= marryRate) continue;
      const match = singles.find((q) => q !== p && !q.spouse && q.sex !== p.sex && Math.abs(q.age - p.age) <= 6);
      if (match && random() < 0.5) {
        p.spouse = match.id;
        match.spouse = p.id;
        match.home = p.home ?? match.home;
        tell(name(p) + ' and ' + name(match) + ' got married.', { major: hearts(p) >= 3 || hearts(match) >= 3, who: [p.id, match.id], say: 'We got married! I keep looking at the ring.' });
      } else {
        const sp = person(folk, region, random, { family: p.family, sex: p.sex === 'f' ? 'm' : 'f', age: p.age + Math.floor(random() * 5) - 2, role: 'adult', home: p.home, job: pick(jobs[region], random), arrived: run.age });
        p.spouse = sp.id;
        sp.spouse = p.id;
        tell(name(p) + ' married ' + sp.given + ', who has moved to town.', { major: hearts(p) >= 3, who: [p.id, sp.id], say: 'Have you met ' + sp.given + '? We were married this year. Be nice!' });
      }
    }
    const birthRate = { cn: 0.08, in: 0.13, eu: 0.08, us: 0.09 }[region];
    const crowd = () => folk.people.filter((q) => q.status === 'here').length;
    for (const p of folk.people.filter((q) => q.status === 'here' && q.sex === 'f' && q.spouse && q.age >= 22 && q.age <= 42 && q.rel === 'town')) {
      const room = Math.max(0, Math.min(1, (46 - crowd()) / 16));
      if (p.kids.length >= 3 || random() >= birthRate * room) continue;
      const baby = person(folk, region, random, { family: p.family, age: 0, role: 'younger', home: p.home, arrived: run.age });
      p.kids.push(baby.id);
      const partner = get(run, p.spouse);
      if (partner) partner.kids.push(baby.id);
      tell(name(p) + ' had a baby ' + (baby.sex === 'f' ? 'girl' : 'boy') + ', ' + baby.given + '.', { who: [p.id, baby.id], say: 'Have you seen our little ' + baby.given + '? Not much sleep, a lot of love.' });
    }
    // Brothers and sisters arrive.
    for (const f of folk.future.filter((x) => x.at === run.age && x.kind === 'sibling')) {
      const mum = folk.people.find((q) => q.role === 'mother' && q.status === 'here');
      if (!mum || mum.age > 44) continue;
      const fam = surnameOf(run);
      const sib = person(folk, region, random, { family: fam, age: 0, role: 'sibling', rel: 'family', home: 'home', pts: 120, met: true });
      tell('Your little ' + (sib.sex === 'f' ? 'sister' : 'brother') + ', ' + sib.given + ', was born.', { major: true, who: [sib.id] });
      run.entries.push({ kind: 'milestone', age: run.age, title: sib.given + ' was born', label: 'Family', outcome: 'A new ' + (sib.sex === 'f' ? 'sister' : 'brother') + ' came home wrapped in a blanket.' });
    }
    folk.future = folk.future.filter((x) => x.at > run.age);
    // Your own children appear in town.
    for (const c of run.life?.children || []) {
      if (folk.people.some((q) => q.childOf === c.name + ':' + c.born)) continue;
      const kid = person(folk, region, random, { given: c.name, family: surnameOf(run), age: run.age - c.born, role: 'child-of-player', rel: 'family', home: 'home', pts: 300, met: true });
      kid.childOf = c.name + ':' + c.born;
    }
    // Your partner, if they came from the town, moves in with you.
    const partner = run.life?.partner;
    if (partner?.npc) {
      const p = get(run, partner.npc);
      folk.roles.partner = partner.npc;
      if (p && partner.married) p.spouse = 'player';
      if (p && p.status === 'here' && run.life.home !== 'family') p.home = 'home';
    } else if (folk.roles.partner) {
      const was = get(run, folk.roles.partner);
      if (was && was.spouse === 'player') was.spouse = null;
      folk.roles.partner = null;
    }
    // New families keep the town from emptying.
    const inTown = folk.people.filter((q) => q.status === 'here' && q.rel === 'town').length;
    if (inTown < 24 && random() < 0.6) {
      const world = TownGen.world(region, run.seed);
      const emptyHouse = world.houses.map((h) => h.index).find((h) => !folk.people.some((q) => q.home === h && q.status === 'here'));
      const fam = pick(names[region].family, random);
      const a = person(folk, region, random, { family: fam, age: 26 + Math.floor(random() * 12), role: 'adult', home: emptyHouse ?? null, job: pick(jobs[region], random), arrived: run.age });
      const b = random() < 0.7 ? person(folk, region, random, { family: fam, sex: a.sex === 'f' ? 'm' : 'f', age: a.age + 1, role: 'adult', home: a.home, job: pick(jobs[region], random), arrived: run.age }) : null;
      if (b) {
        a.spouse = b.id;
        b.spouse = a.id;
      }
      if (random() < 0.6) a.kids.push(person(folk, region, random, { family: fam, age: Math.floor(random() * 9), role: 'younger', home: a.home, arrived: run.age }).id);
      tell('A new family, the ' + fam + (fam.endsWith('s') ? 'es' : 's') + ', moved in' + (emptyHouse !== undefined ? '.' : ' across town.'), { who: [a.id] });
    }
    return out;
  }
  function succeed(run, old, random, tell, retiring = false) {
    const folk = ensure(run);
    const place = old.host;
    const kind = C().places(run.region)[place].kind;
    const placeName = C().places(run.region)[place].name;
    const oldName = display(run, old);
    old.host = null;
    if (retiring) old.job = 'retired';
    const candidates = folk.people.filter((p) => p.status === 'here' && p.rel === 'town' && p.host === null && p.age >= 24 && p.age <= 55 && p.likes === hostLikes(kind));
    const heir = candidates.length ? pick(candidates, random) : person(folk, run.region, random, { family: pick(names[run.region].family, random), age: 30 + Math.floor(random() * 15), role: 'adult', home: null, arrived: run.age });
    heir.host = place;
    heir.job = null;
    const heirName = display(run, heir);
    if (retiring) tell(oldName + ' retired from ' + placeName + '. ' + heirName + ' runs it now.', { who: [old.id, heir.id], say: 'They gave me ' + placeName + ' to run. Big shoes to fill.' });
    else tell(heirName + ' has taken over ' + placeName + '.', { who: [heir.id] });
  }
  const hostLikes = (kind) => ({ school: 'learning', college: 'learning', work: 'craft', clinic: 'care', community: 'community', eatery: 'care', market: 'work', mall: 'work', office: 'work', park: 'nature', leisure: 'community' }[kind] || 'work');

  function recentNews(run) {
    const folk = ensure(run);
    return folk.news.filter((n) => run.age - n.age <= 1).map((n) => n.text);
  }

  // ---- People you know -------------------------------------------------------------------------------
  function known(run) {
    const folk = ensure(run);
    const list = folk.people.filter((p) => p.met || p.rel === 'family');
    const order = (p) => (p.rel === 'family' ? 0 : 1) * 1000 - p.pts;
    return list
      .sort((a, b) => order(a) - order(b))
      .map((p) => {
        const status = p.status === 'gone' ? 'Died at ' + p.age : p.status === 'away' ? 'Moved to ' + (p.away || 'the city') : 'Age ' + p.age;
        const traits = p.traits.join(', ');
        const what = p.host !== null && p.host !== undefined ? '' : p.job === 'retired' ? ' Retired.' : p.job ? (p.status === 'gone' ? ' Worked as ' : ' Works as ') + p.job + '.' : '';
        const detail = relation(run, p) + '. ' + status + '. ' + traits[0].toUpperCase() + traits.slice(1) + '.' + what + ' ' + capital(p.hook) + '.';
        const memories = [display(run, p) + ' (' + fullName(run.region, p.given, p.family) + '). ' + detail];
        for (const m of p.mem.slice(0, 3)) memories.push('At ' + m.y + ', you ' + m.t + '.');
        return { id: p.id, name: display(run, p) + (p.status === 'gone' ? ' †' : ''), hearts: hearts(p), detail, memories };
      });
  }
  const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

  // ---- An epitaph -------------------------------------------------------------------------------------------
  function epitaph(run) {
    const folk = ensure(run);
    const Lf = run.life;
    const out = [];
    if (run.age < 6) out.push('A short life. It ended before your first days at school, and the people who held you remember the time you shared.');
    else if (run.age < 18) out.push('A life cut short. It ended during your school years; the journal keeps the small decisions and friendships that were yours.');
    else if (Lf?.attrs) {
      const attrs = Object.entries(Lf.attrs).sort((a, b) => b[1] - a[1]);
      const titles = { smarts: 'A curious mind', skill: 'A maker’s life', social: 'A life full of people', mood: 'A light heart', health: 'A long stride' };
      const balanced = attrs[0][1] - attrs[1][1] < 6;
      out.push((balanced ? 'A balanced life' : titles[attrs[0][0]]) + '. ' + epitaphCareer(run));
    }
    const close = folk.people.filter((p) => p.pts >= 150).sort((a, b) => b.pts - a.pts).slice(0, 3);
    if (close.length) {
      out.push('Closest to you: ' + close.map((p) => {
        const m = p.mem[0];
        return display(run, p) + (m ? ', who remembers when you ' + m.t : '');
      }).join('; ') + '.');
    }
    const keeps = folk.keepsakes.map((k) => k.name);
    if (keeps.length) out.push('Kept to the end: ' + keeps.slice(0, 5).join(', ') + (keeps.length > 5 ? ' and ' + (keeps.length - 5) + ' more' : '') + '.');
    // Lanterns: a small score of what the life gathered.
    let score = 0;
    if (Lf?.work?.total >= 10) score += 3;
    if (Lf?.edu?.level >= 3) score += 3;
    if (Lf?.partner) score += 3;
    score += Math.min(4, (Lf?.children?.length || 0) * 2);
    score += Math.min(5, close.length * 2);
    score += Math.min(3, keeps.length);
    if (run.age >= 70) score += 2;
    const lanterns = score >= 16 ? 4 : score >= 11 ? 3 : score >= 6 ? 2 : 1;
    out.push('The town lit ' + lanterns + (lanterns === 1 ? ' lantern' : ' lanterns') + ' for you. ' + ['It was a short life, and it mattered.', 'You left a mark on the street.', 'People still tell your stories.', 'Your name is spoken often, and fondly.'][lanterns - 1]);
    return out;
  }
  function epitaphCareer(run) {
    const L2 = run.life;
    const parts = [];
    if (L2.work?.total) parts.push('worked ' + L2.work.total + (L2.work.total === 1 ? ' year' : ' years') + (L2.work.title ? ', last as ' + lowerFirst(L2.work.title) : ''));
    if (L2.partner?.married) parts.push('married ' + L2.partner.name);
    if (L2.children?.length) parts.push('raised ' + L2.children.map((c) => c.name).join(' and '));
    return parts.length ? 'You ' + (parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0]) + '.' : 'You lived your years in ' + TOWNS[run.region].name + '.';
  }

  // ---- Lookups used by stories ---------------------------------------------------------------------------
  function roleOf(run, role) {
    const id = ensure(run).roles[role];
    const p = id && get(run, id);
    return p && p.status === 'here' ? p : null;
  }
  function setRole(run, role, id) {
    ensure(run).roles[role] = id;
  }
  function family(run, role) {
    return ensure(run).people.filter((p) => p.rel === 'family' && p.status === 'here' && (!role || p.role === role));
  }
  function emote(run, id, mapId, season) {
    const s = globalThis.Storylets?.find?.(run, id, mapId, season, true);
    return s ? (s.def.heart ? '♥' : '!') : null;
  }

  // The "meet someone" event can introduce a single person from the town.
  function partnerCandidate(run, random) {
    const folk = ensure(run);
    const span = run.age < 25 ? 3 : 7;
    const options = folk.people.filter((p) => p.status === 'here' && p.rel === 'town' && !p.spouse && p.age >= 18 && Math.abs(p.age - run.age) <= span && folk.roles.bestfriend !== p.id);
    if (!options.length) return null;
    options.sort((a, b) => b.pts - a.pts);
    const p = random() < 0.6 ? options[0] : options[Math.floor(random() * options.length)];
    return { id: p.id, name: p.given };
  }
  if (globalThis.FreeLife?.hooks) globalThis.FreeLife.hooks.partner = partnerCandidate;

  return {
    ensure, get, here, hearts, display, relation, houseName, mailbox,
    lookOf, playerLook, carerLook, actors, talk, hostLine, byeLine, edgeLine, waterLine, thingLine,
    bond, remember, shared, keepsake, keepsakes, news: recentNews, addNews: news, yearly, known, epitaph,
    roleOf, setRole, family, emote, survival, deathChance, fullName,
  };
})();
