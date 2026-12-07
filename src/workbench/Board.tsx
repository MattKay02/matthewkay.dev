// The board: every cluster laid out in board pixels. Columns in the hero follow
// a 12-column grid (column 103, gutter 24, starting at x 130).
import type { CSSProperties, ReactNode } from 'react'
import gh from '@/data/github.json'
import { FiMail } from 'react-icons/fi'
import { FaGithub, IconLinks, MGKIcon } from './icons'
import {
  Brief, Browser, Callout, Frame, IMG, IPhone, MacBook, Note, Shot, SlotBox, Tile, Title,
} from './parts'
import { Pipeline, Stories, type HowStep } from './Skills'
import { CV_REQUEST, LINKS, SHOW_SLOTS, type Cluster } from './stops'
import { AppRow } from './apps'
import { FRUNT_PARTS, FRUNT_SITE_FOCUS, FRUNT_SITE_Y, MGK_PARTS, type Part } from './products'
import { FRUNT_SCREENS, MGK_SCREENS, phone, slide } from './screens'
import { SHOW_FRUNT, SHOW_MGK } from '@/case-studies/flags'
import { CASE_BOARDS, type CaseBoard } from '@/case-studies/boards'
import { fmtShort } from '@/case-studies/format'
import {
  BUILDING_FROM, CERTIFICATES, CERT_ISSUER, LSBU, MOVED_TO_UK, OU, OU_STATUS, PRETORIA, RESTAURANT, monthYear, type When,
} from '@/data/path'

const d = (delay: string) => ({ '--d': delay }) as CSSProperties

function Parts({ c, prefix, parts, x0, y0 }: { c: Cluster; prefix: string; parts: Part[]; x0: number; y0: number }) {
  return (
    <>
      {parts.map((p, k) => (
        <Tile key={p.name} id={`${prefix}${k + 1}`} c={c} ix={String(k + 1).padStart(2, '0')} name={p.name} status={p.status}
          live={p.live} line={p.line} tech={p.tech} focus={p.focus}
          x={x0 + (k % 3) * 600} y={y0 + Math.floor(k / 3) * 220} w={570} h={200} />
      ))}
    </>
  )
}

// ---------- hero: the GitHub contribution graph, on the grid ----------
const CELL = 23, PITCH = 28
const fmtDay = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

function GitHubGraph() {
  const months: { x: number; label: string }[] = []
  let last = -1
  gh.weeks.forEach((w, i) => {
    const m = new Date(w[0].d + 'T00:00:00Z').getUTCMonth()
    if (m !== last) {
      months.push({ x: i * PITCH, label: new Date(w[0].d + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) })
      last = m
    }
  })
  if (months.length > 1 && months[1].x - months[0].x < PITCH * 3) months.shift()
  return (
    <div className="gh hx" data-c="hero" style={{ left: 130, top: 690, width: 1500, ...d('.4s') }}>
      <div className="gh-head">
        <a href={`https://github.com/${gh.login}`} target="_blank" rel="noopener"><FaGithub aria-hidden="true" /> <b>{gh.total.toLocaleString('en-GB')}</b> contributions in the last year</a>
        <span className="gh-legend" aria-hidden="true">Less <i className="l0" /><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /> More</span>
      </div>
      <div className="gh-months" aria-hidden="true">{months.map((m) => <span key={m.x} style={{ left: m.x }}>{m.label}</span>)}</div>
      <div className="gh-grid" role="img" aria-label={`${gh.total} GitHub contributions in the last year`}>
        {gh.weeks.map((w, i) => (
          <div className="gh-wk" key={i} style={{ width: CELL }}>
            {w.map((day) => <i key={day.d} className={`l${day.l}`} title={`${day.c} contribution${day.c === 1 ? '' : 's'} · ${fmtDay(day.d)}`} />)}
          </div>
        ))}
      </div>
    </div>
  )
}

