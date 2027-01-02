import { weeklyDate } from '@/lib/weeklyTest'
import { NextResponse } from 'next/server'
import { groupMaterials } from '@/lib/teacherAssign'
import { currentStudent } from '@/lib/bilimTestAuth'
import { listExams, listGroups, listStudents, listSubmissionsMany, saveExam, finalizeExpiredDrafts } from '@/lib/bilimTestStore'
import { eveningVocabEnabled, eveningVocabExam, eveningVocabId, isEveningVocabId } from '@/lib/eveningVocab'
import { almatyDay, dailyVocabKind, dailyVocabExam, dailyVocabId, isDailyVocabId, dailyVocabDay, dailyVariants, onlyTodayDaily } from '@/lib/vocabDaily'
import { DEFAULT_SUBJECTS, examFor, forStudent, liveSubjects, opensLater, examTitle, gradeSubject, ranking, resultOpenFor, rowTotal, shortName } from '@/lib/bilimTest'
import { resultSummary } from '@/lib/bilimTestResults'
import { isLevelVocabId } from '@/lib/vocabLevel'
import { seasonView } from '@/lib/bilimSeasonServer'
import { seasonFor } from '@/lib/bilimSeason'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const fetchCache = 'force-no-store'

// Оқушының кабинеті: ашық сынақтар және жарияланған нәтижелер
export async function GET() {
  try {
    const me = await currentStudent()
    if (!me) return NextResponse.json({ error: 'Кіру керек' }, { status: 401 })
    const [groups, allRaw, peers] = await Promise.all([listGroups(), listExams(me.group_id, 'all'), listStudents(me.group_id)])
    const all = allRaw.filter((e) => examFor(e, me.full_name)) // жеке тапсырмалар тек өз иесіне
    const exams = all.filter((e) => !e.practice && !e.standalone)
    // Күнделікті сөздік (English-Adults, Pre-IELTS): бүгінгі 100 сөз жоқ болса — жасаймыз
    const groupName = groups.find((g) => g.id === me.group_id)?.name
    const today = almatyDay()
    const vk = dailyVocabKind(groupName)
    if (vk) {
      for (let v = 1; v <= dailyVariants(today, vk); v++) {
        if (all.some((e) => e.id === dailyVocabId(me.group_id, today, vk, v))) continue
        const ex = dailyVocabExam(me.group_id, today, vk, v)
        await saveExam(ex).catch(() => null)
        all.push({ ...ex, questions: {} })
      }
    }
    // Кешкі «Evening English Vocabulary» (НЗМ-1): бүгінгісі жоқ болса — жасаймыз (19:00-ге дейін кері санақ, 23:00-де жабылады)
    if (eveningVocabEnabled(groupName) && !all.some((e) => e.id === eveningVocabId(me.group_id, today))) {
      const ex = eveningVocabExam(me.group_id, today)
      await saveExam(ex).catch(() => null)
      all.push({ ...ex, questions: {} })
    }
    // Күнделікті сөздіктің соңғы 30 күні көрінеді (өткен сөздерді қайталау үшін); кешкі тесттер — 7 күн
    const weekAgo = almatyDay(Date.now() - 6 * 86400000)
    const monthAgo = almatyDay(Date.now() - 29 * 86400000)
    const drills = all.filter(
      (e) =>
        e.practice &&
        // Vocabulary бөлімінің тесттері (Daily Vocabulary, өзі жасаған) — өз бетінде көрсетіледі
        !isLevelVocabId(e.id) &&
        !(isDailyVocabId(e.id) && dailyVocabDay(e.id) < monthAgo) &&
        // НЗМ 6 (B1–B2): тек бүгінгі күнделікті тесттер ашық
        !(onlyTodayDaily(vk) && isDailyVocabId(e.id) && dailyVocabDay(e.id) !== today) &&
        // Кіші сыныптар тобында ересектердің (A1–A2) күнделікті тесті көрінбейді
        !(vk !== 'std' && /_vocab-day-\d/.test(e.id))
    )
    const tests = all.filter((e) => !e.practice && !!e.standalone && !(isEveningVocabId(e.id) && e.id.slice(-10) < weekAgo))
    const names = new Set(peers.map((p) => p.full_name))

    // Тапсырмаларды алдын ала бір рет жүктейміз: ашық/жарияланған сынақтар — бүкіл топтікі (рейтинг үшін), жаттығулар — тек өзімдікі
    // Уақыты біткен, бірақ «Тапсыру» басылмаған пәндер — сақталған жауаптардан тапсырылады
    const timed = [...exams, ...tests].filter((e) => e.subjects.some((x) => x.minutes))
    if (timed.length) await finalizeExpiredDrafts({ student_name: me.full_name, exam_ids: timed.map((e) => e.id) }, (eid, sid) => timed.find((e) => e.id === eid)?.subjects.find((x) => x.id === sid)?.minutes).catch(() => 0)
    const listed = [...exams, ...tests].filter((e) => !opensLater(e) && (liveSubjects(forStudent(e, me.full_name)).length > 0 || e.published || (!!e.reveal_at && Date.now() < Date.parse(e.reveal_at))))
    const [subsBy, mySubsBy, materials, season] = await Promise.all([
      listSubmissionsMany(listed.map((e) => e.id)),
      listSubmissionsMany(drills.map((e) => e.id), me.full_name),
      groupMaterials(me.group_id).catch(() => []),
      seasonFor(me.group_id, groupName) ? seasonView(me.group_id, { id: me.id }) : Promise.resolve(null),
    ])

    const open = []
    const upcoming = []
    const waiting: { id: string; title: string; reveal_at: string }[] = []
    const results = []
    // Жеке ресми тесттер (сөздік тест т.б.) — айлық сынақтармен бірге: ашық болса тапсырады, жарияланса нәтижесі мен орны көрінеді
    for (const e of [...exams, ...tests].sort((a, b) => a.month.localeCompare(b.month) || Number(!!a.standalone) - Number(!!b.standalone)).reverse()) {
      // Кесте бойынша кейін ашылатын сынақ: кері санақ үшін ғана (пәндер жабық)
      if (opensLater(e)) {
        upcoming.push({ id: e.id, weekly: !!weeklyDate(e), title: e.title, opens_at: e.opens_at, subjects: e.subjects.map((s) => s.name) })
        continue
      }
      const live = liveSubjects(forStudent(e, me.full_name))
      const isOpen = live.length > 0
      // Тапсырылды, бірақ нәтиже кесте бойынша кейін шығады (мысалы, 19:00-де)
      if (!isOpen && !e.published && e.reveal_at && Date.now() < Date.parse(e.reveal_at) && (subsBy.get(e.id) ?? []).some((s) => s.student_name === me.full_name))
        waiting.push({ id: e.id, title: e.title, reveal_at: e.reveal_at })
      if (!isOpen && !e.published) continue
      const subs = subsBy.get(e.id) ?? []
      const mine = subs.filter((s) => s.student_name === me.full_name)
      if (isOpen) {
        open.push({
          id: e.id,
          title: e.title,
          shuffle: !!e.shuffle,
          ...(e.standalone ? { standalone: true } : {}),
          ...(weeklyDate(e) ? { weekly: true } : {}),
          subjects: e.subjects.map((s) => ({
            id: s.id,
            name: s.name,
            questions: s.questions,
            options: s.options,
            ...(s.minutes ? { minutes: s.minutes } : {}),
            ...(s.penalty ? { penalty: s.penalty, per: s.max / s.questions } : {}),
            ...(s.multiFrom ? { multiFrom: s.multiFrom } : {}),
            ...(s.instant ? { instant: true } : {}),
            open: live.includes(s.id),
            done: mine.some((m) => m.subject === s.id),
          })),
        })
      }
      if (mine.length && resultOpenFor(e, me.full_name, mine.map((m) => m.subject))) {
        const rk = ranking(e, subs.filter((s) => names.has(s.student_name)))
        const wd = weeklyDate(e)
        results.push({ ...resultSummary(e, mine, rk.place[me.full_name] ?? null, rk.of), ...(e.standalone ? { standalone: true } : {}), ...(wd ? { weekDate: wd } : {}) })
      }
    }
    // Дайындық: өткен айлардың сынағы. Әр пән бойынша соңғы тапсырғандағы балл.
    const practice = []
    // Дайындық: жаңа ай жоғарыда, бір айдың ішінде — 1-нұсқадан 10-нұсқаға қарай
    // Күнделікті сөздік — ең жоғарыда, бүгінгісі бірінші
    const dayFirst = (a: string, b: string) => Number(isDailyVocabId(b)) - Number(isDailyVocabId(a)) || (isDailyVocabId(a) ? dailyVocabDay(b).localeCompare(dailyVocabDay(a)) || a.localeCompare(b) : 0)
    for (const e of [...drills].sort((a, b) => dayFirst(a.id, b.id) || b.month.localeCompare(a.month) || a.id.localeCompare(b.id))) {
      const mine = mySubsBy.get(e.id) ?? []
      practice.push({
        id: e.id,
        title: e.title,
        month: e.month,
        subjects: e.subjects.map((s) => {
          const sub = mine.find((m) => m.subject === s.id)
          const g = sub ? gradeSubject(s, e.answer_key[s.id], sub.answers) : null
          return { id: s.id, name: s.name, questions: s.questions, max: s.max, score: g?.score ?? null, correct: g?.correct ?? null }
        }),
      })
    }

    // Сайтқа дейін тапсырылған айлар (Excel-ден енгізілген баллдар, мысалы Қыркүйек): кабинетте де көрінсін
    const grp = groups.find((g) => g.id === me.group_id)
    const tmpl = grp?.subjects?.length ? grp.subjects : DEFAULT_SUBJECTS
    const mineRow = peers.find((p) => p.id === me.id)?.legacy_scores ?? {}
    for (const month of Object.keys(mineRow).sort().reverse()) {
      if (exams.some((e) => e.month === month)) continue
      const row = mineRow[month]
      // Сол айда топта тапсырылған пәндер (біреуі болса да): максимум толық болсын, тапсырмаған пән «Тапсырмаған» деп көрінсін
      const subj = tmpl.filter((t) => peers.some((p) => typeof p.legacy_scores?.[month]?.[t.id] === 'number'))
      const total = rowTotal(row)
      if (!subj.length || total === null) continue
      const others = peers
        .map((p) => ({ p, t: rowTotal(p.legacy_scores?.[month]) }))
        .filter((x): x is { p: (typeof peers)[number]; t: number } => x.t !== null)
        .sort((a, b) => b.t - a.t)
      results.push({
        examId: `legacy:${month}`,
        legacy: true,
        title: examTitle(month),
        month,
        subjects: subj.length,
        taken: subj.filter((t) => typeof row?.[t.id] === 'number').length,
        correct: null,
        wrong: null,
        blank: null,
        score: total,
        max: subj.reduce((a, t) => a + t.max, 0),
        place: 1 + others.filter((x) => x.t > total).length,
        of: others.length,
        rows: subj.map((t) => ({ id: t.id, name: t.name, short: t.short, score: typeof row[t.id] === 'number' ? (row[t.id] as number) : null, max: t.max })),
        // Топ рейтингі: басқалардың аты қысқа («Оразалы Ж.»)
        table: others.map((x) => ({
          place: 1 + others.filter((y) => y.t > x.t).length,
          name: x.p.id === me.id ? x.p.full_name : shortName(x.p.full_name),
          me: x.p.id === me.id,
          scores: x.p.legacy_scores[month],
          total: x.t,
        })),
      } as any)
    }

    return NextResponse.json(
      {
        student: { id: me.id, name: me.full_name },
        group: { id: me.group_id, name: groups.find((g) => g.id === me.group_id)?.name ?? '', subjects: (groups.find((g) => g.id === me.group_id)?.subjects ?? []).map((x) => x.name) },
        open,
        upcoming,
        waiting,
        now: Date.now(),
        results,
        practice,
        // Мұғалім берген материалдар («Сабақтар» бөлімі)
        materials,
        // Маусым: айлар бойынша нәтиже және рейтинг (НЗМ: Қыркүйек → Наурыз)
        season,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
