// The form in the site's email sheet. A mailto: link does nothing inside WhatsApp's or
// LinkedIn's browser, so the sheet can send a message from the page instead: it posts
// here, and Matthew gets an email from hello@ with Reply-To set to the visitor. For a CV
// request the note carries the private CV, as an emailed request's does. As with email,
// nothing is ever sent to the person asking: Matthew answers them himself.
//
// Gated by Turnstile (checked here, never in the browser) and a per-address rate limit.
import { CV_KEY } from './cv.js'

const ACTION = 'contact'
const MAX_BODY = 16 * 1024
const MAX_MESSAGE = 4000

const list = (s) => new Set((s ?? '').split(',').map((x) => x.trim()).filter(Boolean))
/** One line of plain text: no line breaks or control characters (it goes into headers). */
const line = (s, max) => String(s ?? '').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
const text = (s, max) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]+/gu, '').trim().slice(0, max)
const EMAIL = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[^\s@<>()",;:\\]{2,}$/

const day = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/London' })

function reply(status, body, origin) {
  const headers = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin' }
  if (origin) headers['access-control-allow-origin'] = origin
  return new Response(JSON.stringify(body), { status, headers })
}

/** What the visitor sent, cleaned, or why it can't be sent. */
export function readForm(params) {
  const kind = params.get('kind') === 'cv' ? 'cv' : 'message'
  const name = line(params.get('name'), 100)
  const email = line(params.get('email'), 254)
  const message = text(params.get('message'), MAX_MESSAGE)
  const page = line(params.get('page'), 100)
  if (!name) return { error: 'name' }
  if (!EMAIL.test(email)) return { error: 'email' }
  if (kind === 'message' && !message) return { error: 'message' }
  return { kind, name, email, message, page: page.startsWith('/') ? page : '' }
}

/** Turnstile's verdict on the token, fail closed. */
export async function verify(token, ip, env) {
  const hostnames = list(env.TURNSTILE_HOSTNAMES)
  if (typeof token !== 'string' || !token || token.length > 2048 || !hostnames.size || !env.TURNSTILE_SECRET) return false
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, ...(ip ? { remoteip: ip } : {}) }),
    })
    if (!r.ok) return false
    const result = await r.json()
    // Turnstile's public test keys return no action. Only `wrangler dev` sets ALLOW_TEST_KEYS
    // (in .dev.vars); a real secret never gives a test-key result.
    const test = env.ALLOW_TEST_KEYS === 'true' && result.metadata?.result_with_testing_key === true
    return result.success === true && (result.action === ACTION || test) && hostnames.has(result.hostname)
  } catch {
    return false
  }
}

/** The email to Matthew: who wrote, what they said, the CV if they asked for it, and how to answer. */
export async function formNote(form, env) {
  const who = `${form.name} (${form.email})`
  const where = `the form on matthewkay.dev${form.page && form.page !== '/' ? ` (${form.page})` : ''}`
  const lines = []
  let attachments = []
  if (form.kind === 'cv') {
    const { value: cv, metadata } = await env.CV.getWithMetadata(CV_KEY, 'arrayBuffer')
    const built = metadata?.built ? ` ${day(new Date(metadata.built))}` : ''
    lines.push(
      `${who} asked for your CV, using ${where}.`,
      '',
      form.message ? `The role, in their words:\n\n${form.message}` : 'They didn’t say which role.',
      '',
      cv
        ? `The latest CV is attached, built${built}.`
        : 'The CV is NOT attached: there is no copy in KV. Run the "Private CV" workflow on GitHub (Actions), or npm run cv:private.',
    )
    if (cv) attachments = [{ content: cv, filename: CV_KEY, type: 'application/pdf', disposition: 'attachment' }]
  } else {
    lines.push(`${who} wrote to you, using ${where}:`, '', form.message)
  }
  lines.push('', `To answer, reply to this email: it goes to ${form.email}. Send it from hello@matthewkay.dev.`)
  return {
    from: { email: env.SEND_FROM, name: 'matthewkay.dev' },
    to: env.FORWARD_TO,
    replyTo: { email: form.email, name: form.name },
    subject: form.kind === 'cv' ? `CV request from ${form.name}` : `Message from ${form.name}`,
    text: lines.join('\n'),
    attachments,
  }
}

/** POST / from the site: { kind, name, email, message, page, token } as a URL-encoded form. */
export async function handleForm(request, env) {
  const origin = request.headers.get('origin') ?? ''
  const allowed = list(env.ALLOWED_ORIGINS).has(origin) ? origin : ''
  const url = new URL(request.url)
  if (url.pathname !== '/') return reply(404, { error: 'not-found' }, allowed)
  if (request.method === 'OPTIONS' && allowed) {
    return new Response(null, {
      status: 204,
      headers: { 'access-control-allow-origin': allowed, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'Origin' },
    })
  }
  if (request.method !== 'POST') return reply(405, { error: 'method' }, allowed)
  if (!allowed) return reply(403, { error: 'origin' }, '')

  const ip = request.headers.get('cf-connecting-ip') ?? ''
  if (env.LIMIT) {
    const { success } = await env.LIMIT.limit({ key: ip || 'unknown' })
    if (!success) return reply(429, { error: 'busy' }, allowed)
  }

  const size = Number(request.headers.get('content-length') ?? 0)
  if (size > MAX_BODY) return reply(413, { error: 'size' }, allowed)
  let params
  try {
    const body = await request.text()
    if (body.length > MAX_BODY) return reply(413, { error: 'size' }, allowed)
    params = new URLSearchParams(body)
  } catch {
    return reply(400, { error: 'body' }, allowed)
  }
  const form = readForm(params)
  if (form.error) return reply(400, { error: form.error }, allowed)

  if (!(await verify(params.get('token'), ip, env))) return reply(403, { error: 'verify' }, allowed)

  try {
    await env.NOTIFY.send(await formNote(form, env))
  } catch (e) {
    console.error('form: the note was not sent', e?.code ?? '', e?.message ?? e)
    return reply(502, { error: 'send' }, allowed)
  }
  return reply(200, { ok: true }, allowed)
}
