// The tour as plain text, in the page's HTML but not shown. The guide panel only
// renders the stop you're on, so without this, screen readers and crawlers that
// don't run JavaScript would only ever get the first stop. Same words as the panel.
import { appStatus, statusText, type AppKey } from './apps'
import { FRUNT_PARTS, MGK_PARTS, type Part } from './products'
import { CV_REQUEST, LINKS, SKILLS_INSTALL, stops } from './stops'
import { CASE_BOARDS } from '@/case-studies/boards'
import { SKILLS, featured, skillText } from './skills-data'
import { PATH_LINES } from '@/data/path'

const APPS: AppKey[] = ['frunt', 'run', 'lift']

function PartList({ parts }: { parts: Part[] }) {
  return <ul>{parts.map((p) => <li key={p.name}>{p.name} ({p.status}): {p.line}</li>)}</ul>
}

export default function TourText() {
  return (
    <section className="sr-only" aria-labelledby="tour-text">
      <h2 id="tour-text">The tour, as text</h2>
      {stops.map((s, i) => (
        <article key={i}>
          <h3>{s.nav}</h3>
          <p>{s.title}</p>
          {s.body && <p>{s.body}</p>}
          {s.extra === 'heroProof' && (
            <ul>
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
          )}
          {s.layers && s.c === 'frunt' && <PartList parts={FRUNT_PARTS} />}
          {s.layers && s.c === 'mgk' && <PartList parts={MGK_PARTS} />}
          {s.extra === 'studio' && <p><a href={LINKS.mgkcodes}>Visit mgkcodes.com</a></p>}
          {s.extra === 'path' && <ul>{PATH_LINES.map((l) => <li key={l.text}>{l.href ? <a href={l.href}>{l.text}</a> : l.text}</li>)}</ul>}
          {s.extra === 'skills' && (
            <>
              <p>Install my skills: <code>{SKILLS_INSTALL}</code> (<a href={LINKS.skills}>MattKay02/skills</a>)</p>
              <ul>{SKILLS.map((k) => <li key={k.name}>{skillText(k)}</li>)}</ul>
            </>
          )}
          {s.extra === 'stories' && (
            <ol>{featured(SKILLS).map((k) => <li key={k.name}>{k.problem ?? k.why} So I wrote {k.name}: {k.summary ?? k.description}{k.evidence?.caption && ` Shown: ${k.evidence.caption}`}</li>)}</ol>
          )}
          {s.extra === 'case' && s.study && (
            <>
              <ol>{CASE_BOARDS[s.study].decisions.map((d) => <li key={d}>{d}</li>)}</ol>
              <p><a href={`/work/${s.study}/`}>Read the {CASE_BOARDS[s.study].name} case study</a></p>
            </>
          )}
        </article>
      ))}
      <p>
        <a href={CV_REQUEST}>CV on request</a> · <a href={LINKS.github}>GitHub</a> ·{' '}
        <a href={LINKS.linkedin}>LinkedIn</a> · <a href={LINKS.x}>X</a> · <a href={LINKS.mgkcodes}>MGKCodes</a> ·{' '}
        <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
      </p>
    </section>
  )
}
