'use client'

import { useState } from 'react'

// Концентрация: еріген зат (тұз), еріткіш (су), ерітінді. Сырғытпамен өзгертіп, p-ның қалай өзгеретінін көруге болады.
export default function Concentration() {
  const [salt, setSalt] = useState(20)
  const [water, setWater] = useState(80)
  const total = salt + water
  const p = total > 0 ? (salt / total) * 100 : 0
  const pTxt = (Math.round(p * 10) / 10).toString().replace('.', ',')
  const MAXV = 400
  const H = 150
  const fillH = Math.min(H, (total / MAXV) * H)
  const saltH = total > 0 ? (salt / total) * fillH : 0
  // ерітінді түсі: p өскен сайын тұздырақ (сарғыш) түске ауысады
  const tint = Math.min(0.85, p / 40)

  const chip = (c: string, t: string, d: string) => (
    <div className="rounded-xl border px-3 py-2 text-[13.5px] leading-snug" style={{ borderColor: c, background: `${c}14` }}>
      <div className="font-extrabold" style={{ color: c }}>{t}</div>
      <div className="text-slate-700">{d}</div>
    </div>
  )

  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
      <div className="grid gap-2 sm:grid-cols-3">
        {chip('#2563eb', 'Еріткіш', 'Заттарды өзінде ерітетін сұйықтық. Мысалы: су.')}
        {chip('#d97706', 'Еріген зат', 'Еріткішке салынып, ішінде таралып кеткен зат. Мысалы: тұз, қант.')}
        {chip('#16a34a', 'Ерітінді', 'Еріткіш пен еріген заттың біртекті қоспасы. Мысалы: тұзды су, қантты шай.')}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
        <svg viewBox="0 0 150 190" className="h-[190px] w-[150px]" role="img" aria-label="ерітінді стақаны">
          <defs>
            <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfdbfe" /><stop offset="1" stopColor="#60a5fa" /></linearGradient>
          </defs>
          <path d="M28 14 V160 a16 16 0 0 0 16 16 h62 a16 16 0 0 0 16 -16 V14" fill="none" stroke="#0f172a" strokeWidth={3.5} strokeLinecap="round" />
          <g clipPath="url(#cclip)">
            <clipPath id="cclip"><path d="M30 14 V160 a14 14 0 0 0 14 14 h62 a14 14 0 0 0 14 -14 V14 Z" /></clipPath>
            <rect x={30} y={174 - fillH} width={90} height={fillH} fill="url(#cw)" />
            <rect x={30} y={174 - fillH} width={90} height={fillH} fill="#f59e0b" opacity={tint} />
            <rect x={30} y={174 - saltH} width={90} height={saltH} fill="#d97706" opacity={0.55} />
          </g>
          {[0, 1, 2, 3].map((i) => <line key={i} x1={28} x2={38} y1={174 - (i + 1) * (H / 4)} y2={174 - (i + 1) * (H / 4)} stroke="#475569" strokeWidth={1.5} />)}
          <text x={75} y={170} textAnchor="middle" fontSize={11} fontWeight={700} fill="#78350f">{salt > 0 ? `тұз ${salt} г` : ''}</text>
          {water > 0 && <text x={75} y={174 - saltH - 10} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1e3a8a">су {water} г</text>}
        </svg>

        <div className="min-w-[210px] max-w-[260px] flex-1 space-y-2 text-[14.5px] text-slate-800">
          <label className="block">
            <span className="flex justify-between font-semibold"><span style={{ color: '#d97706' }}>Тұз (еріген зат)</span><b>{salt} г</b></span>
            <input type="range" min={0} max={100} step={1} value={salt} onChange={(e) => setSalt(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="block">
            <span className="flex justify-between font-semibold"><span style={{ color: '#2563eb' }}>Су (еріткіш)</span><b>{water} г</b></span>
            <input type="range" min={0} max={300} step={5} value={water} onChange={(e) => setWater(Number(e.target.value))} className="w-full accent-blue-600" />
          </label>
          <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200">
            <div>Ерітінді = {salt} + {water} = <b>{total} г</b></div>
            <div className="mt-0.5">p = {salt} : {total || 0} · 100% = <b className="text-blue-700">{total ? pTxt : '0'} %</b></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setWater(Math.min(300, water + 50))} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">+ 50 г су</button>
            <button onClick={() => setSalt(Math.min(100, salt + 10))} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">+ 10 г тұз</button>
            <button onClick={() => { setSalt(20); setWater(80) }} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">↺</button>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-center text-[13px] leading-relaxed text-slate-500">Су қосқанда еріген зат массасы өзгермейді, ерітінді массасы артады, сондықтан концентрация азаяды. Тұз қосқанда концентрация артады.</figcaption>
    </figure>
  )
}
