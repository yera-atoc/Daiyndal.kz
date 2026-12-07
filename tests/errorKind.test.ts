import { describe, expect, it } from 'vitest'
import { errorKind } from '@/lib/errorKind'

describe('errorKind', () => {
  it('ескі деплой чанктері', () => {
    expect(errorKind('a[e] is not a function', 'TypeError: a[e] is not a function\n at s (https://x/_next/static/chunks/webpack-70e7.js:1:151)')).toBe('stale')
    expect(errorKind('ChunkLoadError: Loading chunk 93 failed.')).toBe('stale')
    expect(errorKind('Loading chunk 4410 failed.')).toBe('stale')
  })
  it('webpack-сіз a[e] — нақты қате', () => {
    expect(errorKind('a[e] is not a function', 'at foo (app.js:1:1)')).toBe('real')
  })
  it('кеңейтулер шуы', () => {
    expect(errorKind('Script error.')).toBe('noise')
    expect(errorKind("undefined is not an object (evaluating 'window.ethereum.selectedAddress = undefined')")).toBe('noise')
  })
  it('нақты қате', () => {
    expect(errorKind("Cannot read properties of undefined (reading 'map')")).toBe('real')
  })
})