function Hero() {
  return (
    <>
      <div className="cols hx" data-c="hero" aria-hidden="true" style={{ left: 130, top: 130, width: 1500, height: 970, ...d('0s') }} />
      <div className="guide hx" data-c="hero" id="gCap" aria-hidden="true" style={{ left: 100, top: 230, width: 1560, ...d('.15s') }}><span>Cap height</span></div>
      <div className="guide hx" data-c="hero" id="gBase" aria-hidden="true" style={{ left: 100, top: 380, width: 1560, ...d('.15s') }}><span>Baseline</span></div>
      <div className="measure hx" data-c="hero" id="measure" aria-hidden="true" style={{ left: 130, top: 150, width: 967, ...d('.25s') }}><span id="measureLbl">967</span></div>
      <h1 className="ttl hx lift" data-c="hero" id="heroName" style={{ left: 130, top: 190, fontSize: 250, zIndex: 2, ...d('.1s') }}>Matthew<span className="bl" /><span className="sr-only"> Kay</span></h1>
      <div className="ttl o xl hx" data-c="hero" style={{ left: 511, top: 410, fontSize: 300, zIndex: 2, ...d('.2s') }}>Kay</div>
      <div className="measure hx" data-c="hero" id="gGap" aria-hidden="true" style={{ left: 1097, top: 300, width: 176, ...d('.35s') }}><span id="gGapLbl">176</span></div>
      <figure className="sel hx" data-c="hero" id="heroPhoto" style={{ left: 1273, top: 230, width: 357, height: 446, ...d('.3s') }}>
        <img src={IMG('headshot')} width={900} height={600} alt="Matthew Kay" />
        <i className="hd a" /><i className="hd b" /><i className="hd c" /><i className="hd d" />
        <span className="sz">357 × 446</span>
      </figure>
      <GitHubGraph />
      <div className="hero-links hx" data-c="hero" style={{ left: 130, top: 990, ...d('.55s') }}><IconLinks size="lg" /></div>
      <a className="hcv hx" data-c="hero" href={CV_REQUEST} style={{ left: 1273, top: 990, ...d('.6s') }}>Request CV<FiMail aria-hidden="true" /></a>
      <div className="mcursor" data-c="hero" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M4 2.5 L20 11.2 L12.6 13.1 L9.2 20.8 Z" /></svg><span>Matthew</span>
      </div>
    </>
  )
}

// ---------- a case study's "how it was built", on a dated ruler ----------
// Each marker sits at its real date, so the pace shows (frunt: the May–June
// build, the summer away, the second wave; MGKFitness: the August build, the
// October launch). Markers too close to share a row step up a level.
const TL_INSET = 30, TL_AXIS = 940, TL_LEVEL = 32
const day = (iso: string) => Date.parse(iso + 'T00:00:00Z')

function BuildTimeline({ board, c, x, y }: { board: CaseBoard; c: Cluster; x: number; y: number }) {
  const ms = board.milestones
  const first = new Date(day(ms[0].date))
  const last = new Date(day(ms[ms.length - 1].date))
  const start = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)
  const end = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 2, 1)
  const xAt = (t: number) => TL_INSET + ((t - start) / (end - start)) * TL_AXIS

  const months: { x: number; label: string }[] = []
  for (let m = new Date(start); m.getTime() <= end; m.setUTCMonth(m.getUTCMonth() + 1)) {
    months.push({ x: xAt(m.getTime()), label: m.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) })
  }
  const lastX: number[] = []
  const marks = ms.map((m) => {
    const x = xAt(day(m.date))
    let level = 0
    while (lastX[level] !== undefined && x - lastX[level] < 32) level++
    lastX[level] = x
    return { x, level }
  })

  return (
    <div className="tl" data-c={c} style={{ left: x, top: y, width: 1000, height: 456 }}>
      <div className="tl-head"><b>How it was built</b><span>Dates from {board.history} · {first.getUTCFullYear()}</span></div>
      <div className="tl-axis" aria-hidden="true">
        <i className="tl-line" />
        {months.map((m) => <span key={m.x} className="tl-month" style={{ left: m.x }}>{m.label}</span>)}
        {marks.map((mk, i) => (
          <b key={i} className="tl-mk" style={{ left: mk.x, bottom: 44 + mk.level * TL_LEVEL, '--stem': `${8 + mk.level * TL_LEVEL}px` } as CSSProperties}>{i + 1}</b>
        ))}
      </div>
      <ol className="tl-list">
        {ms.map((m, i) => (
          <li key={m.date + m.label}><b>{String(i + 1).padStart(2, '0')}</b><time dateTime={m.date}>{fmtShort(m.date)}</time><span>{m.label}</span></li>
        ))}
      </ol>
    </div>
  )
}

