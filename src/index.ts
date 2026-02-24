/**
 * Curated set of glyphs that read as visual noise in a text context.
 * Box-drawing fragments, shade blocks, geometric shapes — recognizably
 * "not text" without being distracting.
 */
export const GLYPHS = '╌╍═─│┃░▒▓╳╱╲◆◇○●∙·'

/** Return a random glyph from the set. */
export function glyph(set: string = GLYPHS): string {
  return set[Math.floor(Math.random() * set.length)]
}

/**
 * Replace characters in `text` with noise glyphs.
 *
 * `threshold` controls how much signal survives:
 * - 1 = all signal (no corruption)
 * - 0 = all noise
 * - 0.5 = each character has a 50% chance of surviving
 *
 * Whitespace is always preserved.
 */
export function noise(text: string, threshold: number = 0.5, glyphs: string = GLYPHS): string {
  let result = ''
  for (const ch of text) {
    if (ch === ' ' || ch === '\n' || ch === '\t') {
      result += ch
    } else if (Math.random() < threshold) {
      result += ch
    } else {
      result += glyph(glyphs)
    }
  }
  return result
}

/**
 * Corrupt a fraction of `text` into noise glyphs.
 *
 * Unlike `noise()` which rolls per-character, `decay()` corrupts
 * exactly the specified fraction — deterministic count, random positions.
 *
 * `fraction`:
 * - 0 = original text
 * - 1 = fully decayed
 *
 * Whitespace is always preserved.
 */
export function decay(text: string, fraction: number, glyphs: string = GLYPHS): string {
  const f = Math.max(0, Math.min(1, fraction))
  const chars = [...text]

  // Find indices of decayable characters
  const decayable: number[] = []
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (ch !== ' ' && ch !== '\n' && ch !== '\t') {
      decayable.push(i)
    }
  }

  const target = Math.floor(f * decayable.length)

  // Shuffle decayable indices, take the first `target`
  for (let i = decayable.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [decayable[i], decayable[j]] = [decayable[j], decayable[i]]
  }

  for (let i = 0; i < target; i++) {
    chars[decayable[i]] = glyph(glyphs)
  }

  return chars.join('')
}

/**
 * Reveal `target` text from noise, character by character.
 *
 * Each character gets a random reveal threshold (assigned once per call).
 * Characters whose threshold is below `progress` are revealed; the rest
 * stay as noise. This produces a non-linear, organic reveal pattern.
 *
 * `progress`:
 * - 0 = all noise
 * - 1 = fully revealed
 *
 * Whitespace is always revealed immediately.
 */
export function resolve(target: string, progress: number, glyphs: string = GLYPHS): string {
  const p = Math.max(0, Math.min(1, progress))
  const chars = [...target]
  let result = ''
  for (const ch of chars) {
    if (ch === ' ' || ch === '\n' || ch === '\t') {
      result += ch
    } else if (Math.random() < p) {
      result += ch
    } else {
      result += glyph(glyphs)
    }
  }
  return result
}

/**
 * Create a resolve function with stable per-character thresholds.
 *
 * Unlike `resolve()` which re-rolls randomness each call, this returns
 * a function where each character has a fixed reveal point. Call the
 * returned function with increasing progress values for a smooth,
 * consistent reveal animation.
 */
export function createResolver(target: string, glyphs: string = GLYPHS): (progress: number) => string {
  const chars = [...target]
  const thresholds = chars.map(ch =>
    (ch === ' ' || ch === '\n' || ch === '\t') ? -1 : Math.random()
  )

  return (progress: number): string => {
    const p = Math.max(0, Math.min(1, progress))
    return chars.map((ch, i) =>
      thresholds[i] < p ? ch : glyph(glyphs)
    ).join('')
  }
}

/**
 * Generate a string of pure noise.
 *
 * `length` characters of random glyphs. Useful for backgrounds,
 * placeholders, or grid fills.
 */
export function fill(length: number, glyphs: string = GLYPHS): string {
  let result = ''
  for (let i = 0; i < length; i++) {
    result += glyph(glyphs)
  }
  return result
}
