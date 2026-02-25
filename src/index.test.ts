import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { GLYPHS, GLYPHS_BOX, GLYPHS_BLOCK, GLYPHS_BRAILLE, GLYPHS_GEOMETRIC, glyph, noise, decay, resolve, createResolver, fill, range, pool } from './index.js'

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

describe('range', () => {
  it('expands a Unicode range into characters', () => {
    const r = range(0x41, 0x43) // A, B, C
    assert.equal(r, 'ABC')
  })

  it('returns a single character when start equals end', () => {
    assert.equal(range(0x41, 0x41), 'A')
  })

  it('returns correct length for box-drawing range', () => {
    const box = range(0x2500, 0x257F)
    assert.equal(box.length, 128)
  })
})

describe('pool', () => {
  it('combines multiple ranges', () => {
    const p = pool([0x41, 0x43], [0x61, 0x63]) // ABC + abc
    assert.equal(p, 'ABCabc')
  })

  it('returns empty string for no ranges', () => {
    assert.equal(pool(), '')
  })
})

describe('preset pools', () => {
  it('GLYPHS_BOX has 128 characters', () => {
    assert.equal(GLYPHS_BOX.length, 128)
  })

  it('GLYPHS_BLOCK has 32 characters', () => {
    assert.equal(GLYPHS_BLOCK.length, 32)
  })

  it('GLYPHS_BRAILLE has 256 characters', () => {
    assert.equal(GLYPHS_BRAILLE.length, 256)
  })

  it('GLYPHS_GEOMETRIC has 96 characters', () => {
    assert.equal(GLYPHS_GEOMETRIC.length, 96)
  })

  it('preset pools work with noise()', () => {
    const result = noise('hello', 0, GLYPHS_BOX)
    for (const ch of result) {
      assert.ok(GLYPHS_BOX.includes(ch), `"${ch}" not in GLYPHS_BOX`)
    }
  })

  it('preset pools work with fill()', () => {
    const result = fill(50, GLYPHS_BRAILLE)
    for (const ch of result) {
      assert.ok(GLYPHS_BRAILLE.includes(ch), `"${ch}" not in GLYPHS_BRAILLE`)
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
