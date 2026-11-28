'use strict';

// The life course of each setting: when school starts, which exam decides the
// next school, when paid work, marriage and a pension become possible, and what
// the town's twelve places are. Ages and institutions follow the sources in the
// field guide. Wages, prices and exam cut-offs are stylised game rules.
globalThis.LifeCourse = (() => {
  const attrs = ['health', 'smarts', 'skill', 'social', 'mood'];
  const attrNames = {
    health: 'Health',
    smarts: 'Intelligence',
    skill: 'Craft',
    social: 'Social',
    mood: 'Happiness',
  };

  // What a vocational certificate or a degree was taken in. Jobs ask for it.
  const fields = {
    tech: {
      name: 'Industry and technology',
      trade: 'a technical trade',
      degree: 'engineering',
    },
    care: {
      name: 'Health and care',
      trade: 'nursing and care',
      degree: 'health sciences',
    },
    business: {
      name: 'Commerce and hospitality',
      trade: 'commerce',
      degree: 'business',
    },
    teach: {
      name: 'Education',
      trade: 'childcare',
      degree: 'education',
    },
  };

  const kinds = [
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

  // Shorthand for a school, training or study programme.
  function programme(id, name, years, extra) {
    return {
      id,
      name,
      years,
      place: 'school',
      load: 2,
      cost: 0,
      gains: { smarts: 1, social: 1 },
      ...extra,
    };
  }

  // Internal exam performance runs 0-100. These helpers show it the local way.
  const rank = (p) => {
    // Share of candidates ahead of you, for a bell curve centred on 55.
    const z = (p - 55) / 15;
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const tail =
      Math.exp((-z * z) / 2) *
      0.3989423 *
      t *
      (0.3193815 +
        t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    const ahead = z >= 0 ? tail : 1 - tail;
    return Math.min(99, Math.max(1, Math.round(ahead * 100)));
  };
  const germanGrade = (p) =>
    Math.min(4, Math.max(1, 4.3 - p / 27)).toFixed(1);
  const percent = (p) => (35 + p * 0.6).toFixed(1) + '%';

  const regions = {
    cn: {
      country: 'China',
      currency: { symbol: '¥', unit: 800, locale: 'en-US' },
      legal: { work: 16, heavy: 18, leave: 15, marriage: 22, pension: 63 },
      basicPension: 12,
      clinic: 2,
      home: { deposit: 130, mortgage: 20, years: 20 },
      wedding: 28,
      kinder: { from: 3, name: 'Kindergarten', role: 'Kindergarten child' },
      law: {
        work: 'Chinese labour law sets the minimum working age at 16.',
        marriage:
          'The Civil Code allows marriage from 22 for men and 20 for women. The game uses 22.',
        pension:
          'The statutory retirement age is rising in steps. The game uses 63.',
        retire:
          'A labour contract in China ends at the statutory retirement age.',
      },
      mandatory: true,
      places: [
        ['home', 'Willow Footbridge', 'Lane houses by the canal, and yours among them.'],
        ['school', 'Canal School', 'Kindergarten class, primary and middle school years.'],
        ['work', 'East Workshop', 'Embroidery frames, repair benches and a training bay.'],
        ['community', 'Quayside Hall', 'The residents’ hall with a reading corner and a lunch table.'],
        ['eatery', 'Stone Bridge Noodle House', 'Suzhou-style noodles from six in the morning.'],
        ['market', 'Lotus Pond Market', 'A covered wet market with vegetables, fish and tofu.'],
        ['mall', 'Pingjiang Plaza', 'Shops, a bookshop, tutoring rooms and a food court.'],
        ['clinic', 'Community Health Station', 'Check-ups, vaccinations and a family doctor.'],
        ['park', 'Osmanthus Park', 'Ping-pong tables, a pavilion and space for morning exercise.'],
        ['office', 'Lakeside Tech Tower', 'Offices of the industrial park across the canal.'],
        ['college', 'Lakeside College', 'A vocational college and university campus.'],
        ['leisure', 'Pingtan Teahouse', 'Tea and sung storytelling in the afternoon.'],
      ],
      opens: { leisure: 0 },
      programmes: [
        programme('cn-primary', 'Primary school', 6, {
          auto: 6,
          compulsory: true,
          role: 'Primary school pupil',
          next: 'cn-junior',
          grants: { cred: 'cn-primary', level: 1, name: 'Primary school' },
        }),
        programme('cn-junior', 'Junior middle school', 3, {
          compulsory: true,
          role: 'Junior middle school pupil',
          exam: 'zhongkao',
          grants: {
            cred: 'cn-junior',
            level: 2,
            name: 'Junior middle school certificate',
          },
          crossroads: {
            title: 'After the zhongkao',
            body: 'Nine years of compulsory schooling are behind you. The senior-high entrance exam sorts your year between general senior high schools and vocational schools.',
          },
        }),
        programme('cn-senior', 'General senior high school', 3, {
          from: ['cn-junior'],
          needs: { exam: { zhongkao: 48 }, maxAge: 21 },
          cost: 3,
          gains: { smarts: 2, social: 1, mood: -1 },
          role: 'Senior high school student',
          exam: 'gaokao',
          blurb: 'Three years aimed at the gaokao and a university place.',
          grants: {
            cred: 'cn-senior',
            level: 3,
            name: 'Senior high school diploma',
          },
          crossroads: {
            title: 'After the gaokao',
            body: 'Two days in June, twelve years of school. Your score and rank decide which admissions lists you can join.',
          },
        }),
        programme('cn-voc', 'Secondary vocational school', 3, {
          from: ['cn-junior'],
          needs: { maxAge: 21 },
          fields: ['tech', 'care', 'business'],
          gains: { skill: 10, smarts: 1, social: 1 },
          role: 'Vocational school student',
          exam: 'zhijiao',
          blurb:
            'Tuition-free training in a trade, with a route on to vocational college.',
          grants: {
            cred: 'cn-voc',
            level: 3,
            trade: true,
            name: 'Secondary vocational diploma',
          },
          crossroads: {
            title: 'After vocational school',
            body: 'You hold a trade diploma. The vocational college entrance exam can take you further, or you can start earning.',
          },
        }),
        programme('cn-uni-top', 'Leading university', 4, {
          place: 'college',
          from: ['cn-senior'],
          needs: { exam: { gaokao: 90 } },
          cost: 14,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 4, social: 2 },
          role: 'University student',
          elite: true,
          blurb: 'A place on a Double First-Class admissions list.',
          grants: {
            cred: 'cn-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('cn-uni', 'University, bachelor’s degree', 4, {
          place: 'college',
          from: ['cn-senior'],
          needs: { exam: { gaokao: 63 } },
          cost: 14,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 3, social: 2 },
          role: 'University student',
          blurb: 'A four-year undergraduate degree.',
          grants: {
            cred: 'cn-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('cn-college', 'Higher vocational college', 3, {
          place: 'college',
          from: ['cn-senior', 'cn-voc'],
          needs: { exam: { gaokao: 35, zhijiao: 35 } },
          cost: 12,
          fields: ['tech', 'care', 'business'],
          gains: { skill: 8, smarts: 2, social: 1 },
          role: 'Vocational college student',
          blurb: 'A three-year college diploma with workplace training.',
          grants: {
            cred: 'cn-diploma',
            level: 4,
            trade: true,
            name: 'Vocational college diploma',
          },
        }),
        programme('cn-retake', 'Repeat the final year', 1, {
          from: ['cn-senior'],
          needs: { maxAge: 22 },
          cost: 6,
          gains: { smarts: 1, mood: -3 },
          role: 'Gaokao retake student',
          exam: 'gaokao',
          blurb: 'One more year of revision, then sit the gaokao again.',
          crossroads: {
            title: 'After the second gaokao',
            body: 'The retake year is over. Your better score is the one that counts.',
          },
        }),
        programme('cn-adult', 'Adult college, evening classes', 3, {
          place: 'college',
          adult: true,
          load: 1,
          needs: { level: 2, minAge: 18, maxLevel: 3 },
          cost: 6,
          fields: ['tech', 'care', 'business'],
          gains: { smarts: 2, skill: 5 },
          role: 'Evening student',
          blurb: 'A college diploma earned beside a working week.',
          grants: {
            cred: 'cn-diploma',
            level: 4,
            trade: true,
            name: 'Adult college diploma',
          },
        }),
        programme('cn-topup', 'Degree top-up course', 2, {
          place: 'college',
          adult: true,
          load: 1,
          from: ['cn-diploma'],
          cost: 8,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 3 },
          role: 'Evening student',
          blurb: 'Two part-time years from a college diploma to a degree.',
          grants: {
            cred: 'cn-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
      ],
      exams: {
        zhongkao: {
          name: 'Zhongkao',
          show: (p) => 'top ' + rank(p) + '% of the district',
        },
        gaokao: {
          name: 'Gaokao',
          show: (p) =>
            Math.round(180 + p * 5.4) +
            ' out of 750, top ' +
            rank(p) +
            '% of the province',
        },
        zhijiao: {
          name: 'Vocational college entrance exam',
          show: (p) => 'top ' + rank(p) + '% of candidates',
        },
      },
      course: [
        [3, 'Kindergarten'],
        [6, 'Primary school, six years'],
        [12, 'Junior middle school, three years'],
        [15, 'Zhongkao: senior high or vocational school'],
        [16, 'Paid work allowed'],
        [18, 'Gaokao: university, college or work'],
        [22, 'Marriage allowed'],
        [63, 'Pension age. Labour contracts end'],
      ],
    },

    in: {
      country: 'India',
      currency: { symbol: '₹', unit: 2500, locale: 'en-IN' },
      legal: { work: 14, heavy: 18, leave: 14, marriage: 21, pension: 60 },
      basicPension: 6,
      clinic: 2,
      home: { deposit: 115, mortgage: 18, years: 20 },
      wedding: 34,
      kinder: { from: 3, name: 'Pre-primary class', role: 'Pre-primary child' },
      law: {
        work: 'Indian law bars employing children under 14. Hazardous work stays closed until 18.',
        marriage:
          'The legal marriage age is 21 for men and 18 for women. The game uses 21.',
        pension:
          'India has no universal pension. The game pays a small old-age allowance from 60, and more to people with working years.',
        retire:
          'Salaried posts in India usually end at 58 to 60. The game uses 60.',
      },
      mandatory: true,
      places: [
        ['home', 'Bridge Lane', 'Flats and tiled houses near the river bridge.'],
        ['school', 'Courtyard School', 'Pre-primary to Std 10 around one courtyard.'],
        ['work', 'Workshop Road', 'Garages, fabricators and a training shed.'],
        ['community', 'River Steps', 'The ghat where the ward meets in the evening.'],
        ['eatery', 'Sahyadri Tiffin House', 'Misal, dosa and steel tumblers of chai.'],
        ['market', 'Old Mandai', 'The vegetable market under a tin roof.'],
        ['mall', 'Riverside Mall', 'Shops, coaching classes and a food court.'],
        ['clinic', 'Ward Health Centre', 'Vaccination days and a general physician.'],
        ['park', 'Cricket Maidan', 'An open ground with nets at one end.'],
        ['office', 'Software Park', 'Glass blocks of the IT corridor.'],
        ['college', 'Ward Institute', 'An ITI, a polytechnic and a degree college on one campus.'],
        ['leisure', 'Mula Talkies', 'A single-screen cinema with a balcony.'],
      ],
      opens: { leisure: 3 },
      programmes: [
        programme('in-primary', 'Primary school, Std 1–5', 5, {
          auto: 6,
          compulsory: true,
          role: 'Primary school pupil',
          next: 'in-upper',
          grants: { cred: 'in-primary', level: 1, name: 'Primary school' },
        }),
        programme('in-upper', 'Upper primary school, Std 6–8', 3, {
          compulsory: true,
          role: 'Upper primary pupil',
          grants: { cred: 'in-upper', level: 2, name: 'Std 8 completion' },
          crossroads: {
            title: 'After Std 8',
            body: 'The free and compulsory years end at 14. Std 9 and 10 lead to the SSC board exam. Some families need a wage instead.',
          },
        }),
        programme('in-secondary', 'Secondary school, Std 9–10', 2, {
          from: ['in-upper'],
          needs: { maxAge: 21 },
          cost: 2,
          gains: { smarts: 2, social: 1 },
          role: 'Secondary school pupil',
          exam: 'ssc',
          blurb: 'Two years to the SSC board exam.',
          grants: { cred: 'in-ssc', level: 2.5, name: 'SSC certificate, Std 10' },
          crossroads: {
            title: 'After the SSC exam',
            body: 'Your Std 10 marks decide the stream you can join in junior college and whether a polytechnic will take you.',
          },
        }),
        programme('in-hsc-sci', 'Junior college, Science stream', 2, {
          from: ['in-ssc'],
          needs: { exam: { ssc: 64 }, maxAge: 21 },
          cost: 5,
          gains: { smarts: 3, mood: -1 },
          role: 'Junior college student',
          exam: 'hsc',
          blurb: 'Std 11–12 with physics, chemistry and maths or biology.',
          grants: {
            cred: 'in-hsc-sci',
            level: 3,
            name: 'HSC certificate, Science',
          },
          crossroads: {
            title: 'After the HSC exam',
            body: 'Std 12 is done. Engineering colleges look at your marks and entrance rank. Degree colleges and employers look at the certificate.',
          },
        }),
        programme('in-hsc', 'Junior college, Commerce or Arts', 2, {
          from: ['in-ssc'],
          needs: { exam: { ssc: 42 }, maxAge: 21 },
          cost: 4,
          gains: { smarts: 2, social: 1 },
          role: 'Junior college student',
          exam: 'hsc',
          blurb: 'Std 11–12 in the Commerce or Arts stream.',
          grants: { cred: 'in-hsc', level: 3, name: 'HSC certificate' },
          crossroads: {
            title: 'After the HSC exam',
            body: 'Std 12 is done. A degree college, a nursing school or a job could come next.',
          },
        }),
        programme('in-iti', 'ITI trade course', 2, {
          place: 'college',
          adult: true,
          from: ['in-upper', 'in-ssc', 'in-hsc', 'in-hsc-sci'],
          needs: { minAge: 14 },
          cost: 2,
          fields: ['tech', 'business'],
          gains: { skill: 12, social: 1 },
          role: 'ITI trainee',
          blurb:
            'Two years in a trade at an Industrial Training Institute, open after Std 8 or 10.',
          grants: { cred: 'in-iti', trade: true, name: 'ITI trade certificate' },
        }),
        programme('in-poly', 'Polytechnic diploma', 3, {
          place: 'college',
          from: ['in-ssc'],
          needs: { exam: { ssc: 55 } },
          cost: 8,
          fields: ['tech', 'business'],
          gains: { skill: 8, smarts: 2, social: 1 },
          role: 'Polytechnic student',
          blurb: 'A three-year engineering diploma straight after Std 10.',
          grants: {
            cred: 'in-diploma',
            level: 4,
            trade: true,
            name: 'Polytechnic diploma',
          },
        }),
        programme('in-nursing', 'Nursing diploma', 3, {
          place: 'college',
          adult: true,
          from: ['in-hsc', 'in-hsc-sci'],
          needs: { attrs: { social: 35, health: 40 }, maxAge: 35 },
          cost: 9,
          field: 'care',
          gains: { skill: 8, social: 2, smarts: 1 },
          role: 'Nursing student',
          blurb: 'Three years of general nursing and midwifery training.',
          grants: {
            cred: 'in-nursing',
            level: 4,
            trade: true,
            name: 'Nursing diploma',
          },
        }),
        programme('in-btech-govt', 'Government engineering college', 4, {
          place: 'college',
          from: ['in-hsc-sci'],
          needs: { exam: { hsc: 90 } },
          cost: 8,
          field: 'tech',
          gains: { smarts: 4, skill: 1, social: 2 },
          role: 'Engineering student',
          elite: true,
          blurb: 'A low-fee seat won on entrance rank.',
          grants: {
            cred: 'in-degree',
            level: 5,
            degree: true,
            name: 'Engineering degree',
          },
        }),
        programme('in-btech', 'Private engineering college', 4, {
          place: 'college',
          from: ['in-hsc-sci'],
          needs: { exam: { hsc: 62 } },
          cost: 30,
          field: 'tech',
          gains: { smarts: 3, skill: 1, social: 2 },
          role: 'Engineering student',
          blurb: 'A four-year BE with fees to match.',
          grants: {
            cred: 'in-degree',
            level: 5,
            degree: true,
            name: 'Engineering degree',
          },
        }),
        programme('in-degree', 'Degree college, three years', 3, {
          place: 'college',
          from: ['in-hsc', 'in-hsc-sci'],
          needs: { exam: { hsc: 45 } },
          cost: 8,
          fields: ['business', 'teach', 'care'],
          gains: { smarts: 3, social: 2 },
          role: 'Degree college student',
          blurb: 'A BA, BCom or BSc.',
          grants: {
            cred: 'in-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('in-open', 'Second-chance classes to SSC', 2, {
          adult: true,
          load: 1,
          from: ['in-upper'],
          needs: { minAge: 15 },
          cost: 1,
          gains: { smarts: 2 },
          role: 'Second-chance student',
          exam: 'ssc',
          blurb: 'Evening classes towards the Std 10 exam for people who left school.',
          grants: { cred: 'in-ssc', level: 2.5, name: 'SSC certificate, Std 10' },
        }),
        programme('in-open-hsc', 'Open schooling, Std 12', 2, {
          adult: true,
          load: 1,
          from: ['in-ssc'],
          needs: { minAge: 15 },
          cost: 1,
          gains: { smarts: 2 },
          role: 'Open school student',
          exam: 'hsc',
          blurb: 'Self-paced study towards the Std 12 exam, with weekend contact classes.',
          grants: { cred: 'in-hsc', level: 3, name: 'HSC certificate' },
        }),
        programme('in-open-degree', 'Open university degree', 4, {
          place: 'college',
          adult: true,
          load: 1,
          from: ['in-hsc', 'in-hsc-sci', 'in-diploma', 'in-nursing'],
          needs: { minAge: 18 },
          cost: 4,
          fields: ['business', 'teach'],
          gains: { smarts: 2 },
          role: 'Distance student',
          blurb: 'A degree by distance learning, four part-time years.',
          grants: {
            cred: 'in-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
      ],
      exams: {
        ssc: { name: 'SSC board exam', show: percent },
        hsc: {
          name: 'HSC board exam',
          show: (p) => percent(p) + ', entrance percentile ' + (100 - rank(p)),
        },
      },
      course: [
        [3, 'Pre-primary class'],
        [6, 'Primary school, Std 1–5'],
        [11, 'Upper primary school, Std 6–8'],
        [14, 'Compulsory schooling ends. Paid work allowed'],
        [16, 'SSC exam: junior college, ITI or polytechnic'],
        [18, 'HSC exam: degree, engineering or work'],
        [21, 'Marriage allowed'],
        [60, 'Pension age. Salaried posts end'],
      ],
    },

    eu: {
      country: 'Germany',
      currency: { symbol: '€', unit: 350, locale: 'en-US' },
      legal: { work: 15, heavy: 18, leave: 15, marriage: 18, pension: 67 },
      basicPension: 30,
      clinic: 0,
      home: { deposit: 135, mortgage: 21, years: 20 },
      wedding: 14,
      kinder: { from: 3, name: 'Kindergarten', role: 'Kindergarten child' },
      law: {
        work: 'German youth-employment law allows regular work and apprenticeships from 15.',
        marriage: 'Marriage is possible from 18.',
        pension: 'The standard pension age is 67.',
        retire:
          'German employment contracts usually end at the standard pension age.',
      },
      mandatory: true,
      places: [
        ['home', 'Tram Square', 'Flats above the bakery where the tram turns.'],
        ['school', 'Brook School', 'Kindergarten next door, then the school years.'],
        ['work', 'Joinery Yard', 'A master joiner’s workshop that trains apprentices.'],
        ['community', 'Garden Pavilion', 'Allotments, a shared kitchen and a noticeboard.'],
        ['eatery', 'Alder Inn', 'A Gasthaus with a tiled stove and a daily special.'],
        ['market', 'Minster Market', 'Farm stalls on the square every morning.'],
        ['mall', 'Linden Arcade', 'A department store, a bookshop and a tutoring studio.'],
        ['clinic', 'Family Doctor’s Practice', 'The Hausarzt, covered by the health insurance card.'],
        ['park', 'Sports Club Ground', 'The Verein’s pitch, running track and clubhouse.'],
        ['office', 'Solar Campus', 'Engineering offices and laboratories.'],
        ['college', 'Brookside College', 'The vocational school and a university building.'],
        ['leisure', 'Vine Garden', 'A garden tavern under chestnut trees.'],
      ],
      opens: { leisure: 0 },
      programmes: [
        programme('de-grund', 'Grundschule, classes 1–4', 4, {
          auto: 6,
          compulsory: true,
          role: 'Grundschule pupil',
          exam: 'empfehlung',
          grants: { cred: 'de-grund', level: 1, name: 'Grundschule' },
          crossroads: {
            title: 'After class 4',
            body: 'At about ten, German pupils move to different kinds of secondary school. Your teacher’s recommendation shapes which ones will take you.',
          },
        }),
        programme('de-gym', 'Gymnasium, nine years', 9, {
          from: ['de-grund'],
          needs: { exam: { empfehlung: 60 } },
          compulsory: true,
          gains: { smarts: 2, social: 1 },
          role: 'Gymnasium pupil',
          exam: 'abitur',
          blurb: 'The academic school, ending with the Abitur at about 19.',
          grants: { cred: 'de-abitur', level: 3, name: 'Abitur' },
          crossroads: {
            title: 'After the Abitur',
            body: 'The Abitur opens every university. Dual study pays a salary while you learn, and apprenticeships take Abitur holders too.',
          },
        }),
        programme('de-real', 'Realschule, classes 5–10', 6, {
          from: ['de-grund'],
          needs: { exam: { empfehlung: 45 } },
          compulsory: true,
          gains: { smarts: 1, skill: 1, social: 1 },
          role: 'Realschule pupil',
          exam: 'mittlere',
          blurb: 'Six years to the Mittlere Reife at 16.',
          grants: { cred: 'de-mittlere', level: 2.5, name: 'Mittlere Reife' },
          crossroads: {
            title: 'After the Mittlere Reife',
            body: 'With this certificate you can start an apprenticeship in almost any occupation. Good grades also open the vocational Gymnasium.',
          },
        }),
        programme('de-werk', 'Werkrealschule, classes 5–9', 5, {
          from: ['de-grund'],
          compulsory: true,
          gains: { skill: 2, smarts: 1, social: 1 },
          role: 'Werkrealschule pupil',
          exam: 'haupt',
          blurb: 'Five practical years to the Hauptschulabschluss at 15.',
          grants: { cred: 'de-haupt', level: 2, name: 'Hauptschulabschluss' },
          crossroads: {
            title: 'After the Hauptschulabschluss',
            body: 'You are 15 with a school-leaving certificate. A craft apprenticeship can start now. A tenth class leads to the Mittlere Reife.',
          },
        }),
        programme('de-werk10', 'Tenth class', 1, {
          from: ['de-haupt'],
          needs: { exam: { haupt: 50 }, maxAge: 17 },
          gains: { smarts: 2, social: 1 },
          role: 'Tenth-class pupil',
          exam: 'mittlere',
          blurb: 'One more school year for the Mittlere Reife.',
          grants: { cred: 'de-mittlere', level: 2.5, name: 'Mittlere Reife' },
          crossroads: {
            title: 'After the Mittlere Reife',
            body: 'With this certificate you can start an apprenticeship in almost any occupation. Good grades also open the vocational Gymnasium.',
          },
        }),
        programme('de-azubi-craft', 'Apprenticeship in a craft', 3, {
          place: 'work',
          adult: true,
          from: ['de-haupt', 'de-mittlere', 'de-abitur'],
          needs: { minAge: 15, maxAge: 40 },
          cost: -30,
          field: 'tech',
          gains: { skill: 12, smarts: 1, social: 1 },
          role: 'Apprentice',
          blurb:
            'Three paid years between the workshop and the vocational school.',
          grants: {
            cred: 'de-geselle',
            trade: true,
            name: 'Journeyman’s certificate',
          },
        }),
        programme('de-azubi-care', 'Nursing training', 3, {
          place: 'clinic',
          adult: true,
          from: ['de-mittlere', 'de-abitur'],
          needs: { minAge: 16, maxAge: 45, attrs: { social: 35, health: 40 } },
          cost: -36,
          field: 'care',
          gains: { skill: 9, social: 2, smarts: 1 },
          role: 'Nursing trainee',
          blurb: 'Three paid years on the wards and in nursing school.',
          grants: {
            cred: 'de-pflege',
            trade: true,
            name: 'Nursing qualification',
          },
        }),
        programme('de-azubi-office', 'Commercial apprenticeship', 3, {
          place: 'office',
          adult: true,
          from: ['de-mittlere', 'de-abitur'],
          needs: { minAge: 16, maxAge: 40, attrs: { smarts: 45 } },
          cost: -30,
          field: 'business',
          gains: { smarts: 2, skill: 7, social: 2 },
          role: 'Commercial apprentice',
          blurb: 'Three paid years learning office and sales work.',
          grants: {
            cred: 'de-kauf',
            trade: true,
            name: 'Commercial qualification',
          },
        }),
        programme('de-bg', 'Vocational Gymnasium', 3, {
          from: ['de-mittlere'],
          needs: { exam: { mittlere: 60 }, maxAge: 19 },
          gains: { smarts: 2, social: 1 },
          role: 'Vocational Gymnasium pupil',
          exam: 'abitur',
          blurb: 'Three more years from the Mittlere Reife to the Abitur.',
          grants: { cred: 'de-abitur', level: 3, name: 'Abitur' },
          crossroads: {
            title: 'After the Abitur',
            body: 'The Abitur opens every university. Dual study pays a salary while you learn, and apprenticeships take Abitur holders too.',
          },
        }),
        programme('de-dhbw', 'Dual study with an employer', 3, {
          place: 'college',
          from: ['de-abitur'],
          needs: { exam: { abitur: 58 }, maxAge: 30 },
          cost: -32,
          fields: ['tech', 'business'],
          gains: { smarts: 3, skill: 6, social: 1 },
          role: 'Dual student',
          blurb: 'A bachelor’s degree in three years, alternating with paid work.',
          grants: {
            cred: 'de-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('de-uni', 'University, bachelor’s degree', 3, {
          place: 'college',
          adult: true,
          from: ['de-abitur'],
          cost: 1,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 3, social: 2 },
          role: 'University student',
          blurb: 'Six semesters. Only the semester contribution is charged.',
          grants: {
            cred: 'de-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('de-meister', 'Meister course', 2, {
          place: 'work',
          adult: true,
          load: 1,
          from: ['de-geselle'],
          needs: { work: 2 },
          cost: 16,
          gains: { skill: 6, smarts: 2 },
          role: 'Meister candidate',
          blurb:
            'Part-time classes for the master craftsperson’s certificate.',
          grants: {
            cred: 'de-meister',
            level: 4,
            name: 'Meister certificate',
          },
        }),
        programme('de-abendreal', 'Evening Realschule', 2, {
          adult: true,
          load: 1,
          from: ['de-haupt'],
          needs: { minAge: 17 },
          gains: { smarts: 2 },
          role: 'Evening pupil',
          exam: 'mittlere',
          blurb: 'Evening classes to the Mittlere Reife.',
          grants: { cred: 'de-mittlere', level: 2.5, name: 'Mittlere Reife' },
        }),
        programme('de-abendgym', 'Evening Gymnasium', 3, {
          adult: true,
          load: 1,
          from: ['de-mittlere'],
          needs: { minAge: 19 },
          gains: { smarts: 2 },
          role: 'Evening pupil',
          exam: 'abitur',
          blurb: 'Evening classes to the Abitur.',
          grants: { cred: 'de-abitur', level: 3, name: 'Abitur' },
        }),
      ],
      exams: {
        empfehlung: {
          name: 'Class 4 recommendation',
          show: (p) =>
            p >= 60 ? 'Gymnasium' : p >= 45 ? 'Realschule' : 'Werkrealschule',
        },
        haupt: {
          name: 'Hauptschulabschluss',
          show: (p) => 'grade ' + germanGrade(p),
        },
        mittlere: {
          name: 'Mittlere Reife',
          show: (p) => 'grade ' + germanGrade(p),
        },
        abitur: { name: 'Abitur', show: (p) => 'grade ' + germanGrade(p) },
      },
      course: [
        [3, 'Kindergarten'],
        [6, 'Grundschule, four years'],
        [10, 'Secondary school: Gymnasium, Realschule or Werkrealschule'],
        [15, 'Paid work and apprenticeships allowed'],
        [16, 'Mittlere Reife at the Realschule'],
        [18, 'Marriage allowed'],
        [19, 'Abitur: university or dual study'],
        [67, 'Pension age. Contracts usually end'],
      ],
    },

    us: {
      country: 'the United States',
      currency: { symbol: '$', unit: 450, locale: 'en-US' },
      legal: { work: 14, heavy: 18, leave: 18, marriage: 18, pension: 67 },
      basicPension: 24,
      clinic: 5,
      home: { deposit: 120, mortgage: 19, years: 20 },
      wedding: 24,
      kinder: { from: 5, name: 'Kindergarten', role: 'Kindergartner' },
      law: {
        work: 'Federal law allows limited hours of paid work from 14.',
        marriage: 'Pennsylvania sets the marriage age at 18.',
        pension: 'Full Social Security retirement age is 67.',
        retire:
          'Most mandatory retirement is banned in the United States, so a post can be kept past 67.',
      },
      mandatory: false,
      places: [
        ['home', 'River Steps', 'Row houses on the stairs above the river.'],
        ['school', 'Hilltop School', 'Kindergarten through high school on the hill.'],
        ['work', 'Machine Yard', 'A machine shop in an old mill building.'],
        ['community', 'Branch Library', 'Reading tables, a job board and a meeting room.'],
        ['eatery', 'Mill Street Diner', 'Pierogies, coffee refills and vinyl booths.'],
        ['market', 'Strip Market', 'Grocers and produce stands under brick arches.'],
        ['mall', 'Three Rivers Mall', 'Stores, a food court and a test-prep centre.'],
        ['clinic', 'Riverside Clinic', 'Family medicine. Bring the insurance card.'],
        ['park', 'Mill Park Ballfield', 'A ball diamond, a court and a walking loop.'],
        ['office', 'Robotics Row', 'Tech and engineering offices by the river.'],
        ['college', 'Three Rivers Community College', 'Two-year degrees, transfers and evening classes.'],
        ['leisure', 'Steel City Lanes', 'Twelve bowling lanes and a snack bar.'],
      ],
      opens: { leisure: 4 },
      programmes: [
        programme('us-elem', 'Elementary school, grades 1–5', 5, {
          auto: 6,
          compulsory: true,
          role: 'Elementary school pupil',
          next: 'us-middle',
          grants: { cred: 'us-elem', level: 1, name: 'Elementary school' },
        }),
        programme('us-middle', 'Middle school, grades 6–8', 3, {
          compulsory: true,
          role: 'Middle school student',
          grants: { cred: 'us-middle', level: 2, name: 'Middle school' },
          crossroads: {
            title: 'Choosing a high-school schedule',
            body: 'Pennsylvania requires school until 18. Ninth-graders choose between a college-preparatory schedule and half-days at the career and technical centre.',
          },
        }),
        programme('us-high', 'High school, college-prep schedule', 4, {
          from: ['us-middle'],
          compulsory: true,
          gains: { smarts: 2, social: 1 },
          role: 'High school student',
          exam: 'sat',
          blurb: 'Grades 9–12 aimed at the SAT and college applications.',
          grants: { cred: 'us-diploma', level: 3, name: 'High school diploma' },
          crossroads: {
            title: 'After graduation',
            body: 'You have a diploma and a transcript. Colleges look at grades and SAT scores. Apprenticeships and employers look at what you can do.',
          },
        }),
        programme('us-high-cte', 'High school with career and technical centre', 4, {
          from: ['us-middle'],
          compulsory: true,
          fields: ['tech', 'care', 'business'],
          gains: { skill: 8, smarts: 1, social: 1 },
          role: 'High school student',
          exam: 'sat',
          blurb:
            'Grades 9–12 with half-days in a trade programme and an industry certificate.',
          grants: {
            cred: 'us-diploma',
            level: 3,
            trade: true,
            name: 'High school diploma and industry certificate',
          },
          crossroads: {
            title: 'After graduation',
            body: 'You have a diploma and an industry certificate. Work, an apprenticeship or college could come next.',
          },
        }),
        programme('us-college-top', 'Selective university', 4, {
          place: 'college',
          from: ['us-diploma'],
          needs: { exam: { sat: 86 } },
          cost: 70,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 4, social: 2 },
          role: 'College student',
          elite: true,
          blurb: 'A selective four-year campus, with merit aid on the bill.',
          grants: {
            cred: 'us-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('us-college', 'State university, bachelor’s degree', 4, {
          place: 'college',
          from: ['us-diploma'],
          needs: { exam: { sat: 50 } },
          cost: 55,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 3, social: 2 },
          role: 'College student',
          blurb: 'Four years of in-state tuition, room and board.',
          grants: {
            cred: 'us-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('us-cc', 'Community college, associate degree', 2, {
          place: 'college',
          from: ['us-diploma'],
          cost: 14,
          fields: ['tech', 'care', 'business'],
          gains: { smarts: 2, skill: 7, social: 1 },
          role: 'Community college student',
          blurb: 'Two years, open admission, credits that transfer.',
          grants: {
            cred: 'us-associate',
            level: 4,
            trade: true,
            name: 'Associate degree',
          },
          crossroads: {
            title: 'After the associate degree',
            body: 'Your credits can transfer into the last two years of a bachelor’s degree, or you can take the degree to work.',
          },
        }),
        programme('us-cc-part', 'Community college, one class at a time', 3, {
          place: 'college',
          adult: true,
          load: 1,
          from: ['us-diploma'],
          needs: { minAge: 18, maxLevel: 3 },
          cost: 9,
          fields: ['tech', 'care', 'business'],
          gains: { smarts: 2, skill: 5 },
          role: 'Part-time student',
          blurb: 'An associate degree at a pace that fits around work and care.',
          grants: {
            cred: 'us-associate',
            level: 4,
            trade: true,
            name: 'Associate degree',
          },
        }),
        programme('us-transfer', 'Transfer to a bachelor’s programme', 2, {
          place: 'college',
          adult: true,
          from: ['us-associate'],
          cost: 50,
          fields: ['tech', 'care', 'business', 'teach'],
          gains: { smarts: 3, social: 2 },
          role: 'College student',
          blurb: 'Two more years turn an associate degree into a bachelor’s.',
          grants: {
            cred: 'us-degree',
            level: 5,
            degree: true,
            name: 'Bachelor’s degree',
          },
        }),
        programme('us-apprentice', 'Registered apprenticeship', 4, {
          place: 'work',
          adult: true,
          from: ['us-diploma'],
          needs: { minAge: 18, maxAge: 45, attrs: { skill: 30 } },
          cost: -52,
          field: 'tech',
          gains: { skill: 12, smarts: 1 },
          role: 'Apprentice',
          blurb: 'Four paid years on the shop floor with related coursework.',
          grants: {
            cred: 'us-journey',
            trade: true,
            name: 'Journeyworker certificate',
          },
        }),
      ],
      exams: {
        sat: {
          name: 'SAT and grades',
          show: (p) =>
            'SAT ' +
            Math.round((400 + p * 12) / 10) * 10 +
            ', GPA ' +
            Math.min(4, 1.6 + p * 0.026).toFixed(1),
        },
      },
      course: [
        [5, 'Kindergarten'],
        [6, 'Elementary school, grades 1–5'],
        [11, 'Middle school, grades 6–8'],
        [14, 'High school. Limited paid work allowed'],
        [18, 'Graduation: college, apprenticeship or work. Marriage allowed'],
        [67, 'Full Social Security age. A post can be kept'],
      ],
    },
  };

  // Jobs are the same ladders everywhere, with local titles. Pay is in game
  // units a year, where 100 is roughly a first skilled wage in that setting.
  // A formal job is a salaried post with a contract. The others are casual work.
  const title = (cn, ind, eu, us) => ({ cn, in: ind, eu, us });
  const jobs = [
    {
      id: 'yard',
      place: 'work',
      formal: true,
      key: 'skill',
      yearly: { skill: 3, health: -1 },
      levels: [
        {
          title: title('Workshop hand', 'Workshop helper', 'Yard hand', 'Shop hand'),
          pay: 70,
          needs: { heavy: true, attrs: { health: 35 } },
        },
        {
          title: title('Skilled technician', 'Fitter', 'Journeyman joiner', 'Machinist'),
          pay: 118,
          needs: { trade: 'tech' },
        },
        {
          title: title('Workshop supervisor', 'Shop-floor supervisor', 'Master joiner', 'Shop foreman'),
          pay: 165,
          needs: { trade: 'tech', attrs: { skill: 70 }, work: 6, master: true },
        },
      ],
    },
    {
      id: 'office',
      place: 'office',
      formal: true,
      key: 'smarts',
      yearly: { smarts: 2, mood: -1 },
      levels: [
        {
          title: title('Office assistant', 'Office assistant', 'Office clerk', 'Office assistant'),
          pay: 92,
          needs: { level: 3, orTrade: 'business' },
        },
        {
          title: title('Engineer', 'Software engineer', 'Engineer', 'Engineer'),
          alt: { business: title('Analyst', 'Analyst', 'Controller', 'Analyst') },
          pay: 160,
          needs: { degree: ['tech', 'business'], attrs: { smarts: 55 } },
        },
        {
          title: title('Team lead', 'Team lead', 'Team lead', 'Team lead'),
          pay: 232,
          needs: {
            degree: ['tech', 'business'],
            attrs: { smarts: 70, social: 50 },
            work: 6,
          },
        },
      ],
    },
    {
      id: 'clinic',
      place: 'clinic',
      formal: true,
      key: 'social',
      yearly: { social: 2, skill: 1, mood: -1 },
      levels: [
        {
          title: title('Care assistant', 'Ward attendant', 'Care assistant', 'Nursing assistant'),
          pay: 74,
          needs: { attrs: { health: 35, social: 30 } },
        },
        {
          title: title('Nurse', 'Staff nurse', 'Nurse', 'Registered nurse'),
          pay: 126,
          needs: { care: true },
        },
        {
          title: title('Head nurse', 'Nursing sister', 'Ward manager', 'Charge nurse'),
          pay: 166,
          needs: { care: true, attrs: { social: 62, smarts: 50 }, work: 6 },
        },
      ],
    },
    {
      id: 'school',
      place: 'school',
      formal: true,
      key: 'social',
      yearly: { social: 2, smarts: 1 },
      levels: [
        {
          title: title('Classroom assistant', 'School attendant', 'After-school carer', 'Teacher’s aide'),
          pay: 68,
          needs: { level: 3 },
        },
        {
          title: title('Teacher', 'Teacher', 'Teacher', 'Teacher'),
          pay: 134,
          needs: { degree: ['teach'] },
        },
        {
          title: title('Head of year', 'Head of department', 'Deputy head', 'Department chair'),
          pay: 172,
          needs: { degree: ['teach'], attrs: { social: 62, smarts: 60 }, work: 6 },
        },
      ],
    },
    {
      id: 'kitchen',
      place: 'eatery',
      key: 'skill',
      yearly: { skill: 3, mood: -1 },
      levels: [
        {
          title: title('Kitchen hand', 'Kitchen helper', 'Kitchen hand', 'Dishwasher and prep'),
          pay: 62,
          needs: {},
        },
        {
          title: title('Noodle cook', 'Cook', 'Cook', 'Line cook'),
          pay: 90,
          needs: { attrs: { skill: 40 } },
        },
        {
          title: title('Head cook', 'Head cook', 'Head cook', 'Kitchen manager'),
          pay: 128,
          needs: { attrs: { skill: 65, social: 45 }, work: 6 },
        },
      ],
    },
    {
      id: 'rider',
      place: 'eatery',
      key: 'health',
      yearly: { health: -2, mood: -1 },
      levels: [
        {
          title: title('Delivery rider', 'Delivery partner', 'Bike courier', 'Delivery driver'),
          pay: 80,
          needs: { adult: true, attrs: { health: 45 } },
        },
      ],
    },
    {
      id: 'retail',
      place: 'mall',
      formal: true,
      key: 'social',
      yearly: { social: 2 },
      levels: [
        {
          title: title('Shop assistant', 'Sales assistant', 'Shop assistant', 'Sales associate'),
          pay: 66,
          needs: { attrs: { social: 25 } },
        },
        {
          title: title('Senior sales assistant', 'Senior sales assistant', 'Department lead', 'Shift lead'),
          pay: 92,
          needs: { attrs: { social: 50 } },
        },
        {
          title: title('Store manager', 'Store manager', 'Store manager', 'Store manager'),
          pay: 136,
          needs: {
            level: 3,
            orTrade: 'business',
            attrs: { social: 60, smarts: 45 },
            work: 6,
          },
        },
      ],
    },
    {
      id: 'stall',
      place: 'market',
      key: 'social',
      yearly: { social: 2, health: -1 },
      levels: [
        {
          title: title('Stall hand', 'Stall helper', 'Market hand', 'Stock clerk'),
          pay: 58,
          needs: {},
        },
        {
          title: title('Trusted stall hand', 'Counter in-charge', 'Stall lead', 'Produce lead'),
          pay: 82,
          needs: { attrs: { social: 40, skill: 25 }, work: 3 },
        },
      ],
    },
    {
      id: 'hall',
      place: 'community',
      formal: true,
      key: 'social',
      yearly: { social: 2 },
      levels: [
        {
          title: title('Community worker', 'Ward office clerk', 'Neighbourhood worker', 'Library assistant'),
          pay: 84,
          needs: { level: 3, attrs: { social: 45 } },
        },
        {
          title: title('Community organiser', 'Ward coordinator', 'Neighbourhood manager', 'Branch librarian'),
          pay: 112,
          needs: { level: 4, attrs: { social: 65 }, work: 4 },
        },
      ],
    },
    {
      id: 'usher',
      place: 'leisure',
      key: 'social',
      yearly: { social: 1, mood: 1 },
      levels: [
        {
          title: title('Tea server', 'Usher', 'Garden server', 'Lane attendant'),
          pay: 56,
          needs: {},
        },
      ],
    },
  ];

  // A stall, counter or workshop of your own. Income moves with what you can do.
  const business = {
    id: 'own',
    place: 'market',
    capital: 150,
    needs: { adult: true, attrs: { skill: 35, social: 35 } },
    title: title('Your own stall', 'Your own shop', 'Your own stand', 'Your own store'),
  };

  // A year of ordinary costs in game units. Tax is taken from income above the
  // allowance. A partner halves the housing bill. Most of what is left after
  // the bills goes on everyday spending, and the rest is saved.
  const living = {
    basics: 22,
    family: 10,
    rent: 30,
    own: 8,
    child: 16,
    allowance: 40,
    tax: 0.28,
    lifestyle: 0.7,
  };

  // Later working life, as game rules. From the pension age a post is kept or
  // taken only with this much Health, and new posts are part-time. Nobody is
  // taken on from `lastHire`, and lenders want a home loan repaid by `loanBy`.
  const working = { lastHire: 75, health: 30, loanBy: 75 };

  function region(id) {
    const data = regions[id];
    if (!data) throw new RangeError('Unknown region: ' + id);
    return data;
  }
  function places(id) {
    return region(id).places.map(([kind, name, blurb], index) => ({
      index,
      kind,
      name,
      blurb,
    }));
  }
  // The youngest age at which a kind of place lets you in.
  function opens(id, kind) {
    const data = region(id);
    if (data.opens && kind in data.opens) return data.opens[kind];
    return (
      { school: data.kinder.from, work: 6, office: 14, college: 15 }[kind] || 0
    );
  }
  function findProgramme(id, programmeId) {
    return region(id).programmes.find((p) => p.id === programmeId) || null;
  }
  function money(id, units) {
    const { symbol, unit, locale } = region(id).currency;
    const amount = Math.round(units * unit);
    return (
      (amount < 0 ? '−' : '') +
      symbol +
      Math.abs(amount).toLocaleString(locale)
    );
  }
  function jobTitle(id, job, level, field) {
    const step = job.levels[level];
    const names = (field && step.alt && step.alt[field]) || step.title;
    return names[id];
  }

  return {
    attrs,
    attrNames,
    fields,
    kinds,
    jobs,
    business,
    living,
    working,
    region,
    places,
    opens,
    programme: findProgramme,
    money,
    jobTitle,
    rank,
  };
})();
