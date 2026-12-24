// Дайындық платформалары (AtoC, Zholtay.Math) көрінеді, бірақ кейбір топтарға әзірге жабық.
// Мұғалім ашқысы келсе — тізімнен топты алып тастау жеткілікті.
export const PLATFORM_LOCKED_GROUPS = ['eng5e', 'eng5g3', 'nzm5', 'gmx4u1ulz'] // 5-сыныптар
export const platformLocked = (groupId: string | null | undefined) => PLATFORM_LOCKED_GROUPS.includes(groupId ?? '')
