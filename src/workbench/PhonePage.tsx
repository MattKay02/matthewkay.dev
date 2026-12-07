'use client'

// The site on a phone: one plain page you scroll, made from the tour's own stops (stops.ts), in the same
// Paper design. Phones don't get the board at all (Matthew, 7 Dec 2026): two people struggled with it, and
// on a phone the board's text can't be bigger than about 9px, so the only readable words were the guide
// card's. Here every stop is a section with its words at phone size and its screens big enough to see.
// Explore the board stays, as a picture to pinch.
//
// On computers and tablets this same page is the tour's text version: visually hidden, read by screen
// readers and crawlers (the guide panel only renders the stop you're on). Its pictures and buttons are
// hidden there, so nothing loads or takes focus.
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
import { STEP_LABEL, featured, stepOf, testLine } from './skills-data'
import { CHAPTERS, CV_REQUEST, LINKS, SKILLS_INSTALL, stops, type Cluster, type Stop } from './stops'

/** Phones: touch screens that are narrow, or short (a phone on its side). Tablets and every mouse keep the
 * tour. Keep in step with the phone block at the end of globals.css. */
export const PHONE_MQ = '(hover: none) and (pointer: coarse) and (max-width: 760px), (hover: none) and (pointer: coarse) and (max-height: 500px)'

const APPS: AppKey[] = ['frunt', 'run', 'lift']

/** Each chapter opens with the board's two-line heading: a solid line, then an offset grey one. */
const HEADS: Partial<Record<Cluster, { lines: [string, string?]; icon?: string }>> = {
  frunt: { lines: ['frunt'], icon: 'frunt-icon' },
  mgk: { lines: ['MGK', 'Fitness'], icon: 'mgkfitness-icon' },
  other: { lines: ['Other', 'Work'] },
  how: { lines: ['How I', 'Work'] },
  about: { lines: ['About', 'Me'] },
  contact: { lines: ["Let's", 'Talk'] },
}

/** "frunt: the manager app" → "The manager app"; a stop that is the whole chapter has none. */
const subhead = (nav: string) => {
  const i = nav.indexOf(': ')
  return i < 0 ? null : nav[i + 2].toUpperCase() + nav.slice(i + 3)
}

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
function Phones({ items, caption }: { items: { src: string; iw: number; ih: number; alt: string }[]; caption: string }) {
  return (
    <div className="pp-media">
      <div className="pp-phones">{items.map((p) => <Phone key={p.src} {...p} />)}</div>
      <p className="pp-cap">{caption}</p>
    </div>
  )
}

const shot = (s: { src: string; w: number; h: number; alt: string }) => ({ src: s.src, iw: s.w, ih: s.h, alt: s.alt })

/** The manager app in its MacBook, with a named tab per screen under it (never on the device). */
function Laptop() {
  const [on, setOn] = useState(0)
  return (
    <div className="pp-media pp-wide">
      <figure className="dev mac on pp-mac">
        <div className="dv">
          <img loading="lazy" decoding="async" className="fr" src={IMG('macbook-air')} width={1700} height={1120} alt="" />
          <div className="scr">
            {FRUNT_SLIDES.map(({ screen: s, title }, i) => (
              <div key={title} className={`sl${i === on ? ' is-on' : ''}`} style={{ background: '#ece5d7' }}>
                <img loading="lazy" decoding="async" src={s.src} width={s.w} height={s.h} alt={s.alt} />
              </div>
            ))}
          </div>
        </div>
      </figure>
      <div className="pp-tabs pp-only" role="group" aria-label="Manager web app screens">
        {FRUNT_SLIDES.map(({ title }, i) => (
          <button key={title} type="button" className={i === on ? 'is-on' : undefined} aria-pressed={i === on} onClick={() => setOn(i)}>{title}</button>
        ))}
      </div>
      <p className="pp-cap">Manager web app · {FRUNT_SLIDES[on].title}</p>
    </div>
  )
}

