import { NextResponse } from 'next/server'
import { GoogleGenAI, Modality } from '@google/genai'
import { coachAccess, studentContext } from '@/lib/coachServer'
import { VOICE_MAX_SECONDS, rankLive, voiceSystem } from '@/lib/coachVoice'
import { throttleCheck, throttleFail } from '@/lib/security'
import { logServerError } from '@/lib/serverLog'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

// Клиент бұл конфигпен қосылады; нұсқаулықтың өзі токенде бекітілген (оқушы өзгерте алмайды)
const LIVE_CONFIG = {
  responseModalities: [Modality.AUDIO],
  // Транскрипция тек экранға көрсету үшін: тілді қазақша/орысша деп нұсқаймыз (әйтпесе түрікше, латынша жазып жібереді)
  inputAudioTranscription: { languageCodes: ['kk', 'ru'], customVocabulary: ['НЗМ', 'Белес', 'ньютон', 'вольт', 'ампер', 'бөлшек', 'теңдеу', 'периметр', 'ауданы', 'пайыз', 'жылдамдық', 'уақыт', 'қашықтық'] },
  outputAudioTranscription: {},
  // Басып тұрып сөйлеу: бастау/аяқтауды оқушы өзі белгілейді (сыныптағы шу әңгімені бұзбасын)
  realtimeInputConfig: { automaticActivityDetection: { disabled: true } },
}

async function pickLiveModel(key: string): Promise<string | null> {
  const forced = process.env.GEMINI_LIVE_MODEL?.trim()
  if (forced) return forced
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, cache: 'no-store' })
  if (!r.ok) return null
  const d = await r.json()
  const names = (d.models ?? []).filter((m: any) => (m.supportedGenerationMethods ?? []).includes('bidiGenerateContent')).map((m: any) => String(m.name).replace(/^models\//, ''))
  return rankLive(names)
}

// POST: 1 реттік уақытша токен береді. Негізгі GEMINI_API_KEY оқушының құрылғысына түспейді.
export async function POST() {
  const a = await coachAccess()
  if (a.err) return a.err
  const me = a.me!
  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) return NextResponse.json({ error: 'Дауыстық көмекші әлі қосылмаған. Мұғаліміңе айт.' }, { status: 503 })
  const limit = [`voice:bt:${me.id}`]
  if (await throttleCheck(limit)) return NextResponse.json({ error: 'Бүгін дауыспен көп сөйлестің. Кейінірек қайта кір немесе жазып сұра.' }, { status: 429 })
  try {
    const model = await pickLiveModel(key)
    if (!model) return NextResponse.json({ error: 'Дауыстық модель табылмады (Gemini кілтінде Live қолжетімсіз).' }, { status: 503 })
    const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: 'v1alpha' } })
    const system = voiceSystem(await studentContext(me, a.group?.name))
    const now = Date.now()
    const tok = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + (VOICE_MAX_SECONDS + 60) * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60_000).toISOString(),
        liveConnectConstraints: { model, config: { ...LIVE_CONFIG, systemInstruction: system } },
        httpOptions: { apiVersion: 'v1alpha' },
      },
    })
    await throttleFail(limit) // әр сессия санауышқа қосылады
    return NextResponse.json({ token: tok.name, model, maxSeconds: VOICE_MAX_SECONDS })
  } catch (e) {
    await logServerError('coach-voice', e)
    return NextResponse.json({ error: 'Дауыстық көмекші қосыла алмады. Кейінірек қайталап көр.' }, { status: 502 })
  }
}