function Frunt() {
  return (
    <>
      <Title c="frunt" x={1760} y={0} size={600} bg style={{ textTransform: 'none', letterSpacing: '-.04em' }}>frunt</Title>
      <Brief c="frunt" x={1790} y={250} w={450}
        problem="Restaurants have their rules written down. Staff don't read them."
        story="I saw it working behind a bar: training was a compliance module that ticked a box, and finding an answer meant flipping through spec sheets or asking a manager again."
        steps={[
          'A manager uploads the documents the restaurant already has.',
          'frunt turns them into short courses on staff phones.',
          'Staff ask in plain words; every answer names the document it came from.',
        ]}
        facts="For independent restaurants · built and run solo · live since June 2026" />
      <Browser c="frunt" x={1790} y={FRUNT_SITE_Y} w={450} url="https://frunthospitality.com/" img="site-frunt-long" iw={720} ih={3700}
        alt="frunthospitality.com, the frunt website" caption="Website · hover to scroll" long focus={FRUNT_SITE_FOCUS} />
      <MacBook c="frunt" id="frunt-a" label="Manager web app" x={2250} y={430} w={1400} slides={[
        { ...slide(FRUNT_SCREENS.home), bg: '#ece5d7', title: 'Home' },
        { ...slide(FRUNT_SCREENS.ask), bg: '#ece5d7', title: 'Answers',
          // The redline is measured on the saved screenshot, so a new capture drops it.
          overlay: FRUNT_SCREENS.ask.fromFeed ? undefined : <><div className="redline" style={{ left: '28.5%', top: '58.7%', width: '22.2%', height: '7.7%' }} /><div className="tag" style={{ left: '28.5%', top: '68%' }}>↑ Every answer cites its source</div></> },
        { ...slide(FRUNT_SCREENS.documents), bg: '#ece5d7', title: 'Documents' },
        { ...slide(FRUNT_SCREENS.training), bg: '#ece5d7', title: 'Training' },
      ]} />
      <Callout c="frunt" n="01" title="Ask" x={3720} y={400} w={332} h={240}>
        Staff ask in plain words, in the app or on WhatsApp. Every answer lists the documents it came from, so a manager can check it.
      </Callout>
      <Callout c="frunt" n="02" title="Training" x={4090} y={400} w={332} h={240}>
        Short courses built from the restaurant&apos;s own documents, not a generic module. Each one finished is recorded, with the date it&apos;s due again.
      </Callout>
      <IPhone c="frunt" x={3720} y={673} w={332} {...phone(FRUNT_SCREENS.staffAsk)} />
      <IPhone c="frunt" x={4090} y={673} w={332} {...phone(FRUNT_SCREENS.staffTraining)} />
      <Parts c="frunt" prefix="ft" parts={FRUNT_PARTS} x0={1790} y0={1480} />
      {SHOW_SLOTS && !SHOW_FRUNT && <SlotBox c="frunt" x={3620} y={1480} w={1000} h={200} title="Case study" />}
      {SHOW_SLOTS && !SHOW_FRUNT && <SlotBox c="frunt" x={3620} y={1700} w={1000} h={200} title="What I learnt" />}
      {SHOW_FRUNT && <BuildTimeline board={CASE_BOARDS.frunt} c="frunt" x={3620} y={1480} />}
      <img loading="lazy" decoding="async" className="brand-mark" data-c="frunt" src={IMG('frunt-icon')} width={256} height={256} alt="frunt" style={{ left: 1790, top: 110, width: 110, height: 110 }} />
      <AppRow app="frunt" web={false} c="frunt" className="release" style={{ left: 3720, top: 1372 }} />
    </>
  )
}

