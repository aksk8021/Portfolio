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
  profileImageUrl: 'https://drive.google.com/file/d/1RdnOYBwH5lDOGrK8SZnRtl6lNiXx4rOv/view?usp=drive_link'
};

export const SITE_SECTIONS = {
  home: { code: '00 / 05', num: '00', label: 'Intro', idx: 0 },
  about: { code: '01 / 05', num: '01', label: 'About', idx: 1 },
  experience: { code: '02 / 05', num: '02', label: 'Experience', idx: 2 },
  skills: { code: '03 / 05', num: '03', label: 'Technical Skills', idx: 3 },
  work: { code: '04 / 05', num: '04', label: 'Projects', idx: 4 },
  contact: { code: '05 / 05', num: '05', label: 'Contact', idx: 5 }
};

// Powers both the phone experience preview and the full Experience section.
export const PHONE_ROLES = [
  {
    kicker: 'LATEST ROLE',
    status: 'PRODUCTION',
    live: true,
    company: 'LTM (LTIMindtree)',
    companyLabel: 'LTM (LTIMINDTREE)',
    title: 'Senior Software Engineer',
    focus: 'Android SDK · Remote Support · Client Delivery',
    summary: 'Contributing to Sonova’s Remote Support SDK through hands-on Android development, client-facing engineering, debugging, testing, and end-to-end delivery.',
    detailSummary: 'Working on the Android Remote Support component within Sonova’s Hearing Solutions SDK, supporting secure video consultations and remote hearing-aid configuration. The role combines SDK engineering with direct requirement discussions, technical alignment, implementation, and production delivery.',
    dates: 'Jun 2026 – Present',
    domain: 'ANDROID SDK',
    contributions: [
      {
        label: 'CLIENT & REQUIREMENT ALIGNMENT',
        text: 'Work with Product Owners, Project Leads, SMEs, and engineering stakeholders to clarify requirements, assess feasibility, refine priorities, and coordinate sprint delivery.'
      },
      {
        label: 'SDK ENGINEERING',
        text: 'Implement Android-side Remote Support functionality and introduced TransactionAccess to centralise SDK error handling, reduce duplicate error propagation, and simplify issue analysis.'
      },
      {
        label: 'QUALITY & TESTING',
        text: 'Improved Remote Support unit-test coverage from 0.3% to 76% across four sprints and integrated SonarQube quality checks into the TeamCity workflow.'
      },
      {
        label: 'PRODUCTION & RELEASE',
        text: 'Investigate Bluetooth connectivity and audio-routing behaviour, support L2/L3 production triage, prepare root-cause artifacts, and coordinate release fixes under a 48-hour release SLA.'
      }
    ],
    footnote: 'Contributing as a hands-on SDK engineer across client discussions, implementation, debugging, testing, and production readiness.'
  },
  {
    kicker: 'PREVIOUS ROLE',
    status: 'COMPLETED',
    live: false,
    company: 'Motorola Mobility',
    companyLabel: 'MOTOROLA MOBILITY · A LENOVO COMPANY',
    title: 'Software Engineer',
    focus: 'Android Platform · Telecom / IMS · AI-powered Features',
    summary: 'Built Android platform and carrier features, optimized calling experiences, and delivered AI-powered capabilities across Moto Notes and engineering workflows.',
    detailSummary: 'Worked across Android framework, Telecom/IMS, carrier-customised system applications, and consumer experiences. Contributions ranged from platform debugging and performance optimization to AI feature development and global product collaboration.',
    dates: 'Aug 2022 – Apr 2026',
    domain: 'ANDROID PLATFORM',
    contributions: [
      {
        label: 'AI & INTELLIGENT EXPERIENCES',
        text: 'Built the AI-powered Sketch-to-Image experience for Moto Notes using Kotlin, contributing to a 35% increase in engagement on stylus-enabled devices. Also developed AI voice-note processing with Whisper and Vortex AI for transcription, translation, and summarisation.'
      },
      {
        label: 'AI-POWERED ENGINEERING AUTOMATION',
        text: 'Developed a Python and JIRA REST API workflow using vector embeddings and cosine-similarity retrieval to identify related issues, recommend owning teams, and surface standardised resolution playbooks.'
      },
      {
        label: 'ANDROID PLATFORM & CALLING',
        text: 'Worked on Android Telecom and IMS features including Video Telephony, RTT, Enriched Calling, Wi-Fi Calling, E911 messaging, DSDS support, and carrier customizations across Dialer and system applications.'
      },
      {
        label: 'AOSP, PERFORMANCE & RELIABILITY',
        text: 'Reduced Verizon video-call connection time by 75% (2,455 ms to 738 ms), designed palm-rejection and multi-input handling in AOSP Canvas, and enhanced Native Visual Voicemail with biometric authentication and backup/restore.'
      },
      {
        label: 'SECURITY & GLOBAL DELIVERY',
        text: 'Contributed Moto Secure enhancements including Phishing Detection, Firmware Shield, and Secure Lock; conducted FOSSA license-compliance scans and collaborated with teams across the US, Brazil, and China.'
      }
    ],
    footnote: 'Additional impact: resolved a P0 voicemail transaction defect, eliminating 2M+ redundant T-Mobile server requests per region; received the MBG Bravo Award and placed second in Motorola’s hackathon.'
  }
];

// Dynamic Android phone Screen 3 Education tabs.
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

export const SCRAPBOOK_PROFILE = {
  helloText: 'Hello, I am',
  nameLine1: 'Ankit Kumar',
  nameLine2: 'Singh',
  roleLine: 'Curious by nature · Ambitious by choice',
  stats: [
    { label: 'Default Mode', value: 'Chill, mostly 😎', placeholder: false },
    { label: 'Driven by', value: 'Curiosity & chai', placeholder: false },
    { label: 'Off the clock', value: 'Stories, laughs & naps', placeholder: false }
  ],
  aboutText: 'Curious by nature, easygoing by default. I enjoy good conversations, discovering random things, and exploring whatever catches my interest. I have big ambitions, but I believe life is best enjoyed one moment at a time — with a little humour along the way.',
  aboutIsPlaceholder: false,
  interests: [
    'Sports & Gaming: Sleeping is a talent. Knows a bit about every sport, average at most — CS2 included, but loves it.',
    'Creative Side: An extrovert who loves conversations, collecting stories, and turning them into poetry and writing.'
  ],
  quote: 'I see life as a journey guided by curiosity — like a compass always pointing toward the next uncharted map.',
  quoteIsPlaceholder: false,
  extraSection: {
    heading: 'SOMETHING OF MY OWN',
    placeholderText: 'One of my dreams is to create something that is entirely my own — an idea shaped by my experiences, curiosity and imagination. Whether it takes the form of a product, a project or a collection of stories, I want to build something meaningful that reflects how I see the world.',
    isPlaceholder: false
  },
  petsHeading: 'My Pets'
};

export const PORTFOLIO_CONFIG = {
  ...SITE_PROFILE,
  resumeUrl: 'https://drive.google.com/file/d/1zDM8-mw0bhbD0IMmu_ZN1C_FwXrUheYC/view?usp=sharing',
  formspreeEndpoint: 'https://formspree.io/f/mqpbdoep'
};
