// Offline sound and vibration alerts for the training timer.
import { Capacitor } from '@capacitor/core'
import { Haptics } from '@capacitor/haptics'
import { getSettings } from './store'

let ctx: AudioContext | null = null

/** Must be called from a user gesture once, so the WebView allows audio later. */
export function unlockAudio() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx ??= new AC()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  } catch {
    /* audio unavailable */
  }
}

function tone(freq: number, startIn: number, dur: number) {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  const t = ctx.currentTime + startIn
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

export type AlertKind = 'work' | 'rest' | 'finish' | 'tick'

export function alert(kind: AlertKind) {
  const s = getSettings()
  if (s.sound && ctx) {
    try {
      if (kind === 'work') {
        tone(880, 0, 0.18)
        tone(880, 0.25, 0.18)
      } else if (kind === 'rest') tone(520, 0, 0.35)
      else if (kind === 'finish') {
        tone(660, 0, 0.2)
        tone(880, 0.22, 0.2)
        tone(1100, 0.44, 0.35)
      } else tone(740, 0, 0.08)
    } catch {
      /* ignore */
    }
  }
  if (s.vibration && kind !== 'tick') {
    const ms = kind === 'finish' ? 600 : 300
    if (Capacitor.isNativePlatform()) Haptics.vibrate({ duration: ms }).catch(() => {})
    else navigator.vibrate?.(ms)
  }
}