function MgkFitness() {
  return (
    <>
      <Title c="mgk" x={1760} y={2100} size={220}>MGK</Title>
      <Title c="mgk" x={2130} y={2225} size={330} outline xl>Fitness</Title>
      <IPhone c="mgk" x={1780} y={2590} w={260} img="liftio-home" iw={560} ih={1212} alt="Liftio 1.4 home screen" caption="Liftio 1.4 · React Native" />
      <IPhone c="mgk" x={2060} y={2650} w={260} img="liftio-tracking" iw={560} ih={1212} alt="Liftio 1.4 workout tracking" />
      <IPhone c="mgk" x={2340} y={2590} w={260} img="liftio-detail" iw={560} ih={1212} alt="Liftio 1.4 exercise detail with a progress chart" />
      <IPhone c="mgk" x={2820} y={2590} w={260} {...phone(MGK_SCREENS.liftLog)} caption="Lift · Flutter" />
      <IPhone c="mgk" x={3100} y={2650} w={260} {...phone(MGK_SCREENS.liftPlan)} />
      <IPhone c="mgk" x={3600} y={2590} w={260} {...phone(MGK_SCREENS.runRecord)} caption="Run · Flutter" />
      <IPhone c="mgk" x={3880} y={2650} w={260} {...phone(MGK_SCREENS.runPlan)} />
      <Note c="mgk" x={2820} y={3305} w={780} kicker="Decision 0001 · accepted 17 Aug 2026"
        quote={'"Retiring a live record to avoid an untidy string is paying a real cost for a cosmetic one."'}>
        Liftio is replaced, not relaunched.
      </Note>
      {SHOW_SLOTS && !SHOW_MGK && <SlotBox c="mgk" x={3650} y={3290} w={470} h={200} title="Case study" />}
      {SHOW_SLOTS && !SHOW_MGK && <SlotBox c="mgk" x={4150} y={3290} w={470} h={200} title="What I learnt" />}
      {SHOW_MGK && <BuildTimeline board={CASE_BOARDS.mgkfitness} c="mgk" x={3620} y={3310} />}
      <img loading="lazy" decoding="async" className="brand-mark" data-c="mgk" src={IMG('mgkfitness-icon')} width={256} height={256} alt="MGKFitness" style={{ left: 2250, top: 2105, width: 110, height: 110 }} />
      <AppRow app="lift" web={false} c="mgk" className="release" style={{ left: 2820, top: 3200 }} />
      <AppRow app="run" web={false} c="mgk" className="release" style={{ left: 3600, top: 3215 }} />
      <Browser c="mgk" x={3880} y={2105} w={620} url="https://mgkfitness.mgkcodes.com/" img="site-mgkfitness" iw={1280} ih={800}
        alt="mgkfitness.mgkcodes.com, the MGKFitness website" caption="Website" focus="3860,2080,660,470" />
      <Parts c="mgk" prefix="mt" parts={MGK_PARTS} x0={1790} y0={3560} />
    </>
  )
}

function OtherWork() {
  return (
    <>
      <Title c="other" x={120} y={1370} size={170}>Other</Title>
      <Title c="other" x={420} y={1480} size={260} outline>Work</Title>
      <Shot c="other" x={130} y={1770} w={470} img="ledger" iw={1000} ih={621} alt="Ledger finance dashboard" nm="Ledger · web app" ln="Business finance dashboard with AI transaction entry." />
      <Shot c="other" x={645} y={1770} w={470} img="msa" iw={1000} ih={625} alt="MSA architecture portfolio" nm="MSA · client site" ln="Portfolio for an architecture student." />
      <Shot c="other" x={1160} y={1770} w={470} img="redcross" iw={1000} ih={625} alt="Red Cross Reigate pub site" nm="Red Cross · client site" ln="Landing page for a pub in Reigate." />
      <Shot c="other" x={130} y={2240} w={470} img="youtube" iw={1000} ih={474} alt="YouTube clone home feed" nm="YouTube clone · practice" ln="Full-stack video platform with auth." />
      <Shot c="other" x={645} y={2240} w={470} img="netflix" iw={800} ih={500} alt="Netflix clone home" nm="Netflix clone · practice" ln="State management, layer by layer." />
      <IPhone c="other" x={1160} y={2240} w={144} img="footy" iw={400} ih={831} alt="FootyScores app, live Premier League scores"
        below={{ nm: 'FootyScores', ln: 'Live scores, React Native + Node.' }} />
    </>
  )
}

