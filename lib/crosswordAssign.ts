// Қай топ оқушыларына қай сканворд берілді (оқушы кабинетінде «Сканворд» қойындысы)
export const CROSSWORD_GROUPS: Record<string, string[]> = {
  eng5g3: ['a2-30', 'a2-family-20'], // 5 сынып · 3-топ (English)
}
export const crosswordsFor = (groupId: string) => CROSSWORD_GROUPS[groupId] ?? []
