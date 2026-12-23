// AtoC English қосылған топтар (клиентте де қолданылады): Белестің барлық ағылшын топтары
import { isAtocGroup } from '../atoc'
import { vocabLevelEnabled } from '../vocabLevel'

const EXTRA = ['adults', 'eng11', 'a1a2']
export const atocxEnabled = (groupId: string, name?: string | null) => isAtocGroup(groupId, name) || vocabLevelEnabled(groupId) || EXTRA.includes(groupId)

/** Емтиханға дайындық (мақсат, күнделікті жоспар, болжам): 8–11-сынып және ересектер */
export const EXAM_GROUPS = ['preielts810', 'eng9', 'eng11', 'preielts1', 'adults']
export const examPrepEnabled = (groupId: string) => EXAM_GROUPS.includes(groupId)
