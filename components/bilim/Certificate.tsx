'use client'

// Мадақтама (A4 альбомдық): айдың үздік 3 оқушысы және ең көп өскен оқушы
import { useEffect, useState } from 'react'
import type { Award } from '@/lib/bilimAwards'
import { MONTHS_GEN } from '@/components/bilim/ReportSheet'
import { safeName } from '@/lib/pdfExport'

// Мадақтамаларды нағыз PDF файлы етіп жүктеу (A4 альбомдық, әр мадақтама — бір бет)
async function downloadCerts(els: HTMLElement[], title: string) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape', compress: true })
  const wrap = els[0]?.closest('.cert-pages') as HTMLElement | null
  const prevZoom = wrap?.style.zoom ?? ''
  if (wrap) wrap.style.zoom = '1' // экрандағы кішірейту суретті бұрмаламасын
  try {
    for (let i = 0; i < els.length; i++) {
      const canvas = await html2canvas(els[i], { scale: 2.2, useCORS: true, backgroundColor: '#ffffff', logging: false })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 297, 210, undefined, 'FAST')
      canvas.width = 0
      canvas.height = 0
    }
  } finally {
    if (wrap) wrap.style.zoom = prevZoom
  }
  const name = safeName(title)
  const url = URL.createObjectURL(pdf.output('blob'))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

export type AwardsData = { exam: { id: string; title: string; month: string; published: boolean }; groupName: string; awards: Award[] }

const INK = '#0E1424'
const BLUE = '#2B6BF3'
const RED = '#E5383B'
const GOLD = ['#C99A2E', '#8A96A8', '#B0703C'] // 1, 2, 3-орын

// НЗМ топтарында директордың орнына пән мұғалімдерінің қолы
type Signer = [string, string, (id: string) => boolean]
const NZM_TEACHERS: Signer[] = [
  ['Жолтай Қ.', 'математика / сандық сипаттама пәнінің мұғалімі', (id) => /^(math|quant)/.test(id)],
  ['Диана Қ.', 'жаратылыстану пәнінің мұғалімі', (id) => /^science/.test(id)],
  ['Ақниет Р.', 'қазақ тілі пәнінің мұғалімі', (id) => /^kazakh/.test(id)],
  ['Айгүл Т.', 'орыс тілі пәнінің мұғалімі', (id) => /^russian/.test(id)],
  ['Ернар Б.', 'ағылшын тілі пәнінің мұғалімі', (id) => /^english/.test(id)],
]
// БИЛ топтарында — математика/логика және қазақ тілі мұғалімдері
const BIL_TEACHERS: Signer[] = [
  ['Жолтай Қ.', 'математика / логика пәнінің мұғалімі', (id) => !/^(kazakh|reading|literacy)/.test(id)],
  ['Ақниет Р.', 'қазақ тілі пәнінің мұғалімі', (id) => /^(kazakh|reading|literacy)/.test(id)],
]
const signersFor = (groupName: string): Signer[] | null =>
  /(нзм|ниш|nis)/i.test(groupName) ? NZM_TEACHERS : /(^|[^а-яёәіңғүұқөһa-z])(бил|bil)([^а-яёәіңғүұқөһa-z]|$)/i.test(groupName) ? BIL_TEACHERS : null

function today() {
  const d = new Date()
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()} ж.`
}

function CertStyles() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      .cert { width: 297mm; height: 210mm; box-sizing: border-box; overflow: hidden; position: relative; }
      @page { size: A4 landscape; margin: 0; }
      @media print {
        body > :not(#bt-cert) { display: none !important; }
        html, body, #bt-cert { background: #fff !important; }
        .bt-toolbar { display: none !important; }
        .cert-pages { padding: 0 !important; }
        .cert-pages > * + * { margin-top: 0 !important; }
        .cert { break-after: page; box-shadow: none !important; }
        * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
      @media screen and (max-width: 1180px) { .cert-pages { zoom: 0.36; } }
      @media screen and (min-width: 600px) and (max-width: 1180px) { .cert-pages { zoom: 0.62; } }
    ` }} />
  )
}

