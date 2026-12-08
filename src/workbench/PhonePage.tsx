'use client'

// The site on a phone: one page made from the tour's own stops (stops.ts), for skimming. Phones don't get
// the board at all (Matthew, 7 Dec 2026): two people struggled with it, and on a phone the board's text
// can't be bigger than about 9px. The board lays everything out on purpose; a phone visitor skims, so here
// each chapter is a frame like the board's (its label on the edge) with its heading, one line, its apps and
// one key screen, then a row per stop showing only its headline. Tap a row to open its words and screens.
// The headlines alone tell the story. Tabs under the top bar show the chapter you're in and jump between
// them. Explore the board stays, as a picture to pinch.
//
// On computers and tablets this same page is the tour's text version: visually hidden, read by screen
// readers and crawlers (the guide panel only renders the stop you're on). Its pictures and buttons are
// hidden there, so nothing loads or takes focus; a closed row's words are still in the page.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
import gh from '@/data/github.json'
import { CASE_BOARDS } from '@/case-studies/boards'
import { fmtShort } from '@/case-studies/format'
import { CERTIFICATES, CERT_ISSUER, PATH_LINES } from '@/data/path'
import { AppRow, appStatus, statusText, type AppKey } from './apps'
import {
  FRUNT_BRIEF, FRUNT_CALLOUTS, HOW_STEPS, LIFTIO_SCREENS, LIFT_DECISION, OTHER_WORK, SIGNOFF, STUDIO, STUDIO_STORY, THREADS,
} from './content'
import { CopyRow } from './copy'
import { IconLinks, MGKIcon } from './icons'
import { IMG } from './parts'
import { FRUNT_PARTS, MGK_PARTS, type Part } from './products'
import { FRUNT_SCREENS, FRUNT_SLIDES, MGK_SCREENS } from './screens'
import { Evidence, problemOf, source, useSkills } from './Skills'
import { STEP_LABEL, featured, stepOf, testLine, type Skill } from './skills-data'
import { CHAPTERS, CV_REQUEST, LINKS, NAV_ITEMS, SKILLS_INSTALL, stops, type Cluster, type Stop } from './stops'

/** Phones: touch screens that are narrow, or short (a phone on its side). Tablets and every mouse keep the
 * tour. Keep in step with the phone block at the end of globals.css. */
export const PHONE_MQ = '(hover: none) and (pointer: coarse) and (max-width: 760px), (hover: none) and (pointer: coarse) and (max-height: 500px)'

const APPS: AppKey[] = ['frunt', 'run', 'lift']
const two = (n: number) => String(n).padStart(2, '0')

type Chapter = Exclude<Cluster, 'hero' | 'all'>

/** Each chapter's frame: the board's two-line heading, one line on what it is, and its apps. The lines are
 * the stops' own copy where one fits (frunt's first stop, the CV's MGKFitness tagline). */
const HEADS: Record<Chapter, { lines: [string, string?]; icon?: string; line?: string; apps?: AppKey[] }> = {
  frunt: { lines: ['frunt'], icon: 'frunt-icon', line: "frunt turns a restaurant's own documents into staff training and instant answers.", apps: ['frunt'] },
  mgk: { lines: ['MGK', 'Fitness'], icon: 'mgkfitness-icon', line: 'Run and Lift, two fitness apps on one account.', apps: ['run', 'lift'] },
  other: { lines: ['Other', 'Work'] },
  how: { lines: ['How I', 'Work'] },
  about: { lines: ['About', 'Me'] },
  contact: { lines: ["Let's", 'Talk'] },
}
const ORDER: Chapter[] = ['frunt', 'mgk', 'other', 'how', 'about', 'contact']
const byId = (id: string) => stops.find((s) => s.id === id)

// ---------- pictures ----------

