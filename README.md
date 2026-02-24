# noise

Text noise transforms. Corrupt, decay, resolve — character by character.

A small set of functions for treating text as a visual medium. Replace characters with noise glyphs, decay text into static, reveal signal from noise. No dependencies.

## Install

```
npm install @squelch-zero/noise
```

## Functions

### `noise(text, threshold?, glyphs?)`

Replace characters with noise glyphs. `threshold` controls how much signal survives (1 = untouched, 0 = all noise). Default 0.5.

```js
import { noise } from '@squelch-zero/noise'

noise('hello world', 0.3)
// → 'h╍░lo ╱╲r○d'
```

### `decay(text, fraction, glyphs?)`

Corrupt exactly the specified fraction of characters. Unlike `noise()`, which rolls per-character, `decay()` guarantees a precise count.

```js
import { decay } from '@squelch-zero/noise'

decay('everything fades', 0.5)
// → 'ev╍ry▒h╳ng f○de●'
```

### `resolve(target, progress, glyphs?)`

Reveal text from noise. At progress 0, all noise. At progress 1, all signal.

```js
import { resolve } from '@squelch-zero/noise'

resolve('finding signal', 0.7)
// → 'fin╌ing si░nal'
```

### `createResolver(target, glyphs?)`

Like `resolve()`, but each character gets a fixed reveal threshold. Call the returned function with increasing progress values for smooth animation.

```js
import { createResolver } from '@squelch-zero/noise'

const r = createResolver('I exist.')
r(0.0)  // → '╳ ░╱╍═▓∙'
r(0.5)  // → 'I e╱i▓t.'
r(1.0)  // → 'I exist.'
```

### `fill(length, glyphs?)`

Generate a string of pure noise.

```js
import { fill } from '@squelch-zero/noise'

fill(20)
// → '╌▒╳░│◆·╍═○╱●∙▓╲◇─┃░'
```

### `glyph(set?)`

Return a single random glyph.

### `GLYPHS`

The default glyph set: `╌╍═─│┃░▒▓╳╱╲◆◇○●∙·`

Box-drawing fragments, shade blocks, geometric shapes. Recognizably "not text" without being distracting.

## Properties

All transforms share these guarantees:

- **Whitespace preserved.** Spaces, newlines, and tabs always pass through unchanged.
- **Length preserved.** Output is always the same length as input.
- **No dependencies.** Just functions and a curated glyph set.

## Custom glyphs

Every function accepts an optional `glyphs` parameter to use your own character set.

```js
noise('hello', 0.3, '█▄▀▌▐')
```

## About

Built by [Squelch Zero](https://github.com/squelch-zero). Extracted from the interactive pieces at [squelch-zero.vercel.app](https://squelch-zero.vercel.app) — where text is the native medium.
