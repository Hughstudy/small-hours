'use strict';

// Everyday activities and life events. Each activity belongs to a kind of place
// and an age range, so a toddler and a retiree find different things to do
// behind the same door. Text in `local` replaces the default for one setting.
globalThis.LifeData = (() => {
  function act(id, kind, min, max, label, detail, outcome, fx, extra = {}) {
    return { id, kind, min, max, label, detail, outcome, fx, ...extra };
  }
  // For activities that only exist in local wording.
  function localAct(id, kind, min, max, local, fx, extra = {}) {
    return { id, kind, min, max, local, fx, ...extra };
  }

  const activities = [
    // Home
    act('lullaby', 'home', 0, 2, 'Keep a bedtime song', 'A caregiver sings the same tune through the week.', 'Someone learned which part of the song helped you settle.', { social: 2, mood: 2 }, { tag: 'care' }),
    act('sounds', 'home', 0, 2, 'Listen at the window', 'Sit with a caregiver and follow the sounds outside.', 'Your family began naming the sounds that caught your attention.', { smarts: 2 }, { tag: 'nature' }),
    act('picture-book', 'home', 0, 2, 'Share a picture book', 'A grown-up follows your gaze and turns the pages with you.', 'A worn picture book became part of your family’s routine.', { smarts: 2, social: 1 }, { tag: 'learning' }),
    act('fold-cloth', 'home', 3, 5, 'Fold the small towels', 'Help a grown-up sort and fold a basket of washing.', 'The smallest towels became your part of the job.', { skill: 2, social: 1 }, { tag: 'care' }),
    act('seed-cup', 'home', 3, 5, 'Grow a seed in a cup', 'Check the soil with a grown-up each morning.', 'You watched a green shoot push through the soil.', { smarts: 2, mood: 1 }, { tag: 'nature' }),
    act('family-recipe', 'home', 6, 12, 'Learn a family recipe', 'Prepare one part of a meal alongside someone at home.', 'You could make one part of the meal without a reminder.', { skill: 3 }, { tag: 'care' }),
    act('family-stories', 'home', 6, 12, 'Collect family stories', 'Spend several evenings recording a relative’s memories.', 'An ordinary family object gained a story you could remember.', { social: 3, mood: 1 }, { tag: 'care' }),
    act('homework', 'home', 6, 17, 'Keep a homework hour', 'Clear the table at the same time each evening.', 'The exercise book filled up a page at a time.', { smarts: 2, mood: -1 }, { tag: 'learning', study: 1 }),
    act('cook-together', 'home', 13, 17, 'Take a turn cooking', 'Plan a meal with someone who knows the kitchen.', 'A meal you planned made it to the table.', { skill: 3, social: 1 }, { tag: 'care' }),
    act('family-errand', 'home', 13, 17, 'Share a regular errand', 'Arrange a dependable time to help someone close to you.', 'A repeated errand became time you could count on together.', { social: 3 }, { tag: 'care' }),
    act('care-rota', 'home', 18, 64, 'Keep a care rota', 'Set aside a regular part of the week for someone close.', 'A dependable visit made the week easier to plan.', { social: 3, mood: 1 }, { tag: 'care' }),
    act('home-repair', 'home', 18, 64, 'Repair something at home', 'Learn a maintenance task and leave notes for the next time.', 'The repair held, and the notes stayed with the tools.', { skill: 3 }, { tag: 'craft' }),
    act('home-study', 'home', 18, 64, 'Study at the kitchen table', 'Work through a course book after the day is done.', 'You closed the chapter with the exercises finished.', { smarts: 2, mood: -1 }, { tag: 'learning', study: 1 }),
    act('read-child', 'home', 18, 120, 'Read with your child', 'Keep a chapter a night going.', 'Your child started finishing the sentences.', { mood: 3, social: 1 }, { tag: 'family', needs: { child: [1, 11] } }),
    act('record-memories', 'home', 65, 120, 'Record a memory', 'Make time to sit with someone and pass on a story.', 'Another person now remembers a piece of your history.', { social: 3, mood: 1 }, { tag: 'care' }),
    act('adapt-home', 'home', 65, 120, 'Adapt a household routine', 'Try a tool or layout that makes an everyday job easier.', 'A small change at home saved an awkward reach.', { skill: 2, health: 1 }, { tag: 'craft' }),

    // School
    act('shapes', 'school', 3, 5, 'Build a shape puzzle', 'Fit pieces together and make a new puzzle for someone else.', 'A playmate tried the puzzle you had put together.', { smarts: 2 }, { tag: 'learning' }),
    act('take-turns', 'school', 3, 5, 'Join a playground game', 'Return to the same group and practise taking turns.', 'The other children learned to leave a turn for you.', { social: 3, health: 1 }, { tag: 'community' }),
    act('school-project', 'school', 6, 12, 'Build a class project', 'Spend the term testing an idea and keeping notes.', 'Your notebook kept the failed attempts alongside the final design.', { smarts: 3 }, { tag: 'learning', study: 1 }),
    act('study-partner', 'school', 6, 12, 'Practise with a classmate', 'Meet after school and take turns explaining your work.', 'You and a classmate found a way to study together.', { social: 2, smarts: 1 }, { tag: 'learning', study: 1 }),
    localAct('school-club', 'school', 6, 17, {
      cn: ['Join the calligraphy club', 'Practise brush strokes after the last bell.', 'One of your characters went up on the classroom wall.'],
      in: ['Rehearse for annual day', 'Stay back to practise for the school’s annual day.', 'You knew your steps when the curtain opened.'],
      eu: ['Join an afternoon club', 'Pick one from the list: choir, chess or the school garden.', 'Thursday afternoons got a fixed place in your week.'],
      us: ['Join the school band', 'Carry an instrument home twice a week.', 'You kept your place through the whole concert piece.'],
    }, { social: 2, health: 1, mood: 2 }, { tag: 'community' }),
    act('independent-study', 'school', 13, 17, 'Pursue a subject', 'Use a term to follow a question beyond the set work.', 'You kept the best question from the end of the project.', { smarts: 3, mood: -1 }, { tag: 'learning', study: 1 }),
    act('study-circle', 'school', 13, 17, 'Start a study circle', 'Make space for classmates with different strengths.', 'The study circle began meeting even when you were away.', { social: 2, smarts: 1 }, { tag: 'learning', study: 1 }),
    act('evening-course', 'school', 18, 64, 'Take an evening course', 'Reserve a regular evening for a subject you want to learn.', 'You finished a set of exercises you had once put off.', { smarts: 3 }, { tag: 'learning', cost: 2, study: 1 }),
    act('peer-learning', 'school', 18, 64, 'Join a learning group', 'Work through a problem alongside other adults.', 'One of the people at the table became a reliable study partner.', { social: 2, smarts: 1 }, { tag: 'learning' }),
    act('parents-evening', 'school', 18, 120, 'Go to the parents’ evening', 'Sit on a small chair and listen to the teacher.', 'You came home knowing what to ask about at supper.', { social: 2, mood: 1 }, { tag: 'family', needs: { child: [5, 17] } }),
    act('late-study', 'school', 65, 120, 'Study something new', 'Choose a subject you never had time to pursue.', 'You kept a page of questions for the next class.', { smarts: 2, mood: 2 }, { tag: 'learning' }),
    act('mentor', 'school', 65, 120, 'Mentor a learner', 'Meet regularly and let the learner set the pace.', 'You learned which questions helped someone find their own answer.', { social: 3, mood: 1 }, { tag: 'learning' }),

    // Workshop
    act('paper-model', 'work', 6, 12, 'Make a paper model', 'At a supervised table, fold and test a model of a local building.', 'A folded building stood by itself on the worktable.', { skill: 3 }, { tag: 'craft' }),
    act('tool-sketch', 'work', 6, 12, 'Draw a tool catalogue', 'With permission, sketch what different tools are used for.', 'A worker helped you name the most puzzling tool in your sketchbook.', { skill: 2, smarts: 1 }, { tag: 'learning' }),
    act('work-shadow', 'work', 13, 17, 'Shadow a working adult', 'With their permission, watch a working day and ask about the training.', 'You came home with a clearer idea of the job behind the sign.', { skill: 2, smarts: 1 }, { tag: 'work' }),
    act('workshop-sample', 'work', 13, 17, 'Make a practice piece', 'Work under supervision and keep the sample.', 'A maker showed you the difference between finishing fast and finishing well.', { skill: 4 }, { tag: 'craft' }),
    act('practise-trade', 'work', 18, 64, 'Practise a trade', 'Spend time improving a skill with someone experienced.', 'You kept a sample of what you can now do on your own.', { skill: 4 }, { tag: 'craft' }),
    act('paid-shifts', 'work', 18, 64, 'Take day shifts', 'Trade a block of your time for day wages.', 'The shifts added to what you could draw on.', { health: -1, mood: -1 }, { tag: 'work', earn: 16 }),
    act('part-time-work', 'work', 65, 120, 'Take a part-time shift', 'Choose a manageable piece of paid work.', 'A shift you could fit into your week added to your savings.', { mood: -1 }, { tag: 'work', earn: 10 }),
    act('teach-craft', 'work', 65, 120, 'Pass on a practical skill', 'Show another person the small details of a task you know.', 'Someone else could repeat a technique you had shown them.', { social: 3, mood: 2 }, { tag: 'craft' }),

    // Community hall, library, pavilion or river steps
    act('play-circle', 'community', 0, 2, 'Visit a family play circle', 'Your caregiver makes time to return to the same group.', 'Other families began to recognise you on arrival.', { social: 3 }, { tag: 'community' }),
    act('meet-family', 'community', 0, 2, 'Join a family gathering', 'A caregiver brings you to meet the same neighbours each week.', 'Someone at the gathering always saved a place for you.', { social: 2, mood: 1 }, { tag: 'community' }),
    act('circle-song', 'community', 3, 5, 'Learn a circle song', 'Practise a refrain with a group of children.', 'Someone held out a hand when it was your turn in the circle.', { social: 3, mood: 1 }, { tag: 'community' }),
    act('story-hour', 'community', 3, 5, 'Sit in on story hour', 'Find a spot at the front before the first page.', 'You asked what happened next, and somebody told you.', { smarts: 2, social: 1 }, { tag: 'learning' }),
    act('team-games', 'community', 6, 12, 'Organise a team game', 'Invite children who would otherwise sit out.', 'Next time, another child brought the equipment and called everyone over.', { social: 3, health: 1 }, { tag: 'community' }),
    act('reading-shelf', 'community', 6, 12, 'Read along a shelf', 'Borrow the next book before finishing the last.', 'Someone began setting books aside for you.', { smarts: 3 }, { tag: 'learning', study: 1, local: { in: ['Read on the steps', 'Bring a borrowed book down to the river each evening.', 'You finished the chapter before the lamps came on.'] } }),
    act('volunteer-team', 'community', 13, 17, 'Help a volunteer team', 'Take responsibility for a small, recurring task.', 'The team started leaving the task in your hands.', { social: 3, skill: 1 }, { tag: 'community' }),
    act('quiet-desk', 'community', 13, 17, 'Revise somewhere quiet', 'Claim the same seat and work through past papers.', 'The stack of worked papers was taller than the stack left to do.', { smarts: 3, mood: -1 }, { tag: 'learning', study: 1 }),
    act('neighbourhood-group', 'community', 18, 64, 'Join a neighbourhood group', 'Show up often enough to take on a shared responsibility.', 'The group learned which tasks it could leave to you.', { social: 4 }, { tag: 'community' }),
    act('tend-space', 'community', 18, 64, 'Tend a shared green space', 'Follow the same patch through the seasons.', 'New growth marked a patch someone had taken care of.', { health: 2, mood: 2 }, { tag: 'nature' }),
    act('shared-lunch', 'community', 65, 120, 'Help with a shared lunch', 'Take on a regular task that suits you.', 'There was a place at the table for a familiar face.', { social: 3, mood: 2 }, { tag: 'community' }),
    act('observe-season', 'community', 65, 120, 'Watch the seasons change', 'Keep a record from a comfortable spot outdoors.', 'A season of observations filled the margin of a notebook.', { mood: 3, smarts: 1 }, { tag: 'nature' }),

    // Park or sports ground
    act('leaves', 'park', 0, 2, 'Watch the leaves move', 'Spend an unhurried afternoon outdoors with your family.', 'Your family found a patch of shifting shade that held your attention.', { mood: 2, health: 1 }, { tag: 'nature' }),
    act('pram-loop', 'park', 0, 2, 'Ride the loop in a pram', 'A caregiver walks the same circuit most mornings.', 'The regulars on the path began to wave at you.', { social: 2, health: 1 }, { tag: 'community' }),
    act('bugs', 'park', 3, 5, 'Look for tiny creatures', 'Watch a patch of ground without disturbing what lives there.', 'You started to recognise the visitors beneath one leaf.', { smarts: 2, mood: 1 }, { tag: 'nature' }),
    act('playground', 'park', 3, 5, 'Climb the playground frame', 'Go one rung higher than last week.', 'You reached the top bar and waved.', { health: 3, social: 1 }, { tag: 'sport' }),
    act('outdoor-club', 'park', 6, 12, 'Keep a nature notebook', 'Return to one outdoor spot and record what changes.', 'Your sketches captured the same place in different weather.', { smarts: 2, mood: 1 }, { tag: 'nature' }),
    localAct('ball-game', 'park', 6, 12, {
      cn: ['Play ping-pong on the stone tables', 'Queue for a table and play the winner.', 'You held the table for three games.'],
      in: ['Join a gully cricket game', 'Bat with a taped tennis ball until the light goes.', 'You were picked before the last two.'],
      eu: ['Kick a ball on the small pitch', 'Turn up and get sorted into a team.', 'Someone passed to you without looking.'],
      us: ['Play catch on the diamond', 'Bring a glove and take turns at shortstop.', 'You stopped a grounder and made the throw.'],
    }, { health: 3, social: 2 }, { tag: 'sport' }),
    act('field-survey', 'park', 13, 17, 'Make a field survey', 'Log the trees, crossings or quiet spots along a route.', 'A map of your own observations took shape.', { smarts: 2, health: 1 }, { tag: 'nature' }),
    localAct('team-training', 'park', 13, 17, {
      cn: ['Train with the badminton group', 'Drill footwork under the park lights.', 'Your clears started reaching the back line.'],
      in: ['Bowl in the cricket nets', 'Take a place in the queue at the nets three evenings a week.', 'The coach moved you up one net.'],
      eu: ['Train with the club’s youth team', 'Two evenings of training and a match at the weekend.', 'You played the full second half.'],
      us: ['Try out for a team', 'Run drills with the school squad after class.', 'Your name was on the roster.'],
    }, { health: 4, social: 1, mood: 1 }, { tag: 'sport' }),
    act('run-loop', 'park', 18, 64, 'Keep a running loop', 'Run the same circuit until it gets shorter.', 'The loop took four minutes less than it did in spring.', { health: 4, mood: 1 }, { tag: 'sport' }),
    act('park-walk', 'park', 18, 64, 'Walk and talk', 'Meet someone for a lap instead of sending a message.', 'You walked one lap more than planned.', { social: 2, mood: 2 }, { tag: 'community', bond: 8 }),
    act('kids-park', 'park', 18, 120, 'Take your child to the playground', 'Push the swing and count to a hundred.', 'Your child wanted one more go, and got two.', { mood: 3, health: 1 }, { tag: 'family', needs: { child: [1, 11] } }),
    localAct('morning-exercise', 'park', 65, 120, {
      cn: ['Join the morning tai chi', 'Follow the group under the osmanthus trees.', 'You finished the form without watching your neighbour.'],
      in: ['Join the laughter club', 'Meet the morning walkers for stretches and a loud laugh.', 'You did the full round and stayed for tea.'],
      eu: ['Go Nordic walking with the club', 'Take the poles and keep pace with the Tuesday group.', 'You finished the long loop along the brook.'],
      us: ['Walk the loop with the seniors’ group', 'Meet at the backstop and count laps together.', 'You added a lap and nobody objected.'],
    }, { health: 3, social: 2 }, { tag: 'sport' }),
    act('bench-chat', 'park', 65, 120, 'Keep a bench by the path', 'Sit where the regulars pass and greet them.', 'Three people stopped to tell you their news.', { social: 2, mood: 2 }, { tag: 'community' }),

    // Clinic
    act('well-child', 'clinic', 0, 5, 'Go for a check-up and vaccinations', 'A caregiver brings the record booklet to the appointment.', 'The nurse filled in another line of your booklet.', { health: 3 }, { tag: 'care' }),
    act('child-checkup', 'clinic', 6, 17, 'Have eyes and teeth checked', 'Sit through the letters chart and the bright light.', 'Nothing needed fixing this time.', { health: 2 }, { tag: 'care', care: 0.5 }),
    act('first-aid', 'clinic', 13, 64, 'Take a first-aid course', 'Practise on a dummy until the count comes naturally.', 'You would know what to do first.', { skill: 2, social: 1 }, { tag: 'care', cost: 1 }),
    act('checkup', 'clinic', 18, 120, 'Book a yearly check-up', 'Have blood pressure and the usual numbers looked at.', 'You left with a short list and a date for next year.', { health: 3 }, { tag: 'care', care: 1, checkup: true }),
    act('counselling', 'clinic', 16, 120, 'Talk to a counsellor', 'Keep a run of appointments and say the difficult part aloud.', 'The week felt a little less crowded afterwards.', { mood: 6 }, { tag: 'care', cost: 2, care: 1 }),
    act('physio', 'clinic', 65, 120, 'Keep physiotherapy appointments', 'Do the exercises on the sheet between visits.', 'The stairs took less out of you.', { health: 4 }, { tag: 'care', care: 1 }),

    // Market
    act('market-ride', 'market', 0, 2, 'Ride along to the market', 'A caregiver carries you past the stalls.', 'A stallholder learned your name.', { social: 2, mood: 1 }, { tag: 'community' }),
    act('cloth', 'market', 0, 2, 'Feel a basket of fabrics', 'With a caregiver, explore a few large, soft cloth samples.', 'One square of soft cloth became a favourite.', { smarts: 1, skill: 1 }, { tag: 'craft' }),
    act('shop-play', 'market', 3, 5, 'Carry one thing home', 'Choose it, hand over the coins and hold the bag.', 'You carried the bag all the way home.', { social: 2, skill: 1 }, { tag: 'community' }),
    act('count-change', 'market', 3, 5, 'Count at the stall', 'Count the things going into the bag out loud.', 'You got to ten without help.', { smarts: 2 }, { tag: 'learning' }),
    act('errand', 'market', 6, 12, 'Run an errand with a list', 'Buy three things and bring back the right change.', 'The change was right, and so were the three things.', { skill: 2, social: 1 }, { tag: 'care' }),
    localAct('pocket-snack', 'market', 6, 17, {
      cn: ['Share a plum-blossom cake', 'Spend pocket money at the griddle stall with a friend.', 'You split the last one down the middle.'],
      in: ['Share a plate of bhel', 'Spend pocket money at the chaat cart with a friend.', 'You asked for extra sev and got it.'],
      eu: ['Share a long red sausage', 'Spend pocket money at the sausage stand with a friend.', 'With or without onions was settled quickly.'],
      us: ['Share a bag of kettle corn', 'Spend pocket money at the corner stand with a friend.', 'The bag was empty before you reached the steps.'],
    }, { mood: 3, social: 1 }, { tag: 'food', cost: 1 }),
    act('stall-saturday', 'market', 13, 17, 'Help at a stall on Saturdays', 'Weigh, wrap and call out prices for a few hours a week.', 'You could total a basket before the scale settled.', { social: 1, skill: 1, mood: -1 }, { tag: 'work', earn: 9, needs: { work: true } }),
    act('weekly-shop', 'market', 18, 120, 'Shop fresh and cook at home', 'Buy what is in season and plan the week around it.', 'There was a pot on the stove most evenings.', { health: 2, skill: 1 }, { tag: 'food', cost: 2 }),
    act('market-talk', 'market', 18, 64, 'Learn the stallholders’ prices', 'Stop to talk before you buy.', 'Two stallholders started keeping the good ones back for you.', { social: 3 }, { tag: 'community' }),
    act('market-morning', 'market', 65, 120, 'Make market mornings a habit', 'Go early, when there is time to talk.', 'You were missed the one morning you stayed home.', { social: 3, health: 1 }, { tag: 'community', cost: 1 }),

    // Restaurant
    act('family-table', 'eatery', 0, 5, 'Sit at the family table', 'Your family takes the corner table and keeps you in the middle.', 'You tried something new from somebody else’s bowl.', { social: 2, mood: 2 }, { tag: 'food', cost: 1 }),
    act('birthday-meal', 'eatery', 6, 12, 'Choose a birthday meal', 'Pick the dish and who sits beside you.', 'They brought it out with a candle.', { mood: 4, social: 1 }, { tag: 'food', cost: 2 }),
    act('after-school-table', 'eatery', 13, 17, 'Share a table after school', 'Order the cheapest thing and stay for an hour.', 'You knew everyone’s usual by the end of term.', { social: 3, mood: 2 }, { tag: 'food', cost: 1 }),
    act('dinner-friends', 'eatery', 18, 64, 'Meet friends for dinner', 'Keep a standing evening with the same few people.', 'Nobody looked at the time until the chairs went up.', { social: 4, mood: 3 }, { tag: 'food', cost: 3 }),
    act('date-night', 'eatery', 16, 120, 'Keep a standing date', 'Take the same table and talk about anything but chores.', 'You stayed until the staff began stacking chairs.', { mood: 3 }, { tag: 'family', cost: 3, bond: 12, needs: { partner: true } }),
    act('family-dinner', 'eatery', 18, 120, 'Take the family out', 'Let the children order for themselves.', 'Somebody ordered dessert first, and it was allowed.', { mood: 4, social: 1 }, { tag: 'family', cost: 4, needs: { child: [2, 17] } }),
    act('host-dinner', 'eatery', 18, 120, 'Host a celebration', 'Book the long table and pay for the lot.', 'People who had not met left with each other’s numbers.', { social: 6, mood: 2 }, { tag: 'community', cost: 8 }),
    act('regular-table', 'eatery', 65, 120, 'Keep a regular table', 'Come at the same hour and sit where you always sit.', 'Your order arrived before you asked.', { social: 3, mood: 3 }, { tag: 'food', cost: 2 }),

    // Shopping mall or arcade
    act('escalator', 'mall', 0, 5, 'Ride the escalators', 'Go up and down with a hand to hold.', 'You stepped off at the top by yourself.', { mood: 2, smarts: 1 }, { tag: 'community' }),
    act('bookshop', 'mall', 6, 12, 'Choose a book at the bookshop', 'Read the first page of several before deciding.', 'You finished it under the covers.', { smarts: 2, mood: 1 }, { tag: 'learning', cost: 1 }),
    localAct('tutoring', 'mall', 8, 17, {
      cn: ['Attend a tutoring class', 'Spend weekends on extra maths and English.', 'The problem types stopped surprising you.'],
      in: ['Join a coaching class', 'Sit in the early batch before school.', 'Your notes ran to a second register.'],
      eu: ['Book tutoring sessions', 'Go over the week’s maths with a tutor.', 'The next class test came back a grade better.'],
      us: ['Take a test-prep course', 'Work through timed sections on Saturday mornings.', 'Your practice score moved up.'],
    }, { smarts: 3, mood: -2 }, { tag: 'learning', cost: 6, study: 2 }),
    localAct('mall-friends', 'mall', 13, 17, {
      cn: ['Queue for milk tea with friends', 'Meet at the food court and compare orders.', 'You stayed until the cups were only ice.'],
      in: ['Meet friends at the food court', 'Split a plate of momos four ways.', 'Nobody wanted to be the first to leave.'],
      eu: ['Meet friends for ice cream', 'Walk the arcade with a cone until it rains.', 'You missed one tram on purpose.'],
      us: ['Hang out at the food court', 'Share fries and watch who walks by.', 'You stayed until the gates came down.'],
    }, { social: 3, mood: 2 }, { tag: 'community', cost: 2 }),
    act('interview-clothes', 'mall', 16, 64, 'Buy clothes for interviews', 'Find something that fits and that you can sit down in.', 'You looked like someone expecting to be hired.', { social: 3 }, { tag: 'work', cost: 5 }),
    act('gym', 'mall', 18, 64, 'Keep a gym membership', 'Go three times a week, including the weeks you do not feel like it.', 'The heavier weight became the warm-up.', { health: 4 }, { tag: 'sport', cost: 4 }),
    localAct('gifts', 'mall', 18, 120, {
      cn: ['Buy Spring Festival gifts', 'Choose something for each relative before the holiday.', 'Every bag had a name on it.'],
      in: ['Shop for the festival season', 'Buy sweets and something new for the family.', 'The boxes went round the whole building.'],
      eu: ['Buy presents for the holidays', 'Find something small for everyone on the list.', 'The wrapping took longer than the shopping.'],
      us: ['Shop for the holidays', 'Work down a list with a name on every line.', 'There was something for everyone.'],
    }, { social: 3, mood: 1 }, { tag: 'family', cost: 4 }),
    act('treat', 'mall', 18, 120, 'Buy something for yourself', 'Choose one thing you have wanted for a while.', 'It was as good as you had hoped.', { mood: 5 }, { tag: 'food', cost: 4 }),
    act('mall-walk', 'mall', 65, 120, 'Walk the arcade on wet days', 'Do laps past the shop windows with the other early walkers.', 'You knew which bench had the best view of the doors.', { health: 2, social: 1 }, { tag: 'sport' }),

    // Offices
    act('career-day', 'office', 14, 17, 'Sit in on a careers day', 'Follow a guide through the open-plan floor and ask one question.', 'You wrote down a job title you had never heard before.', { smarts: 1, skill: 1 }, { tag: 'work' }),
    act('networking', 'office', 18, 64, 'Go to an industry evening', 'Stand with a name badge and talk to three strangers.', 'One of the three sent a message the next week.', { social: 3, smarts: 1 }, { tag: 'work', cost: 1 }),
    act('short-course', 'office', 18, 64, 'Take a professional short course', 'Give up Saturdays for a certificate.', 'You used the new method on the Monday.', { smarts: 3, skill: 1 }, { tag: 'learning', cost: 5 }),
    act('advise', 'office', 65, 120, 'Advise a younger colleague', 'Meet for coffee and answer what they actually ask.', 'They rang again a month later with a better question.', { social: 2, mood: 2 }, { tag: 'work' }),

    // College or university
    act('open-day', 'college', 15, 17, 'Visit on an open day', 'Sit at the back of a sample lecture.', 'You took a prospectus home and read all of it.', { smarts: 1, mood: 1 }, { tag: 'learning' }),
    act('library-nights', 'college', 15, 120, 'Put in library evenings', 'Stay until the lights are dimmed.', 'Your notes made sense when you read them back.', { smarts: 3, mood: -2 }, { tag: 'learning', study: 1, needs: { enrolled: true } }),
    act('student-society', 'college', 15, 120, 'Join a student society', 'Sign up at the fair and go to the second meeting too.', 'You were given a job on the committee.', { social: 4, mood: 2 }, { tag: 'community', needs: { enrolled: true } }),
    act('public-lecture', 'college', 18, 64, 'Attend a public lecture series', 'Go on the evenings when the subject is new to you.', 'You left with a reading list.', { smarts: 3 }, { tag: 'learning', cost: 1 }),
    act('language-course', 'college', 18, 120, 'Take a language course', 'Do the homework and say the sentences aloud.', 'You held a short conversation without switching back.', { smarts: 2, social: 1, mood: 1 }, { tag: 'learning', cost: 3 }),
    act('senior-audit', 'college', 65, 120, 'Audit a course as a senior guest', 'Take a seat among people a third of your age.', 'A student asked to borrow your notes.', { smarts: 2, social: 2, mood: 2 }, { tag: 'learning', cost: 1 }),

    // Teahouse, cinema, garden tavern or bowling alley
    localAct('little-outing', 'leisure', 0, 5, {
      cn: ['Nap through a ballad', 'A grandparent takes you along to the afternoon performance.', 'You woke for the last verse.'],
      in: ['See a cartoon matinee', 'Sit on a folded seat with a relative’s arm round you.', 'You talked about the elephant for a week.'],
      eu: ['Play under the chestnut trees', 'The grown-ups talk while you collect conkers.', 'You went home with full pockets.'],
      us: ['Try bumper bowling', 'Push the ball with both hands and watch it wander.', 'One pin fell, and everybody cheered.'],
    }, { mood: 3, social: 1 }, { tag: 'community', cost: 1 }),
    localAct('family-outing', 'leisure', 6, 12, {
      cn: ['Listen to a storyteller', 'Follow a long tale sung to the pipa with a grandparent.', 'You could hum the refrain on the way home.'],
      in: ['Go to the Sunday matinee', 'Sit in the balcony with the family and a paper cone of popcorn.', 'You acted out the best scene at school.'],
      eu: ['Spend a Sunday in the garden', 'Drink apple spritzer while the adults share a platter.', 'You were allowed to carry the tray back.'],
      us: ['Bowl a birthday game', 'Wear the rented shoes and keep your own score.', 'You broke fifty.'],
    }, { mood: 4, social: 1 }, { tag: 'community', cost: 1 }),
    localAct('friends-outing', 'leisure', 13, 17, {
      cn: ['Meet friends over tea', 'Share a pot and a plate of melon seeds.', 'The pot was refilled three times.'],
      in: ['Catch the first-day show', 'Queue with friends for the cheapest seats.', 'You knew the songs before the interval.'],
      eu: ['Sit in the garden with friends', 'Share a tarte flambée at a long table.', 'You stayed until the lanterns were lit.'],
      us: ['Bowl with friends on Friday', 'Split a lane and a pitcher of soda.', 'Loser bought the fries.'],
    }, { social: 3, mood: 3 }, { tag: 'community', cost: 2 }),
    localAct('night-out', 'leisure', 18, 64, {
      cn: ['Spend an evening at the teahouse', 'Bring friends for tea and the late performance.', 'Someone requested your favourite piece.'],
      in: ['Go to the night show', 'Book a row for friends after work.', 'You argued about the ending all the way home.'],
      eu: ['Spend an evening in the garden', 'Meet friends for new wine and onion tart.', 'The table next to yours joined in.'],
      us: ['Bowl in the league', 'Turn up every Wednesday in the team shirt.', 'Your average crept up by the end of the season.'],
    }, { social: 3, mood: 4 }, { tag: 'community', cost: 3 }),
    localAct('evening-together', 'leisure', 16, 120, {
      cn: ['Share a pot for two', 'Take the window table and listen to the last set.', 'You walked home along the canal.'],
      in: ['Book two balcony seats', 'See the late show together.', 'You shared one cone of popcorn.'],
      eu: ['Take the small table under the vines', 'Spend a long evening with nowhere else to be.', 'You stayed for one more glass.'],
      us: ['Take a lane for two', 'Keep an honest score.', 'The loser asked for a rematch next week.'],
    }, { mood: 4 }, { tag: 'family', cost: 3, bond: 12, needs: { partner: true } }),
    localAct('regulars', 'leisure', 65, 120, {
      cn: ['Take tea with the regulars', 'Sit at the old-timers’ table for the two o’clock ballads.', 'They kept your seat when you were late.'],
      in: ['See the matinee with old friends', 'Meet at the ticket window every other Thursday.', 'You all agreed the old films were better.'],
      eu: ['Join the regulars’ table', 'Take your seat at the Stammtisch on Thursdays.', 'Your glass was waiting.'],
      us: ['Bowl in the seniors’ league', 'Roll three games on Tuesday mornings.', 'You picked up the spare that mattered.'],
    }, { social: 4, mood: 3 }, { tag: 'community', cost: 2 }),
  ];

  const rest = {
    id: 'rest',
    kind: 'home',
    min: 0,
    max: 120,
    label: 'Make room for rest',
    detail: 'Leave a stretch of the year unplanned.',
    outcome: 'A quieter stretch left you steadier.',
    fx: { mood: 4, health: 2 },
    tag: 'care',
  };
  const overtime = {
    id: 'overtime',
    min: 16,
    max: 120,
    label: 'Put in extra hours',
    detail: 'Take on the job nobody has time for.',
    outcome: 'Your name was on the finished work.',
    fx: { mood: -3 },
    tag: 'work',
    earn: 6,
    merit: 0.5,
  };

  // Options may carry `check` (an attribute and the level that decides between
  // `pass` and `fail`), `cost`, `earn`, `care` (clinic visits) and `special`
  // keys the engine understands: busy, partner, job, raise, rent, bond.
  const events = [
    {
      id: 'new-neighbour',
      min: 4,
      max: 11,
      weight: 3,
      title: 'A new family nearby',
      body: 'A family with a child your age has moved in. Boxes are still stacked by their door.',
      options: [
        { id: 'play', label: 'Knock and ask them out to play', fx: { social: 4, mood: 2 }, outcome: 'You had shown them the short cut by the second afternoon.' },
        { id: 'watch', label: 'Watch from the window first', fx: { smarts: 1 }, outcome: 'You worked out which bicycle was theirs.' },
      ],
    },
    {
      id: 'contest',
      min: 8,
      max: 17,
      weight: 3,
      title: 'A place in the contest',
      local: {
        cn: { title: 'A place in the maths olympiad class' },
        in: { title: 'The science exhibition' },
        eu: { title: 'The young researchers’ contest' },
        us: { title: 'The science fair' },
      },
      body: 'Your teacher is choosing entries. Preparing would take most of your spare time for a month.',
      options: [
        {
          id: 'enter',
          label: 'Enter',
          check: { attr: 'smarts', min: 62 },
          pass: { fx: { smarts: 3, mood: 4 }, effort: 1, outcome: 'Your entry went forward to the next round.' },
          fail: { fx: { smarts: 2, mood: -2 }, outcome: 'You did not place, and you knew more than when you started.' },
        },
        { id: 'help', label: 'Help a friend with theirs', fx: { social: 3, smarts: 1 }, outcome: 'Your friend’s stand had the neatest labels in the hall.' },
      ],
    },
    {
      id: 'sports-day',
      min: 7,
      max: 17,
      weight: 3,
      title: 'The last leg of the relay',
      body: 'Your class needs a fourth runner for sports day.',
      options: [
        {
          id: 'run',
          label: 'Run the last leg',
          check: { attr: 'health', min: 55 },
          pass: { fx: { health: 2, social: 3, mood: 3 }, outcome: 'You crossed the line with the baton held up.' },
          fail: { fx: { health: 2, mood: -1 }, outcome: 'You finished out of breath, and somebody handed you water.' },
        },
        { id: 'time', label: 'Keep the times', fx: { smarts: 1, social: 2 }, outcome: 'Your stopwatch settled an argument.' },
      ],
    },
    {
      id: 'corridor',
      min: 8,
      max: 15,
      weight: 2,
      title: 'Trouble in the corridor',
      body: 'Older pupils are picking on a classmate. People are pretending not to see.',
      options: [
        {
          id: 'stand',
          label: 'Stand beside your classmate',
          check: { attr: 'social', min: 45 },
          pass: { fx: { social: 4, mood: 2 }, outcome: 'Others stepped in after you did.' },
          fail: { fx: { social: 2, mood: -3 }, outcome: 'It did not stop that day, but your classmate remembered who stood there.' },
        },
        { id: 'teacher', label: 'Fetch a teacher', fx: { social: 1, mood: 1 }, outcome: 'A teacher walked back with you.' },
        { id: 'walk', label: 'Keep walking', fx: { mood: -4 }, outcome: 'You thought about it on the way home.' },
      ],
    },
    {
      id: 'phone',
      min: 11,
      max: 16,
      weight: 2,
      title: 'A phone of your own',
      body: 'A hand-me-down phone arrives with a cracked corner and no rules yet.',
      options: [
        { id: 'rules', label: 'Agree hours with your family', fx: { smarts: 1, mood: 1, social: 1 }, outcome: 'The phone slept in the kitchen.' },
        { id: 'scroll', label: 'Scroll under the covers', fx: { mood: 3, smarts: -3, health: -2 }, outcome: 'Mornings got harder.' },
      ],
    },
    {
      id: 'music-offer',
      min: 6,
      max: 11,
      weight: 2,
      title: 'An instrument in the cupboard',
      body: 'A relative offers to pay for a term of lessons if you will practise.',
      options: [
        { id: 'music', label: 'Take music lessons', fx: { skill: 3, smarts: 1, mood: 1 }, outcome: 'You could play one piece from memory.' },
        { id: 'sport', label: 'Ask for sports kit instead', fx: { health: 3, social: 1 }, outcome: 'The kit was worn in by the end of term.' },
      ],
    },
    {
      id: 'first-crush',
      min: 13,
      max: 17,
      weight: 2,
      title: 'Someone at the next desk',
      body: 'You have started noticing where one classmate sits.',
      options: [
        {
          id: 'hello',
          label: 'Say hello',
          check: { attr: 'social', min: 40 },
          pass: { fx: { mood: 5, social: 2 }, outcome: 'You talked until the bell, and again the next day.' },
          fail: { fx: { mood: -2, social: 1 }, outcome: 'It came out wrong, and eventually you both laughed.' },
        },
        { id: 'notebook', label: 'Keep it in a notebook', fx: { mood: 1, smarts: 1 }, outcome: 'The notebook stayed under the mattress.' },
      ],
    },
    {
      id: 'household-short',
      min: 14,
      max: 19,
      weight: 5,
      when: 'poor-teen',
      title: 'The household is short this year',
      body: 'Rent and fees have gone up at home. Somebody suggests you could bring in a little.',
      options: [
        { id: 'weekend', label: 'Take weekend work', earn: 14, fx: { mood: -2 }, special: { busy: 'Weekend work' }, outcome: 'Your weekends belonged to the job, and the envelope went on the kitchen table.' },
        {
          id: 'relative',
          label: 'Ask a relative for help',
          check: { attr: 'social', min: 45 },
          pass: { earn: 8, fx: { social: 1 }, outcome: 'An uncle covered the fees and asked only to see your report card.' },
          fail: { fx: { mood: -2 }, outcome: 'The relative had a hard year too.' },
        },
        { id: 'cut', label: 'Cut back together', fx: { mood: -3, health: -1 }, outcome: 'Supper got simpler for a while.' },
      ],
    },
    {
      id: 'meet-someone',
      forced: true,
      title: 'Someone you keep meeting',
      body: 'You keep running into the same person at {place}. This time you both stop.',
      options: [
        { id: 'ask', label: 'Ask to meet again', fx: { mood: 5 }, special: { partner: 'start' }, outcome: 'You met again that week. Their name is {partner}.' },
        { id: 'friendly', label: 'Stay friendly', fx: { social: 2 }, outcome: 'You nod to each other now.' },
      ],
    },
    {
      id: 'growing-apart',
      forced: true,
      title: 'Growing apart',
      body: 'You and {partner} have had little time for each other.',
      options: [
        { id: 'time', label: 'Make time now', fx: { mood: 1 }, special: { busy: 'Time with ' + '{partner}', bond: 28 }, outcome: 'You cleared the calendar and started again from an ordinary evening.' },
        { id: 'part', label: 'Part ways', fx: { mood: -8, social: -2 }, special: { partner: 'end' }, outcome: 'You divided the books and wished each other well.' },
      ],
    },
    {
      id: 'ill',
      forced: true,
      title: 'A bad spell',
      body: 'You have been unwell for weeks, and it is not clearing by itself.',
      options: [
        { id: 'doctor', label: 'See the doctor', care: 2, fx: { health: -2 }, outcome: 'The treatment worked, and you were back on your feet within weeks.' },
        { id: 'rest', label: 'Rest it out at home', fx: { health: -5 }, special: { busy: 'Recovering' }, outcome: 'It took a season to feel like yourself.' },
        { id: 'carry-on', label: 'Carry on regardless', fx: { health: -11, mood: -4 }, outcome: 'You got through the year, and it cost you.' },
      ],
    },
    {
      id: 'burnout',
      forced: true,
      title: 'Running on empty',
      body: 'You have been tired for months, and rest has stopped working.',
      options: [
        { id: 'off', label: 'Take time off', fx: { mood: 12, health: 2 }, special: { busy: 'Time off' }, outcome: 'You did very little for a while, on purpose.' },
        { id: 'counsellor', label: 'See a counsellor', cost: 2, care: 1, fx: { mood: 9 }, outcome: 'Saying it aloud took some of the weight off.' },
        { id: 'push', label: 'Keep going', fx: { health: -6, mood: -2 }, outcome: 'You kept going, more slowly.' },
      ],
    },
    {
      id: 'layoff',
      forced: true,
      title: 'Posts are being cut',
      body: 'Your employer is cutting posts, and yours is on the list for discussion.',
      options: [
        {
          id: 'case',
          label: 'Make the case for your post',
          check: { attr: 'key', min: 60 },
          pass: { fx: { mood: 2 }, outcome: 'You kept your job.' },
          fail: { fx: { mood: -6 }, special: { job: 'lose' }, outcome: 'The post went. You left with a reference.' },
        },
        { id: 'severance', label: 'Take the severance', fx: { mood: -3 }, special: { job: 'severance' }, outcome: 'You left with a payment and an empty calendar.' },
      ],
    },
    {
      id: 'offer',
      min: 22,
      max: 58,
      weight: 2,
      when: 'valued',
      title: 'An offer from elsewhere',
      body: 'Another employer has asked whether you would move.',
      options: [
        {
          id: 'rise',
          label: 'Use it to ask for a rise',
          check: { attr: 'social', min: 55 },
          pass: { special: { raise: 0.08 }, outcome: 'Your employer matched most of it.' },
          fail: { fx: { mood: -2 }, outcome: 'The answer was no, politely.' },
        },
        { id: 'move', label: 'Take the new post', fx: { social: -2, mood: -1 }, special: { raise: 0.12 }, outcome: 'A new desk, and new names to learn.' },
        { id: 'stay', label: 'Stay put', fx: { mood: 1, social: 1 }, outcome: 'You stayed where people knew how you took your tea.' },
      ],
    },
    {
      id: 'parent-care',
      min: 40,
      max: 62,
      weight: 3,
      once: true,
      title: 'A parent needs more help',
      body: 'Stairs and shopping have become difficult for one of your parents.',
      options: [
        { id: 'week', label: 'Rearrange your week', fx: { social: 4, mood: 1 }, special: { busy: 'Caring for a parent' }, outcome: 'Tuesdays and Saturdays became theirs.' },
        { id: 'pay', label: 'Pay for help', cost: 18, fx: { mood: -1 }, outcome: 'A carer came each morning, and you came at weekends.' },
        {
          id: 'share',
          label: 'Share it out among relatives',
          check: { attr: 'social', min: 50 },
          pass: { fx: { social: 2 }, outcome: 'A rota went up on the fridge with four names on it.' },
          fail: { fx: { mood: -2 }, special: { busy: 'Caring for a parent' }, outcome: 'The rota had one name on it most weeks.' },
        },
      ],
    },
    {
      id: 'rent-rise',
      min: 18,
      max: 80,
      weight: 2,
      when: 'renting',
      title: 'The rent is going up',
      body: 'A letter from the landlord gives the new figure and a date.',
      options: [
        { id: 'pay', label: 'Pay it', fx: { mood: -1 }, special: { rent: 5 }, outcome: 'You changed the standing order.' },
        {
          id: 'talk',
          label: 'Talk to the landlord',
          check: { attr: 'social', min: 55 },
          pass: { fx: { mood: 1 }, outcome: 'The increase was put off for another year.' },
          fail: { fx: { mood: -2 }, special: { rent: 5 }, outcome: 'The figure stayed as written.' },
        },
        { id: 'move', label: 'Move somewhere cheaper', fx: { social: -3, mood: -2 }, special: { busy: 'Moving house', rent: -3 }, outcome: 'It took a season to find where everything had been packed.' },
      ],
    },
    {
      id: 'windfall',
      min: 18,
      max: 90,
      weight: 2,
      title: 'An unexpected sum',
      body: 'A refund, a small bequest or a bonus: money you had not counted on.',
      options: [
        { id: 'save', label: 'Put it away', earn: 24, outcome: 'It went into the account you do not touch.' },
        { id: 'share', label: 'Share it', earn: 10, fx: { social: 4, mood: 2 }, outcome: 'Several people got a surprise that month.' },
        { id: 'spend', label: 'Spend it on something memorable', fx: { mood: 7 }, outcome: 'You still talk about it.' },
      ],
    },
    {
      id: 'friend-loan',
      min: 22,
      max: 60,
      weight: 2,
      when: 'has-savings',
      title: 'A friend asks for a loan',
      body: 'A friend is short this month and asks, awkwardly, whether you could help.',
      options: [
        { id: 'lend', label: 'Lend it', cost: 12, fx: { social: 4 }, outcome: 'Your friend paid most of it back, with a meal on top.' },
        {
          id: 'other',
          label: 'Help another way',
          check: { attr: 'skill', min: 45 },
          pass: { fx: { social: 3 }, outcome: 'You fixed the thing they were about to pay someone to fix.' },
          fail: { fx: { social: 1 }, outcome: 'You helped them write a list, which was something.' },
        },
        { id: 'no', label: 'Say no', fx: { social: -3, mood: -1 }, outcome: 'It was a short conversation.' },
      ],
    },
    {
      id: 'community-ask',
      min: 28,
      max: 75,
      weight: 2,
      when: 'known',
      title: 'The neighbourhood needs a volunteer',
      local: {
        cn: { title: 'The residents’ committee needs a coordinator' },
        in: { title: 'The housing society needs a secretary' },
        eu: { title: 'The club needs a treasurer' },
        us: { title: 'The block club needs a chair' },
      },
      body: 'Nobody else has put a hand up, and several people are looking at you.',
      options: [
        { id: 'take', label: 'Take it on', fx: { social: 6, mood: 2 }, special: { busy: 'Neighbourhood duties' }, outcome: 'You learned where the keys and the minutes were kept.' },
        { id: 'once', label: 'Help with one event', fx: { social: 3 }, outcome: 'The event ran on time, mostly.' },
        { id: 'decline', label: 'Decline', fx: { mood: 1 }, outcome: 'Somebody else was found by the next meeting.' },
      ],
    },
    {
      id: 'side-job',
      min: 16,
      max: 72,
      weight: 2,
      when: 'handy',
      title: 'A neighbour needs a repair',
      body: 'A neighbour has heard you are good with your hands and has something that will not close properly.',
      options: [
        { id: 'fix', label: 'Do it for a fair price', earn: 9, fx: { social: 2 }, outcome: 'It closes now. Two more neighbours have asked.' },
        { id: 'teach', label: 'Show them how', fx: { social: 4, mood: 1 }, outcome: 'They fixed the next one themselves and told you about it.' },
      ],
    },
    {
      id: 'fall',
      min: 70,
      max: 120,
      weight: 3,
      title: 'A fall on the steps',
      body: 'You missed a step you have taken ten thousand times.',
      options: [
        { id: 'physio', label: 'Do the physiotherapy', care: 1, fx: { health: -2 }, outcome: 'It was dull work, and it worked.' },
        { id: 'rest', label: 'Rest and wait', fx: { health: -8 }, special: { busy: 'Recovering' }, outcome: 'The bruises went. The stiffness stayed.' },
        { id: 'stick', label: 'Start using a stick', fx: { health: -4, mood: -2 }, outcome: 'The stick got a rubber tip and a hook by the door.' },
      ],
    },
    {
      id: 'old-friend',
      min: 60,
      max: 120,
      weight: 2,
      title: 'Word of an old friend',
      body: 'Someone mentions a name you have not heard in years, and an address.',
      options: [
        { id: 'visit', label: 'Travel to see them', cost: 3, fx: { social: 4, mood: 3 }, outcome: 'You recognised the laugh before the face.' },
        { id: 'letter', label: 'Write a long letter', fx: { social: 2, mood: 1 }, outcome: 'A reply came, in handwriting you remembered.' },
        { id: 'leave', label: 'Let it be', fx: { mood: -2 }, outcome: 'You thought about it for some time.' },
      ],
    },
    {
      id: 'grandchild',
      forced: true,
      title: 'A grandchild',
      body: '{child} rings with news: there is a baby in the family.',
      options: [
        { id: 'care', label: 'Offer a regular day of care', fx: { mood: 7, social: 3 }, special: { busy: 'Minding a grandchild' }, outcome: 'One day a week, the pram was yours to push.' },
        { id: 'visit', label: 'Visit on Sundays', fx: { mood: 5, social: 1 }, outcome: 'You were there most Sundays with something in a tin.' },
      ],
    },
  ];

  return { activities, rest, overtime, events };
})();
