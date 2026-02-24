import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { GLYPHS, glyph, noise, decay, resolve, createResolver, fill } from './index.js'

describe('glyph', () => {
  it('returns a single character from the default set', () => {
    for (let i = 0; i < 100; i++) {
      const g = glyph()
      assert.equal(g.length, 1)
      assert.ok(GLYPHS.includes(g), `${g} not in GLYPHS`)
    }
  })

  it('uses a custom glyph set', () => {
    for (let i = 0; i < 50; i++) {
      const g = glyph('AB')
      assert.ok(g === 'A' || g === 'B')
    }
  })
})

describe('noise', () => {
  it('preserves whitespace', () => {
    const result = noise('hello world\n\ttest', 0)
    assert.equal(result[5], ' ')
    assert.equal(result[11], '\n')
    assert.equal(result[12], '\t')
  })

  it('threshold 1 preserves all characters', () => {
    const text = 'hello world'
    assert.equal(noise(text, 1), text)
  })

  it('threshold 0 corrupts all non-whitespace', () => {
    const text = 'abcde'
    const result = noise(text, 0)
    for (const ch of result) {
      assert.ok(GLYPHS.includes(ch), `expected glyph, got "${ch}"`)
    }
  })

  it('preserves length', () => {
    const text = 'the quick brown fox'
    assert.equal(noise(text, 0.5).length, text.length)
  })
})

describe('decay', () => {
  it('fraction 0 returns original text', () => {
    assert.equal(decay('hello', 0), 'hello')
  })

  it('fraction 1 corrupts all non-whitespace', () => {
    const result = decay('hello', 1)
    for (const ch of result) {
      assert.ok(GLYPHS.includes(ch), `expected glyph, got "${ch}"`)
    }
  })

  it('preserves whitespace at any fraction', () => {
    const text = 'a b c'
    for (const f of [0, 0.25, 0.5, 0.75, 1]) {
      const result = decay(text, f)
      assert.equal(result[1], ' ')
      assert.equal(result[3], ' ')
    }
  })

  it('corrupts approximately the right count', () => {
    const text = 'abcdefghij' // 10 chars
    const result = decay(text, 0.5)
    let corrupted = 0
    for (let i = 0; i < result.length; i++) {
      if (result[i] !== text[i]) corrupted++
    }
    assert.equal(corrupted, 5)
  })

  it('preserves length', () => {
    const text = 'the quick brown fox'
    assert.equal(decay(text, 0.7).length, text.length)
  })
})

describe('resolve', () => {
  it('progress 1 reveals all characters', () => {
    const text = 'hello'
    assert.equal(resolve(text, 1), text)
  })

  it('progress 0 produces all glyphs for non-whitespace', () => {
    const result = resolve('abcde', 0)
    for (const ch of result) {
      assert.ok(GLYPHS.includes(ch))
    }
  })

  it('preserves whitespace', () => {
    const result = resolve('a b', 0)
    assert.equal(result[1], ' ')
  })
})

describe('createResolver', () => {
  it('progress 0 produces noise, progress 1 produces original', () => {
    const text = 'hello world'
    const r = createResolver(text)

    const atZero = r(0)
    // At 0, only whitespace should match
    assert.equal(atZero[5], ' ')

    assert.equal(r(1), text)
  })

  it('is monotonically revealing — more progress means more signal', () => {
    const text = 'abcdefghijklmnopqrstuvwxyz'
    const r = createResolver(text)

    let prevMatches = 0
    for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      const result = r(p)
      let matches = 0
      for (let i = 0; i < text.length; i++) {
        if (result[i] === text[i]) matches++
      }
      assert.ok(matches >= prevMatches,
        `progress ${p}: ${matches} matches < previous ${prevMatches}`)
      prevMatches = matches
    }
  })
})

describe('fill', () => {
  it('returns the requested length', () => {
    assert.equal(fill(0).length, 0)
    assert.equal(fill(10).length, 10)
    assert.equal(fill(100).length, 100)
  })

  it('contains only glyphs', () => {
    for (const ch of fill(200)) {
      assert.ok(GLYPHS.includes(ch))
    }
  })
})
