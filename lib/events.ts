// Кабинеттегі кері санақ: топтан тыс маңызды оқиғалар (мысалы, қаладағы сынақ тест)
export type CabinetEvent = { id: string; title: string; place: string; at: string; note?: string; groups: RegExp }

const NZM6 = /^(?=.*(нзм|nis|ниш))(?=.*(^|[^0-9])6([^0-9]|$))/i

export const EVENTS: CabinetEvent[] = [
  { id: 'krg-2026-12-19', title: 'Қарағандыдағы сынақ тест', place: 'Қарағанды', at: '2026-12-19T09:00:00+05:00', note: 'НЗМ форматы: математика, сандық сипаттама, жаратылыстану, қазақ, орыс, ағылшын тілдері.', groups: NZM6 },
]

export function eventsFor(groupId: string, groupName: string, now = Date.now()): CabinetEvent[] {
  return EVENTS.filter((e) => (groupId === 'nzm' || e.groups.test(groupName)) && Date.parse(e.at) + 3 * 3600_000 > now)
}
