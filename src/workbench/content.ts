// The board's own words and pictures that aren't stops, parts or screens: frunt's brief and callouts,
// the decision note under Lift, Other work, About's threads and studio facts, and How I work's steps.
// The board (Board.tsx) and the phone page (PhonePage.tsx) both read them, so the two never drift.
// No 'use client', so server code can read it too.
import type { HowStep } from './Skills'

export const FRUNT_BRIEF = {
  problem: "Restaurants have their rules written down. Staff don't read them.",
  story: 'I saw it working behind a bar: training was a compliance module that ticked a box, and finding an answer meant flipping through spec sheets or asking a manager again.',
  steps: [
    'A manager uploads the documents the restaurant already has.',
    'frunt turns them into short courses on staff phones.',
    'Staff ask in plain words; every answer names the document it came from.',
  ],
  facts: 'For independent restaurants · built and run solo · live since June 2026',
}

/** The numbered notes above frunt's two staff-app screens. */
export const FRUNT_CALLOUTS = {
  ask: { n: '01', title: 'Ask', text: 'Staff ask in plain words, in the app or on WhatsApp. Every answer lists the documents it came from, so a manager can check it.' },
  training: { n: '02', title: 'Training', text: "Short courses built from the restaurant's own documents, not a generic module. Each one finished is recorded, with the date it's due again." },
}

/** The decision record quoted under Lift. */
export const LIFT_DECISION = {
  kicker: 'Decision 0001 · accepted 17 Aug 2026',
  text: 'Liftio is replaced, not relaunched.',
  quote: '"Retiring a live record to avoid an untidy string is paying a real cost for a cosmetic one."',
}

/** Liftio 1.4 is retired, so its screens stay saved here (public/work). */
export const LIFTIO_SCREENS = [
  { img: 'liftio-home', iw: 560, ih: 1212, alt: 'Liftio 1.4 home screen' },
  { img: 'liftio-tracking', iw: 560, ih: 1212, alt: 'Liftio 1.4 workout tracking' },
  { img: 'liftio-detail', iw: 560, ih: 1212, alt: 'Liftio 1.4 exercise detail with a progress chart' },
]

export interface OtherShot { img: string; iw: number; ih: number; alt: string; nm: string; ln: string; phone?: boolean }
export const OTHER_WORK: OtherShot[] = [
  { img: 'ledger', iw: 1000, ih: 621, alt: 'Ledger finance dashboard', nm: 'Ledger · web app', ln: 'Business finance dashboard with AI transaction entry.' },
  { img: 'msa', iw: 1000, ih: 625, alt: 'MSA architecture portfolio', nm: 'MSA · client site', ln: 'Portfolio for an architecture student.' },
  { img: 'redcross', iw: 1000, ih: 625, alt: 'Red Cross Reigate pub site', nm: 'Red Cross · client site', ln: 'Landing page for a pub in Reigate.' },
  { img: 'youtube', iw: 1000, ih: 474, alt: 'YouTube clone home feed', nm: 'YouTube clone · practice', ln: 'Full-stack video platform with auth.' },
  { img: 'netflix', iw: 800, ih: 500, alt: 'Netflix clone home', nm: 'Netflix clone · practice', ln: 'State management, layer by layer.' },
  { img: 'footy', iw: 400, ih: 831, alt: 'FootyScores app, live Premier League scores', nm: 'FootyScores', ln: 'Live scores, React Native + Node.', phone: true },
]

/** The close of the tour: each chapter told as the problem that started it. */
export const THREADS = [
  { ch: '01 · frunt', problem: "Restaurants write their rules down. Staff don't read them.", answer: 'I saw it working the floor, so I built frunt.' },
  { ch: '02 · MGKFitness', problem: 'My running apps cost about £25 a month, and felt like games.', answer: 'So I built Run, and rebuilt my gym app as Lift.' },
  { ch: '04 · How I work', problem: 'AI writes code fast, and it can be confidently wrong.', answer: 'So I built checks for it. Each one is a skill, tested and public.' },
]
export const SIGNOFF = { line: 'I love building things.', more: 'I enjoyed making every part of this site too.' }

/** The business behind the software. Each part can be checked in public: Companies House, the store
 * listings and the products' own legal pages. Facts that don't go stale only: no store statuses here. */
export const STUDIO_STORY = {
  head: ['An idea in 2023.', 'A company in 2026.'],
  text: 'I registered MGKCodes Ltd on 16 February 2026. Liftio, my first App Store app, came out on 5 March. frunt and MGKFitness followed, each one a product of the company.',
}
export const STUDIO = [
  { k: 'Company', b: 'MGKCodes Ltd', p: 'Registered in England and Wales, no. 17035502.' },
  { k: 'Stores', b: 'Its own listings', p: 'The seller on the App Store and the developer on Google Play.' },
  { k: 'Billing', b: 'Its own payments', p: 'Stripe for frunt, the app stores for Run and Lift.' },
  { k: 'Legal', b: 'Its own policies', p: "Named in every product's privacy policy, and in frunt's terms." },
]

export const HOW_STEPS: HowStep[] = [
  { step: 'plan', n: '01', title: 'Plan', text: "Every screen laid out on one board, each with what it's for.", ev: 'e.g. Lift screen board, v11' },
  { step: 'decide', n: '02', title: 'Decide', text: 'Big calls written down with the reasoning, so they can be checked.', ev: 'e.g. Decision 0001',
    note: { label: 'Decision records', text: 'What I chose, the obvious alternative, what it costs, and what would change my mind.' } },
  { step: 'build', n: '03', title: 'Build', text: 'AI does the typing. My own skills library sets how it works.', ev: 'e.g. github.com/MattKay02/skills' },
  { step: 'check', n: '04', title: 'Check', text: 'Screens checked by eye, design reviews, a build check on every PR, and most of my skills.', ev: 'e.g. 19 findings, 30 Sept review' },
  { step: 'ship', n: '05', title: 'Ship', text: 'Store submissions with a written record of what went out.', ev: 'e.g. Run 1.0, 2 Oct 2026' },
]
