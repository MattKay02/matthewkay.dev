'use client'

// Email that works everywhere. A mailto: link does nothing inside WhatsApp's, LinkedIn's or
// Instagram's browser, or on a phone with no mail app set up: an industry contact tapped Request CV
// from WhatsApp on Android (2 Dec 2026) and nothing happened. So every mailto: link on the page opens
// this sheet instead: a short form that sends from the page (workers/cv-request gets it and emails
// Matthew, with the CV attached for a CV request), then the address with Copy and the mail app as
// the way round it. The links stay mailto: in the HTML, so crawlers, screen readers and visitors
// without JavaScript still see where they go. Mount it once per page.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FiAlertCircle, FiMail, FiX } from 'react-icons/fi'
import { CopyRow } from './copy'
import { FORM_URL, TURNSTILE_SITE_KEY } from './contact'

interface Mail {
  /** The original mailto: link, subject and body included: "Open mail app" uses it as it was. */
  href: string
  to: string
  /** A CV request (the subject says CV): the sheet asks for the role, and the note carries the CV. */
  cv: boolean
}

interface Sent { name: string; email: string }

function readMailto(href: string): Mail | null {
  try {
    const url = new URL(href)
    const to = decodeURIComponent(url.pathname)
    if (!to) return null
    return { href, to, cv: /\bcv\b/i.test(url.searchParams.get('subject') ?? '') }
  } catch {
    return null
  }
}

