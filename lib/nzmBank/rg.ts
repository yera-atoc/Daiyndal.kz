// Reading Grammar — НЗМ 6 сынып тобына күнделікті тапсырма: күніне 2 мәтін × 6 сұрақ.
// Грамматика жеке тест емес: НИШ reading форматындағы мәтін ішінде тексеріледі
// (шақтардың реті, есімдіктің сілтемесі, байланыстырғыштар, модальдар, шартты сөйлем, ырықсыз етіс т.б.).
// Әр сұрақтың түсіндірмесі қазақша — ереже қысқа беріледі. Қор 30 күнге жазылған, сосын басынан қайталанады.
import { dayIndex } from '../daily'
import type { Row } from './types'
import { RG_1 } from './rg1'
import { RG_2 } from './rg2'
import { RG_3 } from './rg3'
import { RG_4 } from './rg4'
import { RG_5 } from './rg5'
import { RG_6 } from './rg6'

export type RgText = { title: string; focus: string; passage: string; rows: Row[] }
export type RgDay = [RgText, RgText]

export const RG_START = '2026-12-25'
export const RG_DAYS: RgDay[] = [...RG_1, ...RG_2, ...RG_3, ...RG_4, ...RG_5, ...RG_6]

/** Reading Grammar күнінің реттік нөмірі (0…29) немесе әлі басталмаса -1 */
export function rgDay(day: string): number {
  const d = dayIndex(day) - dayIndex(RG_START)
  return d < 0 ? -1 : d % RG_DAYS.length
}