function SheetWithButton({ a, data }: { a: Award; data: AwardsData }) {
  const [busy, setBusy] = useState(false)
  return (
    <div className="cert-item">
      <div className="bt-toolbar mx-auto mb-2 flex w-[297mm] max-w-full justify-end">
        <button
          disabled={busy}
          onClick={async (e) => {
            const el = (e.currentTarget.closest('.cert-item') as HTMLElement).querySelector('.cert') as HTMLElement
            setBusy(true)
            try { await downloadCerts([el], `Мадақтама — ${a.name} — ${data.exam.title}`) } finally { setBusy(false) }
          }}
          className="rounded-lg border border-blue-600 bg-white px-3 py-1.5 text-sm font-semibold text-blue-600 disabled:opacity-50"
        >
          {busy ? 'Дайындалуда…' : '⬇ Осы мадақтаманы жүктеу'}
        </button>
      </div>
      <Sheet a={a} data={data} />
    </div>
  )
}

function Sheet({ a, data }: { a: Award; data: AwardsData }) {
  const color = a.kind === 'place' ? GOLD[Math.min(a.place, 3) - 1] : BLUE
  const title = a.kind === 'place' ? `${a.place}-орын` : 'Ең үлкен өсу'
  const reason =
    a.kind === 'place'
      ? `«${data.exam.title}» Білім тексеру сынағында топ ішінде ${a.place}-орын алып, ${a.total} / ${a.max} балл жинағаны үшін`
      : `«${data.exam.title}» Білім тексеру сынағында ${a.prevTitle} айымен салыстырғанда нәтижесін ${a.delta} балға арттырғаны үшін`
  return (
    <section className="cert mx-auto bg-white shadow-xl" style={{ color: INK }}>
      {/* Жиек */}
      <div className="absolute inset-[9mm] rounded-[4mm] border-[0.6mm]" style={{ borderColor: color }} />
      <div className="absolute inset-[11.5mm] rounded-[3mm] border-[0.25mm]" style={{ borderColor: '#D9DEE8' }} />
      {/* Beles жолақтары */}
      <div className="absolute bottom-[11.5mm] left-[11.5mm] top-[11.5mm] flex w-[16mm] items-stretch gap-[1.4mm] overflow-hidden rounded-l-[3mm] pl-[4mm]">
        {[1.2, 0.5, 2, 0.6, 1.2, 0.5, 0.9].map((w, i) => (
          <span key={i} style={{ width: `${w}mm`, background: i === 2 ? BLUE : i === 5 ? RED : INK }} />
        ))}
      </div>

      {/* Беles белгісі — ортада әлсіз су таңбасы */}
      <img src="/beles-mark.png" alt="" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: '95mm', opacity: 0.06 }} />
      <div className="absolute inset-y-[20mm] left-[40mm] right-[24mm] flex flex-col">
        <div className="flex items-start justify-between">
          <img src="/beles-logo.png" alt="Beles education" style={{ height: '15mm' }} />
          <div className="text-right text-[10pt] leading-snug" style={{ color: '#687085' }}>
            <div className="font-semibold" style={{ color: INK }}>{data.groupName}</div>
            <div>Жезқазған · {today()}</div>
          </div>
        </div>

        {/* Қағаздың дәл ортасына туралау: контейнер сол жақтан 40 мм-де басталады */}
        <div className="relative z-[1] flex flex-col items-center text-center" style={{ marginLeft: '-40mm', width: '297mm' }}>
          <div className="mt-[7mm] text-[11pt] font-bold uppercase tracking-[.32em]" style={{ color }}>{title}</div>
          <h1 className="mt-[2mm] text-[44pt] font-extrabold leading-none tracking-tight">МАДАҚТАМА</h1>
          <p className="mt-[5mm] text-[13pt]" style={{ color: '#687085' }}>марапатталады</p>
          <div className="mt-[1.5mm] text-[34pt] font-bold leading-tight">{a.name}</div>
          <div className="mt-[2.5mm] h-[0.7mm] w-[90mm]" style={{ background: color }} />
          <p className="mt-[4mm] max-w-[190mm] text-[12.5pt] leading-snug">{reason}.</p>
        </div>
        <div className="min-h-[3mm] flex-1" />

        <div className="flex items-end justify-between gap-[6mm]">
          {signersFor(data.groupName) ? (
            <div className="grid grid-cols-3 gap-x-[7mm] gap-y-[3mm]">
              {signersFor(data.groupName)!.map(([name, role, match]) => (
                <div key={name + role} className="w-[58mm]">
                  <div className="h-[7mm] border-b" style={{ borderColor: INK }} />
                  {name ? (
                    <>
                      <div className="mt-[1.2mm] text-[10pt] font-semibold" style={{ color: INK }}>{name}</div>
                      <div className="text-[7.5pt] leading-snug" style={{ color: '#687085' }}>{role}</div>
                      {a.subjects.filter((sb) => match(sb.id)).map((sb) => (
                        <div key={sb.id} className="mt-[0.8mm] text-[8.5pt] font-semibold leading-snug" style={{ color }}>
                          {sb.name}: {sb.score} / {sb.max} · {sb.max ? Math.round((sb.score / sb.max) * 100) : 0}%
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="mt-[1.5mm] text-[10pt]" style={{ color: '#687085' }}>{role}</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10.5pt]" style={{ color: '#687085' }}>
              <div className="w-[70mm] border-b pb-[1mm]" style={{ borderColor: INK }} />
              <div className="mt-[1.5mm]">Beles education директоры</div>
            </div>
          )}
          <div className="grid h-[30mm] w-[30mm] place-items-center rounded-full border-[0.8mm] text-center" style={{ borderColor: color, color }}>
            <div>
              <div className="text-[20pt] font-extrabold leading-none">{a.kind === 'place' ? a.place : `+${a.delta}`}</div>
              <div className="mt-[1mm] text-[7.5pt] font-bold uppercase tracking-wider">{a.kind === 'place' ? 'орын' : 'балл'}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function CertificatePages({ url, back, backLabel }: { url: string; back: string; backLabel: string }) {
  const [data, setData] = useState<AwardsData | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    fetch(url, { cache: 'no-store' })
      .then(async (r) => {
        const j = await r.json()
        if (!r.ok) throw new Error(j.error)
        setData(j)
        document.title = `Мадақтама — ${j.exam.title}`
      })
      .catch((e) => setErr(e.message))
  }, [url])
  return (
    <div id="bt-cert" className="min-h-screen bg-slate-200">
      <CertStyles />
      <div className="bt-toolbar sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <a href={back} className="text-sm text-blue-600">← {backLabel}</a>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={async () => {
              if (!data) return
              setBusy(true)
              try {
                await downloadCerts(Array.from(document.querySelectorAll<HTMLElement>('#bt-cert .cert')), `Мадақтамалар — ${data.groupName} — ${data.exam.title}`)
              } catch (e) {
                alert('PDF жасалмады: ' + (e as Error).message)
              } finally {
                setBusy(false)
              }
            }}
            disabled={!data?.awards.length || busy}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'PDF дайындалуда…' : `⬇ Барлығын жүктеу (PDF${data?.awards.length ? ` · ${data.awards.length}` : ''})`}
          </button>
          <button onClick={() => window.print()} disabled={!data?.awards.length} className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 disabled:opacity-50">
            Басып шығару
          </button>
        </div>
      </div>
      {err && <p className="p-10 text-center text-rose-600">{err}</p>}
      {!data && !err && <p className="p-10 text-center text-slate-400">Жүктелуде…</p>}
      {data && !data.awards.length && <p className="p-10 text-center text-slate-500">Бұл сынақ бойынша мадақтама жоқ.</p>}
      {data && data.awards.length > 0 && (
        <div className="cert-pages space-y-8 py-6">
          {data.awards.map((a) => <SheetWithButton key={a.kind + a.name} a={a} data={data} />)}
        </div>
      )}
    </div>
  )
}