export function MailSheet() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [mail, setMail] = useState<Mail | null>(null)
  const [sent, setSent] = useState<Sent | null>(null)
  const form = !!TURNSTILE_SITE_KEY

  // One listener for the whole page, so every email link is covered, including ones added later.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="mailto:"]')
      if (!a || a.closest('.ms')) return // the sheet's own "Open mail app" goes straight through
      const m = readMailto(a.href)
      if (!m) return
      e.preventDefault()
      setMail(m)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  useEffect(() => {
    const d = dialog.current
    if (!mail || !d || d.open) return
    d.showModal()
    // Locks the page and the tour's keys while the sheet is open, as the other viewers do.
    document.documentElement.classList.add('cv-open')
    // With a mouse, straight into the form. On a touch screen that would throw the keyboard up over
    // the sheet before it's been read, so the dialog's own first focus (Close) stands.
    if (!form) d.querySelector<HTMLElement>('.mail button')?.focus()
    else if (matchMedia('(pointer: fine)').matches) d.querySelector<HTMLElement>('input')?.focus()
  }, [mail, form])

  // A phone's keyboard covers the bottom of the screen without resizing the page, so the sheet
  // lifts by however much of it is hidden (--kb).
  useEffect(() => {
    const d = dialog.current
    const vv = window.visualViewport
    if (!mail || !d || !vv) return
    const fit = () => d.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`)
    fit()
    vv.addEventListener('resize', fit)
    vv.addEventListener('scroll', fit)
    return () => {
      vv.removeEventListener('resize', fit)
      vv.removeEventListener('scroll', fit)
      d.style.removeProperty('--kb')
    }
  }, [mail])

  const close = () => dialog.current?.close()
  const onClosed = () => {
    document.documentElement.classList.remove('cv-open')
    setMail(null)
    setSent(null)
  }

  return (
    <dialog ref={dialog} className="ms" aria-labelledby="ms-title" onClose={onClosed}
      // A tap on the backdrop closes it (the dialog element itself is only hit outside .ms-in).
      onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      {mail && (
        <div className="ms-in">
          <div className="ms-top">
            <span className="kick">{mail.cv ? 'Request my CV' : 'Email'}</span>
            <button type="button" className="ibtn" onClick={close} aria-label="Close">
              <FiX aria-hidden="true" />
            </button>
          </div>
          {sent ? (
            <>
              <h2 id="ms-title" tabIndex={-1}>Thanks, {sent.name.split(' ')[0]}.</h2>
              <p role="status">{mail.cv ? `I'll send it to ${sent.email}.` : `I'll reply to ${sent.email}.`}</p>
              <div className="ctas"><button type="button" className="btn solid" onClick={close}>Done</button></div>
            </>
          ) : form ? (
            <>
              <h2 id="ms-title">{mail.cv ? 'Where should I send it?' : 'Send me a message.'}</h2>
              <p>{mail.cv ? "I send each one myself, so tell me which role it's for." : 'It comes straight to me, and I reply by email.'}</p>
              <SheetForm cv={mail.cv} onSent={(s) => { setSent(s); requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>('#ms-title')?.focus()) }} />
              <div className="ms-direct">
                <div className="ms-or">
                  <span>Or email me directly</span>
                  <a href={mail.href}><FiMail aria-hidden="true" /> Open mail app</a>
                </div>
                <CopyRow text={mail.to} />
              </div>
            </>
          ) : (
            <>
              <h2 id="ms-title">{mail.cv ? "Email me and I'll send it." : 'Email me.'}</h2>
              <p>{mail.cv ? "Put CV in the subject, and say which role it's for." : 'Copy the address, or open it in your mail app.'}</p>
              <CopyRow text={mail.to} solid />
              <div className="ctas">
                <a className="btn ghost" href={mail.href}><FiMail aria-hidden="true" /> Open mail app</a>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}

// ---- The form, and Turnstile (Cloudflare's bot check) -------------------------------------------

interface Turnstile {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global { interface Window { turnstile?: Turnstile } }

let loading: Promise<Turnstile> | null = null
/** Turnstile's script, loaded the first time the sheet opens: no third-party script on the page before that. */
function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')))
    s.onerror = () => { loading = null; s.remove(); reject(new Error('turnstile')) }
    document.head.append(s)
  })
  return loading
}

/** Errors Turnstile won't recover from by retrying: a wrong key or site, a wrong clock. */
const fatal = (code: unknown) => /^(1101|1102|2001|4000)/.test(String(code))

function SheetForm({ cv, onSent }: { cv: boolean; onSent: (s: Sent) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const token = useRef('')
  const broken = useRef(false)
  const waiter = useRef<((t: string) => void) | null>(null)
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle')

  // The check runs as the form opens (invisible unless Cloudflare wants a click), so a token is
  // usually ready by the time the visitor presses Send.
  useEffect(() => {
    let gone = false
    loadTurnstile().then((ts) => {
      if (gone || !box.current) return
      widget.current = ts.render(box.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action: 'contact',
        appearance: 'interaction-only',
        size: 'flexible',
        theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
        // Its box takes room only while Cloudflare is asking for a click.
        'before-interactive-callback': () => box.current?.classList.add('on'),
        'after-interactive-callback': () => box.current?.classList.remove('on'),
        callback: (t: string) => { token.current = t; waiter.current?.(t) },
        'expired-callback': () => { token.current = '' },
        'error-callback': (code: unknown) => {
          token.current = ''
          if (fatal(code)) { broken.current = true; waiter.current?.('') }
          return true // handled: the form says it didn't send and offers the address
        },
      })
    }).catch(() => { broken.current = true; waiter.current?.('') })
    return () => {
      gone = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = null
    }
  }, [])

  /** The current token, or one as soon as Turnstile has it (it may be asking for a click). */
  const getToken = () => token.current ? Promise.resolve(token.current)
    : broken.current ? Promise.resolve('')
    : new Promise<string>((resolve) => {
      const t = setTimeout(() => resolve(''), 20_000)
      waiter.current = (v) => { clearTimeout(t); resolve(v) }
    })

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    setState('sending')
    const t = await getToken()
    waiter.current = null
    if (!t) { setState('failed'); return }
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 20_000)
    try {
      // URL-encoded, so the browser sends it straight away, without asking the worker first (CORS preflight).
      const body = new URLSearchParams({
        kind: cv ? 'cv' : 'message', name, email, message: String(data.get('message') ?? ''), page: location.pathname, token: t,
      })
      const r = await fetch(FORM_URL, { method: 'POST', body, signal: abort.signal })
      const res = await r.json().catch(() => null)
      if (!r.ok || res?.ok !== true) throw new Error(res?.error ?? String(r.status))
      onSent({ name, email })
    } catch {
      setState('failed')
    } finally {
      clearTimeout(timer)
      // A token works once: get a fresh one for another try.
      token.current = ''
      if (widget.current) window.turnstile?.reset(widget.current)
    }
  }

  const sending = state === 'sending'
  return (
    <form className="ms-form" onSubmit={send} aria-busy={sending}>
      <label>
        <span>Name</span>
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} />
      </label>
      {cv ? (
        <label>
          <span>Which role is it for? <em>Optional</em></span>
          <input name="message" maxLength={200} autoComplete="organization-title" />
        </label>
      ) : (
        <label>
          <span>Message</span>
          <textarea name="message" rows={3} maxLength={4000} required />
        </label>
      )}
      <div className="ms-check" ref={box} />
      {state === 'failed' && (
        <p className="ms-err" role="alert"><FiAlertCircle aria-hidden="true" /> That didn&rsquo;t send. Try again, or email me directly below.</p>
      )}
      <div className="ctas">
        <button type="submit" className="btn solid" disabled={sending}>{sending ? 'Sending…' : cv ? 'Send request' : 'Send message'}</button>
      </div>
      <p className="ms-small">I use these details only to reply to you.</p>
    </form>
  )
}
