"use client";
import { CEFR, cefrResult } from "@/lib/cefr";

/** Сөздік деңгей тесті: оқушының деңгейі (A1–C2) және әр деңгей бойынша нәтиже */
export default function CefrCard({
  stats,
}: {
  stats: { topic: string; correct: number; total: number }[];
}) {
  const cr = cefrResult(stats);
  if (!cr) return null;
  return (
    <div className="mt-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-4">
      <div className="flex items-center gap-4">
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-white shadow">
          <span
            className="text-3xl font-extrabold"
          >
            {cr.level ? cr.label : "<A1"}
          </span>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Сөздік деңгейің · CEFR
          </div>
          <div className="text-xl font-extrabold">
            {cr.level ? `${cr.label} деңгейі` : "A1-ден төмен"}
          </div>
          <p className="mt-0.5 text-sm text-slate-600">{cr.note}</p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {cr.rows.map((r) => (
          <div key={r.level} className="flex items-center gap-2 text-sm">
            <span className="w-8 font-bold">{r.level}</span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full ${r.passed ? "bg-emerald-500" : "bg-amber-500"}`}
                style={{ width: `${Math.round(r.pct * 100)}%` }}
              />
            </div>
            <span className="w-24 whitespace-nowrap text-right text-xs tabular-nums text-slate-600">
              {r.correct}/{r.total} · {Math.round(r.pct * 100)}%
            </span>
            <span className={r.passed ? "text-emerald-600" : "text-amber-600"}>
              {r.passed ? "✓" : "…"}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1">
        {CEFR.map((l) => (
          <span
            key={l}
            className={`rounded-md px-2 py-0.5 text-xs font-bold ${cr.level === l ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"}`}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}
