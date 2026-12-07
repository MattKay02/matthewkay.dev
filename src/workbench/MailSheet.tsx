'use client'

// Email that works everywhere. A mailto: link does nothing inside WhatsApp's, LinkedIn's or
// Instagram's browser, or on a phone with no mail app set up: an industry contact tapped Request CV
// from WhatsApp on Android (2 Dec 2026) and nothing happened. So every mailto: link on the page opens
// this sheet instead: the address as text with Copy, and the mail app as the second choice. The links
// stay mailto: in the HTML, so crawlers, screen readers and visitors without JavaScript still see
// where they go. Mount it once per page.
import { useEffect, useRef, useState } from 'react'
import { FiMail, FiX } from 'react-icons/fi'
import { CopyRow } from './copy'

interface Mail {
  /** The original mailto: link, subject and body included: "Open mail app" uses it as it was. */
  href: string
  to: string
  /** A CV request (the subject says CV): the sheet says how to ask for it. */
  cv: boolean
}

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
    d.querySelector<HTMLElement>('.mail button')?.focus()
  }, [mail])

  const onClosed = () => {
    document.documentElement.classList.remove('cv-open')
    setMail(null)
  }

  return (
    <dialog ref={dialog} className="ms" aria-labelledby="ms-title" onClose={onClosed}
      // A tap on the backdrop closes it (the dialog element itself is only hit outside .ms-in).
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close() }}>
      {mail && (
        <div className="ms-in">
          <div className="ms-top">
            <span className="kick">{mail.cv ? 'Request my CV' : 'Email'}</span>
            <button type="button" className="ibtn" onClick={() => dialog.current?.close()} aria-label="Close">
              <FiX aria-hidden="true" />
            </button>
          </div>
          <h2 id="ms-title">{mail.cv ? "Email me and I'll send it." : 'Email me.'}</h2>
          <p>{mail.cv ? "Put CV in the subject, and say which role it's for." : 'Copy the address, or open it in your mail app.'}</p>
          <CopyRow text={mail.to} solid />
          <div className="ctas">
            <a className="btn ghost" href={mail.href}><FiMail aria-hidden="true" /> Open mail app</a>
          </div>
        </div>
      )}
    </dialog>
  )
}
