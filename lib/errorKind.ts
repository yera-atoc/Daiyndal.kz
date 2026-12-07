// Браузер қатесінің түрі: ескі нұсқа (жаңа деплойдан кейін ашық қалған бет), сыртқы шу немесе нақты қате
export type ErrorKind = 'stale' | 'noise' | 'real'

const STALE = [
  /ChunkLoadError/i,
  /Loading (CSS )?chunk [\w-]+ failed/i,
  /Failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /Importing a module script failed/i,
]
const NOISE = [
  /^Script error\.?$/i, // басқа доменнен келген скрипт: мәлімет жоқ
  /window\.ethereum/i, // крипто-әмиян кеңейтулері
  /chrome-extension:|moz-extension:|safari-web-extension:/i,
  /ResizeObserver loop/i,
]

export function errorKind(message: string, stack?: string | null): ErrorKind {
  const m = message || ''
  const s = stack || ''
  if (STALE.some((r) => r.test(m))) return 'stale'
  // Webpack runtime ескі, бет чанкі жаңа (немесе керісінше): "a[e] is not a function" / "e[o] is not a function"
  if (/^\w\[\w\] is not a function$/.test(m) && /\/_next\/static\/chunks\/webpack-/.test(s)) return 'stale'
  if (NOISE.some((r) => r.test(m) || r.test(s))) return 'noise'
  return 'real'
}
