// Single source of truth for identity, social links, roles, education, and public asset URLs.
// Edit values here and they update automatically across the entire portfolio.
export const SITE_PROFILE = {
  fullName: 'Ankit Kumar Singh',
  initials: 'AKSK',
  shortRole: 'Android Engineer · SDK',
  location: 'Bengaluru · India',
  email: '863ankit@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ankit-kumar-singh-a76886201/',
  githubUrl: 'https://github.com/aksk8021',
  leetcodeUrl: 'https://leetcode.com/u/863Aksk/',
  // Public Google Drive share link ("Anyone with the link" -> Viewer).
  // Used everywhere via [data-profile-image].
  profileImageUrl: 'https://drive.google.com/file/d/1RdnOYBwH5lDOGrK8SZnRtl6lNiXx4rOv/view?usp=drive_link'
};

// Single source of truth for section names across navigation, header telemetry,
// runway waypoint dots, section headers, bottomlines, CTAs, and scroll cues.
export const SITE_SECTIONS = {
  home: { code: '00 / 05', num: '00', label: 'Intro', idx: 0 },
  about: { code: '01 / 05', num: '01', label: 'About', idx: 1 },
  experience: { code: '02 / 05', num: '02', label: 'Experience', idx: 2 },
  skills: { code: '03 / 05', num: '03', label: 'Technical Skills', idx: 3 },
  work: { code: '04 / 05', num: '04', label: 'Projects', idx: 4 },
  contact: { code: '05 / 05', num: '05', label: 'Contact', idx: 5 }
};

// Dynamic roles list powering BOTH Android phone Screen 1 (RecyclerView)
// AND the Experience section (#experience) multi-tab / multi-pane layout.
// - Phone Screen 1 uses kicker, status, live, company, title, summary, dates, domain.
// - Experience (#experience) automatically renders 2 tabs for 2 entries, 3 for 3, etc.,
//   and uses optional companyLabel, focus, detailSummary, contributions, and footnote fields.
export const PHONE_ROLES = [
  {
    kicker: 'LATEST ROLE',
    status: 'PRODUCTION',
    live: true,
    company: 'LTM (LTIMindtree)',
    companyLabel: 'LTM (LTIMINDTREE)',
    title: 'Senior Software Engineer',
    focus: 'Android SDK · Remote Support · Production Delivery',
    summary: 'Developing Remote Support SDK features through hands-on Android engineering, debugging, testing, and production delivery.',
    dates: 'Jun 2026 – Present',
    domain: 'ANDROID SDK',
    contributions: [],
    footnote: 'Additional role details and key contributions can be added inside PHONE_ROLES in js/config.js.'
  },
  {
    kicker: 'PREVIOUS ROLE',
    status: 'COMPLETED',
    live: false,
    company: 'Motorola Mobility',
    companyLabel: 'MOTOROLA MOBILITY · A LENOVO COMPANY',
    title: 'Software Engineer',
    focus: 'Android Platform · Telecom · System Applications',
    summary: 'Engineered carrier-customised Android calling, AOSP enhancements, and AI-powered experiences across Moto Notes and Moto Secure.',
    detailSummary: 'Worked across Android platform and system-level development, from feature design and implementation to debugging, optimization and production support.',
    dates: 'Aug 2022 – Apr 2026',
    domain: 'ANDROID PLATFORM',
    contributions: [
      {
        label: 'PLATFORM ENGINEERING',
        text: 'Contributed to Android Telecom, Telephony and Dialer components, including OS upgrades, carrier customizations and calling capabilities.'
      },
      {
        label: 'FEATURE DELIVERY',
        text: 'Worked on Video Telephony, RTT, Enriched Calling and Wi-Fi Calling across multiple carrier and device configurations.'
      },
      {
        label: 'SYSTEM INNOVATION',
        text: 'Led development of an AI-powered Sketch to Image feature in Moto Notes and improved stylus and touch interaction handling.'
      },
      {
        label: 'QUALITY & RELIABILITY',
        text: 'Contributed AOSP fixes, platform security and license compliance work, performance improvements and production issue analysis.'
      }
    ],
    footnote: 'Collaborated with product, QA and engineering teams across regions to deliver stable production experiences.'
  }
];

