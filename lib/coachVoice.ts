// Дауыстық көмекші (Gemini Live): нұсқаулық және модель таңдау. Таза функциялар — тесттеледі.
import { coachSystem } from './coach'

export const VOICE_MAX_SECONDS = 300 // бір сессия — 5 минут

export function voiceSystem(context: string): string {
  return `${coachSystem(context)}

Бұл — ДАУЫСТЫҚ сөйлесу, сен оқушымен тірі әңгімелесіп тұрғандай сөйле:
- Бір жауап — 1–3 қысқа сөйлем. Ұзақ дәріс оқыма, әңгімені бөлек-бөлек бөліп жүргіз.
- Жауаптың соңында кейде бір қысқа сұрақ қой (түсіндің бе? бірге шығарайық па?).
- Тізім, нөмірлеу, жұлдызша, смайл, белгі айтпа. Формуланы сөзбен айт (мысалы «екіге бөлінген бес»).
- Оқушының сөзі қазақша немесе орысша болады (латын әрпімен жазылған, түрікше не ағылшынша деп ойлама). Түсінбесең, қайталап айтуын сыпайы сұра.
- Тек қазақша сөйле; оқушы орысша не ағылшынша сөйлесе — сол тілде жауап бер. Математикалық терминдерді қазақша айт.
- Сәлемдесуді қысқа жаса: аты және бір жылы сөз. Бірінші болып бүгінгі оқу жоспарын сұра.`
}

/** Live (bidiGenerateContent) модельдерінің ішінен ең жаңасын таңдайды: 3.x > 2.5, native audio алда, preview/exp кейін */
export function rankLive(names: string[]): string | null {
  const score = (n: string) => {
    const v = parseFloat((/gemini-(?:live-)?(\d+(?:\.\d+)?)/.exec(n) ?? [])[1] ?? '0')
    return v * 10 + (/native-audio|audio/.test(n) ? 3 : 0) + (/flash/.test(n) ? 2 : 0) - (/lite/.test(n) ? 1 : 0) - (/preview|exp/.test(n) ? 2 : 0) - (/translate|transcribe|thinking/.test(n) ? 50 : 0)
  }
  return [...names].filter((n) => /live|native-audio/.test(n)).sort((a, b) => score(b) - score(a))[0] ?? null
}
