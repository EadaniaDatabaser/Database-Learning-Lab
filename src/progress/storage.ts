import type { ExerciseId } from '../curriculum'

const KEY = 'database-learning-lab:progress:v3'
const LEGACY_KEYS = ['database-learning-lab:progress:v2', 'database-learning-lab:progress:v1']
export type Progress = { completed: string[]; lastRoute: string; theme: 'dark' | 'light' }
const empty: Progress = { completed: [], lastRoute: '', theme: 'dark' }

export function readProgress(): Progress {
  try {
    const current = localStorage.getItem(KEY)
    const migrating = !current
    const raw = current ?? LEGACY_KEYS.map(key => localStorage.getItem(key)).find(value => value !== null) ?? null
    if (!raw) return empty
    const value = JSON.parse(raw) as Partial<Progress>
    return {
      completed: Array.isArray(value.completed) ? value.completed.filter((x): x is string => typeof x === 'string' && (!migrating || !/^d1-(?:0[5-9]|1[0-3]):/.test(x))) : [],
      lastRoute: migrating && typeof value.lastRoute === 'string' && value.lastRoute.includes('/part/2/') ? '#/day/1/part/2/exercise/d1-05/scenario/1' : typeof value.lastRoute === 'string' ? value.lastRoute : '',
      theme: value.theme === 'light' ? 'light' : 'dark',
    }
  } catch { return empty }
}

export function writeProgress(value: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(value)) } catch { /* Storage can be disabled or full. */ }
}

export function scenarioKey(exercise: ExerciseId, scenario: string) { return `${exercise}:${scenario}` }
