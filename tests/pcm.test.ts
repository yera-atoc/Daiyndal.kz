import { describe, expect, it } from 'vitest'
import { downsample, floatToPcm16, fromBase64, level, pcm16ToFloat, toBase64 } from '@/lib/pcm'
import { rankLive } from '@/lib/coachVoice'

describe('pcm', () => {
  it('downsample 48k→16k үш есе қысқартады', () => {
    expect(downsample(new Float32Array(480), 48000, 16000).length).toBe(160)
  })
  it('float→pcm16→float қайтады', () => {
    const f = new Float32Array([0, 0.5, -0.5, 1, -1])
    const back = pcm16ToFloat(floatToPcm16(f))
    f.forEach((v, i) => expect(back[i]).toBeCloseTo(v, 2))
  })
  it('base64 айналымы', () => {
    const u = new Uint8Array([0, 1, 2, 250, 255])
    expect(Array.from(fromBase64(toBase64(u)))).toEqual(Array.from(u))
  })
  it('level тыныштықта 0', () => {
    expect(level(new Float32Array(100))).toBe(0)
    expect(level(new Float32Array(100).fill(0.5))).toBeGreaterThan(0.5)
  })
})
describe('rankLive', () => {
  it('жаңа live моделін таңдайды', () => {
    expect(rankLive(['gemini-2.5-flash-native-audio-preview', 'gemini-3.8-live', 'gemini-3.8-live-extended-thinking'])).toBe('gemini-3.8-live')
  })
  it('live жоқ болса null', () => expect(rankLive(['gemini-2.5-flash'])).toBeNull())
})
