import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  bookHasSingleActiveLoan,
  classifyRepeatedFact,
  invalidLoans,
  loadPlayer,
  newPlayer,
  playerMatches,
  savePlayer,
  startApplication,
  stopApplication,
  transferItem,
  writeSnapshot,
} from '../src/exercises/shared/simulation.ts'
import { readProgress, writeProgress } from '../src/progress/storage.ts'

const memoryStorage = () => {
  const data = new Map()
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
  }
}

describe('persistence simulation', () => {
  it('keeps unsaved RAM changes out of disk and drops them on stop', () => {
    const disk = savePlayer(newPlayer())
    const changed = { ...newPlayer(), level: 3, gold: 175 }
    assert.equal(disk.includes('175'), false)
    assert.deepEqual(stopApplication({ running: true, player: changed, serialized: '', disk }), {
      running: false, player: null, serialized: '', disk,
    })
  })

  it('restores a serialized copy after restart', () => {
    const player = { name: 'Player', level: 4, gold: 250 }
    const state = startApplication(savePlayer(player))
    assert.deepEqual(state.player, player)
    assert.equal(playerMatches(state.player, 4, 250), true)
  })

  it('keeps serialization as a snapshot until a file is written', () => {
    const original = newPlayer()
    const snapshot = savePlayer(original)
    original.level = 8
    assert.equal(JSON.parse(snapshot).level, 1)
    assert.equal(writeSnapshot(snapshot), snapshot)
    assert.equal(JSON.parse(startApplication(snapshot).disk).level, 1)
  })

  it('creates a new player when no save file exists', () => {
    assert.deepEqual(startApplication('').player, { name: 'Player', level: 1, gold: 100 })
  })

  it('loads the previous saved state over current RAM values', () => {
    const state = {
      running: true,
      player: { name: 'Player', level: 8, gold: 500 },
      serialized: '',
      disk: savePlayer({ name: 'Player', level: 5, gold: 200 }),
    }
    assert.deepEqual(loadPlayer(state).player, { name: 'Player', level: 5, gold: 200 })
  })
})

describe('references and transactions', () => {
  it('detects invalid references and duplicate active loans for a physical book', () => {
    const members = [{ memberId: 1, name: 'Anna' }]
    const books = [{ bookId: 4, title: 'Dune' }]
    assert.equal(invalidLoans(members, books, [{ memberId: 99, bookId: 4 }]).length, 1)
    assert.equal(bookHasSingleActiveLoan([{ memberId: 1, bookId: 4 }, { memberId: 1, bookId: 4 }]), false)
    assert.equal(bookHasSingleActiveLoan([{ memberId: 1, bookId: 4 }]), true)
  })

  it('distinguishes equal values for different objects from repeated or conflicting facts', () => {
    assert.equal(classifyRepeatedFact([{ person: 'Anna', age: 25 }, { person: 'Peter', age: 25 }], 'person', 'age'), 0)
    assert.equal(classifyRepeatedFact([{ product: 42, country: 'Schweiz' }, { product: 42, country: 'Schweiz' }], 'product', 'country'), 1)
    assert.equal(classifyRepeatedFact([{ product: 42, country: 'Schweiz' }, { product: 42, country: 'USA' }], 'product', 'country'), 2)
    assert.equal(classifyRepeatedFact([{ order: 101, price: 899 }, { order: 102, price: 1099 }], 'order', 'price'), 0)
  })

  it('shows loss and duplication in partial moves, and rollback in an atomic move', () => {
    assert.equal(transferItem('inventory', true, false), 'lost')
    assert.equal(transferItem('inventory', false, false), 'stash')
    assert.equal(transferItem('inventory', true, true), 'inventory')
    assert.equal(transferItem('inventory', false, true), 'stash')
  })
})

describe('local progress storage', () => {
  it('recovers safely from missing and malformed browser data', () => {
    globalThis.localStorage = memoryStorage()
    assert.deepEqual(readProgress(), { completed: [], lastRoute: '', theme: 'dark' })
    localStorage.setItem('database-learning-lab:progress:v1', '{not json')
    assert.deepEqual(readProgress(), { completed: [], lastRoute: '', theme: 'dark' })
    localStorage.setItem('database-learning-lab:progress:v1', JSON.stringify({ completed: 'invalid', lastRoute: 42, theme: 'blue' }))
    assert.deepEqual(readProgress(), { completed: [], lastRoute: '', theme: 'dark' })
  })

  it('stores only local completion, route and theme preferences', () => {
    globalThis.localStorage = memoryStorage()
    const progress = { completed: ['d1-01:1'], lastRoute: '#/day/1/part/1/exercise/d1-01/scenario/1', theme: 'light' }
    writeProgress(progress)
    assert.deepEqual(readProgress(), progress)
  })
})
