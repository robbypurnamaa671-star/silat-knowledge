import { BookOpen, Dumbbell, Hand, ShieldAlert, Star } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { setSettings } from '../lib/store'
import { Logo } from './Logo'
import { Button, Input } from './ui'

const FEATURES = [
  { icon: BookOpen, title: 'Learn the foundations', text: 'History, philosophy, principles and vocabulary of Pencak Silat, step by step.' },
  { icon: Hand, title: 'Explore techniques', text: 'Stances, footwork and techniques with diagrams, safety notes and common mistakes.' },
  { icon: Dumbbell, title: 'Train at your own pace', text: 'Build solo sessions, use the timer and keep a training history.' },
  { icon: Star, title: 'Make it yours', text: 'Favorites, notes, collections and progress, stored only on this device.' },
]

export default function Onboarding() {
  const nav = useNavigate()
  const [name, setName] = useState('')
  const finish = (to?: string) => {
    setSettings({ onboarded: true, name: name.trim().slice(0, 40) })
    if (to) nav(to)
  }
  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="Welcome">
      <div className="pt-safe pb-safe mx-auto flex min-h-full max-w-md flex-col px-5">
        <div className="hero relative -mx-5 mb-5 overflow-hidden px-6 pt-10 pb-8 text-white">
          <div className="hero-pattern absolute inset-0 opacity-60" aria-hidden />
          <div className="relative">
            <Logo size={56} />
            <h1 className="mt-4 text-2xl font-bold tracking-tight">Silat Knowledge</h1>
            <p className="mt-1 text-[15px] text-white/85">A learning library and training companion for Pencak Silat.</p>
          </div>
        </div>
        <ul className="space-y-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong dark:text-accent">
                <Icon size={20} />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex gap-3 rounded-2xl border border-warn/30 bg-warn/10 p-4 text-sm">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-warn" />
          <p>
            <b>A companion, not a teacher.</b> Learn partner techniques, throws, locks and weapons only with a qualified instructor. Techniques differ between schools: where
            this app and your teacher differ, follow your teacher.
          </p>
        </div>
        <label className="mt-5 block">
          <span className="mb-1.5 block text-sm font-medium">What should we call you? (optional)</span>
          <Input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="given-name" />
        </label>
        <p className="mt-3 text-xs text-muted">Everything stays on this device. No account, no internet connection and no tracking.</p>
        <div className="mt-auto flex flex-col gap-2 pt-6 pb-6">
          <Button variant="primary" size="lg" onClick={() => finish('/c/intro')}>
            Start with the basics
          </Button>
          <Button variant="ghost" onClick={() => finish()}>
            Explore first
          </Button>
        </div>
      </div>
    </div>
  )
}
