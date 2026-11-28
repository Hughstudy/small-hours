'use strict';

globalThis.WorldGrid = (() => {
  const width = 26;
  const height = 16;
  const directions = {
    up: [0, -1],
    down: [0, 1],
    left: [-1, 0],
    right: [1, 0],
  };
  const landmarks = ['home', 'school', 'work', 'community'];

  // Water and road strokes are horizontal or vertical, with inclusive endpoints.
  // The first four footprints belong to indexed story landmarks; the rest are homes.
  const plans = {
    cn: {
      water: [
        [12, 0, 12, 4],
        [13, 0, 13, 15],
        [14, 5, 14, 10],
        [12, 11, 12, 15],
      ],
      roads: [
        [1, 5, 24, 5],
        [1, 12, 24, 12],
        [10, 3, 10, 14],
        [16, 3, 16, 13],
        [1, 4, 10, 4],
        [16, 4, 23, 4],
        [1, 11, 10, 11],
        [16, 11, 24, 11],
      ],
      footprints: [
        [2, 1, 4, 3],
        [17, 1, 5, 3],
        [19, 8, 5, 3],
        [4, 8, 5, 3],
        [7, 1, 3, 2],
        [22, 1, 3, 2],
        [8, 13, 3, 2],
        [16, 13, 3, 2],
      ],
      trees: [
        [0, 0],
        [1, 7],
        [2, 8],
        [9, 7],
        [11, 0],
        [11, 9],
        [15, 1],
        [17, 8],
        [24, 7],
        [25, 15],
        [3, 14],
        [22, 14],
      ],
      hedges: [
        [2, 14, 2, 15],
        [20, 13, 22, 13],
        [1, 0, 4, 0],
        [17, 6, 19, 6],
      ],
      flowers: [
        [4, 7],
        [7, 7],
        [9, 6],
        [11, 3],
        [15, 8],
        [18, 10],
        [21, 13],
        [24, 14],
      ],
      start: { x: 4, y: 5 },
      npcs: [
        {
          x: 8,
          y: 5,
          name: 'Auntie Shen',
          line: 'The bridge stones hold the warmth long after the sun moves on.',
          style: 0,
        },
        {
          x: 17,
          y: 12,
          name: 'Lin',
          line: 'The repair club meets on the quay. Bring the whole lamp, even the broken pieces.',
          style: 1,
        },
        {
          x: 10,
          y: 8,
          name: 'Mr Xu',
          line: 'I take the longer way to the market. It has the better shade.',
          style: 2,
        },
      ],
    },
    in: {
      water: [
        [0, 7, 7, 7],
        [0, 8, 14, 8],
        [8, 9, 25, 9],
        [15, 10, 25, 10],
      ],
      roads: [
        [1, 4, 24, 4],
        [1, 14, 24, 14],
        [6, 4, 6, 14],
        [16, 4, 16, 14],
        [3, 13, 10, 13],
        [18, 14, 24, 14],
        [11, 4, 11, 7],
        [22, 5, 22, 7],
      ],
      footprints: [
        [2, 1, 4, 3],
        [16, 1, 5, 3],
        [18, 11, 5, 3],
        [3, 10, 5, 3],
        [8, 1, 3, 2],
        [11, 11, 3, 2],
        [22, 1, 3, 2],
      ],
      trees: [
        [0, 0],
        [1, 5],
        [3, 6],
        [9, 6],
        [14, 1],
        [14, 4],
        [20, 6],
        [24, 7],
        [0, 10],
        [1, 12],
        [9, 12],
        [14, 15],
        [24, 11],
      ],
      hedges: [
        [0, 12, 0, 14],
        [18, 5, 20, 5],
        [12, 13, 14, 13],
        [3, 0, 5, 0],
      ],
      flowers: [
        [2, 5],
        [4, 5],
        [10, 6],
        [12, 6],
        [17, 6],
        [21, 7],
        [15, 12],
        [10, 13],
        [23, 13],
        [24, 15],
      ],
      start: { x: 3, y: 4 },
      npcs: [
        {
          x: 8,
          y: 4,
          name: 'Meera',
          line: 'My bus comes just after the school bell. Most mornings the driver waves.',
          style: 1,
        },
        {
          x: 17,
          y: 13,
          name: 'Salim',
          line: 'I keep one small spanner in my pocket. Somebody always needs it.',
          style: 2,
        },
        {
          x: 11,
          y: 5,
          name: 'Kavya',
          line: 'At the bridge I can tell how much rain the hills have had.',
          style: 0,
        },
      ],
    },
    eu: {
      water: [
        [0, 8, 9, 8],
        [9, 7, 18, 7],
        [18, 6, 25, 6],
      ],
      roads: [
        [1, 5, 24, 5],
        [2, 13, 24, 13],
        [6, 3, 6, 14],
        [16, 3, 16, 14],
        [17, 4, 22, 4],
        [18, 12, 24, 12],
        [10, 9, 16, 9],
        [23, 8, 23, 13],
      ],
      footprints: [
        [1, 2, 4, 3],
        [17, 1, 5, 3],
        [3, 10, 5, 3],
        [18, 9, 5, 3],
        [7, 0, 3, 2],
        [11, 2, 3, 2],
        [9, 10, 3, 2],
        [14, 12, 3, 2],
      ],
      trees: [
        [0, 0],
        [0, 7],
        [2, 6],
        [4, 7],
        [8, 3],
        [13, 0],
        [16, 0],
        [24, 2],
        [25, 8],
        [12, 10],
        [8, 14],
        [1, 13],
        [19, 14],
        [23, 15],
      ],
      hedges: [
        [0, 11, 0, 14],
        [12, 10, 12, 12],
        [19, 8, 21, 8],
        [3, 0, 5, 0],
        [17, 15, 20, 15],
      ],
      flowers: [
        [1, 6],
        [3, 6],
        [8, 4],
        [10, 8],
        [11, 8],
        [14, 6],
        [19, 7],
        [20, 7],
        [13, 11],
        [10, 14],
        [21, 14],
      ],
      start: { x: 4, y: 5 },
      npcs: [
        {
          x: 6,
          y: 6,
          name: 'Mara',
          line: 'The little stream carries a bark boat much faster after a shower.',
          style: 0,
        },
        {
          x: 22,
          y: 13,
          name: 'Elias',
          line: 'We water the garden in pairs. There is always more news than watering.',
          style: 2,
        },
        {
          x: 13,
          y: 9,
          name: 'Deniz',
          line: 'A good chair sounds quiet when you lean back. That is what my teacher said.',
          style: 1,
        },
      ],
    },
    us: {
      water: [
        [6, 0, 6, 3],
        [7, 0, 7, 6],
        [8, 0, 8, 9],
        [9, 4, 9, 12],
        [10, 7, 10, 15],
        [11, 10, 11, 15],
        [12, 13, 12, 15],
      ],
      roads: [
        [1, 5, 24, 5],
        [1, 12, 24, 12],
        [5, 4, 5, 12],
        [13, 4, 13, 13],
        [19, 4, 19, 14],
        [1, 4, 5, 4],
        [13, 4, 23, 4],
        [20, 9, 24, 9],
        [2, 8, 5, 8],
      ],
      footprints: [
        [1, 1, 4, 3],
        [16, 1, 5, 3],
        [14, 9, 5, 3],
        [2, 9, 5, 3],
        [11, 1, 3, 2],
        [21, 7, 3, 2],
        [19, 13, 3, 2],
        [2, 13, 3, 2],
      ],
      trees: [
        [0, 0],
        [0, 7],
        [2, 6],
        [4, 7],
        [12, 3],
        [15, 0],
        [22, 2],
        [24, 4],
        [23, 10],
        [12, 11],
        [6, 14],
        [14, 14],
        [25, 14],
      ],
      hedges: [
        [1, 0, 3, 0],
        [22, 3, 24, 3],
        [15, 7, 17, 7],
        [22, 13, 22, 15],
        [6, 13, 6, 14],
      ],
      flowers: [
        [1, 6],
        [3, 7],
        [10, 4],
        [11, 6],
        [14, 6],
        [17, 6],
        [20, 10],
        [23, 11],
        [7, 14],
        [15, 13],
      ],
      start: { x: 3, y: 5 },
      npcs: [
        {
          x: 2,
          y: 5,
          name: 'Jo',
          line: 'Some mornings the river is so still you can count the bridge supports twice.',
          style: 1,
        },
        {
          x: 20,
          y: 12,
          name: 'Riley',
          line: 'The library keeps a drawer of old street maps. Our steps are on every one.',
          style: 0,
        },
        {
          x: 13,
          y: 7,
          name: 'Morgan',
          line: 'There is another staircase two blocks over. The landing has a good view.',
          style: 2,
        },
      ],
    },
  };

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

  function layout(region) {
    const plan = plans[region];
    if (!plan) throw new RangeError('Unknown town region: ' + region);
    const ground = Array.from({ length: height }, () => Array(width).fill('.'));
    const buildings = plan.footprints.map(([x, y, w, h], i) => ({
      x,
      y,
      w,
      h,
      place: i < landmarks.length ? i : null,
      kind: landmarks[i] || 'house',
      door: { x: x + Math.floor(w / 2), y: y + h - 1 },
    }));
    const entries = buildings
      .slice(0, landmarks.length)
      .map(({ door }) => ({ x: door.x, y: door.y + 1 }));

    function stroke(lines, paint) {
      for (const [x1, y1, x2, y2] of lines) {
        for (let y = y1; y <= y2; y++) {
          for (let x = x1; x <= x2; x++) ground[y][x] = paint(ground[y][x]);
        }
      }
    }
    stroke(plan.water, () => '~');
    stroke(plan.roads, (tile) => (tile === '~' || tile === 'B' ? 'B' : '='));
    stroke(plan.hedges, (tile) => (tile === '.' ? '#' : tile));
    for (const [x, y] of plan.trees)
      if (ground[y][x] === '.') ground[y][x] = 'T';
    for (const [x, y] of plan.flowers)
      if (ground[y][x] === '.') ground[y][x] = 'f';
    for (const building of buildings) {
      for (let y = building.y; y < building.y + building.h; y++) {
        for (let x = building.x; x < building.x + building.w; x++)
          ground[y][x] = '.';
      }
    }
    for (const entry of entries) ground[entry.y][entry.x] = '=';
    return {
      width,
      height,
      tiles: ground.map((row) => row.join('')),
      buildings,
      entries,
      start: { ...plan.start },
      npcs: plan.npcs.map((npc) => ({ ...npc })),
    };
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

  return { layout, step, nearby, path, isWalkable };
})();