// Dynamic Android phone Screen 3 Education tabs (consolidated single card).
// Replace placeholder values for 12th and 10th when ready.
export const PHONE_EDUCATION = [
  {
    id: 'btech',
    tabLabel: 'B.Tech',
    qualification: 'Bachelor of Technology (B.Tech)',
    institution: 'CMR College of Engineering & Technology',
    board: 'JNTUH',
    resultLabel: 'RESULT',
    result: 'CGPA: 8.88 / 10',
    placeholder: false
  },
  
  {
    id: 'twelfth',
    tabLabel: '12th',
    qualification: 'Senior Secondary (12th)',
    institution: 'Sri Chaitanya Junior Kalasala',
    board: 'Telangana State Board',
    resultLabel: 'PERCENTAGE',
    result: '95.8%',
    placeholder: false
  },
  {
    id: 'tenth',
    tabLabel: '10th',
    qualification: 'Secondary (10th)',
    institution: 'Kendriya Vidyalaya Sangathan',
    board: 'CBSE',
    resultLabel: 'CGPA',
    result: '10.0 / 10',
    placeholder: false
  }
];

// Separate pet photo list for the interactive Polaroid stack in the scrapbook.
// Add or remove entries here anytime; leave imageUrl empty to show a labelled placeholder frame.

export const PET_PHOTOS = [
  {
    id: 'pet-1',
    imageUrl: 'https://drive.google.com/thumbnail?id=1BVt_n25nPFUcrfdnibxyP8co7qROl7jY&sz=w1200',
    alt: 'Pet photograph 1',
    caption: 'Mike & JoJo — Happiest in each other’s company.'
  },
  {
    id: 'pet-2',
    imageUrl: 'https://drive.google.com/thumbnail?id=10jbnxyfiBd0lTSHky4nlsSc6KITGEI7E&sz=w1200',
    alt: 'Pet photograph 2',
    caption: 'Mike — The OG, the main character, and the toughest one to convince at mealtime.'
  },
  {
    id: 'pet-3',
    imageUrl: 'https://drive.google.com/thumbnail?id=1qe8JHGsnDKPgb4LuxeIT9Fjk3H-C7d1c&sz=w1200',
    alt: 'Pet photograph 3',
    caption: 'JoJo — Wants to walk, wants to sit, listens to absolutely nobody.'
  }
];

// Vintage Scrapbook Profile (Phone right-pane "About" screen).
// Replace placeholder values below with your personal details anytime.

export const SCRAPBOOK_PROFILE = {
  helloText: 'Hello, I am',
  nameLine1: 'Ankit Kumar',
  nameLine2: 'Singh',

  roleLine: 'Curious by nature · Ambitious by choice',

  stats: [
  {
    label: 'Default Mode',
    value: 'Chill, mostly 😎',
    placeholder: false
  },
  {
    label: 'Driven by',
    value: 'Curiosity & chai',
    placeholder: false
  },
  {
    label: 'Off the clock',
    value: 'Stories, laughs & naps',
    placeholder: false
  }
],

 aboutText:
  'Curious by nature, easygoing by default. I enjoy good conversations, discovering random things, and exploring whatever catches my interest. I have big ambitions, but I believe life is best enjoyed one moment at a time — with a little humour along the way.',

aboutIsPlaceholder: false,

interests: [
  'Sports & Gaming: Sleeping is a talent. Knows a bit about every sport, average at most — CS2 included, but loves it.',
  'Creative Side: An extrovert who loves conversations, collecting stories, and turning them into poetry and writing.'
],

  //quoteHeading: 'A NOTE TO SELF',

  quote:
    'I see life as a journey guided by curiosity — like a compass always pointing toward the next uncharted map.',

  quoteIsPlaceholder: false,

  extraSection: {
    heading: 'SOMETHING OF MY OWN',
    placeholderText:
      'One of my dreams is to create something that is entirely my own — an idea shaped by my experiences, curiosity and imagination. Whether it takes the form of a product, a project or a collection of stories, I want to build something meaningful that reflects how I see the world.',
    isPlaceholder: false
  },

  petsHeading: 'My Pets'
};

export const PORTFOLIO_CONFIG = {
  ...SITE_PROFILE,
  // Public Google Drive share links ("Anyone with the link" -> Viewer).
  resumeUrl: 'https://drive.google.com/file/d/1zDM8-mw0bhbD0IMmu_ZN1C_FwXrUheYC/view?usp=sharing',
  formspreeEndpoint: 'https://formspree.io/f/mqpbdoep'
};
