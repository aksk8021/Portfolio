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
  leetcodeUrl: 'https://leetcode.com/u/863Aksk/'
};

// Dynamic Android phone Screen 1 list (behaves like an Android RecyclerView):
// - 2 entries: stretches both cards to fill the full screen
// - 3 entries: shows all 3 evenly filling the screen
// - 4+ entries: automatically enables smooth scrolling with an Android-style scrollbar
export const PHONE_ROLES = [
  {
    kicker: 'LATEST ROLE',
    status: 'PRODUCTION',
    live: true,
    company: 'LTM (LTIMindtree)',
    title: 'Senior Software Engineer',
    summary: 'Developing Remote Support SDK features through hands-on Android engineering, debugging, testing, and production delivery.',
    dates: 'Jun 2026 – Present',
    domain: 'ANDROID SDK'
  },
  {
    kicker: 'PREVIOUS ROLE',
    status: 'COMPLETED',
    live: false,
    company: 'Motorola Mobility',
    title: 'Software Engineer',
    summary: 'Engineered carrier-customised Android calling, AOSP enhancements, and AI-powered experiences across Moto Notes and Moto Secure.',
    dates: 'Aug 2022 – Apr 2026',
    domain: 'ANDROID PLATFORM'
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

export const PORTFOLIO_CONFIG = {
  ...SITE_PROFILE,
  // Public Google Drive share links ("Anyone with the link" -> Viewer).
  profileImageUrl: 'https://drive.google.com/file/d/1RdnOYBwH5lDOGrK8SZnRtl6lNiXx4rOv/view?usp=drive_link',
  resumeUrl: 'https://drive.google.com/file/d/1zDM8-mw0bhbD0IMmu_ZN1C_FwXrUheYC/view?usp=sharing',
  formspreeEndpoint: 'https://formspree.io/f/mqpbdoep'
};
