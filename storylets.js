'use strict';

// Scenes cast from the town. Each storylet names a role (a best friend, a
// rival, a grandparent, a sweetheart...), the ages it fits and what must have
// come before. When you talk to someone who fits a waiting scene, they show a
// "!" and the scene plays instead of small talk. Arcs run across a whole life:
// a best friend met at five can be the one who leaves for the city at twenty
// and the one playing chess with you at seventy. Festivals decorate the town
// in their season, and a death or a farewell opens the next year.
globalThis.Storylets = (() => {
  const T = () => globalThis.Townsfolk;
  const F = () => globalThis.FreeLife;
  const C = () => globalThis.LifeCourse;
  const PER_YEAR = 2;

  const keeps = {
    cn: { gp: 'A pair of red paper-cut flowers', gpSkill: 'cut paper flowers for the window', heirloom: 'A jade bangle', item: 'a brush and an inkstone' },
    in: { gp: 'A brass modak mould', gpSkill: 'fold and pinch modak for Ganpati', heirloom: 'A small brass lamp', item: 'a steel tiffin box' },
    eu: { gp: 'A willow whistle', gpSkill: 'carve a whistle from a willow branch', heirloom: 'A silver christening spoon', item: 'a pocket knife' },
    us: { gp: 'A rolling pin with flour in the grooves', gpSkill: 'pinch pierogi shut so they never split', heirloom: 'A pocket watch', item: 'a ball glove' },
  };

  // Festivals: one in each of three seasons, with their own dressing.
  const festivals = [
    { id: 'cn-spring', region: 'cn', season: 0, name: 'Spring Festival', deco: 'lanterns', colors: ['#d9332b', '#ffd84d'],
      text: 'Red lanterns hang over the lanes and every door has new couplets. {name}: "Have you been round to wish everyone a happy new year?"',
      options: [
        { label: 'Visit every neighbour', fx: { social: 3, mood: 2 }, bond: 30, money: 1, outcome: 'You came home with sore cheeks from smiling and red envelopes in every pocket.', mem: 'went door to door at the Spring Festival' },
        { label: 'Help make dumplings', fx: { skill: 2, mood: 2 }, bond: 20, outcome: 'Your dumplings were lopsided. Somebody found the coin in one of them.' },
        { label: 'Watch the fireworks over the canal', fx: { mood: 3 }, outcome: 'The water doubled every burst of light.' },
      ] },
    { id: 'cn-boats', region: 'cn', season: 1, name: 'Dragon Boat Festival', deco: 'bunting', colors: ['#3f8a5a', '#ffd84d', '#d9332b'],
      text: 'Drums on the canal! {name}: "The dragon boat team needs one more paddler. Fancy it?"',
      contest: { attr: 'health', label: 'Paddle in the race', win: 'Your boat crossed first by a dragon’s whisker. The street cheered your name.', lose: 'Your boat came in third. Everyone ate zongzi together anyway.' },
      options: [
        { label: 'Wrap zongzi with the neighbours', fx: { skill: 2, social: 2 }, bond: 20, outcome: 'You learned to fold the bamboo leaves into a tight little pyramid.' },
        { label: 'Cheer from the bridge', fx: { mood: 2, social: 1 }, outcome: 'You shouted yourself hoarse.' },
      ] },
    { id: 'cn-moon', region: 'cn', season: 2, name: 'Mid-Autumn Festival', deco: 'lanterns', colors: ['#ffb84d', '#d9332b'],
      text: 'The full moon is huge over the rooftops. {name} is sharing out mooncakes on the bridge.',
      options: [
        { label: 'Sit with the family under the moon', fx: { mood: 3, social: 1 }, bond: 20, outcome: 'Somebody told the old story about the lady in the moon again. You did not mind.', mem: 'watched the full moon together at Mid-Autumn' },
        { label: 'Solve the lantern riddles', check: { attr: 'smarts', min: 55 }, pass: { fx: { smarts: 2, mood: 2 }, outcome: 'You solved five riddles and won a paper rabbit lantern.', keep: 'A paper rabbit lantern' }, fail: { fx: { smarts: 1 }, outcome: 'The riddles were fiendish. You learned the answers for next year.' } },
      ] },
    { id: 'in-holi', region: 'in', season: 0, name: 'Holi', deco: 'bunting', colors: ['#ff6fae', '#ffd84d', '#6fb0ff', '#6fd06f'],
      text: 'The street is a cloud of pink and green powder. {name} has a fistful of colour and a dangerous grin.',
      options: [
        { label: 'Play colours with everyone', fx: { mood: 4, social: 2 }, bond: 30, outcome: 'You were pink for three days. It was worth it.', mem: 'played Holi until everyone was the same colour' },
        { label: 'Hand out sweets and thandai', fx: { social: 2, mood: 2 }, bond: 20, outcome: 'Every glass came back empty.' },
      ] },
    { id: 'in-ganpati', region: 'in', season: 1, name: 'Ganeshotsav', deco: 'lanterns', colors: ['#ff9f2e', '#ffd84d'],
      text: 'Ten days of Ganpati. The pandal on the corner is lit up and the dhol-tasha troupe is practising. {name}: "We need hands for the procession!"',
      contest: { attr: 'health', label: 'Drum with the dhol-tasha troupe', win: 'Your arms ached for a week. The whole lane danced behind your drums.', lose: 'You lost the rhythm twice. The troupe leader said everyone does, the first year.' },
      options: [
        { label: 'Help decorate the pandal', fx: { skill: 2, social: 2 }, bond: 20, outcome: 'Your paper flowers framed the idol for all ten days.' },
        { label: 'Make modak for the offering', fx: { skill: 1, mood: 2 }, bond: 10, outcome: 'Twenty-one modak, each pinched shut with care.' },
      ] },
    { id: 'in-diwali', region: 'in', season: 2, name: 'Diwali', deco: 'diyas', colors: ['#ff9f2e', '#ffd84d'],
      text: 'Diyas glow on every balcony. {name} is drawing a rangoli outside the door.',
      options: [
        { label: 'Draw the rangoli together', fx: { skill: 2, mood: 2 }, bond: 30, outcome: 'A lotus in five colours bloomed on the step.', mem: 'drew a rangoli together at Diwali' },
        { label: 'Share sweets with the whole building', fx: { social: 3, mood: 1 }, money: -1, outcome: 'You went home with more boxes than you left with.' },
      ] },
    { id: 'eu-fasnet', region: 'eu', season: 0, name: 'Fasnet', deco: 'bunting', colors: ['#ffd84d', '#d9332b', '#3f6f5a'],
      text: 'Bells and wooden masks! The Fasnet parade fills the old town. {name}: "Every guild needs someone to carry the banner."',
      contest: { attr: 'skill', label: 'Carve a mask for the guild', win: 'Your mask was so good the guild hung it in their cellar.', lose: 'Your mask came out cross-eyed. It became a favourite anyway.' },
      options: [
        { label: 'Walk in the parade', fx: { social: 2, mood: 3 }, bond: 20, outcome: 'You jingled all the way to the minster square.', mem: 'walked in the Fasnet parade together' },
        { label: 'Catch sweets from the floats', fx: { mood: 2 }, outcome: 'Your pockets were full of sweets and confetti.' },
      ] },
    { id: 'eu-wine', region: 'eu', season: 1, name: 'Wine festival', deco: 'lights', colors: ['#ffd84d', '#ffffff'],
      text: 'Long tables in the square, a brass band and stalls from every vineyard on the hill. {name} waves you over.',
      options: [
        { label: 'Help at a stall', fx: { skill: 1, social: 2 }, money: 2, bond: 20, outcome: 'You poured until your wrist ached and earned a bit for it.' },
        { label: 'Dance to the brass band', fx: { mood: 3, health: 1 }, outcome: 'The band played until midnight.' },
      ] },
    { id: 'eu-xmas', region: 'eu', season: 3, name: 'Christmas market', deco: 'lights', colors: ['#ffd84d', '#d9332b', '#ffffff'],
      text: 'Wooden huts, roasted almonds and carols in the cold. {name} is selling candles for the school.',
      options: [
        { label: 'Help at the school stall', fx: { social: 2, skill: 1 }, bond: 30, outcome: 'You sold every candle by six.', mem: 'ran a stall together at the Christmas market' },
        { label: 'Buy gifts for the family', fx: { mood: 2, social: 1 }, money: -1, outcome: 'Everyone got something small and well chosen.' },
      ] },
    { id: 'us-july', region: 'us', season: 1, name: 'Fourth of July', deco: 'bunting', colors: ['#d9332b', '#ffffff', '#3b5d86'],
      text: 'Flags on every porch and a cookout in the park. {name}: "Fireworks over the river at nine!"',
      contest: { attr: 'skill', label: 'Enter the pie contest', win: 'Your pie took the blue ribbon. Somebody asked for the recipe twice.', lose: 'Your pie was runny. Everyone ate it with spoons.' },
      options: [
        { label: 'Watch the fireworks from the steps', fx: { mood: 3, social: 1 }, bond: 30, outcome: 'The whole hillside said "ooh" at the same time.', mem: 'watched the fireworks over the river' },
        { label: 'Help run the grill', fx: { skill: 1, social: 2 }, bond: 20, outcome: 'You smelled of smoke until Tuesday.' },
      ] },
    { id: 'us-fall', region: 'us', season: 2, name: 'Halloween', deco: 'pumpkins', colors: ['#ef8a2e', '#2d2a45'],
      text: 'Pumpkins on every step. {name} is handing out candy dressed as a hot dog.',
      options: [
        { label: 'Carve the best pumpkin on the block', fx: { skill: 2, mood: 2 }, bond: 20, outcome: 'Your pumpkin had a surprised face. People stopped to photograph it.', keep: 'A photo of a surprised pumpkin' },
        { label: 'Go door to door', fx: { mood: 3, social: 2 }, outcome: 'Your bag was heavier than your shoes by the end.' },
      ] },
    { id: 'us-lights', region: 'us', season: 3, name: 'Winter lights', deco: 'lights', colors: ['#ff5e5e', '#6fd06f', '#ffd84d', '#6fb0ff'],
      text: 'Lights strung along every porch rail. {name} is organising a food drive for the holidays.',
      options: [
        { label: 'Volunteer at the food drive', fx: { social: 3, mood: 1 }, bond: 30, outcome: 'You packed two hundred boxes and met half the neighbourhood.', mem: 'packed boxes together at the food drive' },
        { label: 'Go sledding on the hill', fx: { health: 2, mood: 3 }, outcome: 'Snow down your collar. Worth it.' },
      ] },
  ];

  // Storylets cast from the town.
  const deck = [
    // Best friend.
    { id: 'bf-meet', arc: 'bf', role: 'peer', ages: [4, 9], where: ['town', 'park', 'school'], prio: 3,
      text: '{name} is crouched by the kerb, poking at something with a stick. "There is a frog. Or a very ugly stone. Help me find out."',
      options: [
        { label: 'Crouch down and look', fx: { social: 2, mood: 2 }, bond: 70, role: 'bestfriend', mem: 'found out the frog was a stone', outcome: 'It was a stone. You laughed so hard you both sat down in the dust. After that {given} waited for you every morning.' },
        { label: 'Say you have to go', bond: 5, outcome: '{given} shrugged and went back to the stone.' },
      ] },
    { id: 'bf-base', arc: 'bf', role: 'bestfriend', ages: [7, 12], hearts: 1, after: 'bf-meet', gap: 1, prio: 3,
      text: '{name} whispers: "I found a spot nobody uses, behind the {place:park}. We could build a base. With a password."',
      options: [
        { label: 'Build it together', slot: true, fx: { skill: 2, social: 2, mood: 2 }, bond: 60, keep: 'A crate-lid sign with a password', mem: 'built a secret base out of crates', outcome: 'Four crates, a tarpaulin and a password nobody else ever learned.' },
        { label: 'Keep watch while they build', fx: { social: 1, mood: 1 }, bond: 25, outcome: 'You stood guard with a stick. Nobody came. It was perfect.' },
        { label: 'Tell a grown-up about the crates', fx: { smarts: 1, social: -1 }, bond: -40, outcome: 'The crates went back to the market. {given} did not speak to you for a week.' },
      ] },
    { id: 'bf-quarrel', arc: 'bf', role: 'bestfriend', ages: [12, 16], hearts: 2, after: 'bf-meet', gap: 2, prio: 3,
      text: '{name} will not look at you. "You laughed at me. With them. I heard."',
      options: [
        { label: 'Apologise properly', check: { attr: 'social', min: 40 }, pass: { fx: { social: 2, mood: 2 }, bond: 40, mem: 'talked it out on the steps until the street lights came on', outcome: 'You talked until the street lights came on. It was the best apology of your life.' }, fail: { fx: { mood: -1 }, bond: 10, outcome: 'You said it badly. But the next day {given} sat next to you anyway.' } },
        { label: 'Wait for it to blow over', fx: { mood: -2 }, bond: -30, outcome: 'It blew over, slowly, and left a mark.' },
      ] },
    { id: 'bf-pact', arc: 'bf', role: 'bestfriend', ages: [14, 19], hearts: 2, after: 'bf-meet', gap: 1, needs: 'school', prio: 2,
      text: '{name} slams a pile of past papers on the table. "Pact. We study together every evening until the exam. No excuses."',
      options: [
        { label: 'Make the pact', slot: true, fx: { smarts: 3, mood: -1 }, effort: 2, bond: 40, mem: 'kept an exam pact all winter', outcome: 'Every evening, the same table, the same flask of tea. You both got better than you thought you would.' },
        { label: 'Study alone, you work better that way', fx: { smarts: 2 }, effort: 1, bond: -10, outcome: '{given} understood. Mostly.' },
      ] },
    { id: 'bf-return', arc: 'bf', role: 'bestfriend', ages: [24, 80], hearts: 1, when: (run, p) => p.returnedAt >= run.age - 1, prio: 3,
      text: '{name} is back from {city}, older and louder and exactly the same. "Did you miss me? Say yes."',
      options: [
        { label: '"Every day."', fx: { social: 3, mood: 3 }, bond: 60, mem: 'picked up where you left off the day they came back', outcome: 'You talked until the tea went cold twice.' },
        { label: '"Things have changed here."', fx: { social: 1 }, bond: 10, outcome: '{given} nodded slowly. "So have I."' },
      ] },
    { id: 'bf-wedding', arc: 'bf', role: 'bestfriend', ages: [21, 55], hearts: 2, when: (run, p) => p.spouse && T().get(run, p.spouse)?.arrived >= run.age - 1 || false, prio: 3,
      text: '{name} grabs your arm. "I am getting married. You are giving the speech. That is not a question."',
      options: [
        { label: 'Give the speech', check: { attr: 'social', min: 55 }, pass: { fx: { social: 2, mood: 3 }, bond: 50, mem: 'gave the speech at their wedding', outcome: 'People cried in the good way. {given} held on to you at the end.' }, fail: { fx: { mood: -1 }, bond: 25, mem: 'forgot half the wedding speech', outcome: 'You forgot half of it. {given} hugged you anyway and nobody remembers the words.' } },
        { label: 'Help in the kitchen instead', fx: { skill: 1, social: 1 }, bond: 25, outcome: 'You plated two hundred dinners and danced once.' },
      ] },
    { id: 'bf-old', arc: 'bf', role: 'bestfriend', ages: [62, 120], hearts: 2, prio: 3,
      text: '{name} sets a chessboard on the bench. "Same time tomorrow? We might as well. Nobody else can stand us."',
      options: [
        { label: '"Same time every day."', fx: { mood: 3, social: 2, health: 1 }, bond: 50, keep: 'A chess piece with a chipped crown', mem: 'played chess on the bench every afternoon', outcome: 'You played every afternoon that year. {given} cheated. You let it go.' },
        { label: '"Only when it is warm."', fx: { mood: 1 }, bond: 15, outcome: 'Spring and autumn, then. A good arrangement.' },
      ] },

    // Rival.
    { id: 'rival-race', arc: 'rival', role: 'peer', cast: (run, p) => (p.traits.includes('bold') || p.traits.includes('ambitious')) && T().roleOf(run, 'bestfriend')?.id !== p.id, ages: [7, 12], where: ['town', 'park', 'school'], prio: 2,
      text: '{name} points to the far lamp post. "First one there. Loser carries the winner’s bag for a week."',
      options: [
        { label: 'Race', check: { attr: 'health', min: 55 }, pass: { fx: { health: 2, mood: 2 }, bond: 20, role: 'rival', mem: 'beat them to the lamp post', outcome: 'You won by a nose. {given} demanded a rematch every day for a month.' }, fail: { fx: { health: 1, mood: -1 }, bond: 20, role: 'rival', mem: 'lost the race to the lamp post', outcome: 'You carried two bags for a week. You also started running in the mornings.' } },
        { label: '"Not today."', bond: -5, outcome: '{given} called you a chicken. You did not care. Much.' },
      ] },
    { id: 'rival-scores', arc: 'rival', role: 'rival', ages: [13, 19], needs: 'school', prio: 2,
      text: '{name} jabs a finger at the results list. "One mark. One mark ahead of you. Next time it will be ten."',
      options: [
        { label: '"Challenge accepted."', fx: { smarts: 2, mood: -1 }, effort: 1, bond: 15, outcome: 'You studied with a fury you did not know you had.' },
        { label: 'Congratulate them, and mean it', fx: { social: 2, mood: 1 }, bond: 45, mem: 'shook hands over the results list', outcome: '{given} looked startled. Something between you changed that day.' },
      ] },
    { id: 'rival-job', arc: 'rival', role: 'rival', ages: [22, 45], needs: 'job', prio: 2,
      text: '{name} is in the waiting room for the same promotion. "Well. May the best one win."',
      options: [
        { label: 'Compete fair and square', fx: { mood: -1 }, merit: 2, bond: 10, outcome: 'You both gave it everything. The boss said it was the hardest choice of the year.' },
        { label: 'Put in a good word for them', fx: { social: 3, mood: 2 }, bond: 60, mem: 'put in a good word at the promotion', outcome: '{given} got the post and bought you dinner for a month. You got a friend.' },
      ] },
    { id: 'rival-respect', arc: 'rival', role: 'rival', ages: [55, 120], hearts: 1, prio: 2,
      text: '{name} sits beside you. "I only worked that hard because of you, you know. All those years."',
      options: [
        { label: '"Me too."', fx: { mood: 3, social: 2 }, bond: 60, keep: 'A faded results list', mem: 'admitted the rivalry made you both better', outcome: 'You laughed until you coughed. Two old rivals on a bench.' },
        { label: '"I always knew I was better."', fx: { mood: 2 }, bond: 20, outcome: '{given} threw a sweet wrapper at you. Some things never change.' },
      ] },

    // Grandparents.
    { id: 'gp-stories', arc: 'gp', role: 'grandparent', ages: [3, 10], where: ['home', 'house', 'park'], prio: 3,
      text: '{name} pats the seat beside them. "Did I ever tell you how I came to {town}? It was raining, and I had one suitcase…"',
      options: [
        { label: 'Listen to the whole story', fx: { smarts: 1, social: 2, mood: 1 }, bond: 40, mem: 'heard how they came to {town} with one suitcase', outcome: 'It took the whole afternoon. You remembered every word of it for the rest of your life.' },
        { label: 'Ask for the funny one instead', fx: { mood: 3 }, bond: 30, outcome: 'The one about the runaway chicken. Again. It was still funny.' },
      ] },
    { id: 'gp-teach', arc: 'gp', role: 'grandparent', ages: [6, 15], hearts: 2, after: 'gp-stories', gap: 1, prio: 3,
      text: '{name}: "My hands are getting old. Somebody has to learn to {gpskill} before I forget how."',
      options: [
        { label: 'Learn it properly', slot: true, fx: { skill: 3, social: 1 }, bond: 60, keep: '{gpkeep}', mem: 'learned to {gpskill} at their elbow', outcome: 'Your first ones were terrible. Your fortieth was nearly as good as theirs.' },
        { label: 'Watch for a while', fx: { skill: 1 }, bond: 20, outcome: 'You watched their hands. That counts for something.' },
      ] },
    { id: 'gp-frail', arc: 'gp', role: 'grandparent', ages: [8, 50], hearts: 2, after: 'gp-stories', gap: 2, cast: (run, p) => p.age >= 76, prio: 3,
      text: '{name} is not as quick as before. "Come and sit with me in the afternoons. Only if you have time."',
      options: [
        { label: 'Sit with them every afternoon', slot: true, fx: { social: 2, mood: -1 }, bond: 60, mem: 'sat together through the long afternoons', outcome: 'Mostly you sat. Sometimes they told you things they had never told anyone.' },
        { label: 'Bring their favourite food when you can', money: -1, fx: { mood: 1 }, bond: 35, outcome: 'Their eyes lit up every time.' },
      ] },

    // Parents.
    { id: 'parent-gate', arc: 'parent', role: 'parent', when: (run) => run.age === firstSchoolAge(run), where: ['home', 'school', 'town'], prio: 3,
      text: '{name} kneels to straighten your collar at the school gate. "Big day. Are you ready?"',
      options: [
        { label: 'Hold their hand all the way to the door', fx: { mood: 2, social: 1 }, bond: 30, mem: 'held hands to the classroom door on the first day', outcome: 'They waited at the gate until you were out of sight.' },
        { label: 'Run in without looking back', fx: { social: 2, mood: 1 }, bond: 10, outcome: 'You did not see them wipe their eyes. They told you years later.' },
      ] },
    { id: 'parent-money', arc: 'parent', role: 'parent', ages: [8, 16], cast: (run) => (run.wealth?.funds || 2) <= 3, where: ['home'], prio: 2,
      text: '{name} is doing sums at the kitchen table long after dinner. Money is tight this year, and they think you have not noticed.',
      options: [
        { label: 'Offer to skip the school trip', fx: { mood: -2, social: 1 }, money: 2, bond: 50, mem: 'gave up the school trip when money was tight', outcome: 'They hugged you too hard. The trip photos looked boring anyway.' },
        { label: 'Ask how you can help', fx: { skill: 2, social: 1 }, bond: 40, outcome: 'You learned to mend clothes, haggle at the market and make one meal stretch to two.' },
        { label: 'Pretend you did not notice', bond: -10, outcome: 'Some things are easier not to talk about. Or seem to be.' },
      ] },
    { id: 'parent-future', arc: 'parent', role: 'parent', ages: [14, 18], hearts: 1, where: ['home'], prio: 2,
      text: '{name}: "Whatever you choose next, choose it for yourself. Not for me, not for the neighbours."',
      options: [
        { label: 'Tell them what you really want', fx: { mood: 3 }, bond: 40, mem: 'told them what you really wanted to be', outcome: 'They listened without interrupting, which was a first.' },
        { label: '"I will do what you think is best."', fx: { mood: -1, smarts: 1 }, bond: 15, outcome: '{name} looked at you for a long time. "That is not what I asked."' },
      ] },
    { id: 'parent-care', arc: 'parent', role: 'parent', ages: [35, 75], cast: (run, p) => p.age >= 72, hearts: 1, prio: 3,
      text: '{name} has started forgetting where things are kept. The doctor says they will need more help from now on.',
      options: [
        { label: 'Visit every day and help at home', slot: true, fx: { social: 2, mood: -2 }, bond: 60, mem: 'looked after them when they grew frail', outcome: 'It was hard, and some days it was the best part of the day.' },
        { label: 'Arrange and pay for a carer', money: -6, fx: { mood: -1 }, bond: 20, outcome: 'A kind carer came three times a week. You still visited on Sundays.' },
      ] },
    { id: 'parent-heirloom', arc: 'parent', role: 'parent', ages: [20, 50], when: (run) => run.life?.partner?.married && run.entries.some((e) => /^Married /.test(e.title) && e.age >= run.age - 1), prio: 3,
      text: '{name} presses something wrapped in cloth into your hands. "It was my mother’s. Now it is yours."',
      options: [
        { label: 'Promise to keep it safe', fx: { mood: 3 }, bond: 40, keep: '{heirloom}', mem: 'received the family heirloom', outcome: 'You kept it in the drawer by the bed for the rest of your life.' },
      ] },

    // Brothers and sisters.
    { id: 'sib-bike', arc: 'sib', role: 'sibling', cast: (run, p) => p.age > run.age + 2, ages: [5, 11], prio: 2,
      text: '{name} wheels out a bicycle that is a little too big for you. "Come on. I will hold the back. I promise not to let go."',
      options: [
        { label: 'Try it', check: { attr: 'health', min: 45 }, pass: { fx: { health: 2, mood: 3 }, bond: 40, mem: 'learned to ride a bicycle while they held on', outcome: '{given} let go after ten metres. You did not notice until the end of the street.' }, fail: { fx: { health: 1, mood: -1 }, bond: 30, outcome: 'Two scraped knees and one wobbly circuit. Tomorrow, again.' } },
        { label: '"Tomorrow."', bond: 5, outcome: 'Tomorrow came and went. The bicycle waited.' },
      ] },
    { id: 'sib-homework', arc: 'sib', role: 'sibling', cast: (run, p) => p.age < run.age && p.age >= 5 && p.age <= 13, ages: [9, 25], prio: 2,
      text: '{name} drops an exercise book in front of you. "You did this last year. Explain it. Please?"',
      options: [
        { label: 'Explain it patiently', fx: { smarts: 1, social: 2 }, bond: 40, mem: 'explained their homework at the kitchen table', outcome: 'It took three tries. On the fourth {given} explained it back to you.' },
        { label: 'Just do it for them', fx: { mood: 1 }, bond: 10, outcome: '{given} got full marks and learned nothing. You both knew it.' },
      ] },
    { id: 'sib-wedding', arc: 'sib', role: 'sibling', ages: [12, 70], when: (run, p) => p.spouse && T().get(run, p.spouse)?.arrived >= run.age - 1, prio: 3,
      text: '{name} is getting married! The house is full of relatives, food and arguments about seating.',
      options: [
        { label: 'Help with everything', slot: true, fx: { social: 3, mood: 2, health: -1 }, bond: 50, mem: 'helped with every part of their wedding', outcome: 'You slept for two days afterwards. It was a beautiful wedding.' },
        { label: 'Dance until the end', fx: { mood: 4, social: 1 }, bond: 30, outcome: 'You danced with every aunt and uncle in the family.' },
      ] },

    // Romance.
    { id: 'crush', arc: 'love', role: 'candidate', ages: [14, 30], hearts: 2, heart: true, prio: 2,
      text: '{name} keeps finding reasons to walk the same way as you. Today they are holding two cups of something hot.',
      options: [
        { label: 'Walk together', fx: { mood: 3, social: 1 }, bond: 40, role: 'sweetheart', mem: 'walked the long way home together', outcome: 'You took the long way. Then the longer way.' },
        { label: 'Smile and keep walking', bond: -10, outcome: '{given} drank both cups. A little sadly.' },
      ] },
    { id: 'love-festival', arc: 'love', role: 'sweetheart', ages: [15, 45], hearts: 3, heart: true, after: 'crush', festival: true, prio: 3,
      text: '{name} asks, a bit too quickly: "Do you want to go to the {festival} together? With me. Together."',
      options: [
        { label: '"Yes. Together."', fx: { mood: 4, social: 2 }, bond: 60, keep: 'A token from the {festival}', mem: 'went to the {festival} together', outcome: 'Neither of you remembers what you ate. You both remember the walk home.' },
        { label: '"With everyone, maybe?"', fx: { social: 2 }, bond: -10, outcome: 'You went in a big group. {given} stood next to you all evening anyway.' },
      ] },
    { id: 'love-confess', arc: 'love', role: 'sweetheart', ages: [17, 50], hearts: 4, heart: true, after: 'crush', gap: 1, cast: (run) => !run.life?.partner, prio: 3,
      text: '{name} stops in the middle of the street. "I think I have liked you since forever. There. I said it."',
      options: [
        { label: '"Me too. Since forever."', fx: { mood: 6, social: 2 }, bond: 60, partner: true, role: 'partner', mem: 'said "me too" in the middle of the street', outcome: 'The street was ordinary. It did not feel ordinary at all.' },
        { label: '"You are my best friend. Let us keep it that way."', fx: { mood: -1 }, bond: -20, unrole: 'sweetheart', outcome: '{given} nodded, and it took a while, and you stayed friends.' },
      ] },

    // Mentors.
    { id: 'mentor-notice', arc: 'mentor', role: 'host', hostKinds: ['work', 'college', 'clinic', 'office', 'school'], ages: [12, 40], where: ['place'], cast: (run, p) => mentorStat(run, p) >= 55, prio: 2,
      text: '{name} has been watching you. "You have a feel for this. Come by on Saturdays and I will show you what I know."',
      options: [
        { label: 'Come every Saturday', slot: true, fxFn: (run, p) => ({ [mentorAttr(run, p)]: 3 }), merit: 1, bond: 60, role: 'mentor', mem: 'learned on Saturdays at their side', outcome: 'You learned more in those Saturdays than in a year of lessons.' },
        { label: 'Thank them, but you are too busy', bond: 10, outcome: '"The offer stands," {name} said. "For a while."' },
      ] },
    { id: 'mentor-test', arc: 'mentor', role: 'mentor', ages: [14, 50], hearts: 2, after: 'mentor-notice', gap: 2, where: ['place'], prio: 3,
      text: '{name} hands you the hardest job in the place. "Do this one alone. I will not look until you are finished."',
      options: [
        { label: 'Take it on', checkFn: (run, p) => ({ attr: mentorAttr(run, p), min: 65 }), pass: { fxFn: (run, p) => ({ [mentorAttr(run, p)]: 3, mood: 3 }), bond: 40, keep: 'A signed letter of recommendation', mem: 'passed their hardest test', outcome: '{name} looked at it a long time. "Better than mine," they said, and wrote you a letter of recommendation.' }, fail: { fxFn: (run, p) => ({ [mentorAttr(run, p)]: 1, mood: -2 }), bond: 20, outcome: 'It went wrong in the middle. {name} showed you exactly where, and why.' } },
        { label: '"I am not ready yet."', bond: 5, outcome: '"Nobody is," said {name}. "Next year, then."' },
      ] },

    // Elder neighbours.
    { id: 'elder-bags', arc: 'elder', role: 'elder', ages: [6, 18], where: ['town', 'market'], prio: 1,
      text: '{name} has stopped halfway up the street with two heavy shopping bags.',
      options: [
        { label: 'Carry them home', fx: { health: 1, social: 2 }, bond: 50, mem: 'carried their shopping home', outcome: 'You got a biscuit and a long story about the old tram line.' },
        { label: 'Walk on', outcome: 'You thought about it on the way home.' },
      ] },
    { id: 'elder-garden', arc: 'elder', role: 'elder', ages: [8, 40], hearts: 2, after: 'elder-bags', gap: 1, prio: 2,
      text: '{name} shows you a windowsill crowded with pots. "Take a cutting. Plants are like friendships. They need someone to remember them."',
      options: [
        { label: 'Take a cutting and look after it', fx: { mood: 2, health: 1, skill: 1 }, bond: 40, keep: 'A cutting from an old plant', mem: 'took a cutting from their window garden', outcome: 'The cutting rooted in a jam jar. It outlived everyone in the story.' },
      ] },

    // Around town.
    { id: 'help-shift', arc: 'town', role: 'host', hostKinds: ['eatery', 'market', 'mall'], ages: [11, 17], hearts: 1, where: ['place'], prio: 1, repeat: 3,
      text: '{name}: "I am two hands short this weekend. Can you help? I pay in cash and leftovers."',
      options: [
        { label: 'Help out all weekend', slot: true, fx: { skill: 1, social: 1, health: -1 }, money: 3, bond: 40, outcome: 'Sore feet, a fat envelope and more leftovers than your family could eat.' },
        { label: '"Another time."', outcome: '"Your loss," said {name}, cheerfully.' },
      ] },
    { id: 'teacher-push', arc: 'town', role: 'host', hostKinds: ['school'], ages: [12, 17], where: ['place'], cast: (run) => run.life?.attrs?.smarts >= 50, prio: 2,
      text: '{name} keeps you back after class. "You could do more than you think. Have you looked at {place:college}?"',
      options: [
        { label: 'Ask how to get there', fx: { smarts: 2, mood: 1 }, effort: 1, bond: 40, mem: 'were kept back to be told you could do more', outcome: 'They gave you a list of books and their own copy of the first one.' },
        { label: '"Maybe."', bond: 5, outcome: '"Think about it," said {name}.' },
      ] },
    { id: 'new-family', arc: 'town', role: 'newcomer', ages: [6, 75], where: ['town'], prio: 1, repeat: 99,
      text: '{name} only moved in recently and still has the look of someone who does not know which way the market is.',
      options: [
        { label: 'Show them around town', fx: { social: 2, mood: 1 }, bond: 60, mem: 'showed them around town when they were new', outcome: 'You showed them the short cuts, the best stall and the bench with the view.' },
        { label: 'Wave and keep going', bond: 5, outcome: 'They waved back, uncertainly.' },
      ] },
    { id: 'stray-cat', arc: 'town', role: 'any', ages: [5, 90], where: ['town'], once: true, cast: (run) => !T().keepsakes(run).includes('A cat that chose you'), prio: 0,
      text: '{name}: "That cat has followed you up and down the street all morning. I think it has chosen you."',
      options: [
        { label: 'Take the cat home', money: -1, fx: { mood: 4, health: 1 }, keep: 'A cat that chose you', outcome: 'The cat took the best chair in the house and never gave it back.' },
        { label: 'Give it a little food and go', fx: { mood: 1 }, outcome: 'The cat waited at your door for a week, then forgave you.' },
      ] },
    { id: 'reunion', arc: 'town', role: 'peer-any', ages: [38, 42], prio: 3, once: true,
      text: '{name} is organising a reunion of your old school year. "Twenty-five years! Everyone will be there. Well, nearly everyone."',
      options: [
        { label: 'Go to the reunion', fx: { social: 3, mood: 2 }, bond: 30, reunion: true, mem: 'went to the class reunion together', outcome: '' },
        { label: 'Skip it', fx: { mood: -1 }, outcome: 'You heard about it afterwards. Everyone asked after you.' },
      ] },
  ];

  // ---- Helpers -------------------------------------------------------------------------
  function firstSchoolAge(run) {
    const reg = C().region(run.region);
    return reg.programmes.find((p) => Number.isInteger(p.auto))?.auto ?? 6;
  }
  function mentorAttr(run, p) {
    const kind = p.host !== null && p.host !== undefined ? C().places(run.region)[p.host].kind : 'work';
    return { work: 'skill', college: 'smarts', clinic: 'social', office: 'smarts', school: 'smarts' }[kind] || 'skill';
  }
  function mentorStat(run, p) {
    return run.life?.attrs?.[mentorAttr(run, p)] || 0;
  }
  function placeName(run, kind) {
    return C().places(run.region).find((p) => p.kind === kind)?.name || kind;
  }
  function mapKind(run, mapId) {
    if (mapId === 'town') return 'town';
    if (mapId.startsWith('house:')) return 'house';
    const i = Number(mapId.slice(6));
    return C().places(run.region)[i]?.kind || 'place';
  }
  function storyState(run) {
    const folk = T().ensure(run);
    folk.story = folk.story || {};
    for (const k of ['done', 'flags', 'last', 'count']) folk.story[k] = folk.story[k] || {};
    return folk.story;
  }
  function festivalNow(run, season) {
    return festivals.find((f) => f.region === run.region && f.season === season) || null;
  }

  function fits(run, def, p, kind, season) {
    const st = storyState(run);
    const folk = T().ensure(run);
    if (run.status !== 'active') return false;
    if (def.ages && (run.age < def.ages[0] || run.age > def.ages[1])) return false;
    const repeat = def.repeat || 0;
    if (st.done[def.id] !== undefined && (!repeat || run.age - st.done[def.id] < repeat)) return false;
    if (def.after && st.done[def.after] === undefined) return false;
    if (def.after && def.gap && run.age - st.done[def.after] < def.gap) return false;
    if (def.hearts && T().hearts(p) < def.hearts) return false;
    if (def.where) {
      const ok = def.where.some((w) => (w === 'place' ? kind !== 'town' && kind !== 'house' : w === kind));
      if (!ok) return false;
    }
    if (def.festival && !festivalNow(run, season)) return false;
    if (def.needs === 'school' && !run.life?.edu?.programme) return false;
    if (def.needs === 'job' && !run.life?.job) return false;
    // The role this person can play.
    const roles = folk.roles;
    const isFamily = p.rel === 'family';
    switch (def.role) {
      case 'peer':
        if (isFamily || Math.abs(p.age - run.age) > 2 || p.host !== null && p.host !== undefined) return false;
        if (roles.bestfriend && def.id === 'bf-meet') return false;
        break;
      case 'peer-any':
        if (isFamily || Math.abs(p.age - run.age) > 3) return false;
        break;
      case 'bestfriend': case 'rival': case 'mentor': case 'sweetheart':
        if (roles[def.role] !== p.id) return false;
        break;
      case 'grandparent':
        if (!(p.role === 'grandmother' || p.role === 'grandfather')) return false;
        break;
      case 'parent':
        if (!(p.role === 'mother' || p.role === 'father')) return false;
        break;
      case 'sibling':
        if (p.role !== 'sibling') return false;
        break;
      case 'elder':
        if (isFamily || p.age < 64) return false;
        if (def.after && st.who?.[def.after] && st.who[def.after] !== p.id) return false;
        break;
      case 'host':
        if (p.host === null || p.host === undefined) return false;
        if (def.hostKinds && !def.hostKinds.includes(C().places(run.region)[p.host].kind)) return false;
        if (def.after && st.who?.[def.after] && st.who[def.after] !== p.id) return false;
        break;
      case 'candidate':
        if (isFamily || run.life?.partner || roles.sweetheart || p.spouse) return false;
        if (p.age < 14 || Math.abs(p.age - run.age) > (run.age < 20 ? 2 : 6)) return false;
        break;
      case 'newcomer':
        if (isFamily || !(p.arrived && run.age - p.arrived <= 2)) return false;
        break;
      case 'any':
        if (isFamily) return false;
        break;
      default:
        return false;
    }
    if (def.role === 'bestfriend' && roles.bestfriend !== p.id) return false;
    if (def.cast && !def.cast(run, p)) return false;
    if (def.when && !def.when(run, p)) return false;
    return true;
  }

  // The best waiting scene for this person here, if any.
  function find(run, id, mapId, season = 0, peek = false) {
    if (!globalThis.Townsfolk || run.status !== 'active') return null;
    const p = T().get(run, id);
    if (!p || p.status !== 'here') return null;
    const st = storyState(run);
    const kind = mapKind(run, mapId);
    // A festival scene, once a year, from anyone out and about in town.
    const fest = festivalNow(run, season);
    if (fest && kind === 'town' && p.rel !== 'family' && st.done['fest:' + fest.id] !== run.age && run.age >= 3)
      return { def: { ...fest, festivalScene: true }, who: id, season };
    if ((st.count[run.age] || 0) >= PER_YEAR) return null;
    const options = deck.filter((def) => fits(run, def, p, kind, season));
    if (!options.length) return null;
    options.sort((a, b) => (b.prio || 0) - (a.prio || 0));
    void peek;
    return { def: options[0], who: id, season };
  }

  function fill(run, text, p, extra = {}) {
    const k = keeps[run.region];
    const fest = extra.festival || '';
    return String(text || '')
      .replaceAll('{name}', p ? T().display(run, p) : '')
      .replaceAll('{given}', p ? p.given : '')
      .replaceAll('{town}', TOWNS[run.region].name)
      .replaceAll('{city}', p?.away || 'the city')
      .replaceAll('{festival}', fest)
      .replaceAll('{gpskill}', k.gpSkill)
      .replaceAll('{gpkeep}', k.gp)
      .replaceAll('{heirloom}', k.heirloom)
      .replace(/\{place:(\w+)\}/g, (_, kind) => placeName(run, kind));
  }

  async function play(run, inst, who, api) {
    const p = T().get(run, who);
    const def = inst.def;
    const st = storyState(run);
    const fest = festivalNow(run, inst.season ?? 0);
    const vars = { festival: def.festivalScene ? def.name : fest?.name || 'festival' };
    const speaker = p ? T().display(run, p) : '';
    await api.say(fill(run, def.text, p, vars), { name: speaker });
    // Options, including a contest for festivals that have one.
    const options = def.options.slice();
    if (def.contest) options.unshift({ label: def.contest.label, contest: def.contest });
    const free = F().remaining(run);
    const money = run.life?.money ?? 0;
    const shown = options.map((o) => {
      const why = o.slot && !free ? 'Needs a free slot of time this year.' : o.money < 0 && money < -o.money ? 'You cannot afford it right now.' : '';
      return { label: fill(run, o.label, p, vars) + (o.slot ? ' · 1 slot' : ''), disabled: !!why, hint: why };
    });
    const pickIdx = await api.choose(def.festivalScene ? def.name : '', shown, { cancel: false, name: speaker });
    const o = options[Math.max(0, pickIdx)];
    let branch = o;
    if (o.contest) {
      const attr = o.contest.attr;
      const rival = T().roleOf(run, 'rival');
      const mine = (run.life.attrs[attr] || 0) * (0.7 + Math.random() * 0.6) + (p ? T().hearts(p) * 3 : 0);
      const theirs = (rival ? 55 + T().hearts(rival) * 2 : 50) * (0.7 + Math.random() * 0.6);
      const won = mine >= theirs;
      branch = won
        ? { fx: { [attr]: 2, mood: 3, social: 1 }, bond: 30, outcome: o.contest.win + (rival ? ' ' + T().display(run, rival) + (won ? ' came second and shook your hand.' : '') : ''), keep: 'A ' + def.name + ' prize ribbon', mem: 'won at the ' + def.name }
        : { fx: { [attr]: 1, mood: 1 }, bond: 20, outcome: o.contest.lose };
    }
    if (o.check || o.checkFn) {
      const check = o.checkFn ? o.checkFn(run, p) : o.check;
      branch = (run.life.attrs[check.attr] || 0) >= check.min ? o.pass : o.fail;
    }
    const fx = branch.fxFn ? branch.fxFn(run, p) : branch.fx || o.fx || {};
    let outcome = fill(run, branch.outcome || o.outcome || '', p, vars);
    if (branch.reunion || o.reunion) outcome = reunion(run);
    const ok = F().story(run, {
      id: def.id,
      fx,
      money: branch.money ?? o.money ?? 0,
      slot: !!o.slot,
      effort: branch.effort ?? o.effort ?? 0,
      merit: branch.merit ?? o.merit ?? 0,
      partner: o.partner || branch.partner ? 'start' : null,
      name: p?.given,
      npc: p?.id,
      title: def.festivalScene ? def.name : fill(run, def.title || storyTitle(def, p, run), p, vars),
      label: speaker,
      outcome,
    });
    if (!ok) {
      await api.say('Maybe another time.');
      return;
    }
    const bond = branch.bond ?? o.bond ?? 0;
    if (p && bond) {
      const gained = T().bond(run, p.id, bond);
      if (gained > 0) api.toast('♥ ' + speaker, '#e0457a');
    }
    if (p && (branch.mem || o.mem)) T().remember(run, p.id, fill(run, branch.mem || o.mem, p, vars), 2);
    const keep = branch.keep || o.keep;
    if (keep && T().keepsake(run, fill(run, keep, p, vars), p?.id, def.id)) api.toast('Keepsake: ' + fill(run, keep, p, vars), '#e0a020');
    const role = branch.role || o.role;
    if (role && p) T().setRole(run, role, p.id);
    if (o.unrole) T().setRole(run, o.unrole, null);
    if (def.festivalScene) st.done['fest:' + def.id] = run.age;
    else {
      st.done[def.id] = run.age;
      st.who = st.who || {};
      st.who[def.id] = p?.id;
      st.count[run.age] = (st.count[run.age] || 0) + 1;
    }
    const last = F().lastChange(run) || {};
    api.fx(last.fx, last.money);
    if (outcome) await api.say(outcome);
    api.save();
  }
  function storyTitle(def, p, run) {
    const n = p ? T().display(run, p) : '';
    return {
      'bf-meet': 'A frog, or a stone', 'bf-base': 'The secret base', 'bf-quarrel': 'A quarrel with ' + n, 'bf-pact': 'The exam pact',
      'bf-return': n + ' came back', 'bf-wedding': n + '’s wedding', 'bf-old': 'Chess on the bench', 'rival-race': 'Race to the lamp post',
      'rival-scores': 'The results list', 'rival-job': 'The same promotion', 'rival-respect': 'Two old rivals', 'gp-stories': n + '’s stories',
      'gp-teach': 'Learning from ' + n, 'gp-frail': 'Afternoons with ' + n, 'parent-gate': 'The school gate', 'parent-money': 'A tight year',
      'parent-future': 'Choose for yourself', 'parent-care': 'Looking after ' + n, 'parent-heirloom': 'The family heirloom', 'sib-bike': 'The bicycle',
      'sib-homework': 'Homework at the kitchen table', 'sib-wedding': n + '’s wedding', crush: 'The long way home', 'love-festival': 'Together at the festival',
      'love-confess': 'Since forever', 'mentor-notice': 'Saturdays with ' + n, 'mentor-test': 'The hardest job', 'elder-bags': 'Heavy bags',
      'elder-garden': 'A cutting from the window', 'help-shift': 'A weekend shift', 'teacher-push': 'Kept back after class', 'new-family': 'New in town',
      'stray-cat': 'A cat that chose you', reunion: 'The class reunion', funeral: 'A goodbye', farewell: 'A farewell',
    }[def.id] || 'A day in town';
  }
  // Everyone from your school year, and where life took them.
  function reunion(run) {
    const folk = T().ensure(run);
    const year = folk.people.filter((q) => q.rel === 'town' && Math.abs(q.age - run.age) <= 2 && q.role !== 'adult' || q.role === 'peer');
    if (!year.length) return 'Only a handful came, but it was good to see them.';
    const lines = year.slice(0, 5).map((q) => {
      if (q.status === 'gone') return q.given + ' is gone; someone brought a photo.';
      if (q.status === 'away') return q.given + ' flew in from ' + (q.away || 'the city') + '.';
      const kids = q.kids.length ? ', with ' + q.kids.length + (q.kids.length === 1 ? ' child' : ' children') : '';
      return q.given + (q.host !== null && q.host !== undefined ? ' runs ' + placeName(run, C().places(run.region)[q.host].kind) : q.job ? ' works as ' + q.job : ' still lives in town') + kids + '.';
    });
    return 'Everyone looked older and exactly the same. ' + lines.join(' ');
  }

  // Scenes that open a new year: a goodbye to someone who died, a farewell.
  function yearStart(run) {
    const folk = T().ensure(run);
    const st = storyState(run);
    const scenes = [];
    const m = folk.story.mourning;
    const mourned = m && T().get(run, m.id);
    const roleOf = mourned && Object.values(folk.roles).includes(mourned.id);
    const deep = mourned && (mourned.rel === 'family' || roleOf || T().hearts(mourned) >= 4);
    const rested = mourned && (mourned.rel === 'family' || run.age - (st.lastFuneral ?? -9) >= 3);
    if (m && m.age === run.age && deep && rested && st.done['funeral:' + m.id] === undefined) {
      const p = mourned;
      st.lastFuneral = run.age;
      if (p) {
        st.done['funeral:' + m.id] = run.age;
        scenes.push({
          who: null,
          def: {
            id: 'funeral',
            title: 'Goodbye to ' + T().display(run, p),
            text: 'The family gathers to say goodbye to ' + T().display(run, p) + ', who was ' + p.age + '. ' + (p.mem[0] ? 'You remember when you ' + p.mem[0].t + '.' : 'The house is full of flowers and quiet voices.'),
            options: [
              { label: 'Speak at the service', check: { attr: 'social', min: 45 }, pass: { fx: { social: 2, mood: -2 }, outcome: 'Your voice held. People came up afterwards to tell you their own stories about ' + p.given + '.' }, fail: { fx: { mood: -3 }, outcome: 'Your voice broke halfway. Nobody minded at all.' } },
              { label: 'Sit with the family', fx: { mood: -2, social: 1 }, outcome: 'You held hands with people you had not seen in years.' },
              ...(p.rel === 'family' || T().hearts(p) >= 4
                ? [{ label: 'Keep something of theirs', fx: { mood: -1 }, keep: (T().display(run, p) + '’s ' + keeps[run.region].item).replace(/’s an? /, '’s '), outcome: 'You chose something small that still had their fingerprints on it.' }]
                : []),
            ],
          },
        });
      }
    }
    if (folk.story.flags.bfLeft === run.age && st.done['farewell:' + run.age] === undefined) {
      const bf = T().get(run, folk.roles.bestfriend);
      if (bf) {
        st.done['farewell:' + run.age] = run.age;
        scenes.push({
          who: bf.id,
          def: {
            id: 'farewell',
            title: bf.given + ' leaves for ' + (bf.away || 'the city'),
            text: bf.given + ' is leaving for ' + (bf.away || 'the city') + '. The bags are packed and the bus goes at seven.',
            options: [
              { label: 'Walk them to the bus stop', fx: { social: 1, mood: -1 }, bond: 40, keep: 'A photo from the bus stop', mem: 'said goodbye at the bus stop at seven in the morning', outcome: 'You stood at the bus stop until the bus turned the corner. Then a bit longer.' },
              { label: 'Promise to write every month', fx: { mood: 1 }, bond: 30, mem: 'promised to write every month', outcome: 'You wrote. Not every month. Often enough.' },
            ],
          },
        });
      }
    }
    return scenes;
  }

  function festival(run, season) {
    return festivalNow(run, season);
  }

  return { deck, festivals, find, play, yearStart, festival, fill };
})();
