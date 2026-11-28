// The people, wards and events are fictional. Local reference material lives in the field guide.
const TOWNS = (() => {
  function choice(label, detail, skill, bonds, funds, outcome, extra = {}) {
    return { label, detail, skill, bonds, funds, outcome, ...extra };
  }

  function chapter(age, stage, title, body, place, choices) {
    return { age, stage, title, body, place, choices };
  }

  return {
    in: {
      name: 'Mula Ward',
      region: 'India',
      setting: 'Pune, Maharashtra',
      locality: 'A fictional ward in Pune, western India',
      flavor:
        'A river bridge, a schoolyard and the bus that stitches the two together.',
      places: [
        'Bridge Lane',
        'Courtyard School',
        'Workshop Road',
        'River Steps',
      ],
      names: [
        'Anuja Patil',
        'Nikhil Shinde',
        'Neha Deshmukh',
        'Sameer Shaikh',
        'Aditi Kulkarni',
        'Imran Sayyed',
      ],
      chapters: [
        chapter(
          0,
          'Birth',
          'The last bus home',
          'From the maternity ward window, your family can see a bus pause on the river bridge. You are asleep inside a borrowed wrap. Back on Bridge Lane, two people have offered to lend a hand.',
          0,
          [
            choice(
              'Give a neighbour the spare key',
              'They can put a pot on before the family gets home.',
              0,
              2,
              0,
              'For years, someone next door remembers you as the baby who slept through the pressure cooker.'
            ),
            choice(
              'Take the lift with your aunt',
              'Her ride saves the fare for the first checkup.',
              0,
              1,
              1,
              'Your aunt keeps the parking stub with the date of your birth written on it.'
            ),
          ]
        ),
        chapter(
          6,
          'School',
          'A map in your pocket',
          'Your teacher asks everyone to draw the way to school. You know which bus stop comes first, but the footbridge has never looked quite right on paper.',
          1,
          [
            choice(
              'Count the turns on the walk',
              'Use a fresh page for each stretch.',
              2,
              0,
              0,
              'You draw a map another child can actually follow.'
            ),
            choice(
              'Walk it with a classmate',
              'Put both of your houses on the map.',
              1,
              2,
              0,
              'Your friend adds the drinking-water tap you always walk past.'
            ),
          ]
        ),
        chapter(
          15,
          'School',
          'A wheel for the science fair',
          'A mechanic on Workshop Road has an old bicycle wheel for the school science fair. Your group has one Saturday to build something that turns.',
          2,
          [
            choice(
              'Work out the gearing',
              'Spend the morning at the mechanic’s bench.',
              2,
              1,
              0,
              'The first belt slips. On the second try, the little fan starts turning.'
            ),
            choice(
              'Organise a parts exchange',
              'Ask other teams what they have to spare.',
              1,
              2,
              0,
              'By lunch, three teams are sharing parts and someone has found a stand.'
            ),
          ]
        ),
        chapter(
          18,
          'Work',
          'Three stops on the same bus',
          'The morning bus passes an industrial training institute, a row of parts suppliers and a college. You have marked three possible stops on its paper timetable.',
          2,
          [
            choice(
              'Train as a fitter',
              'Take the technical course and practice with workshop tools.',
              3,
              0,
              -1,
              'You learn to file a piece of metal flat enough that no light comes through the joint.',
              { route: 'fitter training' }
            ),
            choice(
              'Join the parts counter',
              'Start earning while learning the suppliers’ catalogue.',
              1,
              1,
              2,
              'A mechanic begins asking for you by name when a part is hard to identify.',
              { route: 'parts supply' }
            ),
            choice(
              'Take the college route',
              'Study accountancy and pay for the commute.',
              3,
              1,
              -2,
              'Your first ledger is for an imaginary business. The next one belongs to a neighbour.',
              { route: 'accountancy', minFunds: 4 }
            ),
          ]
        ),
        chapter(
          26,
          'Work',
          'Under the flyover',
          'Your week in {route} is full. A friend under the flyover is opening a small repair counter and needs someone for the first Saturday.',
          2,
          [
            choice(
              'Help open the shutters',
              'Trade a morning off for time with your friend.',
              1,
              2,
              0,
              'You hold the ladder while the first sign goes up.'
            ),
            choice(
              'Cover a paid shift',
              'Send a customer their way on your break.',
              1,
              0,
              2,
              'The extra wages pay a bill. Your friend texts a photo of the first repair.'
            ),
            choice(
              'Fit the bench vice',
              'Use your fitter training to set up a steady work surface.',
              2,
              2,
              -1,
              'Your friend clamps a bent bracket in the vice. For the first time that morning, the whole bench stays still.',
              { onlyRoute: 'fitter training' }
            ),
            choice(
              'Find a parts supplier',
              'Call a contact about small orders for the new counter.',
              1,
              2,
              1,
              'A supplier agrees to sell six bearings at a time. Your friend no longer has to tie up a week’s takings in one box.',
              { onlyRoute: 'parts supply' }
            ),
            choice(
              'Cost the first repair',
              'Work out a fair quote with your friend before the shutters open.',
              2,
              1,
              1,
              'The first customer gets a written estimate. Your friend keeps the calculation for the next job.',
              { onlyRoute: 'accountancy' }
            ),
          ]
        ),
        chapter(
          41,
          'Work',
          'A change of route',
          'Roadworks move your bus stop two streets over. By Thursday, everyone waiting there has a different idea of where to put a temporary shelter.',
          0,
          [
            choice(
              'Measure the pavement',
              'Sketch a spot with space for a wheelchair to pass.',
              2,
              1,
              0,
              'Your sketch goes to the ward office with the passengers’ signatures.'
            ),
            choice(
              'Make the queue a morning ritual',
              'Share an umbrella and learn the regulars’ names.',
              0,
              3,
              -1,
              'When a regular misses a morning, someone on the bus knows whom to call.'
            ),
            choice(
              'Test two shelter sites',
              'Count boarding times and present the findings at the ward meeting.',
              2,
              2,
              -1,
              'The ward engineer borrows your tally sheet to check the afternoon rush.',
              { minSkill: 7 }
            ),
          ]
        ),
        chapter(
          60,
          'Later life',
          'The afternoon workshop',
          'The school wants an afternoon club. The head teacher asks what you have carried away from {route} that might fit into forty minutes.',
          1,
          [
            choice(
              'Bring in a real problem',
              'Let the children try several answers.',
              2,
              2,
              0,
              'A child finds a solution you would never have tried. You copy it down.'
            ),
            choice(
              'Find a younger instructor',
              'Introduce the school to a former colleague.',
              0,
              2,
              1,
              'The colleague takes the weekly class. You join them for the end-of-term exhibition.'
            ),
          ]
        ),
        chapter(
          75,
          'Later life',
          'The river at half past five',
          'The river steps are cooler after five. A neighbour asks you to choose a meeting place for the next evening walk.',
          3,
          [
            choice(
              'Choose the shaded stretch',
              'Walk a shorter loop that more people can join.',
              0,
              3,
              0,
              'A neighbour brings a folding chair. The walk acquires a second half spent sitting together.'
            ),
            choice(
              'Keep a river notebook',
              'Record the changing waterline with a friend.',
              2,
              1,
              0,
              'A year of pencil marks fills the inside cover.'
            ),
          ]
        ),
        chapter(
          88,
          'Later life',
          'The old bus ticket',
          'A faded timetable falls out of a book. A visitor asks which stop you used to get off at and waits while you find the answer.',
          0,
          [
            choice(
              'Trace the route together',
              'Mark the places whose names have changed.',
              1,
              2,
              0,
              'Your visitor folds the map along its old creases and puts it somewhere safe.'
            ),
            choice(
              'Tell the story of one stop',
              'Choose a person you remember from there.',
              0,
              3,
              0,
              'Years later, your visitor still tells the story with your hand gestures.'
            ),
          ]
        ),
      ],
    },
    cn: {
      name: 'Willow Quay',
      region: 'China',
      setting: 'Suzhou, Jiangsu',
      locality: 'A fictional canal neighbourhood in Suzhou, eastern China',
      flavor:
        'The stone footbridge is older than the apartment blocks on either side.',
      places: [
        'Willow Footbridge',
        'Canal School',
        'East Workshop',
        'Quayside Hall',
      ],
      names: [
        'Chen Yu',
        'Lin Yue',
        'Wang Ning',
        'Zhou Yan',
        'Shen Jia',
        'Xu Ming',
      ],
      chapters: [
        chapter(
          0,
          'Birth',
          'Room on the drying line',
          'The morning you come home, your family hangs three tiny shirts over the courtyard. From the flat above, someone lowers a basket with soup and a note asking when they can visit.',
          0,
          [
            choice(
              'Invite the upstairs neighbour',
              'Make room at the table that first evening.',
              0,
              2,
              0,
              'The neighbour washes the bowls while your family catches an hour of sleep.'
            ),
            choice(
              'Borrow the basket for a week',
              'Use the hand-me-downs the neighbour offers.',
              0,
              1,
              1,
              'One little jacket passes down the building again when you outgrow it.'
            ),
          ]
        ),
        chapter(
          6,
          'School',
          'The bridge before the bell',
          'The canal is the last thing you cross before the school gate. On the first morning, your teacher asks you to bring back one thing you noticed on the way.',
          1,
          [
            choice(
              'Sketch a bridge arch',
              'Count its stones from the towpath.',
              2,
              0,
              0,
              'The arch fills most of the page. Everyone guesses which bridge you drew.'
            ),
            choice(
              'Learn the crossing guard’s name',
              'Ask how the bridge sounds before school starts.',
              1,
              2,
              0,
              'Your teacher writes down the guard’s description of the bicycle bells.'
            ),
          ]
        ),
        chapter(
          15,
          'School',
          'Two open afternoons',
          'A vocational school has put a circuit board on every desk for its open afternoon. At the general senior high school, the student newspaper is showing visitors around. Both events end at four.',
          1,
          [
            choice(
              'Visit the electronics room',
              'Try to find the loose connection.',
              2,
              1,
              0,
              'A student shows you how to test one connection at a time.'
            ),
            choice(
              'Follow the student reporters',
              'Interview a visitor and write six lines.',
              1,
              2,
              0,
              'Your short piece ends up pinned beside the school gate.'
            ),
          ]
        ),
        chapter(
          18,
          'Work',
          'The bench by the window',
          'At a hall beside the quay, former pupils have set up tables about work and further study. The queue is longest at the tea urn. You have time for one good conversation.',
          3,
          [
            choice(
              'Meet a workshop technician',
              'Learn about training in electronics repair.',
              3,
              0,
              -1,
              'Your first trainer saves broken equipment for you to take apart.',
              { route: 'electronics repair' }
            ),
            choice(
              'Visit the dispatch desk',
              'Apply to coordinate deliveries for local shops.',
              1,
              1,
              2,
              'By the end of your first week, you know which bridges a loaded cart can cross.',
              { route: 'delivery coordination' }
            ),
            choice(
              'Apply for a design course',
              'Assemble a portfolio and budget for materials.',
              3,
              1,
              -2,
              'A sketch of the footbridge becomes the first page in your portfolio.',
              { route: 'design studies', minFunds: 4 }
            ),
          ]
        ),
        chapter(
          26,
          'Work',
          'A little shelf by the door',
          'After a week in {route}, you find a shelf outside the old workshop. People have begun leaving broken lamps on it, each with a note.',
          2,
          [
            choice(
              'Start a Saturday repair hour',
              'Gather people with different skills at one bench.',
              2,
              2,
              -1,
              'Someone brings a meter. Someone else brings dumplings. Three lamps go home working.'
            ),
            choice(
              'Set up a collection round',
              'Make a few paid deliveries for the repairers.',
              1,
              1,
              2,
              'A regular route takes shape, with a receipt book tucked beside your keys.'
            ),
            choice(
              'Trace a fault at the bench',
              'Show a trainee how to test one of the broken lamps.',
              2,
              2,
              -1,
              'The trainee finds a failed switch and writes the diagnosis on the owner’s note.',
              { onlyRoute: 'electronics repair' }
            ),
            choice(
              'Pair each lamp with a ticket',
              'Adapt your dispatch system so every lamp gets back to its owner.',
              2,
              1,
              1,
              'Two identical green lamps come in on Monday. Both reach the right doorstep.',
              { onlyRoute: 'delivery coordination' }
            ),
            choice(
              'Design a picture repair slip',
              'Draw a form where owners can mark the broken part.',
              2,
              2,
              -1,
              'An owner circles a cracked shade and sketches its missing half. The repairer knows exactly what to look for.',
              { onlyRoute: 'design studies' }
            ),
          ]
        ),
        chapter(
          41,
          'Work',
          'A month of scaffolding',
          'Your footbridge closes for repairs. The detour is manageable, but people on the far bank are missing their usual customers.',
          0,
          [
            choice(
              'Make a detour map',
              'Print a small run showing the open crossings.',
              2,
              1,
              -1,
              'By Friday, your map is taped inside three shop windows.'
            ),
            choice(
              'Collect orders on your way',
              'Bring parcels across on your regular trip.',
              0,
              2,
              1,
              'A shopkeeper saves you the end piece of a fresh loaf.'
            ),
            choice(
              'Coordinate a repair-day route',
              'Work out how four shops can share one delivery round.',
              2,
              1,
              1,
              'A grocer marks the stops on a crate. The shorter round leaves time to reopen after lunch.',
              { minSkill: 7 }
            ),
          ]
        ),
        chapter(
          60,
          'Later life',
          'Voices of the quay',
          'The neighbourhood hall is gathering short recordings. You could speak about your time in {route}, or operate the recorder for someone who dislikes talking to strangers.',
          3,
          [
            choice(
              'Record a working memory',
              'Describe the sound of your very first shift.',
              1,
              2,
              0,
              'The archivist labels the clip with your name and the lane where it happened.'
            ),
            choice(
              'Sit behind the recorder',
              'Help your neighbour tell a story at their own speed.',
              2,
              1,
              0,
              'You learn how much easier talking is when nobody rushes to fill a silence.'
            ),
          ]
        ),
        chapter(
          75,
          'Later life',
          'A game in the shade',
          'A foldaway table by the canal has one loose leg. Two people are holding it steady with their knees while they play a board game.',
          0,
          [
            choice(
              'Make a wooden shim',
              'Borrow a scrap from the workshop.',
              2,
              1,
              0,
              'The little wedge stays tied to the table with string.'
            ),
            choice(
              'Take the empty chair',
              'Let someone teach you their house rules.',
              1,
              2,
              0,
              'One game stretches into three. They keep the chair for you tomorrow.'
            ),
          ]
        ),
        chapter(
          88,
          'Later life',
          'A name on the footbridge',
          'A child asks what the footbridge used to be called. You remember two names, depending on which bank a person lived on.',
          0,
          [
            choice(
              'Write both names',
              'Draw the banks on opposite sides of the paper.',
              1,
              2,
              0,
              'The child folds the drawing into a little bridge that stands on your table.'
            ),
            choice(
              'Walk to the near end',
              'Point out the stone where everyone used to wait.',
              0,
              3,
              0,
              'That evening, the child brings someone else to see the stone.'
            ),
          ]
        ),
      ],
    },
    eu: {
      name: 'Alderbrook',
      region: 'European Union',
      setting: 'Freiburg, Germany',
      locality: 'A fictional district in Freiburg, southwestern Germany',
      flavor:
        'Along the tram tracks, a narrow street brook runs past the bakery door.',
      places: [
        'Tram Square',
        'Brook School',
        'Joinery Yard',
        'Garden Pavilion',
      ],
      names: [
        'Mara Beck',
        'Elias Weber',
        'Deniz Yilmaz',
        'Nina Rossi',
        'Samira Haddad',
        'Jonas Keller',
      ],
      chapters: [
        chapter(
          0,
          'Birth',
          'One stop from home',
          'Your first ride through Alderbrook is a tram ride. Your family has tucked a finger inside your mitten to keep it on. At the stop, friends have organised a welcome in two different ways.',
          0,
          [
            choice(
              'Keep the meal rota',
              'Accept a pot of supper from a different neighbour each night.',
              0,
              2,
              0,
              'For weeks, your hallway fills with mismatched dishes waiting to go home.'
            ),
            choice(
              'Pick up a second-hand pram',
              'A family on the square has just finished with it.',
              0,
              1,
              1,
              'The pram takes its second family around the same corner with the same squeaky wheel.'
            ),
          ]
        ),
        chapter(
          6,
          'School',
          'A boat the size of your hand',
          'On the walk from school, a twig gets caught in the little street brook. A classmate bets you can make a boat that will sail all the way to the next crossing.',
          1,
          [
            choice(
              'Try a wider hull',
              'Shape a piece of bark and test it twice.',
              2,
              0,
              0,
              'Your second boat stays upright until someone catches it at the crossing.'
            ),
            choice(
              'Set up a two-person crew',
              'One runner at the start and one at the finish.',
              1,
              2,
              0,
              'You take turns launching and catching until both pairs of shoes are wet.'
            ),
          ]
        ),
        chapter(
          15,
          'School',
          'Beyond the workshop window',
          'A school careers day takes you to a joinery yard. An apprentice offers a look at the hand tools while the office team lays out plans for a small public bench.',
          2,
          [
            choice(
              'Try a practice joint',
              'See how the apprentice divides time between school and work.',
              2,
              1,
              0,
              'The apprentice lets you keep the first pieces that fit together.'
            ),
            choice(
              'Help read the bench plan',
              'Ask the team where a seat would be most useful.',
              1,
              2,
              0,
              'You pencil in a place for a walker beside the bench.'
            ),
          ]
        ),
        chapter(
          18,
          'Work',
          'The spring applications',
          'Letters are spread across your kitchen table. A joinery firm interviews apprentices this week, the grocer needs a morning worker, and a college adviser has written back.',
          2,
          [
            choice(
              'Pursue the joinery apprenticeship',
              'Combine paid time in the firm with vocational school.',
              2,
              0,
              1,
              'You sign a training contract and buy a pencil slim enough to tuck behind your ear.',
              { route: 'joinery' }
            ),
            choice(
              'Work at the grocer’s',
              'Learn the ordering system and take home wages.',
              1,
              1,
              2,
              'On the first cold morning you learn how quickly the regulars buy up the rolls.',
              { route: 'food retail' }
            ),
            choice(
              'Study at college',
              'Take the adviser’s offer to plan the application.',
              3,
              1,
              -2,
              'You mark the first lecture on a calendar already crowded with shifts.',
              { route: 'college studies', minFunds: 4 }
            ),
          ]
        ),
        chapter(
          26,
          'Work',
          'The late tram',
          'A late tram leaves you sharing a bench with an old classmate. You talk about your week in {route} until they mention a vacancy at the market.',
          0,
          [
            choice(
              'Try a weekend market shift',
              'Take a paid morning behind the stall.',
              1,
              0,
              2,
              'You discover how much conversation fits into weighing a bag of apples.'
            ),
            choice(
              'Invite the classmate for supper',
              'Keep the evening free and catch up.',
              0,
              3,
              -1,
              'You walk home with the number of a friend you had nearly lost.'
            ),
            choice(
              'Make a folding display rack',
              'Quote for a stall fitting that one person can carry.',
              2,
              1,
              1,
              'The stallholder sets up without a second pair of hands and calls you over to see.',
              { onlyRoute: 'joinery' }
            ),
            choice(
              'Take charge of the fruit order',
              'Use your shop experience to plan a week of market stock.',
              2,
              0,
              2,
              'The last pears sell just before closing. You keep the week’s tally for the next order.',
              { onlyRoute: 'food retail' }
            ),
            choice(
              'Set up a student collection',
              'Arrange a campus pickup for produce left over at closing.',
              1,
              3,
              -1,
              'A student with a bicycle trailer signs for the first crate. Your classmate keeps the pickup time on the till.',
              { onlyRoute: 'college studies' }
            ),
          ]
        ),
        chapter(
          41,
          'Work',
          'The empty plot',
          'A garden plot becomes available behind the pavilion. There is room for vegetables, but only if somebody agrees to keep up the watering.',
          3,
          [
            choice(
              'Share the plot',
              'Arrange alternating days with another household.',
              1,
              2,
              -1,
              'You grow more beans than either household can use. The extras go to your neighbours.'
            ),
            choice(
              'Build the water barrel stand',
              'Help for one Saturday and keep the rest free.',
              2,
              1,
              0,
              'Someone paints your initials under the shelf where the watering cans sit.'
            ),
            choice(
              'Design slow watering for the beds',
              'Use spare tubing to stretch one filling of the barrel.',
              2,
              2,
              -1,
              'On a hot afternoon the soil is still damp under the first row of beans.',
              { minSkill: 7 }
            ),
          ]
        ),
        chapter(
          60,
          'Later life',
          'A place to sit',
          'The first bench from the old joinery yard has weathered to silver. At a neighbourhood meeting, a pupil asks what your years in {route} taught you about making things last.',
          3,
          [
            choice(
              'Run an afternoon session',
              'Show the group something worth repairing.',
              2,
              2,
              -1,
              'By closing time, one pupil has already brought in a second thing to mend.'
            ),
            choice(
              'Pair two neighbours',
              'Introduce someone with a job to do to someone who can teach it.',
              0,
              3,
              0,
              'The two arrange to meet again after the formal sessions end.'
            ),
          ]
        ),
        chapter(
          75,
          'Later life',
          'A season pass to the garden',
          'The pavilion has a spare key and a stack of seed packets. The garden group has room for someone who can come often or someone who can make an occasional visit count.',
          3,
          [
            choice(
              'Open the gate on Fridays',
              'Choose a regular morning with company.',
              0,
              3,
              0,
              'Friday becomes the day a few neighbours save up their news for.'
            ),
            choice(
              'Draw planting cards',
              'Make notes others can use all season.',
              2,
              1,
              0,
              'Several well-thumbed cards survive to the next spring.'
            ),
          ]
        ),
        chapter(
          88,
          'Later life',
          'The sound below the window',
          'Spring water is running along the street again. A visiting child wants to know how you made boats when you were small.',
          0,
          [
            choice(
              'Fold one at the kitchen table',
              'Demonstrate each crease slowly.',
              1,
              2,
              0,
              'A little fleet gathers along the windowsill.'
            ),
            choice(
              'Send them out with a story',
              'Describe the crossing where someone should wait to catch it.',
              0,
              3,
              0,
              'You hear cheering from below before you see the wet shoes in the hall.'
            ),
          ]
        ),
      ],
    },
    us: {
      name: 'Rivermill',
      region: 'United States',
      setting: 'Pittsburgh, Pennsylvania',
      locality: 'A fictional Pittsburgh neighbourhood in western Pennsylvania',
      flavor:
        'Row houses climb away from the river, one steep flight of steps at a time.',
      places: [
        'River Steps',
        'Hilltop School',
        'Machine Yard',
        'Branch Library',
      ],
      names: [
        'Jamie Brooks',
        'Morgan Reed',
        'Avery Chen',
        'Jordan Ellis',
        'Cameron Ortiz',
        'Casey Patel',
      ],
      chapters: [
        chapter(
          0,
          'Birth',
          'The porch light stays on',
          'Your family brings you home in the blue hour. Halfway up the block, someone has left the porch light on and set a casserole on the doorstep. From here the river is a strip of silver.',
          0,
          [
            choice(
              'Invite the neighbour inside',
              'Share supper while someone else holds you.',
              0,
              2,
              0,
              'Your first visitor learns the floorboard that creaks outside your door.'
            ),
            choice(
              'Accept the box of baby clothes',
              'Keep the grocery money for the week ahead.',
              0,
              1,
              1,
              'One striped sleeper makes it into almost every photo that month.'
            ),
          ]
        ),
        chapter(
          6,
          'School',
          'A library card in pencil',
          'Your class walks downhill to the branch library. You print your name on a card, very carefully, and the librarian says you may take home whatever you can carry.',
          3,
          [
            choice(
              'Borrow a book about bridges',
              'See which shapes match the span you cross.',
              2,
              0,
              0,
              'Every triangle on the way home suddenly looks like part of a puzzle.'
            ),
            choice(
              'Choose a book for two voices',
              'Read it with the child who shares your desk.',
              1,
              2,
              0,
              'Your favourite part is waiting for the other voice to come in.'
            ),
          ]
        ),
        chapter(
          15,
          'School',
          'A box of loose bolts',
          'The school stage crew has a rolling set that veers left. A teacher has left you a box of bolts and a key to the supply cupboard.',
          1,
          [
            choice(
              'Inspect the wheels',
              'Lay the parts in order and find the bent bracket.',
              2,
              1,
              0,
              'The scene change rolls straight through the dress rehearsal.'
            ),
            choice(
              'Call the crew together',
              'Rehearse a safe change using the set you have.',
              1,
              2,
              0,
              'By opening night, everyone can move the set on the same quiet count.'
            ),
          ]
        ),
        chapter(
          18,
          'Work',
          'Down by the machine yard',
          'Graduation chairs are stacked against the school wall. Across the river, a machine shop interviews trainees. Closer to home, the library lists a paid stockroom job and community college courses.',
          2,
          [
            choice(
              'Interview at the machine shop',
              'Start learning to measure, cut and check parts.',
              2,
              0,
              1,
              'The first tool the supervisor hands you is a measuring gauge.',
              { route: 'machining' }
            ),
            choice(
              'Take the stockroom shift',
              'Earn steady hours and learn to track deliveries.',
              1,
              1,
              2,
              'A driver teaches you which labels to read before signing for a load.',
              { route: 'warehouse operations' }
            ),
            choice(
              'Enrol at community college',
              'Start a technical drawing course and budget for books.',
              3,
              1,
              -2,
              'A drawing tube joins the lunch bag you carry on the morning bus.',
              { route: 'technical drawing', minFunds: 4 }
            ),
          ]
        ),
        chapter(
          26,
          'Work',
          'A shift across the river',
          'A former classmate from the stage crew calls after work. Your experience in {route} would be handy for a community theatre load-in on Saturday. There is also a paid shift on offer at your regular job.',
          2,
          [
            choice(
              'Join the load-in crew',
              'Give the theatre a Saturday and catch up with an old friend.',
              1,
              2,
              0,
              'You are back on a quiet count with someone who still remembers yours.'
            ),
            choice(
              'Take the extra shift',
              'Put a little money aside for a week of short hours.',
              1,
              0,
              2,
              'The next time the schedule thins out, you have room to breathe.'
            ),
            choice(
              'Make a missing door pull',
              'Use an offcut to match the handle on the stage door set.',
              2,
              2,
              -1,
              'At rehearsal the actor reaches for the new pull without looking. Your classmate catches your eye from the wings.',
              { onlyRoute: 'machining' }
            ),
            choice(
              'Plan the unloading order',
              'Arrange the truck so the crew can unload in scene order.',
              2,
              1,
              1,
              'The backdrop rolls straight from the truck to the stage. For once, nobody has to move it twice.',
              { onlyRoute: 'warehouse operations' }
            ),
            choice(
              'Draw the set to scale',
              'Check the scenery against the theatre doors before the truck leaves.',
              2,
              2,
              -1,
              'Your drawing catches a tall flat that needs to travel in two pieces. Both halves fit through the door.',
              { onlyRoute: 'technical drawing' }
            ),
          ]
        ),
        chapter(
          41,
          'Work',
          'One flight at a time',
          'A hillside stairway is missing a handrail. Its users are gathering at the library to document what needs fixing before the next icy morning.',
          0,
          [
            choice(
              'Photograph the damaged section',
              'Mark its location for the city request.',
              2,
              1,
              0,
              'The maintenance team can find the exact landing from your photographs.'
            ),
            choice(
              'Gather the regular walkers',
              'Bring their accounts to the library meeting.',
              0,
              3,
              0,
              'A home-care worker explains why that particular landing matters to her morning rounds.'
            ),
            choice(
              'Map an accessible detour',
              'Check slopes and resting spots with people who use the route.',
              2,
              2,
              -1,
              'Your map goes up in the library while the steps await repair.',
              { minSkill: 7 }
            ),
          ]
        ),
        chapter(
          60,
          'Later life',
          'The table by the window',
          'The branch library gives over a table to people learning new skills. Your years in {route} have left you with a few tricks you could teach, and the clinic is looking for a part-time desk worker.',
          3,
          [
            choice(
              'Take a turn at the table',
              'Keep one afternoon free for drop-in learners.',
              1,
              3,
              0,
              'A learner returns the next week with a question and a friend.'
            ),
            choice(
              'Try the clinic desk',
              'Earn a little and help people find their appointments.',
              1,
              1,
              2,
              'Soon you know who likes a written reminder and who prefers a call.'
            ),
          ]
        ),
        chapter(
          75,
          'Later life',
          'A view from the landing',
          'A bench has appeared halfway up the hillside steps. From it, you can see the bridge deck and the roofs of almost everyone you know.',
          0,
          [
            choice(
              'Start a walking hour',
              'Meet the neighbours on the easy stretch below the bench.',
              0,
              3,
              0,
              'Everyone agrees that getting as far as the bench counts.'
            ),
            choice(
              'Sketch the disappearing signs',
              'Keep a record of the shopfronts from the landing.',
              2,
              1,
              0,
              'The library asks to photocopy your drawings before the weather fades the last sign.'
            ),
          ]
        ),
        chapter(
          88,
          'Later life',
          'Your shelf at the library',
          'A librarian is putting together a small display about the neighbourhood. There is room for one thing from your house.',
          3,
          [
            choice(
              'Send a tool you used',
              'Add a note about the first person who taught you.',
              1,
              2,
              0,
              'A visitor recognises the name in your note and leaves a story of their own.'
            ),
            choice(
              'Record a short memory',
              'Tell them who used to leave the porch light on.',
              0,
              3,
              0,
              'For a few weeks, anyone in the branch can sit by the window and listen to your voice.'
            ),
          ]
        ),
      ],
    },
  };
})();