/** The close of the tour: each chapter told as the problem that started it. */
const THREADS = [
  { ch: '01 · frunt', problem: "Restaurants write their rules down. Staff don't read them.", answer: 'I saw it working the floor, so I built frunt.' },
  { ch: '02 · MGKFitness', problem: 'My running apps cost about £25 a month, and felt like games.', answer: 'So I built Run, and rebuilt my gym app as Lift.' },
  { ch: '04 · How I work', problem: 'AI writes code fast, and it can be confidently wrong.', answer: 'So I built checks for it. Each one is a skill, tested and public.' },
]

/** The business behind the software. Each part can be checked in public: Companies House, the store
 * listings and the products' own legal pages. Facts that don't go stale only: no store statuses here. */
const STUDIO = [
  { k: 'Company', b: 'MGKCodes Ltd', p: 'Registered in England and Wales, no. 17035502.' },
  { k: 'Stores', b: 'Its own listings', p: 'The seller on the App Store and the developer on Google Play.' },
  { k: 'Billing', b: 'Its own payments', p: 'Stripe for frunt, the app stores for Run and Lift.' },
  { k: 'Legal', b: 'Its own policies', p: "Named in every product's privacy policy, and in frunt's terms." },
]
/** Where the studio's row starts, under the sign-off; its site is seven columns wide, the story five. */
const STUDIO_Y = 3890

function About() {
  return (
    <>
      <Title c="about" x={120} y={2915} size={170}>About</Title>
      <Title c="about" x={600} y={3010} size={260} outline>Me</Title>
      {THREADS.map((t, k) => (
        <div key={t.ch} className="thread" data-c="about" style={{ left: 130 + k * 508, top: 3280, width: 484 }}>
          <span className="k">{t.ch}</span>
          <b>{t.problem}</b>
          <p>{t.answer}</p>
        </div>
      ))}
      {/* The sign-off: why any of it gets built. */}
      <p className="signoff" data-c="about" style={{ left: 130, top: 3640, width: 1500 }}>
        I love building things. <span>I enjoyed making every part of this site too.</span>
      </p>
      {/* The studio it all ships from: its logo (in ink, so it reads in both themes) and story, its live
          site, then what's set up, on the same columns as the hero. */}
      <a className="studio" data-c="about" href={LINKS.mgkcodes} target="_blank" rel="noopener" aria-label="MGKCodes, my software studio" style={{ left: 130, top: STUDIO_Y, width: 285 }}>
        {/* Cropped to the artwork (the mark has empty space on its left), so the M sits on the column. */}
        <MGKIcon viewBox="75.544 0 315.5 247.2" />
      </a>
      <div className="thread studio-story" data-c="about" style={{ left: 130, top: STUDIO_Y + 260, width: 611, height: 321 }}>
        <b>An idea in 2023.<br />A company in 2026.</b>
        <p>I registered MGKCodes Ltd on 16 February 2026. Liftio, my first App Store app, came out on 5 March. frunt and MGKFitness followed, each one a product of the company.</p>
      </div>
      <Browser c="about" x={765} y={STUDIO_Y} w={865} url="https://mgkcodes.com/" img="site-mgkcodes-long" iw={720} ih={4553}
        alt="mgkcodes.com, the MGKCodes website" caption="Website · hover to scroll" long focus={`745,${STUDIO_Y - 50},905,651`} />
      {STUDIO.map((f, k) => (
        <div key={f.k} className="thread studio-fact" data-c="about" style={{ left: 130 + k * 381, top: STUDIO_Y + 640, width: 357 }}>
          <span className="k">{f.k}</span>
          <b>{f.b}</b>
          <p>{f.p}</p>
        </div>
      ))}
    </>
  )
}

