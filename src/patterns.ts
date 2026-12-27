export type Label = 'BAJADA' | 'EXPLOSIVA' | 'IZQUIERDA' | 'DERECHA' | 'PAUSA'
export type Cue = { label: Label; beats: number; depth?: number; side?: number; rep?: boolean }
export type Step = Cue & { ex: Ex; set: number; from: number; to: number; rest?: boolean }
const c = (label: Label, beats: number, depth?: number, side = 0, rep = false): Cue => ({ label, beats, depth, side, rep })
const up = (beats = 1) => c('EXPLOSIVA', beats, 0, 0, true)

export const EXERCISES = {
  tempo: { name: 'Tempo 3-1-X', hint: 'Baja en 3, aguanta 1, sube rápido', cues: [c('BAJADA',3,1), c('PAUSA',1), up()] },
  pulsos: { name: 'Pulsos abajo', hint: 'Dos rebotes cortos antes de subir', cues: [c('BAJADA',2,1), c('EXPLOSIVA',1,.6), c('BAJADA',1,1), c('EXPLOSIVA',1,.6), c('BAJADA',1,1), up()] },
  arquero: { name: 'Arquero', hint: 'Manos muy abiertas; carga un lado', cues: [c('IZQUIERDA',2,1,-1), up(), c('DERECHA',2,1,1), up()] },
  escalonadas: { name: 'Escalonadas', hint: 'Serie impar: mano izquierda adelantada. Par: derecha', cues: [c('BAJADA',2,1), c('PAUSA',1), up()] },
  plio: { name: 'Pliométricas', hint: 'Despega las manos y aterriza suave', cues: [c('BAJADA',2,1), up(), c('PAUSA',2)] },
  pike: { name: 'Pike', hint: 'Cadera alta, cabeza hacia delante de las manos', cues: [c('BAJADA',3,1), c('PAUSA',1), up(2)] },
}
export type Ex = keyof typeof EXERCISES
export type Mode = Ex | 'rutina'
const ROUTINE: Ex[] = ['tempo', 'pike', 'arquero', 'escalonadas', 'pulsos']

export const exerciseFor = (mode: Mode, set: number): Ex =>
  mode === 'rutina' ? ROUTINE[(set - 1) % ROUTINE.length] : mode

export function* plan(mode: Mode, reps: number, bpm: number): Generator<Step, never> {
  let depth = 0
  for (let set = 1; ; set++) {
    const ex = exerciseFor(mode, set)
    for (let done = 0; done < reps; ) {
      for (const cue of EXERCISES[ex].cues) {
        const to = cue.depth ?? depth
        yield { ...cue, ex, set, from: depth, to }
        depth = to
        if (cue.rep && ++done >= reps) break
      }
    }
    yield { ...c('PAUSA', Math.round(bpm / 2)), ex, set, from: depth, to: 0, rest: true }
    depth = 0
  }
}
