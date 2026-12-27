import { useEffect, useRef, useState } from 'react'
import { beep, createAudio } from './audio'
import Anatomy from './components/Anatomy'
import Lane, { type Ev } from './components/Lane'
import { useStored, useWakeLock } from './hooks'
import { EXERCISES, exerciseFor, plan, type Mode } from './patterns'

export default function App() {
  const [mode, setMode] = useStored<Mode>('mode', 'tempo')
  const [bpm, setBpm] = useStored('bpm', 60)
  const [reps, setReps] = useStored('reps', 8)
  const [auto, setAuto] = useStored('auto', true)
  const [best, setBest] = useStored('best', 0)
  const [status, setStatus] = useState<'stop' | 'play' | 'pause'>('stop')
  const [score, setScore] = useState({ total: 0, streak: 0 })
  const [safe, setSafe] = useState(false)
  const [now, setNow] = useState(0)
  const run = useRef<{ ctx: AudioContext; gen: ReturnType<typeof plan>; events: Ev[]; next: number; start: number } | null>(null)
  const autoRef = useRef(auto)
  autoRef.current = auto
  useWakeLock(status === 'play')

  const add = (n: number) => setScore(s => ({ total: Math.max(0, s.total + n), streak: Math.max(0, s.streak + n) }))
  // El récord se guarda al terminar o al salir, para que un «+1» corregido no lo infle.
  const total = useRef(score.total)
  total.current = score.total
  const saveBest = () => setBest(b => Math.max(b, total.current))
  useEffect(() => {
    const save = () => { if (document.hidden) saveBest() }
    document.addEventListener('visibilitychange', save)
    return () => document.removeEventListener('visibilitychange', save)
  }, [])

  const pause = () => { void run.current?.ctx.suspend(); setStatus('pause') }
  const stop = () => { saveBest(); void run.current?.ctx.close(); run.current = null; setStatus('stop'); setNow(0) }
  const play = () => {
    if (run.current) void run.current.ctx.resume()
    else {
      const ctx = createAudio(), beat = 60 / bpm, start = ctx.currentTime + 4 * beat
      for (let i = 0; i < 4; i++) beep(ctx, ctx.currentTime + .05 + i * beat, 'PAUSA')
      run.current = { ctx, gen: plan(mode, reps, bpm), events: [], next: start, start }
      setScore({ total: 0, streak: 0 })
    }
    setStatus('play')
  }

  useEffect(() => {
    if (status !== 'play') return
    let frame = 0
    const loop = () => {
      const r = run.current!, t = r.ctx.currentTime, beat = 60 / bpm
      while (r.next < t + 6 * beat) {
        const step = r.gen.next().value, dur = step.beats * beat
        r.events.push({ ...step, t: r.next, dur })
        beep(r.ctx, r.next, step.label)
        if (!step.rest) for (let i = 1; i < step.beats; i++) beep(r.ctx, r.next + i * beat, step.label, .08)
        if (step.rest) for (let i = 1; i <= 3; i++) beep(r.ctx, r.next + dur - i * beat, 'PAUSA')
        r.next += dur
      }
      while (r.events[0] && r.events[0].t + r.events[0].dur <= t) {
        if (r.events.shift()!.rep && autoRef.current) add(1)
      }
      setNow(t)
      frame = requestAnimationFrame(loop)
    }
    const hide = () => { if (document.hidden) pause() }
    document.addEventListener('visibilitychange', hide)
    loop()
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', hide) }
  }, [status, bpm])

  const r = run.current
  const cur = r?.events.find(e => now >= e.t && now < e.t + e.dur)
  const ex = cur?.ex ?? (mode === 'rutina' ? 'tempo' : mode)
  const k = cur ? Math.min(1, (now - cur.t) / cur.dur) : 0
  const depth = cur ? cur.from + (cur.to - cur.from) * k * k * (3 - 2 * k) : 0
  const secs = r ? Math.max(0, Math.floor(now - r.start)) : 0
  const lead = r && !cur ? Math.min(4, Math.max(1, Math.ceil((r.start - now) * bpm / 60))) : 0
  const left = cur?.rest ? Math.ceil(cur.t + cur.dur - now) : 0
  const word = status === 'pause' ? 'En pausa' : cur ? (cur.rest ? `DESCANSO ${left}` : cur.label) : r ? `Prepárate ${lead}` : 'FlexBeat Pro'
  const shown = cur?.rest ? exerciseFor(mode, cur.set + 1) : ex
  const needsOk = mode === 'plio' && !safe

  return (
    <main className="mx-auto flex h-full max-w-md flex-col gap-2 px-3 py-2">
      <dl className="grid grid-cols-5 text-center">
        {[['Reps', score.total], ['Serie', cur?.set ?? 0], ['Racha', score.streak], ['Tiempo', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`], ['Récord', Math.max(best, score.total)]].map(([a, b]) =>
          <div key={a}><dd className="text-2xl font-black tabular-nums">{b}</dd><dt className="text-xs opacity-70">{a}</dt></div>)}
      </dl>
      <h1 className="text-center text-5xl font-black leading-tight" aria-live={cur?.rest ? 'off' : 'polite'}>{word}</h1>
      <p className="text-center text-sm opacity-80">{cur?.rest && 'Sigue: '}{EXERCISES[shown].name}: {EXERCISES[shown].hint}</p>
      <Lane events={r?.events ?? []} now={now} ahead={240 / bpm} />
      <Anatomy depth={depth} side={cur?.side ?? 0} ex={ex} />

      {status === 'stop' ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            <select aria-label="Ejercicio" value={mode} onChange={e => setMode(e.target.value as Mode)}>
              <option value="rutina">Rutina completa</option>
              {Object.entries(EXERCISES).map(([id, x]) => <option key={id} value={id}>{x.name}</option>)}
            </select>
            <select aria-label="Repeticiones por serie" value={reps} onChange={e => setReps(+e.target.value)}>
              {[4, 6, 8, 10, 12, 15, 20].map(n => <option key={n} value={n}>{n} por serie</option>)}
            </select>
          </div>
          <label className="flex items-center gap-3 font-bold">{bpm} BPM
            <input className="h-11 flex-1" type="range" min="40" max="120" value={bpm} onChange={e => setBpm(+e.target.value)} />
          </label>
          {mode === 'plio' && <label className="flex gap-2 text-sm text-amber-300">
            <input type="checkbox" checked={safe} onChange={e => setSafe(e.target.checked)} />
            Impacto alto: hago 15 flexiones limpias, no me duelen muñecas ni hombros y el suelo no resbala.
          </label>}
        </>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          <button onClick={() => add(-1)}>−1</button>
          <button onClick={() => add(1)}>+1</button>
          <button onClick={() => setScore(s => ({ ...s, streak: 0 }))}>Fallé</button>
          <button onClick={stop}>Terminar</button>
        </div>
      )}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <button className="!bg-red-600 text-xl" disabled={needsOk} onClick={status === 'play' ? pause : play}>
          {status === 'play' ? 'Pausar' : status === 'pause' ? 'Seguir' : 'Empezar'}
        </button>
        <button onClick={() => setAuto(!auto)} aria-pressed={auto}>Manos libres: {auto ? 'sí' : 'no'}</button>
      </div>
    </main>
  )
}