// ---------- About: my path, year by year (src/data/path.ts) ----------
/** Where the path starts, under the studio's row. */
export const PATH_Y = 4900
const PTH_LANE = 190, PTH_W = 1500 - PTH_LANE, PTH_FROM = 2021, PTH_YEARS = 7
/** A date as a year with its fraction. A bare year is its middle as a point, or its start as an edge. */
function yearAt(w: When, edge: 'mid' | 'start' | 'end' = 'mid') {
  const y = +w.slice(0, 4)
  if (w.length === 4) return y + (edge === 'mid' ? 0.5 : 0)
  const m = +w.slice(5, 7) - 1
  if (w.length === 7) return y + (m + (edge === 'start' ? 0 : edge === 'end' ? 1 : 0.5)) / 12
  return y + m / 12 + (+w.slice(8, 10) - 1) / 365
}
const pthX = (yr: number) => PTH_LANE + ((yr - PTH_FROM) / PTH_YEARS) * PTH_W
/** "Now" is the day the build last read GitHub, so the page and its hydration agree. */
const NOW = gh.weeks.at(-1)?.at(-1)?.d ?? '2026-12-01'
const PTH_LANES = ['Study', 'Courses', 'Work', 'Building'] as const
/** The year row's height, each lane's, and where a lane's bars sit (its label sits above them). */
const PTH_TOP = 50, PTH_ROW = 104, PTH_BAR = 70

function Path() {
  const lane = (k: (typeof PTH_LANES)[number]) => PTH_TOP + PTH_LANES.indexOf(k) * PTH_ROW
  const bar = (k: (typeof PTH_LANES)[number], from: number, to: number) => ({ left: pthX(from), top: lane(k) + PTH_BAR, width: pthX(to) - pthX(from) })
  const at = (k: (typeof PTH_LANES)[number], yr: number) => ({ left: pthX(yr), top: lane(k) })
  const bottom = PTH_TOP + PTH_LANES.length * PTH_ROW
  const now = yearAt(NOW)
  const ou = yearAt(OU.start, 'start')
  return (
    <>
      <div className="pth" data-c="about" style={{ left: 130, top: PATH_Y, width: 1500 }}>
        <div className="pth-head">
          <b>My path, year by year.</b>
          <span className="pth-key" aria-hidden="true"><span><i className="pth-ring" /> Couldn&rsquo;t start: no student finance</span><span><i className="pth-plan" /> Registered</span></span>
        </div>
        <div className="pth-chart" role="img" aria-label={`${PRETORIA.school}, ${PRETORIA.from} to ${PRETORIA.to}. Moved to the UK in ${MOVED_TO_UK}. A place at ${LSBU.school} in ${LSBU.year}, and ${OU.school} from ${monthYear(OU.deferredFrom)}: neither could start without student finance. ${CERTIFICATES.length} ${CERT_ISSUER} certificates, ${monthYear(CERTIFICATES[0].date)} to ${monthYear(CERTIFICATES.at(-1)!.date)}. ${RESTAURANT.role} at ${RESTAURANT.place}, ${monthYear(RESTAURANT.from)} to ${monthYear(RESTAURANT.to)}. Building my own apps since ${monthYear(BUILDING_FROM)}. ${OU_STATUS}`}
          style={{ height: bottom + 48 }}>
          {Array.from({ length: PTH_YEARS }, (_, k) => (
            <span key={k} className="pth-year" style={{ left: pthX(PTH_FROM + k + 0.5) }}>{PTH_FROM + k}</span>
          ))}
          {Array.from({ length: PTH_YEARS + 1 }, (_, k) => (
            <i key={k} className="pth-grid" style={{ left: pthX(PTH_FROM + k), top: PTH_TOP, height: bottom - PTH_TOP }} />
          ))}
          {PTH_LANES.map((k) => <b key={k} className="pth-lane" style={{ top: lane(k), height: PTH_ROW }}>{k}</b>)}

          {/* Study: two years in Pretoria, two places that student finance held up, then the plan. */}
          <i className="pth-bar" style={bar('Study', yearAt(PRETORIA.from, 'start'), yearAt(PRETORIA.to, 'start'))} />
          <span className="pth-lbl" style={at('Study', yearAt(PRETORIA.from, 'start'))}>University of Pretoria</span>
          <i className="pth-ring" style={{ ...at('Study', yearAt(LSBU.year)), top: lane('Study') + PTH_BAR - 4 }} />
          <span className="pth-lbl mid" style={at('Study', yearAt(LSBU.year))}>London South Bank</span>
          <i className="pth-ring" style={{ ...at('Study', yearAt(OU.deferredFrom)), top: lane('Study') + PTH_BAR - 4 }} />
          <i className="pth-plan" style={{ ...bar('Study', ou, PTH_FROM + PTH_YEARS), width: pthX(PTH_FROM + PTH_YEARS) - pthX(ou) - 14 }} />
          {/* Its label ends at the deferred start, so "Now" falls between that and the place he's registered for. */}
          <span className="pth-lbl end" style={{ ...at('Study', yearAt(OU.deferredFrom)), marginLeft: 10 }}>Open University</span>

          {/* Courses: a dot per certificate (the cards below link to each). */}
          {CERTIFICATES.map((c) => <i key={c.date} className="pth-dot" style={{ left: pthX(yearAt(c.date)), top: lane('Courses') + PTH_BAR - 2 }} />)}
          <span className="pth-lbl" style={at('Courses', yearAt(CERTIFICATES[0].date) - 0.04)}>{CERTIFICATES.length} certificates</span>

          {/* Work: full time in a London restaurant, where frunt's idea came from. */}
          <i className="pth-bar" style={bar('Work', yearAt(RESTAURANT.from, 'start'), yearAt(RESTAURANT.to, 'end'))} />
          <span className="pth-lbl" style={at('Work', yearAt(RESTAURANT.from, 'start'))}>{RESTAURANT.role}, {RESTAURANT.place.split(',')[0]}</span>

          {/* Building: Liftio from its first commit, then the company, to today. */}
          <i className="pth-bar open" style={bar('Building', yearAt(BUILDING_FROM, 'start'), now)} />
          <span className="pth-lbl" style={at('Building', yearAt(BUILDING_FROM, 'start'))}>Liftio, MGKCodes</span>

          <i className="pth-ev" style={{ left: pthX(yearAt(MOVED_TO_UK)), top: PTH_TOP, height: bottom - PTH_TOP }}><span>Moved to the UK</span></i>
          <i className="pth-ev now" style={{ left: pthX(now), top: PTH_TOP, height: bottom - PTH_TOP }}><span>Now</span></i>
        </div>
      </div>
      {/* The certificates, each linked to its PDF, then what's next. */}
      {CERTIFICATES.map((c, k) => (
        <a key={c.date} className="thread studio-fact pth-card" data-c="about" href={c.href} target="_blank" rel="noopener"
          style={{ left: 130 + k * 381, top: PATH_Y + 700, width: 357 }}>
          <span className="k">Certificate · {monthYear(c.date)}</span>
          <b>{c.short}</b>
          <p>From {CERT_ISSUER}. <span className="pth-go">See it on GitHub <span aria-hidden="true">↗</span></span></p>
        </a>
      ))}
      <div className="thread studio-fact pth-card" data-c="about" style={{ left: 130 + 3 * 381, top: PATH_Y + 700, width: 357 }}>
        <span className="k">Next · {monthYear(OU.start)}</span>
        <b>{OU.course}</b>
        <p>{OU.school}, {OU.credit}.</p>
      </div>
    </>
  )
}

