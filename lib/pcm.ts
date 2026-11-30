// Дыбыс түрлендіру (браузерде): микрофон float32 → 16 кГц PCM16, Gemini PCM16 24 кГц → float32.
export function downsample(input: Float32Array, from: number, to: number): Float32Array {
  if (to >= from) return input
  const ratio = from / to
  const out = new Float32Array(Math.floor(input.length / ratio))
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio)
    const end = Math.min(input.length, Math.floor((i + 1) * ratio))
    let sum = 0
    for (let j = start; j < end; j++) sum += input[j]
    out[i] = sum / Math.max(1, end - start) // орташалау — қарапайым төменгі жиілік сүзгісі
  }
  return out
}

export function floatToPcm16(f: Float32Array): Uint8Array {
  const buf = new ArrayBuffer(f.length * 2)
  const v = new DataView(buf)
  for (let i = 0; i < f.length; i++) {
    const s = Math.max(-1, Math.min(1, f[i]))
    v.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Uint8Array(buf)
}

export function pcm16ToFloat(b: Uint8Array): Float32Array {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength - (b.byteLength % 2))
  const out = new Float32Array(v.byteLength / 2)
  for (let i = 0; i < out.length; i++) out[i] = v.getInt16(i * 2, true) / 0x8000
  return out
}

export function toBase64(u8: Uint8Array): string {
  let s = ''
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i])
  return btoa(s)
}

export function fromBase64(b64: string): Uint8Array {
  const s = atob(b64)
  const u = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i)
  return u
}

/** Дауыс деңгейі 0..1 (ауыз қозғалысы үшін) */
export function level(f: Float32Array): number {
  let sum = 0
  for (let i = 0; i < f.length; i++) sum += f[i] * f[i]
  return Math.min(1, Math.sqrt(sum / Math.max(1, f.length)) * 4)
}
