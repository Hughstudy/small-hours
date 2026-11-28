'use strict';

globalThis.WorldGrid = (() => {
  const width = 42;
  const height = 26;
  const directions = {
    up: [0, -1],
    down: [0, 1],
    left: [-1, 0],
    right: [1, 0],
  };
  // Place indexes follow this order everywhere in the game.
  const landmarks = [
    'home',
    'school',
    'work',
    'community',
    'eatery',
    'market',
    'mall',
    'clinic',
    'park',
    'office',
    'college',
    'leisure',
  ];

  // Water and road strokes are horizontal or vertical, with inclusive endpoints.
  // Each footprint is x, y, width, height and a kind. Doors face south, so every
  // landmark sits on the north side of a street. Trees and flowers are scattered
  // over the remaining grass from the town's seed.
  const plans = {
    cn: {
      seed: 53,
      water: [
        [19, 0, 20, 25],
        [21, 14, 41, 14],
      ],
      roads: [
        [1, 5, 40, 5],
        [1, 12, 40, 12],
        [1, 19, 40, 19],
        [1, 24, 40, 24],
        [4, 5, 4, 24],
        [11, 5, 11, 24],
        [18, 5, 18, 24],
        [21, 5, 21, 24],
        [28, 5, 28, 24],
        [38, 5, 38, 24],
      ],
      footprints: [
        [6, 2, 4, 3, 'home'],
        [13, 2, 5, 3, 'leisure'],
        [22, 2, 5, 3, 'school'],
        [30, 2, 4, 3, 'clinic'],
        [6, 9, 4, 3, 'eatery'],
        [13, 9, 5, 3, 'market'],
        [22, 9, 6, 3, 'mall'],
        [30, 9, 5, 3, 'work'],
        [5, 16, 5, 3, 'community'],
        [12, 15, 6, 4, 'park'],
        [23, 15, 4, 4, 'office'],
        [30, 16, 6, 3, 'college'],
        [1, 3, 3, 2, 'house'],
        [39, 3, 3, 2, 'house'],
        [1, 10, 3, 2, 'house'],
        [39, 10, 3, 2, 'house'],
        [39, 17, 3, 2, 'house'],
        [1, 22, 3, 2, 'house'],
        [6, 22, 3, 2, 'house'],
        [13, 22, 3, 2, 'house'],
        [23, 22, 3, 2, 'house'],
        [31, 22, 3, 2, 'house'],
      ],
      start: { x: 9, y: 5 },
      npcs: [
        {
          x: 10,
          y: 6,
          name: 'Auntie Shen',
          style: 0,
          line: 'The bridge stones hold the warmth long after the sun moves on.',
          young: 'You have grown again. Tell your family the bridge stones are warm today.',
        },
        {
          x: 17,
          y: 13,
          name: 'Lin',
          style: 1,
          line: 'The repair club meets on the quay. Bring the whole lamp, even the broken pieces.',
        },
        {
          x: 12,
          y: 8,
          name: 'Mr Xu',
          style: 2,
          line: 'I take the longer way to the market. It has the better shade.',
        },
        {
          x: 5,
          y: 13,
          name: 'Cook Gu',
          style: 1,
          line: 'We start the broth at four. The noodle house takes kitchen hands from sixteen.',
          young: 'Small bowl for small people. Come back hungry.',
        },
        {
          x: 26,
          y: 13,
          name: 'Xiao Pan',
          style: 3,
          line: 'The tutoring rooms upstairs are full every weekend before the zhongkao.',
        },
        {
          x: 16,
          y: 20,
          name: 'Grandpa Wu',
          style: 2,
          line: 'Tai chi at six, ping-pong at seven. The park is busiest before breakfast.',
        },
        {
          x: 34,
          y: 20,
          name: 'Jing',
          style: 0,
          line: 'My gaokao score chose the college for me. The field I chose myself.',
        },
      ],
    },
    in: {
      seed: 79,
      water: [
        [0, 11, 14, 12],
        [14, 12, 28, 13],
        [28, 13, 41, 14],
      ],
      roads: [
        [1, 4, 40, 4],
        [1, 9, 40, 9],
        [1, 18, 40, 18],
        [1, 24, 40, 24],
        [9, 4, 9, 24],
        [20, 4, 20, 9],
        [20, 18, 20, 24],
        [31, 4, 31, 24],
      ],
      footprints: [
        [3, 1, 4, 3, 'home'],
        [12, 1, 5, 3, 'school'],
        [22, 1, 4, 3, 'clinic'],
        [2, 6, 5, 3, 'market'],
        [11, 6, 4, 3, 'eatery'],
        [22, 6, 5, 3, 'leisure'],
        [2, 15, 5, 3, 'community'],
        [12, 15, 5, 3, 'work'],
        [22, 15, 6, 3, 'mall'],
        [2, 20, 6, 4, 'park'],
        [12, 21, 6, 3, 'college'],
        [33, 20, 4, 4, 'office'],
        [27, 2, 3, 2, 'house'],
        [34, 2, 3, 2, 'house'],
        [38, 2, 3, 2, 'house'],
        [33, 7, 3, 2, 'house'],
        [37, 7, 3, 2, 'house'],
        [34, 16, 3, 2, 'house'],
        [38, 16, 3, 2, 'house'],
        [22, 22, 3, 2, 'house'],
        [26, 22, 3, 2, 'house'],
      ],
      start: { x: 6, y: 4 },
      npcs: [
        {
          x: 8,
          y: 5,
          name: 'Meera',
          style: 1,
          line: 'My bus comes just after the school bell. Most mornings the driver waves.',
        },
        {
          x: 17,
          y: 19,
          name: 'Salim',
          style: 2,
          line: 'I keep one small spanner in my pocket. Somebody always needs it.',
        },
        {
          x: 10,
          y: 10,
          name: 'Kavya',
          style: 0,
          line: 'At the bridge I can tell how much rain the hills have had.',
        },
        {
          x: 16,
          y: 10,
          name: 'Bhau',
          style: 2,
          line: 'Cutting chai, two glasses? The tiffin house wants a helper who can count change.',
          young: 'No tea for you yet. Take a biscuit.',
        },
        {
          x: 26,
          y: 19,
          name: 'Tanvi',
          style: 3,
          line: 'Coaching class on the second floor, six in the morning. Boards are in March.',
        },
        {
          x: 8,
          y: 19,
          name: 'Coach Pawar',
          style: 1,
          line: 'Nets are free until five. After that the club boys take the ground.',
        },
        {
          x: 30,
          y: 5,
          name: 'Mrs D’Souza',
          style: 2,
          line: 'The ITI takes you after Std 8. My grandson learned fitting there.',
        },
      ],
    },
    eu: {
      seed: 31,
      water: [
        [0, 7, 18, 8],
        [18, 8, 41, 9],
      ],
      roads: [
        [1, 5, 40, 5],
        [1, 13, 40, 13],
        [1, 19, 40, 19],
        [1, 24, 40, 24],
        [8, 5, 8, 24],
        [20, 5, 20, 24],
        [31, 5, 31, 24],
      ],
      footprints: [
        [1, 2, 6, 3, 'college'],
        [11, 1, 4, 4, 'office'],
        [22, 1, 6, 4, 'park'],
        [2, 10, 4, 3, 'home'],
        [10, 10, 4, 3, 'eatery'],
        [15, 10, 5, 3, 'market'],
        [22, 10, 6, 3, 'mall'],
        [34, 10, 4, 3, 'clinic'],
        [2, 16, 5, 3, 'school'],
        [11, 16, 5, 3, 'community'],
        [22, 16, 5, 3, 'leisure'],
        [34, 16, 5, 3, 'work'],
        [34, 3, 3, 2, 'house'],
        [38, 3, 3, 2, 'house'],
        [2, 22, 3, 2, 'house'],
        [11, 22, 3, 2, 'house'],
        [15, 22, 3, 2, 'house'],
        [23, 22, 3, 2, 'house'],
        [34, 22, 3, 2, 'house'],
        [38, 22, 3, 2, 'house'],
      ],
      start: { x: 5, y: 13 },
      npcs: [
        {
          x: 7,
          y: 14,
          name: 'Mara',
          style: 0,
          line: 'The little stream carries a bark boat much faster after a shower.',
        },
        {
          x: 17,
          y: 20,
          name: 'Elias',
          style: 2,
          line: 'We water the garden in pairs. There is always more news than watering.',
        },
        {
          x: 33,
          y: 20,
          name: 'Deniz',
          style: 1,
          line: 'A good chair sounds quiet when you lean back. That is what my Meister said.',
        },
        {
          x: 18,
          y: 14,
          name: 'Herr Albrecht',
          style: 2,
          line: 'Asparagus until St John’s Day, then cherries. The market tells you the month.',
          young: 'Try a cherry. Mind the stone.',
        },
        {
          x: 5,
          y: 6,
          name: 'Noor',
          style: 3,
          line: 'With the Mittlere Reife I started an apprenticeship. The Abitur came later, in the evenings.',
        },
        {
          x: 27,
          y: 6,
          name: 'Tomasz',
          style: 1,
          line: 'Youth training is Tuesdays and Thursdays. Bring boots and a water bottle.',
        },
        {
          x: 28,
          y: 20,
          name: 'Frau Vogt',
          style: 2,
          line: 'New wine and onion tart from September. Children get apple spritzer.',
        },
      ],
    },
    us: {
      seed: 101,
      water: [
        [11, 0, 13, 5],
        [13, 6, 15, 11],
        [15, 12, 17, 18],
        [17, 19, 19, 25],
      ],
      roads: [
        [1, 5, 40, 5],
        [1, 12, 40, 12],
        [1, 20, 40, 20],
        [1, 24, 15, 24],
        [21, 24, 40, 24],
        [7, 5, 7, 24],
        [24, 5, 24, 24],
        [33, 5, 33, 24],
      ],
      footprints: [
        [1, 2, 5, 3, 'work'],
        [17, 2, 5, 3, 'school'],
        [27, 1, 4, 4, 'office'],
        [35, 2, 6, 3, 'college'],
        [1, 9, 5, 3, 'market'],
        [9, 9, 4, 3, 'eatery'],
        [18, 9, 4, 3, 'home'],
        [26, 9, 5, 3, 'community'],
        [36, 9, 4, 3, 'clinic'],
        [1, 17, 5, 3, 'leisure'],
        [26, 17, 6, 3, 'mall'],
        [35, 16, 6, 4, 'park'],
        [8, 3, 3, 2, 'house'],
        [9, 18, 3, 2, 'house'],
        [20, 18, 3, 2, 'house'],
        [2, 22, 3, 2, 'house'],
        [9, 22, 3, 2, 'house'],
        [26, 22, 3, 2, 'house'],
        [35, 22, 3, 2, 'house'],
        [39, 22, 3, 2, 'house'],
      ],
      start: { x: 21, y: 12 },
      npcs: [
        {
          x: 22,
          y: 13,
          name: 'Jo',
          style: 1,
          line: 'Some mornings the river is so still you can count the bridge supports twice.',
        },
        {
          x: 25,
          y: 13,
          name: 'Riley',
          style: 0,
          line: 'The library keeps a drawer of old street maps. Our steps are on every one.',
        },
        {
          x: 23,
          y: 6,
          name: 'Morgan',
          style: 2,
          line: 'There is another staircase two blocks over. The landing has a good view.',
        },
        {
          x: 8,
          y: 13,
          name: 'Dot',
          style: 2,
          line: 'Pierogies on Fridays. We hire at fourteen for the counter, sixteen for the grill.',
          young: 'Booster seat is by the window, hon.',
        },
        {
          x: 30,
          y: 21,
          name: 'Marcus',
          style: 3,
          line: 'SAT prep is by the food court. Half my class is in there on Saturdays.',
        },
        {
          x: 34,
          y: 21,
          name: 'Coach Reyes',
          style: 1,
          line: 'Little League sign-ups are in March. We find a glove for anyone who needs one.',
        },
        {
          x: 6,
          y: 6,
          name: 'Stan',
          style: 2,
          line: 'Forty years on these machines. The apprentices get paid to learn now, same as I did.',
        },
      ],
    },
  };

  function hash(x, y, seed) {
    let v = Math.imul(x + 97, 374761393) + Math.imul(y + seed, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return (v ^ (v >>> 16)) >>> 0;
  }

  function onBoard(x, y) {
    return (
      Number.isInteger(x) &&
      Number.isInteger(y) &&
      x >= 0 &&
      x < width &&
      y >= 0 &&
      y < height
    );
  }

  function inBuilding(building, x, y) {
    return (
      x >= building.x &&
      y >= building.y &&
      x < building.x + building.w &&
      y < building.y + building.h
    );
  }

  function build(region) {
    const plan = plans[region];
    if (!plan) throw new RangeError('Unknown town region: ' + region);
    const ground = Array.from({ length: height }, () => Array(width).fill('.'));
    const buildings = plan.footprints.map(([x, y, w, h, kind]) => {
      const place = landmarks.indexOf(kind);
      return {
        x,
        y,
        w,
        h,
        place: place < 0 ? null : place,
        kind,
        door: { x: x + Math.floor(w / 2), y: y + h - 1 },
      };
    });
    const entries = landmarks.map((kind) => {
      const { door } = buildings.find((b) => b.kind === kind);
      return { x: door.x, y: door.y + 1 };
    });

    function stroke(lines, paint) {
      for (const [x1, y1, x2, y2] of lines) {
        for (let y = y1; y <= y2; y++) {
          for (let x = x1; x <= x2; x++) ground[y][x] = paint(ground[y][x]);
        }
      }
    }
    stroke(plan.water, () => '~');
    stroke(plan.roads, (tile) => (tile === '~' || tile === 'B' ? 'B' : '='));
    for (const entry of entries) ground[entry.y][entry.x] = '=';

    const solid = (x, y) => buildings.some((b) => inBuilding(b, x, y));
    const taken = (x, y) => plan.npcs.some((n) => n.x === x && n.y === y);
    const near = (x, y, test) =>
      Object.values(directions).some(([dx, dy]) => test(x + dx, y + dy));
    const isPath = (x, y) =>
      onBoard(x, y) && (ground[y][x] === '=' || ground[y][x] === 'B');
    // Greenery keeps off the streets, doorsteps and anywhere a neighbour stands.
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        if (ground[y][x] !== '.' || solid(x, y) || taken(x, y)) continue;
        if (near(x, y, taken)) continue;
        const n = hash(x, y, plan.seed);
        const edge = x === 0 || y === 0 || x === width - 1 || y === height - 1;
        const kerb = near(x, y, isPath);
        if (!kerb && n % 100 < (edge ? 42 : 13)) ground[y][x] = 'T';
        else if (!kerb && n % 100 < (edge ? 50 : 19)) ground[y][x] = '#';
        else if (n % 100 > (kerb ? 86 : 90)) ground[y][x] = 'f';
      }
    for (const b of buildings)
      for (let y = b.y; y < b.y + b.h; y++)
        for (let x = b.x; x < b.x + b.w; x++) ground[y][x] = '.';

    const world = {
      width,
      height,
      tiles: ground.map((row) => row.join('')),
      buildings,
      entries,
      start: { ...plan.start },
      npcs: plan.npcs.map((npc) => ({ ...npc })),
    };
    // Any pocket the scatter has walled off becomes hedge, so every open tile
    // can be walked to.
    const seen = new Set([world.start.y * width + world.start.x]);
    const queue = [[world.start.x, world.start.y]];
    for (let head = 0; head < queue.length; head++) {
      const [x, y] = queue[head];
      for (const [dx, dy] of Object.values(directions)) {
        const nx = x + dx,
          ny = y + dy,
          key = ny * width + nx;
        if (!seen.has(key) && isWalkable(world, nx, ny)) {
          seen.add(key);
          queue.push([nx, ny]);
        }
      }
    }
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (isWalkable(world, x, y) && !seen.has(y * width + x))
          ground[y][x] = '#';
    world.tiles = ground.map((row) => row.join(''));
    return world;
  }

  const built = new Map();
  function layout(region) {
    if (!built.has(region)) built.set(region, build(region));
    return built.get(region);
  }

  function isWalkable(world, x, y) {
    return (
      onBoard(x, y) &&
      '.=Bf'.includes(world.tiles[y][x]) &&
      !world.buildings.some((building) => inBuilding(building, x, y)) &&
      !world.npcs.some((npc) => npc.x === x && npc.y === y)
    );
  }

  function step(world, position, direction) {
    const delta = directions[direction];
    if (!delta)
      return {
        x: position.x,
        y: position.y,
        facing: position.facing || 'down',
      };
    const x = position.x + delta[0],
      y = position.y + delta[1];
    return isWalkable(world, x, y)
      ? { x, y, facing: direction }
      : { x: position.x, y: position.y, facing: direction };
  }

  function nearby(world, position) {
    const distance = (other) =>
      Math.abs(other.x - position.x) + Math.abs(other.y - position.y);
    const building = world.buildings.find(
      (b) => b.place !== null && distance(b.door) === 1
    );
    if (building) return { type: 'place', index: building.place };
    const index = world.npcs.findIndex((npc) => distance(npc) === 1);
    return index < 0 ? null : { type: 'npc', index };
  }

  function path(world, position, goal) {
    if (
      !goal ||
      !isWalkable(world, goal.x, goal.y) ||
      !isWalkable(world, position.x, position.y)
    )
      return null;
    const first = position.y * width + position.x;
    const last = goal.y * width + goal.x;
    const previous = new Map([[first, null]]);
    const queue = [first];
    for (let head = 0; head < queue.length && !previous.has(last); head++) {
      const from = queue[head],
        x = from % width,
        y = Math.floor(from / width);
      for (const [direction, [dx, dy]] of Object.entries(directions)) {
        const nx = x + dx,
          ny = y + dy,
          to = ny * width + nx;
        if (!previous.has(to) && isWalkable(world, nx, ny)) {
          previous.set(to, { from, direction });
          queue.push(to);
        }
      }
    }
    if (!previous.has(last)) return null;
    const route = [];
    for (let current = last; current !== first; ) {
      const link = previous.get(current);
      route.push(link.direction);
      current = link.from;
    }
    return route.reverse();
  }

  return { landmarks, layout, step, nearby, path, isWalkable };
})();
