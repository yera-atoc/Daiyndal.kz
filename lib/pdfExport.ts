// Браузерде нағыз PDF файлын жасау (window.print() телефонда, әсіресе iPhone мен қолданба ішіндегі браузерде, жұмыс істемейді).
// Әр бет (.bt-sheet / .bt-flow) суретке түсіріліп, A4 PDF бетіне салынады.
export type PdfResult = { blob: Blob; file: File; url: string; name: string }

const A4_W = 210
const A4_H = 297
const TOP_MM = 12 // келесі беттердің жоғарғы бос орны
const BOTTOM_MM = 9

/** Ұзын бетті A4 бөліктеріне бөледі: шекара блоктың ортасынан өтпейді. Қайтарады: [басы, соңы] (сурет пикселі). */
export function cutPages(totalPx: number, mm: number, blocks: number[][]): number[][] {
  if (totalPx <= (A4_H + 2) * mm) return [[0, totalPx]] // бір бет (.bt-sheet)
  const segs: number[][] = []
  let start = 0
  while (start < totalPx - 2) {
    const avail = (segs.length === 0 ? A4_H - BOTTOM_MM : A4_H - TOP_MM - BOTTOM_MM) * mm
    let end = start + avail
    if (end >= totalPx) end = totalPx
    else {
      const cut = blocks.find(([t, b]) => t < end && b > end)
      if (cut && cut[0] > start + 40 * mm) end = cut[0] - 1 // блоктың үстінен үзіледі
    }
    segs.push([start, end])
    start = end
  }
  return segs
}

export const safeName = (s: string) =>
  (s || 'Beles-esep').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + '.pdf'

export async function buildPdf(root: HTMLElement, title: string, onProgress?: (done: number, total: number) => void): Promise<PdfResult> {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.bt-sheet, .bt-flow'))
  if (!pages.length) throw new Error('Есеп беттері табылмады')
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  // Телефонда экранға сыйғызу үшін қойылған zoom суретке түскенде бұрмалайды — уақытша өшіреміз
  const prevZoom = root.style.zoom
  root.style.zoom = '1'
  try {
    let first = true
    for (let i = 0; i < pages.length; i++) {
      onProgress?.(i, pages.length)
      await new Promise((r) => setTimeout(r, 30)) // интерфейс тоңбасын
      const canvas = await html2canvas(pages[i], { scale: 2, useCORS: true, backgroundColor: '#ffffff', windowWidth: 1100, logging: false,
        // html2canvas «truncate» (overflow:hidden + ellipsis) мәтінін кесіп жібереді; суретте оның қажеті жоқ
        onclone: (doc) => doc.querySelectorAll<HTMLElement>('.truncate').forEach((el) => { el.style.overflow = 'visible'; el.style.textOverflow = 'clip' }) })
      const mm = canvas.width / A4_W // 1 мм = осынша сурет пикселі
      const k = canvas.width / pages[i].getBoundingClientRect().width
      const er = pages[i].getBoundingClientRect()
      // Бөлінбейтін блоктар (карточкалар): бет шекарасы солардың ортасынан өтпеуі керек
      const blocks = Array.from(pages[i].querySelectorAll<HTMLElement>('.bt-block')).map((b) => {
        const r = b.getBoundingClientRect()
        return [(r.top - er.top) * k, (r.bottom - er.top) * k]
      })
      const segs = cutPages(canvas.height, mm, blocks)
      for (let n = 0; n < segs.length; n++) {
        const [from, to] = segs[n]
        const pc = document.createElement('canvas')
        pc.width = canvas.width
        pc.height = Math.round(A4_H * mm)
        const ctx = pc.getContext('2d')!
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, pc.width, pc.height)
        ctx.drawImage(canvas, 0, from, canvas.width, to - from, 0, n === 0 ? 0 : TOP_MM * mm, canvas.width, to - from)
        if (!first) pdf.addPage()
        first = false
        pdf.addImage(pc.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, A4_W, A4_H, undefined, 'FAST')
        pc.width = 0
        pc.height = 0
      }
      canvas.width = 0 // жадыны босату (iOS)
      canvas.height = 0
    }
    onProgress?.(pages.length, pages.length)
  } finally {
    root.style.zoom = prevZoom
  }
  const name = safeName(title)
  const blob = pdf.output('blob')
  return { blob, name, file: new File([blob], name, { type: 'application/pdf' }), url: URL.createObjectURL(blob) }
}
