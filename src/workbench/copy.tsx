'use client'

// Copy that works in every browser. The Clipboard API is missing in some in-app browsers (WhatsApp,
// LinkedIn, Instagram) and refused in others, and the old Copy button then did nothing at all. So:
// the Clipboard API, then the old copy command, and if both fail, the text is selected and the
// visitor is told how to copy it themselves.
import { useEffect, useRef, useState } from 'react'

/**
 * Copies `text`, returning whether it worked. `host` is where the fallback's hidden textarea goes:
 * inside an open modal dialog it must be in the dialog, because everything outside it is inert.
 */
export async function copyText(text: string, host: HTMLElement = document.body): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* refused: try the old way */ }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.setAttribute('aria-hidden', 'true')
  // 16px so iOS doesn't zoom the page when the textarea takes focus.
  ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none'
  host.append(ta)
  ta.select()
  ta.setSelectionRange(0, text.length)
  let ok = false
  try { ok = document.execCommand('copy') } catch { /* not supported */ }
  ta.remove()
  return ok
}

/** Selects an element's text, so a visitor can copy it by hand. */
function selectText(el: HTMLElement | null) {
  const sel = el && getSelection()
  if (!el || !sel) return
  const range = document.createRange()
  range.selectNodeContents(el)
  sel.removeAllRanges()
  sel.addRange(range)
}

/** How to copy by hand, for this device. */
function manualHint() {
  if (matchMedia('(pointer: coarse)').matches) return "Selected. Press and hold it to copy."
  return `Selected. Press ${/Mac/.test(navigator.userAgent) ? '⌘C' : 'Ctrl+C'} to copy.`
}

/** A line of text with a Copy button: an email address, an install command. */
export function CopyRow({ text, solid }: { text: string; solid?: boolean }) {
  const row = useRef<HTMLDivElement>(null)
  const code = useRef<HTMLElement>(null)
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [hint, setHint] = useState('')

  useEffect(() => {
    if (state !== 'copied') return
    const t = setTimeout(() => setState('idle'), 2400)
    return () => clearTimeout(t)
  }, [state])

  const copy = async () => {
    if (await copyText(text, row.current ?? undefined)) setState('copied')
    else { selectText(code.current); setHint(manualHint()); setState('manual') }
  }

  return (
    <div className="mail" ref={row}>
      <code ref={code}>{text}</code>
      <button type="button" className={`btn ${solid ? 'solid' : 'ghost'}`} onClick={copy}>
        {state === 'copied' ? 'Copied' : 'Copy'}
      </button>
      <span className="sr-only" role="status">{state === 'copied' ? 'Copied' : state === 'manual' ? hint : ''}</span>
      {state === 'manual' && <p className="mail-hint" aria-hidden="true">{hint}</p>}
    </div>
  )
}
