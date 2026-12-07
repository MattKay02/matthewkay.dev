// node --test: the site form's rules, with a fake Turnstile, rate limit, KV store and send binding.
import { test, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/index.js'
import { CV_KEY } from '../src/cv.js'
import { formNote, readForm, verify } from '../src/form.js'

const SITE = 'https://matthewkay.dev'
const pdf = new TextEncoder().encode('%PDF-1.7 fake').buffer
const kv = (has) => ({ getWithMetadata: async (k, type) => (has && k === CV_KEY && type === 'arrayBuffer' ? { value: pdf, metadata: { built: '2026-10-29T06:00:00Z' } } : { value: null, metadata: null }) })
const env = (o = {}) => ({
  CV: kv(o.cv ?? true),
  SEND_FROM: 'hello@matthewkay.dev',
  FORWARD_TO: 'me@inbox.example',
  ALLOWED_ORIGINS: SITE,
  TURNSTILE_HOSTNAMES: 'matthewkay.dev',
  TURNSTILE_SECRET: 'secret',
  LIMIT: { limit: async () => ({ success: o.limited !== true }) },
  NOTIFY: { send: async (m) => { if (o.sendFails) throw Object.assign(new Error('nope'), { code: 'E_X' }); (o.sent ?? []).push(m); return { messageId: 'x' } } },
  ...o.env,
})
const fields = (o = {}) => new URLSearchParams({ kind: 'cv', name: 'Jane Smith', email: 'jane@acme.example', message: 'Product Engineer at Acme', page: '/', token: 'tok', ...o })
const post = (body, { origin = SITE, path = '/', method = 'POST' } = {}) => new Request(`https://contact.matthewkay.dev${path}`, {
  method,
  headers: { origin, 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': '203.0.113.9' },
  ...(method === 'POST' ? { body: body.toString() } : {}),
})

// Siteverify, faked: what Turnstile says about the token, and what it was asked.
let verdict, asked
const realFetch = globalThis.fetch
beforeEach(() => {
  verdict = { success: true, action: 'contact', hostname: 'matthewkay.dev' }
  asked = []
  globalThis.fetch = async (url, init) => {
    asked.push({ url: String(url), body: new URLSearchParams(init.body) })
    return Response.json(verdict)
  }
})
afterEach(() => { globalThis.fetch = realFetch })

test('a CV request sends Matthew the note with the CV, Reply-To the visitor', async () => {
  const sent = []
  const res = await worker.fetch(post(fields()), env({ sent }))
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
  assert.equal(res.headers.get('access-control-allow-origin'), SITE)
  assert.equal(sent.length, 1)
  const note = sent[0]
  assert.equal(note.to, 'me@inbox.example')
  assert.equal(note.from.email, 'hello@matthewkay.dev')
  assert.deepEqual(note.replyTo, { email: 'jane@acme.example', name: 'Jane Smith' })
  assert.equal(note.subject, 'CV request from Jane Smith')
  assert.match(note.text, /Jane Smith \(jane@acme\.example\) asked for your CV, using the form on matthewkay\.dev\./)
  assert.match(note.text, /Product Engineer at Acme/)
  assert.match(note.text, /built 29 Oct 2026/)
  assert.match(note.text, /reply to this email: it goes to jane@acme\.example/)
  assert.equal(note.attachments.length, 1)
  assert.ok(note.attachments[0].content instanceof ArrayBuffer)
  // Turnstile was asked about this token, from this address
  assert.equal(asked.length, 1)
  assert.equal(asked[0].body.get('response'), 'tok')
  assert.equal(asked[0].body.get('remoteip'), '203.0.113.9')
})

test('a plain message has no CV, and says which page it came from', async () => {
  const sent = []
  const res = await worker.fetch(post(fields({ kind: 'message', message: 'Hello there', page: '/connect/' })), env({ sent }))
  assert.equal(res.status, 200)
  assert.equal(sent[0].subject, 'Message from Jane Smith')
  assert.equal(sent[0].attachments.length, 0)
  assert.match(sent[0].text, /using the form on matthewkay\.dev \(\/connect\/\):\n\nHello there/)
})

test('with no CV in KV a CV request still arrives and says so', async () => {
  const note = await formNote(readForm(fields()), env({ cv: false }))
  assert.equal(note.attachments.length, 0)
  assert.match(note.text, /NOT attached/)
})

test('a CV request needs no message; a plain message does', () => {
  assert.equal(readForm(fields({ message: '' })).kind, 'cv')
  assert.equal(readForm(fields({ message: '' })).message, '')
  assert.equal(readForm(fields({ kind: 'message', message: '  ' })).error, 'message')
})

test('names and addresses are one clean line; bad ones are refused', () => {
  const f = readForm(fields({ name: 'Jane\r\nBcc: x@y.example', message: 'Hi\r\nthere\u0007' }))
  assert.equal(f.name, 'Jane Bcc: x@y.example')
  assert.equal(f.message, 'Hi\nthere')
  assert.equal(readForm(fields({ name: '' })).error, 'name')
  for (const email of ['jane', 'jane@acme', 'a b@acme.example', 'jane@acme.example\r\nBcc: x@y.example', '<jane@acme.example>']) {
    assert.equal(readForm(fields({ email })).error, 'email', email)
  }
  assert.equal(readForm(fields({ page: 'https://evil.example' })).page, '')
})

test('Turnstile must pass, for this action and this site', async () => {
  for (const v of [
    { success: false },
    { success: true, action: 'login', hostname: 'matthewkay.dev' },
    { success: true, action: 'contact', hostname: 'evil.example' },
    { success: true, hostname: 'matthewkay.dev', metadata: { result_with_testing_key: true } },
  ]) {
    verdict = v
    const sent = []
    const res = await worker.fetch(post(fields()), env({ sent }))
    assert.equal(res.status, 403, JSON.stringify(v))
    assert.equal(sent.length, 0)
  }
})

test('no token, or no secret, fails closed without asking Turnstile', async () => {
  assert.equal(await verify('', '', env()), false)
  assert.equal(await verify('tok', '', env({ env: { TURNSTILE_SECRET: '' } })), false)
  assert.equal(await verify('tok', '', env({ env: { TURNSTILE_HOSTNAMES: '' } })), false)
  assert.equal(asked.length, 0)
})

test("Turnstile's test keys pass only where ALLOW_TEST_KEYS is set (wrangler dev)", async () => {
  verdict = { success: true, hostname: 'example.com', metadata: { result_with_testing_key: true } }
  assert.equal(await verify('tok', '', env({ env: { TURNSTILE_HOSTNAMES: 'example.com' } })), false)
  assert.equal(await verify('tok', '', env({ env: { TURNSTILE_HOSTNAMES: 'example.com', ALLOW_TEST_KEYS: 'true' } })), true)
})

test('siteverify being down fails closed', async () => {
  globalThis.fetch = async () => new Response('oops', { status: 500 })
  assert.equal(await verify('tok', '', env()), false)
  globalThis.fetch = async () => { throw new Error('network') }
  assert.equal(await verify('tok', '', env()), false)
})

test('other sites, other paths and other methods are refused', async () => {
  const sent = []
  assert.equal((await worker.fetch(post(fields(), { origin: 'https://evil.example' }), env({ sent }))).status, 403)
  assert.equal((await worker.fetch(post(fields(), { origin: '' }), env({ sent }))).status, 403)
  assert.equal((await worker.fetch(post(fields(), { path: '/x' }), env({ sent }))).status, 404)
  assert.equal((await worker.fetch(post(fields(), { method: 'GET' }), env({ sent }))).status, 405)
  assert.equal(sent.length, 0)
})

test('the browser may ask first (preflight) from the site only', async () => {
  const ok = await worker.fetch(post(null, { method: 'OPTIONS' }), env())
  assert.equal(ok.status, 204)
  assert.equal(ok.headers.get('access-control-allow-origin'), SITE)
  const no = await worker.fetch(post(null, { method: 'OPTIONS', origin: 'https://evil.example' }), env())
  assert.equal(no.headers.get('access-control-allow-origin'), null)
})

test('too many from one address are slowed down before anything is checked', async () => {
  const res = await worker.fetch(post(fields()), env({ limited: true }))
  assert.equal(res.status, 429)
  assert.equal(asked.length, 0)
})

test('a huge body is refused', async () => {
  const res = await worker.fetch(post(fields({ message: 'x'.repeat(20_000) })), env())
  assert.equal(res.status, 413)
})

test('if the email cannot be sent, the visitor is told', async () => {
  const res = await worker.fetch(post(fields()), env({ sendFails: true }))
  assert.equal(res.status, 502)
  assert.deepEqual(await res.json(), { error: 'send' })
})
