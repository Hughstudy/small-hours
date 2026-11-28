/* Documentary notes describe source people. The playable scenes and their outcomes are fiction. */
(() => {
  const accounts = {
    pallavi: {
      sourceName: 'Pratham · Pallavi Chougule',
      sourceUrl: 'https://www.pratham.org/2023/09/23/pallavi/',
      evidence:
        'In Pune, Pallavi Chougule resumed secondary school through a second-chance programme. Sponsorship helped with further study, and a paid internship let her earn while studying. The drop-in desk and its adviser are fictional.',
    },
    snehal: {
      sourceName: 'KION Group · Snehal Manik Bhingardeve',
      sourceUrl:
        'https://www.kiongroup.com/en/Newsroom/Stories/People/Leaving-the-village-to-start-a-career.html?storyid=22338',
      evidence:
        'After earning an electrical-engineering diploma, Snehal Bhingardeve learned of a job in Pune through her uncle and moved from Palus. This fictional open day borrows the way a personal introduction made an opening visible.',
    },
    yashodabai: {
      sourceName: 'People’s Archive of Rural India · Yashodabai Jorwar',
      sourceUrl:
        'https://wagtail.ruralindiaonline.org/en/articles/almost-everyone-in-the-village-has-left/',
      evidence:
        'Yashodabai Jorwar described fetching water in Hatkarwadi, Beed district, while family members went to Baramati for the harvest. A fictional Mula Ward neighbour brings the question of who stays home into this urban scene.',
    },
    ipshita: {
      sourceName: 'Akshara International School · Ipshita Tamuli',
      sourceUrl:
        'https://www.akshara.in/teaching-methodology/a-journey-from-the-us-to-akshara-international-school-pune/',
      evidence:
        'After returning from the US, Ipshita Tamuli entered class 9 in Wakad, Pune. Extracurricular activities helped her meet classmates, and practice tests helped with an unfamiliar exam format. The game offers a fictional peer’s perspective.',
    },
    yao: {
      sourceName: 'Xinhua · Yao Huifen',
      sourceUrl: 'https://www.xinhuanet.com/english/2019-06/20/c_138157169.htm',
      evidence:
        'In Zhenhu, Suzhou, Xinhua photographed Yao Huifen watching her daughter embroider. The report also describes Yao teaching apprentices. This fictional public table gives a visitor a chance to try and revisit one stitch.',
    },
    xu: {
      sourceName: 'Suzhou Daily · Xu Gendi (Chinese)',
      sourceUrl:
        'https://www.suzhou.gov.cn/szsrmzf/szyw/202510/5d048f29b95f4a538d52b9ba3403fbe5.shtml',
      evidence:
        'In Pingjiang, Suzhou, 72-year-old volunteer Xu Gendi recommended a bus route to visitors because of the views from its windows. Willow Quay’s visitor desk and route are fictional.',
    },
    myles: {
      sourceName:
        'US Bureau of Educational and Cultural Affairs · Myles Postell-Reynolds',
      sourceUrl:
        'https://2012-2025.eca.state.gov/story/experiencing-everyday-life-host-family.html',
      evidence:
        'During an eight-week exchange in Beijing, Myles Postell-Reynolds and his host family worked out what a second offer of food meant to each of them. The game moves this one household’s experience to a fictional Suzhou supper.',
    },
    marta: {
      sourceName: 'EasyExpat · Marta’s first-person interview',
      sourceUrl:
        'https://www.easyexpat.com/en/mag/2019/04/22/from-spain-to-suzhou-marta-lives-in-china.htm',
      evidence:
        'Marta studied in Beijing and later moved from Spain to Suzhou for work. She found it harder to meet people with shared interests as a working adult. The fictional player can welcome someone in that position.',
    },
    martha: {
      sourceName: 'Freiburg Chamber of Crafts · Martha Wieseler (German), p. 8',
      sourceUrl:
        'https://www.hwk-freiburg.de/wp-content/uploads/05_2025_Freiburg_Kammer_I_29.pdf#page=2',
      evidence:
        'Martha Wieseler tried placements after beginning art studies, then trained in a bakery in March, near Freiburg. The Alderbrook baker and the sample sessions let a player try the work before deciding whether to return.',
    },
    anitha: {
      sourceName: 'Goethe-Institut · Anitha Shaji',
      sourceUrl: 'https://www.goethe.de/ins/in/en/spr/led/vid/ans.html',
      evidence:
        'After moving from Kerala to Freiburg, experienced nurse Anitha Shaji described making friends in her residence kitchen while her family was in India. This fictional community kitchen lets a local resident offer company.',
    },
    conor: {
      sourceName: 'Community College of Allegheny County · Conor Lyons',
      sourceUrl:
        'https://www.ccac.edu/student-support/workforce-and-job-readiness/career-spotlight/03-09-23-conor-lyons.php',
      evidence:
        'Conor Lyons combined paid work and care for his mother with college at a pace he could manage. His sister helped buy internship clothes. Rivermill’s timetable exercise and clothing exchange are fictional adaptations of these two practical needs.',
    },
    anita: {
      sourceName: 'Pittsburgh’s Public Source · Anita Zhu',
      sourceUrl:
        'https://www.publicsource.org/pittsburgh-first-generation-chinese-american-immigration-johns-hopkins/',
      evidence:
        'In West Deer, Pennsylvania, Anita Zhu worked after school at her family’s restaurant. A high-school friendship grew into tutoring together. The Rivermill library offers a fictional pupil time to build a similar connection.',
    },
  };

  function opportunity(caseId, scene) {
    return { caseId, ...accounts[caseId], ...scene };
  }

  globalThis.OpportunityBook = [
    opportunity('ipshita', {
      id: 'in-classmate-window',
      region: 'in',
      place: 1,
      minAge: 6,
      maxAge: 17,
      title: 'A seat at the activity table',
      detail:
        'A new pupil has arrived halfway through term. At the school activity table, everyone is drawing a map of the way home. There is an empty seat beside yours.',
      actionLabel: 'Make a map together',
      outcome:
        'The new pupil added a favourite corner to your map and signed the bottom with you.',
      effects: { social: 3, interest: 'community', flag: 'in-classmate-met' },
    }),
    opportunity('ipshita', {
      id: 'in-practice-papers',
      region: 'in',
      place: 1,
      minAge: 13,
      maxAge: 17,
      title: 'Two copies of a practice paper',
      detail:
        'Your map-making friend is puzzling over the format of a practice exam. The teacher has time to talk it through if you both bring a question.',
      actionLabel: 'Compare practice papers',
      outcome:
        'You compared two ways of reading the same question. Next time, both of you knew where to begin.',
      requires: { flags: ['in-classmate-met'] },
      effects: { smarts: 3, study: 1, interest: 'learning' },
    }),
    opportunity('pallavi', {
      id: 'in-study-desk',
      region: 'in',
      place: 1,
      minAge: 16,
      maxAge: 90,
      title: 'Study after a shift',
      detail:
        'A second-chance adviser has brought a timetable to the school. The notice invites anyone curious about returning to study, including people asking on someone else’s behalf.',
      actionLabel: 'Ask about class times',
      outcome:
        'You took home a page of class times and wrote down when to ask about study sponsorship.',
      effects: { smarts: 2, interest: 'learning', flag: 'in-study-times' },
    }),
    opportunity('pallavi', {
      id: 'in-sponsor-questions',
      region: 'in',
      place: 1,
      minAge: 16,
      maxAge: 90,
      title: 'What would the grant cover?',
      detail:
        'You have the class timetable. The adviser is back with a sample sponsorship form and an example of a paid placement. They address different costs.',
      actionLabel: 'Compare the two budgets',
      outcome:
        'You pencilled fees into one column and hours of paid work into another. A place on the programme would still need an application.',
      requires: { flags: ['in-study-times'] },
      effects: { smarts: 2, interest: 'learning' },
    }),
    opportunity('snehal', {
      id: 'in-workshop-referral',
      region: 'in',
      place: 2,
      minAge: 16,
      maxAge: 75,
      title: 'A name at the factory gate',
      detail:
        'A neighbour knows a technician at an equipment plant. They offer an introduction at an open day where visitors can ask which posts require a diploma.',
      actionLabel: 'Meet the technician',
      outcome:
        'The technician showed you the qualifications listed for one assembly post. You kept the contact and the bus timetable.',
      effects: { social: 3, interest: 'work', flag: 'in-technician-met' },
    }),
    opportunity('yashodabai', {
      id: 'in-harvest-calendar',
      region: 'in',
      place: 0,
      minAge: 12,
      maxAge: 110,
      title: 'Who will still be home?',
      detail:
        'A neighbour with family in Beed is arranging calls before relatives leave for the sugarcane harvest. You can help the relative staying in the village choose a regular time.',
      actionLabel: 'Set up a check-in',
      outcome:
        'The relative chose a time after the morning water run. You marked it on the kitchen calendar and left space for changes.',
      effects: { social: 3, interest: 'care' },
    }),

    opportunity('yao', {
      id: 'cn-first-stitch',
      region: 'cn',
      place: 2,
      minAge: 6,
      maxAge: 110,
      title: 'A frame by the window',
      detail:
        'At an open embroidery table, a craft teacher has stretched a scrap of cloth beside the finished pieces. Visitors can take a seat and try a stitch.',
      actionLabel: 'Try a stitch',
      outcome:
        'You kept the little square with its first row of stitches. The teacher invited you back for curved stitches once you have two craft experiences. This visit counts as one. You can earn another by choosing a craft activity at the workshop.',
      effects: { skill: 3, interest: 'craft', flag: 'cn-stitch-sampler' },
    }),
    opportunity('yao', {
      id: 'cn-turning-stitches',
      region: 'cn',
      place: 2,
      minAge: 6,
      maxAge: 110,
      title: 'The curve of a leaf',
      detail:
        'You still have your first square. The teacher lays it beside a leaf shape and leaves the next few stitches for you.',
      actionLabel: 'Continue the sampler',
      outcome:
        'The new row followed the curve. You could pick out every stitch you made on both visits.',
      requires: { flags: ['cn-stitch-sampler'], interests: { craft: 2 } },
      effects: { skill: 4, interest: 'craft' },
    }),
    opportunity('myles', {
      id: 'cn-supper-seconds',
      region: 'cn',
      place: 0,
      minAge: 8,
      maxAge: 110,
      title: 'Would you like seconds?',
      detail:
        'At a shared supper a guest hesitates over a second helping. The host keeps the dish poised. You can ask whether the guest wants another spoonful or just liked the first.',
      actionLabel: 'Ask what the guest prefers',
      outcome:
        'The guest smiled and said they were full. The host set the dish down, and the conversation carried on.',
      effects: {
        social: 3,
        interest: 'community',
        flag: 'cn-supper-introduction',
      },
    }),
    opportunity('marta', {
      id: 'cn-after-work-invitation',
      region: 'cn',
      place: 3,
      minAge: 18,
      maxAge: 110,
      title: 'After the last shift',
      detail:
        'A translator who has recently moved here misses the friends she used to see between classes. There is a games evening at Quayside Hall, and she is looking for someone to go with.',
      actionLabel: 'Go to games evening together',
      outcome:
        'You learnt a new card game and left with an invitation to play again.',
      effects: {
        social: 3,
        mood: 2,
        interest: 'community',
        flag: 'cn-games-friend',
      },
    }),
    opportunity('xu', {
      id: 'cn-wayfinding',
      region: 'cn',
      place: 0,
      minAge: 60,
      maxAge: 110,
      title: 'The view from the bus',
      detail:
        'The footbridge visitor desk has a spare chair. A volunteer offers to show you today’s route map before visitors arrive to ask about the canal.',
      actionLabel: 'Take a visitor-desk shift',
      outcome:
        'A visitor asked where to see the water. Together with the volunteer, you traced a bus ride that followed the bank.',
      effects: { social: 3, mood: 2, interest: 'community' },
    }),

    opportunity('martha', {
      id: 'eu-bakery-counter',
      region: 'eu',
      place: 0,
      minAge: 6,
      maxAge: 110,
      title: 'Flour on the windowsill',
      detail:
        'The baker in Tram Square sets a small piece of dough on the visitors’ side of the counter. It is just enough for one roll.',
      actionLabel: 'Shape a roll',
      outcome:
        'The baker tucked the seam underneath and let you shape the next one. You recognised your lopsided roll after it came out of the oven.',
      effects: { skill: 3, interest: 'craft', flag: 'eu-bakery-visit' },
    }),
    opportunity('martha', {
      id: 'eu-bakery-trial',
      region: 'eu',
      place: 0,
      minAge: 16,
      maxAge: 75,
      title: 'Before the first customers',
      detail:
        'The baker remembers your roll and offers a short supervised visit before opening. You can find out how an early start feels before asking about training.',
      actionLabel: 'Try the early visit',
      outcome:
        'You helped shape a tray and swept flour from the bench. Over breakfast, you asked what a whole week of those mornings would feel like.',
      requires: { flags: ['eu-bakery-visit'] },
      effects: { skill: 3, interest: 'work', flag: 'eu-bakery-trial-done' },
    }),
    opportunity('anitha', {
      id: 'eu-kitchen-table',
      region: 'eu',
      place: 3,
      minAge: 16,
      maxAge: 110,
      title: 'A seat in the shared kitchen',
      detail:
        'A newly arrived hospital worker brings a pan to the pavilion supper. They know their trade well and hardly know anyone in the neighbourhood yet.',
      actionLabel: 'Share a table',
      outcome:
        'You traded names while the food warmed. Before leaving, you agreed on a time to meet at the square.',
      effects: { social: 3, interest: 'community', flag: 'eu-kitchen-contact' },
    }),
    opportunity('anitha', {
      id: 'eu-second-supper',
      region: 'eu',
      place: 0,
      minAge: 16,
      maxAge: 110,
      title: 'A familiar face at the stop',
      detail:
        'The hospital worker you met at supper is waiting in Tram Square. They have found a favourite bakery and would like to show you the way.',
      actionLabel: 'Take the walk together',
      outcome:
        'This time your acquaintance gave the directions. By the bakery door you had another afternoon on the calendar.',
      requires: { flags: ['eu-kitchen-contact'] },
      effects: { social: 3, mood: 2, interest: 'community' },
    }),

    opportunity('anita', {
      id: 'us-study-partner',
      region: 'us',
      place: 3,
      minAge: 6,
      maxAge: 17,
      title: 'Homework at the same table',
      detail:
        'A pupil from up the hill is working alone at the branch library. There is time to compare a tricky question before either of you has to head home.',
      actionLabel: 'Work through it together',
      outcome:
        'Each of you spotted a different part of the answer. You agreed to look for each other at the same table.',
      effects: {
        social: 3,
        study: 1,
        interest: 'learning',
        flag: 'us-study-partner-met',
      },
    }),
    opportunity('anita', {
      id: 'us-tutoring-hour',
      region: 'us',
      place: 1,
      minAge: 13,
      maxAge: 19,
      title: 'Two names on the sign-up sheet',
      detail:
        'Your library study partner has found a room for peer tutoring. One of you could take the first question while the other welcomes whoever comes through the door.',
      actionLabel: 'Host the tutoring hour',
      outcome:
        'Three pupils came with questions. You and your friend took turns explaining and listening.',
      requires: { flags: ['us-study-partner-met'] },
      effects: { smarts: 3, study: 1, interest: 'learning' },
    }),
    opportunity('conor', {
      id: 'us-course-calendar',
      region: 'us',
      place: 1,
      minAge: 16,
      maxAge: 110,
      title: 'One class at a time',
      detail:
        'A community college adviser has brought sample timetables to Hilltop School. You can lay a single course over a week already full of other commitments.',
      actionLabel: 'Try a part-time timetable',
      outcome:
        'You marked class time, travel and study on one sheet. The adviser circled the desk to visit if you decide to enrol.',
      effects: { smarts: 2, interest: 'learning', flag: 'us-college-desk' },
    }),
    opportunity('conor', {
      id: 'us-interview-clothes',
      region: 'us',
      place: 3,
      minAge: 16,
      maxAge: 110,
      title: 'A rack beside the library desk',
      detail:
        'The college adviser mentioned the library’s interview-clothes exchange. A volunteer needs help sorting jackets by size before the next round of internship interviews.',
      actionLabel: 'Help at the clothes exchange',
      outcome:
        'You labelled the sleeves and helped a visitor find a jacket they could wear to an interview.',
      requires: { flags: ['us-college-desk'] },
      effects: { social: 3, interest: 'care' },
    }),
  ];
})();
