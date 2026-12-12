// Сандық сипаттама: «шарт\n\nA қатары: …\nB қатары: …» мәтінін кесте түріне бөлу
export type CompareRows = { cond: string; a: string; b: string }

export function parseCompare(text: string | null | undefined): CompareRows | null {
  if (!text) return null
  const lines = text.split('\n')
  const ai = lines.findIndex((l) => /^\s*[AА]\s*қатары\s*:/i.test(l))
  const bi = lines.findIndex((l) => /^\s*[BВ]\s*қатары\s*:/i.test(l))
  if (ai < 0 || bi !== ai + 1 || bi !== lines.length - 1) return null
  const val = (l: string) => l.replace(/^\s*\S+\s*қатары\s*:\s*/i, '').trim()
  return { cond: lines.slice(0, ai).join('\n').trim(), a: val(lines[ai]), b: val(lines[bi]) }
}
