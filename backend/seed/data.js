// Every college, person and document below is invented.

export const DEMO_PASSWORD = 'demo-pass-123';

const NIT = 'Nilkanthpur Institute of Technology';
const SCE = 'Suryanagar College of Engineering';
const LVU = 'Lakeview University';

export const colleges = [
  { universityName: NIT, universityAddress: 'Station Road, Nilkanthpur' },
  { universityName: SCE, universityAddress: 'Ring Road, Suryanagar' },
  { universityName: LVU, universityAddress: 'Lake Drive, Rampura' },
];

export const users = {
  kavya: { name: 'Kavya Menon', university: NIT, avatar: 8 },
  arjun: { name: 'Arjun Bhatt', university: NIT, avatar: 1 },
  farah: { name: 'Farah Siddiqui', university: NIT, avatar: 5 },
  dev: { name: 'Dev Chauhan', university: NIT, avatar: 4 },
  nisha: { name: 'Nisha Pillai', university: SCE, avatar: 7 },
  rohit: { name: 'Rohit Saxena', university: SCE, avatar: 10 },
  tara: { name: 'Tara Dsouza', university: LVU, avatar: 9 },
  admin: {
    name: 'College Dost Admin',
    university: NIT,
    avatar: 11,
    isAdmin: true,
  },
};

export const follows = [
  ['kavya', 'arjun'],
  ['kavya', 'farah'],
  ['arjun', 'farah'],
  ['dev', 'farah'],
  ['nisha', 'farah'],
  ['rohit', 'nisha'],
];

// Oldest first. "hoursAgo" sets the date, "feed" is all (India) or college.
export const posts = [
  {
    feed: 'all',
    by: 'rohit',
    hoursAgo: 210,
    body: '<p>Is a second-hand laptop fine for the first two years of a computer science degree? My budget is around 30,000. #laptop #freshers</p>',
    likes: ['arjun', 'dev', 'tara'],
    answers: [
      [
        'farah',
        'Yes. Look for 8 GB of RAM or more and an SSD. Everything in the first two years runs on that.',
      ],
      ['tara', 'Check the battery health and the hinges before you pay.'],
    ],
  },
  {
    feed: 'all',
    by: 'tara',
    hoursAgo: 170,
    body: '<p>How do you remember which <strong>normal form</strong> is which? I mix up 2NF and 3NF every time. #dbms #exams</p>',
    likes: ['kavya', 'nisha', 'rohit', 'dev'],
    answers: [
      [
        'farah',
        '2NF removes partial dependencies on the key. 3NF removes dependencies between columns that are not keys. Write one example table for each and it sticks.',
      ],
    ],
  },
  {
    feed: 'college',
    by: 'arjun',
    hoursAgo: 150,
    body: '<p>Does the library stay open after 8 pm during exam week? #library #exams</p>',
    likes: ['kavya', 'dev'],
    answers: [
      [
        'farah',
        'Last year the reading room was open until midnight. Carry your ID card.',
      ],
    ],
  },
  {
    feed: 'all',
    by: 'nisha',
    hoursAgo: 120,
    body: '<p>Looking for a study plan for <strong>data structures</strong>. This is what I have so far:</p><ol><li>Arrays and strings</li><li>Linked lists, stacks and queues</li><li>Trees and graphs</li></ol><p>What should come next? #dsa #freshers</p>',
    likes: ['kavya', 'arjun', 'farah', 'tara', 'dev'],
    answers: [
      [
        'arjun',
        'Hashing before trees. Then recursion, because most tree problems need it.',
      ],
      ['rohit', 'Solve two problems a day instead of ten on Sunday.'],
    ],
  },
  {
    feed: 'college',
    by: 'farah',
    hoursAgo: 96,
    body: '<p>The electronics lab asks for a <strong>bound file</strong>, not loose sheets. Collect one from the stationery shop before Monday. #lab</p>',
    likes: ['kavya', 'arjun', 'dev'],
    dislikes: [],
    answers: [],
  },
  {
    feed: 'all',
    by: 'dev',
    hoursAgo: 72,
    body: '<p>Selling exam answers, message me for a guaranteed pass. #exams</p>',
    dislikes: ['kavya', 'farah', 'nisha', 'rohit'],
    answers: [],
    reported: true,
  },
  {
    feed: 'college',
    by: 'dev',
    hoursAgo: 50,
    body: '<p>Anyone else unable to open the hostel Wi-Fi login page since yesterday? #hostel</p>',
    likes: ['arjun'],
    answers: [
      [
        'arjun',
        'Forget the network and join again. That fixed it on my floor.',
      ],
    ],
  },
  {
    feed: 'all',
    by: 'farah',
    hoursAgo: 30,
    body: '<p>Is this the right order for a <strong>binary search tree</strong> traversal? I get <code>20 30 40 50 60 70 80</code> for in-order. #dsa #exams</p>',
    photo: 'tree.png',
    likes: ['kavya', 'arjun', 'nisha'],
    answers: [
      [
        'nisha',
        'Yes. In-order on a search tree always gives the values sorted, so it is a quick check.',
      ],
    ],
  },
  {
    feed: 'college',
    by: 'kavya',
    hoursAgo: 20,
    body: '<p>Is this the final timetable for the <em>first semester</em>, or is there a newer one? #exams #timetable</p>',
    photo: 'timetable.png',
    likes: ['dev', 'farah'],
    answers: [
      ['farah', 'This is the final one. It is on the notice board too.'],
    ],
  },
  {
    feed: 'all',
    by: 'kavya',
    hoursAgo: 3,
    body: '<p>I start college next week. What is one thing you wish you knew in your first month? #freshers</p>',
    likes: ['arjun', 'farah', 'rohit', 'tara'],
    answers: [
      [
        'arjun',
        'Talk to seniors early. They have the notes and the past papers.',
      ],
      ['tara', 'Go to the first club meetings even if you know nobody.'],
    ],
  },
];

export const resources = [
  {
    name: 'Engineering Physics past paper (sample)',
    by: 'farah',
    fileName: 'engineering-physics-past-paper.pdf',
    lines: [
      'Sample paper made for the College Dost demo.',
      '',
      '1. State the principle of superposition.',
      '2. Explain the photoelectric effect with a diagram.',
      '3. Derive the lens maker formula.',
    ],
  },
  {
    name: 'Data Structures notes, unit 1',
    by: 'arjun',
    fileName: 'data-structures-unit-1.pdf',
    lines: [
      'Sample notes made for the College Dost demo.',
      '',
      'Array: constant time access by index.',
      'Linked list: constant time insert at the head.',
      'Stack: last in, first out.',
      'Queue: first in, first out.',
    ],
  },
  {
    name: 'Python tutorial (official documentation)',
    by: 'farah',
    url: 'https://docs.python.org/3/tutorial/',
  },
  {
    name: 'C Programming lab manual (sample)',
    by: 'dev',
    fileName: 'c-programming-lab-manual.pdf',
    lines: [
      'Sample manual made for the College Dost demo.',
      '',
      'Experiment 1: print the first ten even numbers.',
      'Experiment 2: reverse a string without a library function.',
      'Experiment 3: add two matrices.',
    ],
  },
  {
    name: 'Thermodynamics formula sheet (sample)',
    by: 'nisha',
    fileName: 'thermodynamics-formulas.pdf',
    lines: [
      'Sample sheet made for the College Dost demo.',
      '',
      'First law: dU = Q - W',
      'Ideal gas: PV = nRT',
    ],
  },
];
