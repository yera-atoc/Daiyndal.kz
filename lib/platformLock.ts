// Дайындық платформалары (AtoC, Zholtay.Math) көрінеді, бірақ кейбір топтарға әзірге жабық.
// Мұғалім ашқысы келсе — тізімнен топты алып тастау жеткілікті.
export const PLATFORM_LOCKED_GROUPS: string[] = [] // 24.12: 5-сыныптарға ашылды (жабу керек болса — топ id-лерін осында жазу)
export const platformLocked = (groupId: string | null | undefined) => PLATFORM_LOCKED_GROUPS.includes(groupId ?? '')