/** A numbered note above a phone screen, as on the board. */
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
          <header><span className="ix">{String(k + 1).padStart(2, '0')}</span><b>{p.name}</b><em className={`st${p.live ? ' live' : ''}`}>{p.status}</em></header>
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

// ---------- what each stop shows under its words ----------

function Media({ stop, onCase }: { stop: Stop; onCase: (slug: string) => void }) {
  const { skills, tests } = useSkills()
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
      return <Laptop />
    case 'frunt-answers':
      return <div className="pp-one"><Callout c={FRUNT_CALLOUTS.ask} /><Phone {...shot(FRUNT_SCREENS.staffAsk)} /></div>
    case 'frunt-staff':
      return (
        <>
          <div className="pp-one"><Callout c={FRUNT_CALLOUTS.training} /><Phone {...shot(FRUNT_SCREENS.staffTraining)} /></div>
          <div className="apps"><AppRow app="frunt" /></div>
        </>
      )
    case 'frunt-system':
      return <><Parts parts={FRUNT_PARTS} /><div className="apps"><AppRow app="frunt" /></div></>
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
      return (
        <>
          <Phones items={[shot(MGK_SCREENS.runRecord), shot(MGK_SCREENS.runPlan)]} caption="Run · Flutter" />
          <div className="apps"><AppRow app="run" /><AppRow app="lift" /></div>
        </>
      )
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
    case 'other':
      return (
        <ul className="pp-shots">
          {OTHER_WORK.map((o) => (
            <li key={o.img}>
              {o.phone
                ? <div className="pp-one small"><Phone src={IMG(o.img)} iw={o.iw} ih={o.ih} alt={o.alt} /></div>
                : <figure className="pp-shot"><img loading="lazy" decoding="async" src={IMG(o.img)} width={o.iw} height={o.ih} alt={o.alt} /></figure>}
              <b>{o.nm}</b>
              <span>{o.ln}</span>
            </li>
          ))}
        </ul>
      )
    case 'how':
      return (
        <>
          <ol className="pp-steps">
            {HOW_STEPS.map((st) => {
              const mine = skills.filter((s) => stepOf(s) === st.step)
              return (
                <li key={st.step}>
                  <header><b>{st.n}</b><h4>{st.title}</h4></header>
                  <p>{st.text}</p>
                  <span className="pp-ev">{st.ev}</span>
                  {(mine.length > 0 || st.note) && (
                    <ul className="pp-skills">
                      {mine.map((s) => (
                        <li key={s.name}>
                          <b>{s.label}</b>
                          <a href={source(s.name)} target="_blank" rel="noopener">{s.name} <FiArrowUpRight aria-hidden="true" /></a>
                          <p>{s.summary ?? s.description}</p>
                          <em className={testLine(tests, s.name) ? undefined : 'none'}>{testLine(tests, s.name) ? 'Tested' : 'Not tested yet'}</em>
                        </li>
                      ))}
                      {st.note && <li><b>{st.note.label}</b><p>{st.note.text}</p></li>}
                    </ul>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="pp-install">
            <span className="k">Install them in Claude Code, Cursor or Codex</span>
            <CopyRow text={SKILLS_INSTALL} />
            <a href={LINKS.skills} target="_blank" rel="noopener">github.com/MattKay02/skills <FiArrowUpRight aria-hidden="true" /></a>
          </div>
        </>
      )
    case 'how-stories':
      return (
        <ol className="pp-stories">
          {featured(skills).map((s, i) => {
            const problem = problemOf(s)
            const tested = testLine(tests, s.name)
            return (
              <li key={s.name}>
                <span className="k">{String(i + 1).padStart(2, '0')} · The problem</span>
                <p className="pp-prob">{problem ?? s.summary ?? s.description}</p>
                <span className="k">What I built · {STEP_LABEL[stepOf(s)]}</span>
                <b>{s.label} <a href={source(s.name)} target="_blank" rel="noopener">{s.name} <FiArrowUpRight aria-hidden="true" /></a></b>
                {problem && <p>{s.summary ?? s.description}</p>}
                {s.evidence
                  ? <><Evidence name={s.name} ev={s.evidence} />{s.evidence.caption && <p className="pp-text-only">Shown: {s.evidence.caption}</p>}</>
                  : s.flow && <ol className="pp-flow">{s.flow.slice(0, 3).map((f, k) => <li key={k}><span>{['In', 'Does', 'Out'][k]}</span>{f}</li>)}</ol>}
                <em className={tested ? undefined : 'none'}>{tested ?? 'Not tested yet'}</em>
              </li>
            )
          })}
        </ol>
      )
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
    case 'contact':
      return (
        <div className="pp-contact">
          <CopyRow text={LINKS.email} />
          <IconLinks />
          <div className="ctas"><a className="btn solid" href={CV_REQUEST}>Request CV</a></div>
        </div>
      )
    default:
      return null
  }
}

// ---------- the page ----------

function Hero({ stop }: { stop: Stop }) {
  return (
    <section className="pp-hero" id="pp-intro" aria-label="Intro">
      <Photo />
      <h1 className="pp-name">Matthew <span>Kay</span></h1>
      <p className="pp-lead">{stop.title}</p>
      <div className="apps"><AppRow app="frunt" /><AppRow app="run" /><AppRow app="lift" /></div>
      <div className="ctas">
        <a className="btn solid" href={CV_REQUEST}>Request CV</a>
        <a className="btn ghost" href="#pp-ch-contact">Get in touch</a>
      </div>
      <Graph />
      <IconLinks />
    </section>
  )
}

/** One stop: where it sits in its chapter, its words, then what it shows. */
function Section({ stop, onCase, onExplore }: { stop: Stop; onCase: (slug: string) => void; onExplore: () => void }) {
  const sub = subhead(stop.nav)
  // Under a chapter's h2 a stop is an h3; the whole-board card sits before any chapter, so it's an h2.
  const H = HEADS[stop.c] ? 'h3' : 'h2'
  return (
    <section className={`pp-sec pp-${stop.c}`} id={`pp-${stop.id}`} aria-labelledby={`pp-${stop.id}-t`}>
      {sub && <span className="pp-sub">{sub}</span>}
      <H id={`pp-${stop.id}-t`}>{stop.title}</H>
      {(stop.pbody ?? stop.body) && <p className="pp-body">{stop.pbody ?? stop.body}</p>}
      {stop.c === 'all' && <div className="ctas pp-only"><button type="button" className="btn solid" onClick={onExplore}>Explore the board</button></div>}
      <Media stop={stop} onCase={onCase} />
    </section>
  )
}

export function PhonePage({ onCase, onExplore }: { onCase: (slug: string) => void; onExplore: () => void }) {
  const out: ReactNode[] = []
  let chapter: Cluster | null = null
  stops.forEach((s) => {
    if (s.c === 'hero') { out.push(<Hero key={s.id} stop={s} />); return }
    if (s.c !== chapter && HEADS[s.c]) {
      const h = HEADS[s.c]!
      out.push(
        <header key={`ch-${s.c}`} className="pp-ch" id={`pp-ch-${s.c}`}>
          <span className="pp-kick">{CHAPTERS[s.c]}</span>
          <h2>
            {h.icon && <img loading="lazy" decoding="async" src={IMG(h.icon)} width={256} height={256} alt="" />}
            <span>{h.lines[0]}</span>{h.lines[1] && <span className="o">{h.lines[1]}</span>}
          </h2>
        </header>,
      )
    }
    chapter = s.c
    out.push(<Section key={s.id} stop={s} onCase={onCase} onExplore={onExplore} />)
  })
  return (
    <main className="pp" aria-label="Matthew Kay's work">
      {out}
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
