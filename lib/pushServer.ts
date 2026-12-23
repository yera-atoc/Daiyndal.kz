// Web Push: оқушының телефонына еске салу. VAPID кілттері алғаш қажет болғанда сервер өзі жасап,
// bt_push_config кестесінде сақтайды (тек service role оқиды) — сырттан ешкім енгізбейді.
import webpush from 'web-push'
import { supabaseAdmin } from './supabaseAdmin'

type Vapid = { publicKey: string; privateKey: string }
let cached: Vapid | null = null

export async function vapid(): Promise<Vapid> {
  if (cached) return cached
  const { data } = await supabaseAdmin.from('bt_push_config').select('data').eq('id', 'vapid').maybeSingle()
  if (data?.data?.publicKey && data?.data?.privateKey) return (cached = data.data as Vapid)
  const keys = webpush.generateVAPIDKeys()
  // Екі сұрау қатар келсе — біріншісі ғана сақталады
  await supabaseAdmin.from('bt_push_config').upsert({ id: 'vapid', data: keys }, { onConflict: 'id', ignoreDuplicates: true })
  const again = await supabaseAdmin.from('bt_push_config').select('data').eq('id', 'vapid').single()
  return (cached = again.data!.data as Vapid)
}

export type PushSub = { endpoint: string; keys: { p256dh: string; auth: string } }

/** Бір жазылымға хабар; 404/410 — жазылым ескірген (оқушы рұқсатты өшірген), өшіреміз */
export async function sendPush(sub: PushSub, payload: { title: string; body: string; url: string; tag?: string }): Promise<'ok' | 'gone' | 'error'> {
  const v = await vapid()
  try {
    await webpush.sendNotification(sub, JSON.stringify(payload), {
      vapidDetails: { subject: 'mailto:info@daiyndal.kz', publicKey: v.publicKey, privateKey: v.privateKey },
      TTL: 4 * 3600,
      urgency: 'normal',
    })
    return 'ok'
  } catch (e: any) {
    if (e?.statusCode === 404 || e?.statusCode === 410) {
      await supabaseAdmin.from('bt_push_subs').delete().eq('endpoint', sub.endpoint)
      return 'gone'
    }
    return 'error'
  }
}
