// Браузерде нағыз PDF файлын жасау (window.print() телефонда, әсіресе iPhone мен қолданба ішіндегі браузерде, жұмыс істемейді).
// Әр бет (.bt-sheet / .bt-flow) суретке түсіріліп, A4 PDF бетіне салынады.
export type PdfResult = { blob: Blob; file: File; url: string; name: string }

const A4_W = 210
const A4_H = 297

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
      const img = canvas.toDataURL('image/jpeg', 0.92)
      const h = (A4_W * canvas.height) / canvas.width
      const parts = Math.max(1, Math.round(h / A4_H + 0.02)) // ұзын (.bt-flow) бет бірнеше A4-ке бөлінеді
      for (let k = 0; k < parts; k++) {
        if (!first) pdf.addPage()
        first = false
        pdf.addImage(img, 'JPEG', 0, -k * A4_H, A4_W, h, undefined, 'FAST')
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
