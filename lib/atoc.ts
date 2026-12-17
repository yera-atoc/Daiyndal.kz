// AtoC · Pre-IELTS (daiyndal-kz.vercel.app/atoc/): Белестің 7–10-сынып ағылшын топтарына арналған курс.
export const ATOC_URL = '/atoc/'
export const ATOC_GROUPS = ['preielts1', 'preielts810', 'eng9']

/** 7–10-сыныптың ағылшын тобы ма: Pre-IELTS топтары және «English - 7/8/9/10 class» сияқты атаулар */
export const isAtocGroup = (groupId: string, name?: string | null) =>
  ATOC_GROUPS.includes(groupId) || /pre-?ielts/i.test(name ?? '') || /english\s*[-–·]?\s*(7|8|9|10)\b(?!\d)/i.test(name ?? '') || /^(7|8|9|10)\s*(-|–)?\s*(сынып|class).*english/i.test(name ?? '')
