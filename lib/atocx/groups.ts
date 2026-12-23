// AtoC English қосылған топтар (клиентте де қолданылады): Белестің барлық ағылшын топтары
import { isAtocGroup } from '../atoc'
import { vocabLevelEnabled } from '../vocabLevel'

const EXTRA = ['adults', 'eng11', 'a1a2']
export const atocxEnabled = (groupId: string, name?: string | null) => isAtocGroup(groupId, name) || vocabLevelEnabled(groupId) || EXTRA.includes(groupId)