/** How I work, in two columns sized for the camera: a 1440px screen reads about 1,400 board px
 * across, so the frame's full width is never readable at once. Left, the five steps down the page
 * with every skill under its step; right, three skills told as the problem that made them. */
export const HOW = {
  left: 1790, right: 3230, w: 1380, pipeY: 4480,
  story: { y: 4250, h: 480, gap: 30 },
}

const HOW_STEPS: HowStep[] = [
  { step: 'plan', n: '01', title: 'Plan', text: "Every screen laid out on one board, each with what it's for.", ev: 'e.g. Lift screen board, v11' },
  { step: 'decide', n: '02', title: 'Decide', text: 'Big calls written down with the reasoning, so they can be checked.', ev: 'e.g. Decision 0001',
    note: { label: 'Decision records', text: 'What I chose, the obvious alternative, what it costs, and what would change my mind.' } },
  { step: 'build', n: '03', title: 'Build', text: 'AI does the typing. My own skills library sets how it works.', ev: 'e.g. github.com/MattKay02/skills' },
  { step: 'check', n: '04', title: 'Check', text: 'Screens checked by eye, design reviews, a build check on every PR, and most of my skills.', ev: 'e.g. 19 findings, 30 Sept review' },
  { step: 'ship', n: '05', title: 'Ship', text: 'Store submissions with a written record of what went out.', ev: 'e.g. Run 1.0, 2 Oct 2026' },
]

