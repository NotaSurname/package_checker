import { type ReactNode } from 'react'
import { Link } from '@adonisjs/inertia/react'
import { ArrowLeft } from 'lucide-react'
import Logo from '~/ui/components/logo'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-neutral-50 dark:bg-neutral-950">
      <header className="flex items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <Link
          route="home"
          className="inline-flex items-center gap-1 text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-stone-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Retour
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-6">
        <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl shadow-neutral-200/50 sm:p-8 dark:border-white/10 dark:bg-white/3 dark:shadow-black/40">
          {children}
        </div>
      </main>
    </div>
  )
}
