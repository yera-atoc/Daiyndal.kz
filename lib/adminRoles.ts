// Шектеулі әкімші («кеңсе»): тек оқушылар, топтар, қатысу, төлемдер, өтінімдер және ата-аналарға WhatsApp хабар.
// Логин осы тізімде болса (кіші әріппен) — кіргенде сессиясы «o-<id>» болып белгіленеді.
export const OFFICE_ADMINS = ['belesadmin']
export const isOfficeLogin = (username: string) => OFFICE_ADMINS.includes(username.trim().toLowerCase())

// Кеңсе әкімшісіне ашық беттер (?view=) және API жолдары
export const OFFICE_VIEWS = ['students', 'groups', 'attendance', 'payments', 'parents', 'leads', 'lessons'] as const
const OFFICE_API: { prefix: string; methods?: string[] }[] = [
  { prefix: '/api/crm', methods: ['GET', 'POST'] },
  { prefix: '/api/students' },
  { prefix: '/api/payments' },
  { prefix: '/api/attendance' },
  { prefix: '/api/groups', methods: ['GET'] },
  { prefix: '/api/admin/parents' },
  { prefix: '/api/admin/leads' }, // сайттан түскен өтінімдер — әкімші қоңырау шалады
  { prefix: '/api/lesson', methods: ['GET', 'POST'] }, // сабақ журналы: қатысуды белгілеу (PIN-дер мен тесттер route ішінде жабық)
  { prefix: '/api/admin/today', methods: ['GET', 'POST'] }, // POST — тек төлем әрекеттері (route ішінде тексеріледі)
  { prefix: '/api/admin/login' },
  { prefix: '/api/admin/logout' },
  { prefix: '/api/files' },
  { prefix: '/api/log' },
]
export function officeApiAllowed(path: string, method: string) {
  if (/^\/api\/students\/[^/]+\/credentials/.test(path)) return false // оқушы логин/құпия сөздері — жабық
  if (path.startsWith('/api/lesson/') && method !== 'GET' && method !== 'HEAD') return false // КТП, көмек — тек көру
  return OFFICE_API.some((r) => (path === r.prefix || path.startsWith(r.prefix + '/')) && (!r.methods || r.methods.includes(method) || method === 'HEAD'))
}