function HowIWork() {
  return (
    <>
      <Title c="how" x={1760} y={4185} size={150}>How I</Title>
      <Title c="how" x={2290} y={4250} size={230} outline>Work</Title>
      <Pipeline steps={HOW_STEPS} x={HOW.left} y={HOW.pipeY} w={HOW.w} />
      <Stories x={HOW.right} y={HOW.story.y} w={HOW.w} h={HOW.story.h} gap={HOW.story.gap} />
    </>
  )
}

/** Contact mirrors the hero: links on the left, Request CV in the photo's column. The CV is emailed on request, never published. */
/** The last frame, under About (its frame label needs 160 board px clear above it). */
export const CONTACT_Y = 6120

function Contact() {
  return (
    <>
      <Title c="contact" x={120} y={CONTACT_Y + 35} size={200}>Let&apos;s</Title>
      <Title c="contact" x={470} y={CONTACT_Y + 130} size={320} outline xl>Talk</Title>
      <div className="contactline" data-c="contact" style={{ left: 130, top: CONTACT_Y + 440 }}>{LINKS.email}</div>
      <div className="hero-links" data-c="contact" style={{ left: 130, top: CONTACT_Y + 520 }}><IconLinks size="lg" /></div>
      <a className="hcv" data-c="contact" href={CV_REQUEST} style={{ left: 1273, top: CONTACT_Y + 520 }}>Request CV<FiMail aria-hidden="true" /></a>
    </>
  )
}

/** A drawing on the board in board coordinates, sized to just the area it covers ([x, y, w, h]).
 * Never make one the size of the board: the wires sit above the hero's intro animation, so Safari
 * gives each its own GPU layer, and a board-sized one is enough to crash an iPhone. */
function Wire({ box: [x, y, w, h], children }: { box: [number, number, number, number]; children: ReactNode }) {
  return (
    <svg className="wire" width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} style={{ left: x, top: y }} aria-hidden="true">
      {children}
    </svg>
  )
}

/** Arrows between the MGKFitness phones: Liftio → Lift, and Lift ↔ Run (one account; neither app reads the other's training yet). */
function MgkWires() {
  return (
    <Wire box={[2590, 2820, 1030, 600]}>
      <defs>
        <marker id="ah" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={9} markerHeight={9} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" />
        </marker>
      </defs>
      <g data-c="mgk">
        <line x1={2614} y1={2880} x2={2802} y2={2880} strokeWidth={3} markerEnd="url(#ah)" />
        <text x={2620} y={2862}>Rebuilt</text>
        <polyline className="mute" points="2695,2896 2695,3390 2814,3390" fill="none" strokeWidth={2} strokeDasharray="8 8" />
        <line x1={3376} y1={2920} x2={3584} y2={2920} strokeWidth={3} markerStart="url(#ah)" markerEnd="url(#ah)" />
        <text x={3386} y={2902}>One</text>
        <text x={3386} y={2952}>account</text>
      </g>
    </Wire>
  )
}

export default function Board() {
  return (
    <>
      <Frame c="hero" x={100} y={120} w={1560} h={1000} label="00 · Hero" />
      <Frame c="frunt" x={1740} y={30} w={2920} h={1910} label="01 · frunt · main project" />
      <Frame c="other" x={100} y={1320} w={1560} h={1440} label="03 · Other work" />
      <Frame c="mgk" x={1740} y={2070} w={2920} h={1940} label="02 · MGKFitness" />
      <Frame c="about" x={100} y={2880} w={1560} h={3080} label="05 · About" />
      <Frame c="how" x={1740} y={4140} w={2920} h={2080} label="04 · How I work" />
      <Frame c="contact" x={100} y={CONTACT_Y} w={1560} h={640} label="06 · Contact" />
      <Hero />
      <Frunt />
      <MgkFitness />
      <MgkWires />
      <OtherWork />
      <About />
      <Path />
      <HowIWork />
      <Contact />
    </>
  )
}
