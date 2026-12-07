// Matthew's CV, as data. This file is the single source: /cv renders it and the
// deploy prints that page to /cv.pdf, stamped with the date this file last
// changed (from git). To update the CV, edit this file and push.
//
// Rules: keep it to one A4 page (the PDF build fails if it overflows), keep
// statuses true, no em dashes, and never put a phone number here; the private
// copy gets it from the CV_PHONE environment variable (npm run cv:private).
import { LINKS } from '@/workbench/stops'
import { liveOn } from '@/workbench/apps'
import { CERTIFICATES, CERT_ISSUER, LSBU, OU, OU_STATUS, PRETORIA, RESTAURANT, monthYear, longMonthYear } from './path'

const runLive = liveOn('run')
const fruntStores = liveOn('frunt')

export interface CvLink { label: string; href: string }
export interface CvProduct { name: string; tagline: string; link?: CvLink; bullets: string[] }
export interface CvRole { role: string; org: string; dates: string; note?: string; products?: CvProduct[] }
export interface CvItem { name: string; line: string; dates?: string; link?: CvLink; links?: CvLink[] }

export const cv = {
  name: 'Matthew Kay',
  /** The role being applied for (LinkedIn keeps "Founder of MGKCodes"). Swap to "Software Developer" for general junior developer roles. */
  headline: 'Product Engineer',
  location: 'London, UK',
  email: LINKS.email,
  links: [
    { label: 'github.com/MattKay02', href: LINKS.github },
    { label: 'linkedin.com/in/matthew-kay-', href: LINKS.linkedin },
    { label: 'matthewkay.dev', href: 'https://matthewkay.dev' },
  ] as CvLink[],

  profile:
    "Founder of MGKCodes, my own software studio, where I design, build and ship complete products: frunt, a live SaaS for restaurant teams that grew out of my years working in busy restaurants, and MGKFitness, two Flutter fitness apps. Two years of study towards a BSc, which I'm finishing with the Open University, and an AI-assisted workflow I build my own tools for. Looking for a junior role in a strong product team.",

  skills: [
    { group: 'Languages', items: 'TypeScript, JavaScript, Dart, Python, SQL, HTML / CSS (C++, academic)' },
    { group: 'Frontend & mobile', items: 'React, Next.js, Flutter, React Native / Expo, Tailwind CSS' },
    { group: 'Backend & data', items: 'Node.js, Supabase (Postgres, RLS, Edge Functions), Cloudflare Workers / D1, pgvector, Inngest' },
    { group: 'Payments & ops', items: 'Stripe, RevenueCat, PostHog, Sentry, Vercel, Codemagic, EAS Build, GitHub Actions' },
    { group: 'AI engineering', items: 'RAG with cited sources, Claude API, OpenRouter, MCP servers, Claude Code and agentic workflows' },
    { group: 'Testing', items: 'Playwright (end to end), Vitest' },
  ],

  experience: [
    {
      role: 'Founder & Software Developer',
      org: 'MGKCodes, my own software studio',
      dates: '2026 – Present',
      products: [
        {
          name: 'frunt',
          tagline: 'staff training and compliance for restaurants',
          link: { label: 'frunthospitality.com', href: 'https://frunthospitality.com' },
          bullets: [
            "Turns a restaurant's own documents into staff training and answers that name their source. Live, with a paying customer.",
            `Built it end to end: a Next.js and Supabase manager app with Stripe billing, retrieval over pgvector, and a Flutter staff app${fruntStores ? ` on ${fruntStores}` : ''}.`,
            'Allergen facts come from the database and a plain-code check, never from the model, so an AI answer can\'t invent one.',
            'A code-marked test of the answers runs behind every model change. Its first run found a safety gap, fixed that day.',
            "An admin console that checks AI spend against providers' bills and flags jobs that run green but send nothing.",
          ],
        },
        {
          name: 'MGKFitness',
          tagline: 'Run and Lift, two fitness apps on one account',
          link: { label: 'mgkfitness.mgkcodes.com', href: 'https://mgkfitness.mgkcodes.com' },
          bullets: [
            "Rebuilt my first App Store app, Liftio (React Native), as Lift in Flutter, shipped as an update on Liftio's own listing.",
            `Run: a running tracker with an AI coach on Supabase Edge Functions. Both apps share one account, backend and design system, with releases run from Claude Code and Codemagic.${runLive ? ` Run is live on ${runLive}.` : ''}`,
          ],
        },
        {
          name: 'Social desk',
          tagline: 'posts and replies for 10 accounts across my brands',
          bullets: [
            'A Cloudflare Worker (TypeScript, D1, R2, cron) that publishes the posts I approve, retry-safe and read back after each send. Claude drafts them, and learns from the ones I reject.',
          ],
        },
      ],
    },
  ] as CvRole[],

  projects: [
    { name: 'skills', line: 'open-source Claude Code skills I build for my own workflow: Playwright UI walkthroughs, Lighthouse audits, emulator checks, CI builds.', link: { label: 'github.com/MattKay02/skills', href: LINKS.skills } },
    { name: 'My portfolio', line: 'a Next.js site with a scroll-driven camera, live GitHub and skills data, and this CV generated from it.' },
  ] as CvItem[],

  work: [
    { name: 'Bartender (part-time) · Red Cross, Reigate', line: 'Also designed and built the pub\'s website.', dates: 'Dec 2025 – Present' },
    { name: `${RESTAURANT.role} · ${RESTAURANT.place}`, line: 'High-volume restaurant and cocktail bar (200+ covers), and where the idea for frunt came from.', dates: `${monthYear(RESTAURANT.from)} – ${monthYear(RESTAURANT.to)}` },
  ] as CvItem[],

  // From src/data/path.ts, as the site's About timeline is: the degree as a plan student finance held up, not a loose end.
  education: [
    { name: `${OU.course} · ${OU.school}`, line: `${OU_STATUS} Deferred from ${longMonthYear(OU.deferredFrom)} while student finance is arranged, as my ${LSBU.year} place at ${LSBU.school} was.`, dates: monthYear(OU.start) },
    { name: `${PRETORIA.course} · ${PRETORIA.school}`, line: `Two years of study (${PRETORIA.topics}) before moving to the UK.`, dates: `${PRETORIA.from} – ${PRETORIA.to}` },
    { name: `Certificates · ${CERT_ISSUER}`, line: '', links: CERTIFICATES.map((c) => ({ label: `${c.short} (${monthYear(c.date)})`, href: c.href })), dates: `${monthYear(CERTIFICATES[0].date)} – ${monthYear(CERTIFICATES.at(-1)!.date)}` },
    { name: 'Matric · De La Salle Holy Cross College, Johannesburg', line: 'Mathematics, Physical Sciences, Accounting, Information Technology.', dates: '2020' },
  ] as CvItem[],
}