function Phone({ src, iw, ih, alt, caption }: { src: string; iw: number; ih: number; alt: string; caption?: string }) {
  return (
    <figure className="dev iph on pp-phone">
      <div className="dv">
        <img loading="lazy" decoding="async" className="fr" src={IMG('iphone')} width={675} height={1380} alt="" />
        <div className="scr"><img loading="lazy" decoding="async" src={src} width={iw} height={ih} alt={alt} /></div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

/** Two or three phones side by side, a sideways swipe when they don't fit. */
function Phones({ items, caption, fit }: { items: { src: string; iw: number; ih: number; alt: string }[]; caption?: string; fit?: boolean }) {
  return (
    <div className="pp-media">
      <div className={`pp-phones${fit ? ' fit' : ''}`}>{items.map((p) => <Phone key={p.src} {...p} />)}</div>
      {caption && <p className="pp-cap">{caption}</p>}
    </div>
  )
}

const shot = (s: { src: string; w: number; h: number; alt: string }) => ({ src: s.src, iw: s.w, ih: s.h, alt: s.alt })

/** The manager app in its MacBook. With `tabs`, a named tab per screen under it (never on the device). */
function Laptop({ tabs, start = 0 }: { tabs?: boolean; start?: number }) {
  const [on, setOn] = useState(start)
  return (
    <div className="pp-media">
      <figure className="dev mac on pp-mac">
        <div className="dv">
          <img loading="lazy" decoding="async" className="fr" src={IMG('macbook-air')} width={1700} height={1120} alt="" />
          <div className="scr">
            {FRUNT_SLIDES.map(({ screen: s, title }, i) => (tabs || i === on) && (
              <div key={title} className={`sl${i === on ? ' is-on' : ''}`} style={{ background: '#ece5d7' }}>
                <img loading="lazy" decoding="async" src={s.src} width={s.w} height={s.h} alt={s.alt} />
              </div>
            ))}
          </div>
        </div>
      </figure>
      {tabs && (
        <div className="pp-tabs pp-only" role="group" aria-label="Manager web app screens">
          {FRUNT_SLIDES.map(({ title }, i) => (
            <button key={title} type="button" className={i === on ? 'is-on' : undefined} aria-pressed={i === on} onClick={() => setOn(i)}>{title}</button>
          ))}
        </div>
      )}
      <p className="pp-cap">Manager web app · {FRUNT_SLIDES[on].title}</p>
    </div>
  )
}

/** A numbered note above a phone screen, its leader line running down to it, as on the board. */
function Callout({ c }: { c: { n: string; title: string; text: string } }) {
  return (
    <div className="pp-call">
      <header><b>{c.n}</b><span>{c.title}</span></header>
      <p>{c.text}</p>
    </div>
  )
}

function Parts({ parts }: { parts: Part[] }) {
  return (
    <ol className="pp-parts">
      {parts.map((p, k) => (
        <li key={p.name}>
          <header><span className="ix">{two(k + 1)}</span><b>{p.name}</b><em className={`st${p.live ? ' live' : ''}`}>{p.status}</em></header>
          <p>{p.line}</p>
          <span className="tech">{p.tech}</span>
        </li>
      ))}
    </ol>
  )
}

/** The hero's contribution graph, at phone size: a year of days, a column a week. */
function Graph() {
  return (
    <a className="pp-gh" href={`https://github.com/${gh.login}`} target="_blank" rel="noopener">
      <span className="pp-gh-grid" role="img" aria-label={`${gh.total} GitHub contributions in the last year`}>
        {gh.weeks.map((w, i) => <span key={i}>{w.map((d) => <i key={d.d} className={`l${d.l}`} />)}</span>)}
      </span>
      <span className="pp-gh-cap"><b>{gh.total.toLocaleString('en-GB')}</b> contributions on GitHub in the last year <FiArrowUpRight aria-hidden="true" /></span>
    </a>
  )
}

/** The photo as a selected frame, its size measured live, as on the board. */
function Photo() {
  const fig = useRef<HTMLElement>(null)
  const [size, setSize] = useState('')
  useEffect(() => {
    const el = fig.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize(`${Math.round(el.offsetWidth)} × ${Math.round(el.offsetHeight)}`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <figure className="sel pp-photo" ref={fig}>
      <img src={IMG('headshot')} width={900} height={600} alt="Matthew Kay" fetchPriority="high" />
      <i className="hd a" /><i className="hd b" /><i className="hd c" /><i className="hd d" />
      {size && <span className="sz" aria-hidden="true">{size}</span>}
    </figure>
  )
}

// ---------- rows: a headline you tap to open ----------

/** One row: its number and headline always showing; tap it for the rest. Native <details>, so it works
 * without script, a find in the page opens it, and a closed row's words are still in the page. */
function Row({ n, title, sub, children }: { n: number; title: string; sub?: string; children: ReactNode }) {
  return (
    <details className="pp-row">
      <summary>
        <span className="pp-n">{two(n)}</span>
        <span className="pp-t"><h3>{title}</h3>{sub && <span>{sub}</span>}</span>
        <i className="pp-pm" aria-hidden="true" />
      </summary>
      <div className="pp-row-in">{children}</div>
    </details>
  )
}

/** A stop's words and what it shows, inside its row. */
function StopBody({ stop, onCase }: { stop: Stop; onCase: (slug: string) => void }) {
  return (
    <>
      {(stop.pbody ?? stop.body) && <p className="pp-body">{stop.pbody ?? stop.body}</p>}
      <Media stop={stop} onCase={onCase} />
    </>
  )
}

function Media({ stop, onCase }: { stop: Stop; onCase: (slug: string) => void }) {
  switch (stop.id) {
    case 'frunt-problem':
      return (
        <div className="pp-brief">
          <p>{FRUNT_BRIEF.story}</p>
          <span className="k">What it does</span>
          <ol>{FRUNT_BRIEF.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <p className="pp-facts">{FRUNT_BRIEF.facts}</p>
        </div>
      )
    case 'frunt-manager':
      return <Laptop tabs />
    case 'frunt-answers':
      return <div className="pp-one"><Callout c={FRUNT_CALLOUTS.ask} /><Phone {...shot(FRUNT_SCREENS.staffAsk)} /></div>
    case 'frunt-staff':
      return <div className="pp-one"><Callout c={FRUNT_CALLOUTS.training} /><Phone {...shot(FRUNT_SCREENS.staffTraining)} /></div>
    case 'frunt-system':
      return <Parts parts={FRUNT_PARTS} />
    case 'mgk-liftio':
      return <Phones items={LIFTIO_SCREENS.map((s) => ({ src: IMG(s.img), iw: s.iw, ih: s.ih, alt: s.alt }))} caption="Liftio 1.4 · React Native" />
    case 'mgk-rebuild':
      return (
        <>
          <Phones items={[shot(MGK_SCREENS.liftLog), shot(MGK_SCREENS.liftPlan)]} caption="Lift · Flutter" />
          <blockquote className="pp-note">
            <span className="k">{LIFT_DECISION.kicker}</span>
            <p>{LIFT_DECISION.text}</p>
            <p className="q">{LIFT_DECISION.quote}</p>
          </blockquote>
        </>
      )
    case 'mgk-suite':
      return <Phones items={[shot(MGK_SCREENS.runRecord), shot(MGK_SCREENS.runPlan)]} caption="Run · Flutter" />
    case 'mgk-system':
      return <Parts parts={MGK_PARTS} />
    case 'frunt-case':
    case 'mgk-case': {
      const b = CASE_BOARDS[stop.study!]
      return (
        <>
          <div className="pp-ms">
            <span className="k">How it was built · {b.milestones[0].date.slice(0, 4)}</span>
            <ol>{b.milestones.map((m) => <li key={m.date + m.label}><time dateTime={m.date}>{fmtShort(m.date)}</time><span>{m.label}</span></li>)}</ol>
          </div>
          <ol className="calls">{b.decisions.map((d) => <li key={d}>{d}</li>)}</ol>
          <div className="ctas pp-only"><button type="button" className="btn solid" onClick={() => onCase(b.slug)}>Read the case study</button></div>
          <p className="pp-text-only"><a href={`/work/${b.slug}/`}>Read the {b.name} case study</a></p>
        </>
      )
    }
    case 'about':
      return (
        <>
          <ul className="pp-threads">
            {THREADS.map((t) => <li key={t.ch}><span className="k">{t.ch}</span><b>{t.problem}</b><p>{t.answer}</p></li>)}
          </ul>
          <p className="pp-signoff">{SIGNOFF.line} <span>{SIGNOFF.more}</span></p>
        </>
      )
    case 'about-studio':
      return (
        <>
          <div className="pp-studio">
            <a className="pp-logo" href={LINKS.mgkcodes} target="_blank" rel="noopener" aria-label="MGKCodes, my software studio"><MGKIcon viewBox="75.544 0 315.5 247.2" /></a>
            <b>{STUDIO_STORY.head.join(' ')}</b>
            <p>{STUDIO_STORY.text}</p>
          </div>
          <figure className="browser pp-browser">
            <div className="bw-bar"><i /><i /><i /><span>mgkcodes.com</span></div>
            <div className="bw-scr"><img loading="lazy" decoding="async" src={IMG('site-mgkcodes-long')} width={720} height={4553} alt="mgkcodes.com, the MGKCodes website" /></div>
          </figure>
          <dl className="pp-facts-list">{STUDIO.map((f) => <div key={f.k}><dt>{f.k}</dt><dd><b>{f.b}</b> {f.p}</dd></div>)}</dl>
          <div className="ctas"><a className="btn solid" href={LINKS.mgkcodes} target="_blank" rel="noopener">Visit mgkcodes.com</a></div>
        </>
      )
    case 'about-path':
      return (
        <>
          <ol className="pp-path">
            {PATH_LINES.map((l) => (
              <li key={l.when + l.text} className={l.next ? 'next' : undefined}>
                <time>{l.next ? `Next · ${l.when}` : l.when}</time>
                {l.href ? <a href={l.href} target="_blank" rel="noopener">{l.text} <FiArrowUpRight aria-hidden="true" /></a> : <span>{l.text}</span>}
              </li>
            ))}
          </ol>
          <p className="pp-cap">{CERTIFICATES.length} {CERT_ISSUER} certificates, each linked to its PDF on GitHub</p>
        </>
      )
    default:
      return null
  }
}

// ---------- How I work: a row per step, then a row per story ----------

function StepSkills({ step, skills, tests }: { step: (typeof HOW_STEPS)[number]; skills: Skill[]; tests: ReturnType<typeof useSkills>['tests'] }) {
  const mine = skills.filter((s) => stepOf(s) === step.step)
  return (
    <>
      <span className="pp-ev">{step.ev}</span>
      {(mine.length > 0 || step.note) && (
        <ul className="pp-skills">
          {mine.map((s) => (
            <li key={s.name}>
              <b>{s.label}</b>
              <a href={source(s.name)} target="_blank" rel="noopener">{s.name} <FiArrowUpRight aria-hidden="true" /></a>
              <p>{s.summary ?? s.description}</p>
              <em className={testLine(tests, s.name) ? undefined : 'none'}>{testLine(tests, s.name) ? 'Tested' : 'Not tested yet'}</em>
            </li>
          ))}
          {step.note && <li><b>{step.note.label}</b><p>{step.note.text}</p></li>}
        </ul>
      )}
    </>
  )
}

function Story({ s, tests }: { s: Skill; tests: ReturnType<typeof useSkills>['tests'] }) {
  const problem = problemOf(s)
  const tested = testLine(tests, s.name)
  return (
    <div className="pp-story">
      <span className="k">What I built · {STEP_LABEL[stepOf(s)]}</span>
      <b>{s.label} <a href={source(s.name)} target="_blank" rel="noopener">{s.name} <FiArrowUpRight aria-hidden="true" /></a></b>
      {problem && <p>{s.summary ?? s.description}</p>}
      {s.evidence
        ? <><Evidence name={s.name} ev={s.evidence} />{s.evidence.caption && <p className="pp-text-only">Shown: {s.evidence.caption}</p>}</>
        : s.flow && <ol className="pp-flow">{s.flow.slice(0, 3).map((f, k) => <li key={k}><span>{['In', 'Does', 'Out'][k]}</span>{f}</li>)}</ol>}
      <em className={tested ? undefined : 'none'}>{tested ?? 'Not tested yet'}</em>
    </div>
  )
}

function HowRows() {
  const { skills, tests } = useSkills()
  const how = byId('how'), stories = byId('how-stories')
  return (
    <>
      <div className="pp-rows">
        {HOW_STEPS.map((st, k) => (
          <Row key={st.step} n={k + 1} title={st.title} sub={st.text}><StepSkills step={st} skills={skills} tests={tests} /></Row>
        ))}
      </div>
      {stories && (
        <div className="pp-lead-in">
          <h3 className="pp-h">{stories.title}</h3>
          {stories.body && <p className="pp-body">{stories.body}</p>}
        </div>
      )}
      <div className="pp-rows">
        {featured(skills).map((s, i) => (
          <Row key={s.name} n={i + 1} title={problemOf(s) ?? s.label}><Story s={s} tests={tests} /></Row>
        ))}
      </div>
      {how && (
        <div className="pp-install">
          <span className="k">Install my skills in Claude Code, Cursor or Codex</span>
          <CopyRow text={SKILLS_INSTALL} />
          <a href={LINKS.skills} target="_blank" rel="noopener">github.com/MattKay02/skills <FiArrowUpRight aria-hidden="true" /></a>
        </div>
      )}
    </>
  )
}

// ---------- the chapters ----------

/** The key screen a product's frame shows before any row is opened. */
function KeyVisual({ c }: { c: Chapter }) {
  if (c === 'frunt') return <Laptop start={1} />
  if (c === 'mgk') return <Phones fit items={[shot(MGK_SCREENS.runRecord), shot(MGK_SCREENS.liftLog)]} caption="Run and Lift · Flutter" />
  return null
}

function ChapterFrame({ c, onCase }: { c: Chapter; onCase: (slug: string) => void }) {
  const h = HEADS[c]
  const mine = stops.filter((s) => s.c === c)
  const lead = c === 'other' || c === 'how' || c === 'contact' ? mine[0] : undefined
  return (
    <section className={`pp-frame pp-${c}`} id={`pp-ch-${c}`} aria-labelledby={`pp-ch-${c}-t`}>
      <span className="pp-flabel">{CHAPTERS[c]}</span>
      <h2 id={`pp-ch-${c}-t`} className="pp-head">
        {h.icon && <img loading="lazy" decoding="async" src={IMG(h.icon)} width={256} height={256} alt="" />}
        <span>{h.lines[0]}</span>{h.lines[1] && <span className="o">{h.lines[1]}</span>}
      </h2>
      {h.line && <p className="pp-line">{h.line}</p>}
      {h.apps && <div className="apps">{h.apps.map((a) => <AppRow key={a} app={a} />)}</div>}
      <KeyVisual c={c} />
      {/* A chapter that is one stop leads with its words; the others are a row per stop. */}
      {lead && (
        <div className="pp-lead-in">
          <h3 className="pp-h">{lead.title}</h3>
          {lead.body && <p className="pp-body">{lead.body}</p>}
        </div>
      )}
      {c === 'other' && (
        <div className="pp-rows">
          {OTHER_WORK.map((o, k) => (
            <Row key={o.img} n={k + 1} title={o.nm} sub={o.ln}>
              {o.phone
                ? <div className="pp-one small"><Phone src={IMG(o.img)} iw={o.iw} ih={o.ih} alt={o.alt} /></div>
                : <figure className="pp-shot"><img loading="lazy" decoding="async" src={IMG(o.img)} width={o.iw} height={o.ih} alt={o.alt} /></figure>}
            </Row>
          ))}
        </div>
      )}
      {c === 'how' && <HowRows />}
      {c === 'contact' && (
        <div className="pp-contact">
          <CopyRow text={LINKS.email} />
          <IconLinks />
          <div className="ctas"><a className="btn solid" href={CV_REQUEST}>Request CV</a></div>
        </div>
      )}
      {!lead && (
        <div className="pp-rows">
          {mine.map((s, k) => <Row key={s.id} n={k + 1} title={s.title}><StopBody stop={s} onCase={onCase} /></Row>)}
        </div>
      )}
    </section>
  )
}

/** Tabs under the top bar: the chapter you're in, and a tap to jump to any of them. */
function ChapterTabs() {
  const [on, setOn] = useState<Chapter | null>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    // The current chapter is the last one whose top has passed the tabs.
    const frames = ORDER.map((c) => document.getElementById(`pp-ch-${c}`)).filter(Boolean) as HTMLElement[]
    let raf = 0
    const pick = () => {
      raf = 0
      const line = (nav.current?.getBoundingClientRect().bottom ?? 0) + 24
      let cur: Chapter | null = null
      frames.forEach((f, i) => { if (f.getBoundingClientRect().top <= line) cur = ORDER[i] })
      setOn(cur)
    }
    const onScroll = () => { raf ||= requestAnimationFrame(pick) }
    pick()
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
  // Keep the current tab in view when the row of tabs is wider than the screen.
  useEffect(() => {
    const el = on && nav.current?.querySelector<HTMLElement>(`[data-c="${on}"]`)
    const row = nav.current
    if (el && row) row.scrollTo({ left: el.offsetLeft - 20, behavior: 'smooth' })
  }, [on])
  return (
    <nav className="pp-nav pp-only" aria-label="Chapters" ref={nav}>
      {NAV_ITEMS.filter((n) => n.c !== 'hero').map((n) => (
        <a key={n.c} href={`#pp-ch-${n.c}`} data-c={n.c} className={on === n.c ? 'on' : undefined} aria-current={on === n.c ? 'true' : undefined}>{n.label}</a>
      ))}
    </nav>
  )
}

function Hero({ stop }: { stop: Stop }) {
  return (
    <section className="pp-hero" id="pp-intro" aria-label="Intro">
      <span className="pp-flabel">{stop.kicker}</span>
      <div className="pp-hero-top">
        <h1 className="pp-name">Matthew <span>Kay</span></h1>
        <Photo />
      </div>
      <p className="pp-lead">{stop.title}</p>
      <div className="apps">{APPS.map((a) => <AppRow key={a} app={a} />)}</div>
      <div className="ctas">
        <a className="btn solid" href={CV_REQUEST}>Request CV</a>
        <a className="btn ghost" href="#pp-ch-contact">Get in touch</a>
      </div>
      <Graph />
      <IconLinks />
    </section>
  )
}

export function PhonePage({ onCase, onExplore }: { onCase: (slug: string) => void; onExplore: () => void }) {
  const intro = byId('intro'), board = byId('board')
  return (
    <main className="pp" aria-label="Matthew Kay's work">
      {intro && <Hero stop={intro} />}
      <ChapterTabs />
      {board && (
        <section className="pp-explore" aria-labelledby="pp-board-t">
          <h2 id="pp-board-t">{board.title}</h2>
          <p>{board.pbody ?? board.body}</p>
          <div className="ctas pp-only"><button type="button" className="btn ghost" onClick={onExplore}>Explore the board</button></div>
        </section>
      )}
      {ORDER.map((c) => <ChapterFrame key={c} c={c} onCase={onCase} />)}
      {/* The same links as the hero, in one place, for the text version. */}
      <footer className="pp-foot">
        <p>
          <a href={CV_REQUEST}>CV on request</a> · <a href={LINKS.github}>GitHub</a> · <a href={LINKS.linkedin}>LinkedIn</a> ·{' '}
          <a href={LINKS.x}>X</a> · <a href={LINKS.mgkcodes}>MGKCodes</a> · <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
        </p>
        <ul className="pp-text-only">
          {APPS.map((key) => {
            const a = appStatus(key)
            return (
              <li key={key}>
                <a href={a.web}>{a.label}</a>: {statusText(a)}
                {a.apple && <>, <a href={a.apple}>App Store</a></>}
                {a.google && <>, <a href={a.google}>Google Play</a></>}
              </li>
            )
          })}
        </ul>
      </footer>
    </main>
  )
}
