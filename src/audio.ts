import type { Label } from './patterns'
const FREQ: Record<Label, number> = { BAJADA: 220, EXPLOSIVA: 880, IZQUIERDA: 440, DERECHA: 554, PAUSA: 330 }

// Debe llamarse desde un toque: así iOS desbloquea el audio.
export function createAudio() {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (session) session.type = 'playback'
  const ctx = new AudioContext()
  const src = ctx.createBufferSource()
  src.buffer = ctx.createBuffer(1, 1, 22050)
  src.connect(ctx.destination)
  src.start()
  void ctx.resume()
  return ctx
}
export function beep(ctx: AudioContext, at: number, label: Label, volume = 0.35) {
  const osc = ctx.createOscillator(), gain = ctx.createGain()
  osc.type = label === 'EXPLOSIVA' ? 'square' : 'triangle'
  osc.frequency.value = FREQ[label]
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.14)
  osc.connect(gain).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + 0.15)
}
