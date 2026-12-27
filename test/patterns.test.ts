import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EXERCISES, plan, type Mode } from '../src/patterns.ts'

const modes = [...Object.keys(EXERCISES), 'rutina'] as Mode[]

test('cada serie tiene las repeticiones pedidas y acaba en un descanso de unos 30 s', () => {
  for (const mode of modes) for (const reps of [4, 6, 8, 10, 12, 15, 20]) {
    const gen = plan(mode, reps, 60)
    for (let set = 1; set <= 6; set++) {
      let count = 0, step = gen.next().value
      for (; !step.rest; step = gen.next().value) if (step.rep) count++
      assert.equal(count, reps, `${mode}, serie ${set}`)
      assert.equal(step.beats, 30)
      assert.equal(step.from, 0, 'se descansa arriba')
    }
  }
})
