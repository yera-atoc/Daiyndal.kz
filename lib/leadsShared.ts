// Браузерде де, серверде де қолданылатын өтінім ережелері
export const LEAD_SLA_HOURS = 24
/** Жаңа өтінімге 24 сағат ішінде хабарласпаса — кешіккен */
export const leadOverdue = (createdAt: string, status: string, now = Date.now()) => status === 'new' && now - new Date(createdAt).getTime() > LEAD_SLA_HOURS * 3600_000
