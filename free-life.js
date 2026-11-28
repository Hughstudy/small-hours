'use strict';

globalThis.FreeLife = (() => {
  const commitments = 4;
  const stats = ['skill', 'bonds', 'funds'];

  // Rows are repeatable commitments. Walking, conversation, and reading a notice
  // do not call this model or consume any of the year's four commitments.
  const stageActivities = [
    {
      until: 3,
      places: [
        [
          [
            'lullaby',
            'Keep a bedtime song',
            'A caregiver sings the same tune through the week.',
            'bonds',
            'care',
            'Someone learned which part of the song helped you settle.',
          ],
          [
            'sounds',
            'Listen at the window',
            'Sit with a caregiver and follow the sounds outside.',
            'skill',
            'nature',
            'Your family began naming the sounds that caught your attention.',
          ],
        ],
        [
          [
            'picture-book',
            'Share a picture book',
            'A grown-up follows your gaze and turns the pages with you.',
            'skill',
            'learning',
            'A worn picture book became part of your family’s routine.',
          ],
          [
            'play-circle',
            'Visit a family play circle',
            'Your caregiver makes time to return to the same group.',
            'bonds',
            'community',
            'Other families began to recognise you at the door.',
          ],
        ],
        [
          [
            'cloth',
            'Feel a basket of fabrics',
            'With a caregiver, explore a few large, soft cloth samples.',
            'skill',
            'craft',
            'One square of soft cloth became a favourite.',
          ],
          [
            'familiar-face',
            'Visit a familiar worker',
            'Your caregiver stops by on quiet days to see a family friend.',
            'bonds',
            'care',
            'A familiar voice greeted you on each visit.',
          ],
        ],
        [
          [
            'leaves',
            'Watch the leaves move',
            'Spend an unhurried afternoon outdoors with your family.',
            'skill',
            'nature',
            'Your family found a patch of shifting shade that held your attention.',
          ],
          [
            'meet-family',
            'Join a family gathering',
            'A caregiver brings you to meet the same neighbours each week.',
            'bonds',
            'community',
            'Someone at the gathering always saved a place for you.',
          ],
        ],
      ],
    },
    {
      until: 6,
      places: [
        [
          [
            'fold-cloth',
            'Fold the small towels',
            'Help a grown-up sort and fold a basket of washing.',
            'skill',
            'care',
            'The smallest towels became your part of the job.',
          ],
          [
            'seed-cup',
            'Grow a seed in a cup',
            'Check the soil with a grown-up each morning.',
            'skill',
            'nature',
            'You watched a green shoot push through the soil.',
          ],
        ],
        [
          [
            'shapes',
            'Build a shape puzzle',
            'Fit pieces together and make a new puzzle for someone else.',
            'skill',
            'learning',
            'A playmate tried the puzzle you had put together.',
          ],
          [
            'take-turns',
            'Join a playground game',
            'Return to the same group and practise taking turns.',
            'bonds',
            'community',
            'The other children learned to leave a turn for you.',
          ],
        ],
        [
          [
            'blocks',
            'Build a bridge from blocks',
            'Try different spans at a children’s table.',
            'skill',
            'craft',
            'A wooden bridge finally held the weight of a toy cart.',
          ],
          [
            'shop-play',
            'Set up a pretend shop',
            'Take turns being the customer and the shopkeeper.',
            'bonds',
            'community',
            'Your pretend shop gained a regular customer.',
          ],
        ],
        [
          [
            'bugs',
            'Look for tiny creatures',
            'Watch a patch of ground without disturbing what lives there.',
            'skill',
            'nature',
            'You started to recognise the visitors beneath one leaf.',
          ],
          [
            'circle-song',
            'Learn a circle song',
            'Practise a refrain with a group of children.',
            'bonds',
            'community',
            'Someone held out a hand when it was your turn in the circle.',
          ],
        ],
      ],
    },
    {
      until: 13,
      places: [
        [
          [
            'family-recipe',
            'Learn a family recipe',
            'Prepare one part of a meal alongside someone at home.',
            'skill',
            'care',
            'You could make one part of the meal without a reminder.',
          ],
          [
            'family-stories',
            'Collect family stories',
            'Spend several evenings recording a relative’s memories.',
            'bonds',
            'care',
            'An ordinary family object gained a story you could remember.',
          ],
        ],
        [
          [
            'school-project',
            'Build a class project',
            'Spend the term testing an idea and keeping notes.',
            'skill',
            'learning',
            'Your notebook kept the failed attempts alongside the final design.',
          ],
          [
            'study-partner',
            'Practise with a classmate',
            'Meet after school and take turns explaining your work.',
            'bonds',
            'learning',
            'You and a classmate found a way to study together.',
          ],
        ],
        [
          [
            'paper-model',
            'Make a paper model',
            'At a supervised table, fold and test a model of a local building.',
            'skill',
            'craft',
            'A folded building stood by itself on the worktable.',
          ],
          [
            'tool-sketch',
            'Draw a tool catalogue',
            'With permission, sketch what different tools are used for.',
            'skill',
            'learning',
            'A worker helped you name the most puzzling tool in your sketchbook.',
          ],
        ],
        [
          [
            'outdoor-club',
            'Keep a nature notebook',
            'Return to one outdoor spot and record what changes.',
            'skill',
            'nature',
            'Your sketches captured the same place in different weather.',
          ],
          [
            'team-games',
            'Organise a team game',
            'Invite children who would otherwise sit out.',
            'bonds',
            'community',
            'Next time, another child brought the equipment and called everyone over.',
          ],
        ],
      ],
    },
    {
      until: 18,
      places: [
        [
          [
            'cook-together',
            'Take a turn cooking',
            'Plan a meal with someone who knows the kitchen.',
            'skill',
            'care',
            'A meal you planned made it to the table.',
          ],
          [
            'family-errand',
            'Share a regular errand',
            'Arrange a dependable time to help someone close to you.',
            'bonds',
            'care',
            'A repeated errand became time you could count on together.',
          ],
        ],
        [
          [
            'independent-study',
            'Pursue a subject',
            'Use a term to follow a question beyond the set work.',
            'skill',
            'learning',
            'You kept the best question from the end of the project.',
          ],
          [
            'study-circle',
            'Start a study circle',
            'Make space for classmates with different strengths.',
            'bonds',
            'learning',
            'The study circle began meeting even when you were away.',
          ],
        ],
        [
          [
            'work-shadow',
            'Shadow a working adult',
            'With their permission, watch a working day and ask about the training.',
            'skill',
            'work',
            'You came home with a clearer idea of the job behind the sign.',
          ],
          [
            'workshop-sample',
            'Make a practice piece',
            'Work under supervision and keep the sample.',
            'skill',
            'craft',
            'A maker showed you the difference between finishing fast and finishing well.',
          ],
        ],
        [
          [
            'volunteer-team',
            'Help a volunteer team',
            'Take responsibility for a small, recurring task.',
            'bonds',
            'community',
            'The team started leaving the task in your hands.',
          ],
          [
            'field-survey',
            'Make a field survey',
            'Log the trees, crossings or quiet spots along a route.',
            'skill',
            'nature',
            'A map of your own observations took shape.',
          ],
        ],
      ],
    },
    {
      until: 60,
      places: [
        [
          [
            'care-rota',
            'Keep a care rota',
            'Set aside a regular part of the week for someone close.',
            'bonds',
            'care',
            'A dependable visit made the week easier to plan.',
          ],
          [
            'home-repair',
            'Repair something at home',
            'Learn a maintenance task and leave notes for the next time.',
            'skill',
            'craft',
            'The repair held, and the notes stayed with the tools.',
          ],
        ],
        [
          [
            'evening-course',
            'Take an evening course',
            'Reserve a regular evening for a subject you want to learn.',
            'skill',
            'learning',
            'You finished a set of exercises you had once put off.',
          ],
          [
            'peer-learning',
            'Join a learning group',
            'Work through a problem alongside other adults.',
            'bonds',
            'learning',
            'One of the people at the table became a reliable study partner.',
          ],
        ],
        [
          [
            'paid-shifts',
            'Take paid shifts',
            'Trade a regular block of your time for income.',
            'funds',
            'work',
            'Your shifts added to the resources you could draw on.',
          ],
          [
            'practise-trade',
            'Practise a trade',
            'Spend time improving a skill with someone experienced.',
            'skill',
            'craft',
            'You kept a sample of what you can now do on your own.',
          ],
        ],
        [
          [
            'neighbourhood-group',
            'Join a neighbourhood group',
            'Show up often enough to take on a shared responsibility.',
            'bonds',
            'community',
            'The group learned which tasks it could leave to you.',
          ],
          [
            'tend-space',
            'Tend a shared green space',
            'Follow the same patch through the seasons.',
            'skill',
            'nature',
            'New growth marked a patch someone had taken care of.',
          ],
        ],
      ],
    },
    {
      until: Infinity,
      places: [
        [
          [
            'record-memories',
            'Record a memory',
            'Make time to sit with someone and pass on a story.',
            'bonds',
            'care',
            'Another person now remembers a piece of your history.',
          ],
          [
            'adapt-home',
            'Adapt a household routine',
            'Try a tool or layout that makes an everyday job easier.',
            'skill',
            'craft',
            'A small change at home saved an awkward reach.',
          ],
        ],
        [
          [
            'late-study',
            'Study something new',
            'Choose a subject you never had time to pursue.',
            'skill',
            'learning',
            'You kept a page of questions for the next class.',
          ],
          [
            'mentor',
            'Mentor a learner',
            'Meet regularly and let the learner set the pace.',
            'bonds',
            'learning',
            'You learned which questions helped someone find their own answer.',
          ],
        ],
        [
          [
            'part-time-work',
            'Take a part-time shift',
            'Choose a manageable piece of paid work.',
            'funds',
            'work',
            'A shift you could fit into your week added to your resources.',
          ],
          [
            'teach-craft',
            'Pass on a practical skill',
            'Show another person the small details of a task you know.',
            'bonds',
            'craft',
            'Someone else could repeat a technique you had shown them.',
          ],
        ],
        [
          [
            'shared-lunch',
            'Help with a shared lunch',
            'Take on a regular task that suits you.',
            'bonds',
            'community',
            'There was a place at the table for a familiar face.',
          ],
          [
            'observe-season',
            'Watch the seasons change',
            'Keep a record from a comfortable spot outdoors.',
            'skill',
            'nature',
            'A season of observations filled the margin of a notebook.',
          ],
        ],
      ],
    },
  ];

  function ensure(run) {
    if (!run.free || typeof run.free !== 'object' || Array.isArray(run.free))
      run.free = {};
    const state = run.free;
    state.version = 1;
    if (!Number.isInteger(state.startedAge)) state.startedAge = run.age;
    if (state.year !== run.age) {
      state.year = run.age;
      state.spent = 0;
      state.dismissed = [];
    }
    if (!Number.isInteger(state.spent)) state.spent = 0;
    state.spent = Math.max(0, Math.min(commitments, state.spent));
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
    return run;
  }

  function remaining(run) {
    const state = ensure(run).free;
    return run.status === 'active' ? commitments - state.spent : 0;
  }

  function activities(run, place) {
    if (
      run.status !== 'active' ||
      !Number.isInteger(place) ||
      place < 0 ||
      place > 3
    )
      return [];
    const stage = stageActivities.find((s) => run.age < s.until);
    const items = stage.places[place].map(
      ([id, label, detail, stat, interest, outcome]) => ({
        id,
        label,
        detail,
        stat,
        interest,
        outcome,
      })
    );
    if (place === 0)
      items.push({
        id: 'rest',
        label: run.age < 3 ? 'Keep a quiet routine' : 'Make room for rest',
        detail:
          'Build care and bank one extra point for a future activity with room to grow. One boost can be held at a time.',
        stat: null,
        interest: 'care',
        outcome: 'A quieter stretch left more energy for the next commitment.',
      });
    return items;
  }

  function applyStat(run, stat, delta) {
    run.stats[stat] = Math.min(
      LifeEngine.MAX_STAT,
      Math.max(0, run.stats[stat] + delta)
    );
  }

  function countInterest(state, interest) {
    if (interest)
      state.interests[interest] = (state.interests[interest] || 0) + 1;
  }

  function doActivity(run, place, id) {
    if (remaining(run) === 0) return false;
    const activity = activities(run, place).find((item) => item.id === id);
    if (!activity) return false;
    const state = run.free;
    if (id === 'rest') {
      state.rested = true;
    } else {
      const bonus =
        state.rested && run.stats[activity.stat] < LifeEngine.MAX_STAT - 1;
      applyStat(run, activity.stat, bonus ? 2 : 1);
      if (bonus) state.rested = false;
    }
    countInterest(state, activity.interest);
    state.spent++;
    run.entries.push({
      kind: 'activity',
      activityId: id,
      age: run.age,
      place,
      title: activity.label,
      label: TOWNS[run.region].places[place],
      outcome: activity.outcome,
    });
    return true;
  }

  function advance(run) {
    ensure(run);
    if (run.status !== 'active') return false;
    if (run.age >= run.lifespan) {
      run.status = 'complete';
      return true;
    }
    run.age++;
    ensure(run);
    return true;
  }

  function opportunities(run, place) {
    const state = ensure(run).free;
    if (
      run.status !== 'active' ||
      (place !== undefined &&
        (!Number.isInteger(place) || place < 0 || place > 3))
    )
      return [];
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
        stats.every((stat) => run.stats[stat] >= (req[stat] || 0)) &&
        Object.entries(req.interests || {}).every(
          ([interest, min]) => (state.interests[interest] || 0) >= min
        ) &&
        (req.flags || []).every((flag) => state.flags.includes(flag))
      );
    });
  }

  function take(run, id) {
    if (remaining(run) === 0) return false;
    const item = opportunities(run).find((op) => op.id === id);
    if (!item) return false;
    const state = run.free,
      effects = item.effects || {};
    for (const stat of stats)
      if (effects[stat]) applyStat(run, stat, effects[stat]);
    countInterest(state, effects.interest);
    if (effects.flag && !state.flags.includes(effects.flag))
      state.flags.push(effects.flag);
    if (effects.route) run.route = effects.route;
    state.spent++;
    state.accepted.push(id);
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

  return {
    ensure,
    remaining,
    activities,
    doActivity,
    advance,
    opportunities,
    take,
    dismiss,
  };
})();
