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
    achievements: [
      { value: '0.3% → 76%', label: 'Remote Support unit-test coverage', detail: 'Improved across four sprints.' },
      { value: '48 hrs', label: 'Release response SLA', detail: 'Supported production triage and coordinated release fixes.' }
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
        text: 'Reduced Verizon video-call connection time by approximately 70% (2,455 ms to 738 ms), designed palm-rejection and multi-input handling in AOSP Canvas, and enhanced Native Visual Voicemail with biometric authentication and backup/restore.'
      },
      {
        label: 'SECURITY & GLOBAL DELIVERY',
        text: 'Contributed Moto Secure enhancements including Phishing Detection, Firmware Shield, and Secure Lock; conducted FOSSA license-compliance scans and collaborated with teams across the US, Brazil, and China.'
      }
    ],
    achievements: [
      { value: '70%', label: 'Faster Verizon video-call connection', detail: 'Reduced connection time from 2,455 ms to 738 ms.' },
      { value: '2M+', label: 'Fewer server requests per region', detail: 'Resolved a P0 voicemail transaction defect affecting T-Mobile.' },
      { value: '35%', label: 'Higher stylus-device engagement', detail: 'Contributed to the increase through Moto Notes Sketch-to-Image.' },
      { value: '2 recognitions', label: 'MBG Bravo Award · Hackathon runner-up', detail: 'Received the Bravo Award and placed second in Motorola’s hackathon.' }
    ],
    footnote: 'Contributions spanned Android platform engineering, AI-powered experiences, security, and global product delivery.'
  }
];
