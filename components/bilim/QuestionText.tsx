import { parseCompare } from '@/lib/compareRows'
import { renderMath, renderStatement } from '@/components/bilim/MathText'

/** Сұрақ мәтіні. Сандық сипаттама болса — шарты үстінде, A қатары солда, B қатары оңда (НЗМ кестесі). */
export default function QuestionText({ text }: { text: string }) {
  const c = parseCompare(text)
  if (!c) return <p className="whitespace-pre-line font-semibold leading-snug">{renderStatement(text)}</p>
  return (
    <div>
      {c.cond && <p className="mb-2 whitespace-pre-line text-center font-semibold leading-snug">{renderStatement(c.cond)}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] overflow-hidden rounded-xl border-2 border-slate-800 text-center">
        <div className="bg-slate-800 py-1.5 text-xs font-bold tracking-wide text-white">A ҚАТАРЫ</div>
        <div className="border-l border-slate-600 bg-slate-800 py-1.5 text-xs font-bold tracking-wide text-white">B ҚАТАРЫ</div>
        <div className="flex min-h-[3.5rem] min-w-0 items-center justify-center break-words p-2 text-[15px] font-semibold leading-snug [overflow-wrap:anywhere]">{renderMath(c.a)}</div>
        <div className="flex min-h-[3.5rem] min-w-0 items-center justify-center break-words border-l-2 border-slate-800 p-2 text-[15px] font-semibold leading-snug [overflow-wrap:anywhere]">{renderMath(c.b)}</div>
      </div>
    </div>
  )
}
