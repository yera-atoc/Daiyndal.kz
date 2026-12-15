import { belesType } from '@/lib/belesFonts'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={belesType}>{children}</div>
}
