import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { headersFor, parseHeaders } from '../scripts/pages-headers.mjs'

describe('parseHeaders and headersFor', () => {
  const rules = parseHeaders(`# comment
/*
  X-Frame-Options: DENY
  Cache-Control: no-cache
  ! Access-Control-Allow-Origin

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`)

  it('applies the rules that match, the last one winning', () => {
    assert.deepEqual(headersFor(rules, '/'), {
      'X-Frame-Options': 'DENY',
      'Cache-Control': 'no-cache',
    })
    assert.equal(
      headersFor(rules, '/assets/a.js')['Cache-Control'],
      'public, max-age=31536000, immutable',
    )
  })

  it('rejects what it does not understand', () => {
    assert.throws(() => parseHeaders('  X-Frame-Options: DENY'), /before any URL pattern/)
    assert.throws(() => parseHeaders('/*\n  nonsense'), /Not a "Name: value" line/)
  })
})

describe('public/_headers', () => {
  const rules = parseHeaders(readFileSync(new URL('../public/_headers', import.meta.url), 'utf-8'))
  const csp = headersFor(rules, '/')['Content-Security-Policy']

  it('has a CSP that allows this origin only, and nothing inline', () => {
    assert.match(csp, /default-src 'none'/)
    assert.match(csp, /script-src 'self'(;|$)/)
    assert.match(csp, /style-src 'self'(;|$)/)
    assert.doesNotMatch(csp, /unsafe|data:|https?:|\*/)
  })

  it('forbids framing, plugins, forms and a <base>', () => {
    for (const directive of ["frame-ancestors 'none'", "form-action 'none'", "base-uri 'none'"]) {
      assert.ok(csp.includes(directive), directive)
    }
  })

  it('caches versioned files for a year, and only those', () => {
    assert.match(headersFor(rules, '/assets/x.js')['Cache-Control'], /immutable/)
    assert.match(headersFor(rules, '/fonts/x.woff2')['Cache-Control'], /immutable/)
    assert.equal(headersFor(rules, '/')['Cache-Control'], undefined)
  })
})
