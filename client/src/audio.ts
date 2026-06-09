// ============================================================
// Audio engine — playful sound effects (Web Audio) + Pip's voice
// (Web Speech API). No external assets, fully offline.
// ============================================================

let ctx: AudioContext | null = null
function ac(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

/** Call once on first user gesture to unlock audio on mobile/Safari. */
export function unlockAudio() {
  ac()
  // nudge speech synthesis awake
  try { window.speechSynthesis?.getVoices() } catch {}
}

type ToneOpts = {
  freq: number
  dur?: number
  type?: OscillatorType
  vol?: number
  at?: number          // start offset (seconds)
  glideTo?: number     // glide frequency
}
function tone({ freq, dur = 0.18, type = 'sine', vol = 0.25, at = 0, glideTo }: ToneOpts) {
  const c = ac()
  const t0 = c.currentTime + at
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur)
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(gain).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

export const Sfx = {
  tap() {
    tone({ freq: 520, glideTo: 760, dur: 0.12, type: 'triangle', vol: 0.22 })
  },
  pop() {
    tone({ freq: 320, glideTo: 880, dur: 0.16, type: 'sine', vol: 0.28 })
  },
  correct() {
    const notes = [660, 880, 1180]
    notes.forEach((f, i) => tone({ freq: f, dur: 0.2, type: 'triangle', vol: 0.26, at: i * 0.09 }))
  },
  wrong() {
    tone({ freq: 300, glideTo: 180, dur: 0.3, type: 'sawtooth', vol: 0.18 })
  },
  whoosh() {
    tone({ freq: 200, glideTo: 900, dur: 0.35, type: 'sine', vol: 0.12 })
  },
  star() {
    tone({ freq: 1320, dur: 0.18, type: 'triangle', vol: 0.2 })
    tone({ freq: 1760, dur: 0.22, type: 'triangle', vol: 0.18, at: 0.06 })
  },
  fanfare() {
    // C E G C up — happy little victory
    const seq = [523, 659, 784, 1046, 1318]
    seq.forEach((f, i) => {
      tone({ freq: f, dur: 0.26, type: 'triangle', vol: 0.26, at: i * 0.13 })
      tone({ freq: f / 2, dur: 0.26, type: 'sine', vol: 0.12, at: i * 0.13 })
    })
  },
  unlock() {
    const seq = [392, 523, 659, 880]
    seq.forEach((f, i) => tone({ freq: f, dur: 0.22, type: 'sine', vol: 0.22, at: i * 0.1 }))
  },
}

// ---------------- Pip's voice ----------------
let voice: SpeechSynthesisVoice | null = null
function pickVoice() {
  const synth = window.speechSynthesis
  if (!synth) return null
  const voices = synth.getVoices()
  if (!voices.length) return null
  // Prefer a bright, friendly English voice; avoid robotic defaults where possible.
  const prefer = [
    /samantha/i, /karen/i, /tessa/i, /zira/i, /google uk english female/i,
    /google us english/i, /female/i, /english/i,
  ]
  for (const re of prefer) {
    const v = voices.find(v => re.test(v.name) || re.test(v.lang))
    if (v) return v
  }
  return voices[0]
}

let onCaption: ((text: string) => void) | null = null
export function setCaptionHandler(fn: (t: string) => void) { onCaption = fn }

let muted = false
export function setMuted(m: boolean) {
  muted = m
  if (m) window.speechSynthesis?.cancel()
}
export function isMuted() { return muted }

/** Pip speaks. Returns a promise that resolves when finished (or immediately if muted). */
export function say(text: string): Promise<void> {
  onCaption?.(text)
  if (muted || !('speechSynthesis' in window)) return Promise.resolve()
  return new Promise(resolve => {
    const synth = window.speechSynthesis
    synth.cancel()
    if (!voice) voice = pickVoice()
    const u = new SpeechSynthesisUtterance(text)
    if (voice) u.voice = voice
    u.pitch = 1.5   // higher = cuter/younger character
    u.rate = 1.0
    u.volume = 1
    u.onend = () => resolve()
    u.onerror = () => resolve()
    synth.speak(u)
  })
}

export function stopTalking() { window.speechSynthesis?.cancel() }

// voices load async in some browsers
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { voice = pickVoice() }
}
