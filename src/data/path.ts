// Matthew's path so far: where he studied, worked and built, by date. One file for the About
// board's timeline, the phone page, the text versions (/llms.txt, the JSON-LD) and the CV's education
// section, so the site and the CV can't tell different stories.
//
// Why it's on the site (Matthew, 7 Dec 2026): a recruiter reading "a BSc from 2021, unfinished"
// sees someone who gave up. The truth is a degree held up by student finance twice since he moved
// to the UK, never by choice, with work, courses and his own apps filling every year in between.
//
// It's in the site's script bundle, so only public facts go here. The CV's school line (Matric)
// stays in cv.ts, which never reaches the public site.
//
// Keep it true. Pretoria is "two years of study", never "completed two years" (he failed a module).
// OU is a registration with a start date, so it goes stale on its own: when February 2027 comes, or
// the start moves, update OU and the copy that quotes it (stops.ts, cv.ts) the same day. Once
// OU.checkBy has passed, the CV build fails (app/cv/page.tsx), and with it the daily "Private CV"
// workflow, so it can't be missed.

/** A date as precise as it's known: '2023', '2024-04' or '2024-08-06'. */
export type When = string

export interface Certificate { name: string; short: string; date: When; href: string }

const GH = 'https://github.com/MattKay02'

/** Each PDF sits in the repo of the course's own code. Renaming one there breaks its link here. */
export const CERT_ISSUER = 'IT Career Switch'
export const CERTIFICATES: Certificate[] = [
  { name: 'HTML5 & CSS3 Web Design Fundamentals with JavaScript', short: 'HTML5 & CSS3 with JavaScript', date: '2024-08-06', href: `${GH}/HTML5-and-CSS3-Practice-Code/blob/main/Certificate%20of%20Completion.pdf` },
  { name: 'Introduction to Python', short: 'Introduction to Python', date: '2024-11-28', href: `${GH}/Intro-to-Python/blob/main/Certificate%20of%20completion.pdf` },
  { name: 'JavaScript Essentials', short: 'JavaScript Essentials', date: '2025-01-16', href: `${GH}/Javascript-Essentials/blob/main/Certificate%20of%20Completion.pdf` },
]

export const PRETORIA = {
  school: 'University of Pretoria', course: 'BSc Information & Knowledge Systems', from: '2021', to: '2023',
  topics: 'computer science, front-end development, C++',
}
export const MOVED_TO_UK: When = '2023'
/** Accepted for 2024; he couldn't take the place without student finance. */
export const LSBU = { school: 'London South Bank University', year: '2024' }
/** Registered for September 2026, deferred to February 2027 for the same reason (still waiting on funding, 7 Dec 2026). */
export const OU = {
  school: 'The Open University', course: 'BSc (Hons) Computing and IT',
  deferredFrom: '2026-09', start: '2027-02', checkBy: '2027-03-01',
  credit: 'with credit transferred from Pretoria',
}
/** Full-time restaurant work while he studied the courses; where the idea for frunt came from. */
export const RESTAURANT = { role: 'Bartender', place: 'Coppa Club, Tower Bridge, London', from: '2024-04', to: '2025-12' }
/** Liftio's first commit; the company came later (MGKCodes Ltd, 16 Feb 2026). */
export const BUILDING_FROM: When = '2025-06'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** '2024-08-06' → 'Aug 2024', '2023' → '2023'. */
export const monthYear = (w: When) => (w.length >= 7 ? `${MONTHS[+w.slice(5, 7) - 1]} ${w.slice(0, 4)}` : w.slice(0, 4))
/** '2027-02' → 'February 2027'. */
export const longMonthYear = (w: When) => (w.length >= 7 ? `${LONG[+w.slice(5, 7) - 1]} ${w.slice(0, 4)}` : w.slice(0, 4))

/** The plan, in one line: what the site and the CV both say about the degree. */
export const OU_STATUS = `Registered for ${longMonthYear(OU.start)}, ${OU.credit}.`

/** The path in date order, for the phone page and the text versions (/llms.txt). `next` marks the plan. */
export const PATH_LINES: { when: string; text: string; href?: string; next?: boolean }[] = [
  { when: `${PRETORIA.from} to ${PRETORIA.to}`, text: `${PRETORIA.course} at the ${PRETORIA.school}. Two years of study (${PRETORIA.topics}).` },
  { when: MOVED_TO_UK, text: 'Moved to the UK.' },
  { when: LSBU.year, text: `A place at ${LSBU.school}, which I couldn't take up without student finance.` },
  { when: `${monthYear(RESTAURANT.from)} to ${monthYear(RESTAURANT.to)}`, text: `${RESTAURANT.role} at ${RESTAURANT.place}, where the idea for frunt came from.` },
  ...CERTIFICATES.map((c) => ({ when: monthYear(c.date), text: `${c.name}, a certificate from ${CERT_ISSUER}.`, href: c.href })),
  { when: monthYear(BUILDING_FROM), text: 'Started building my own apps, with Liftio. MGKCodes Ltd followed in February 2026.' },
  { when: longMonthYear(OU.start), text: `${OU.course} at ${OU.school}, ${OU.credit}. Registered, and deferred from ${longMonthYear(OU.deferredFrom)} while student finance is arranged.`, next: true },
]
/** One path line as a sentence, for plain text. */
export const pathLine = (l: (typeof PATH_LINES)[number]) => `${l.when}: ${l.text}`
