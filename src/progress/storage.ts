import type { ExerciseId } from '../curriculum'

const KEY = 'database-learning-lab:progress:v1'
export type Progress = { completed: string[]; lastRoute: string; theme: 'dark' | 'light' }
const empty: Progress = { completed: [], lastRoute: '', theme: 'dark' }

export function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty
    const value = JSON.parse(raw) as Partial<Progress>
    return {
      completed: Array.isArray(value.completed) ? value.completed.filter((x): x is string => typeof x === 'string') : [],
      lastRoute: typeof value.lastRoute === 'string' ? value.lastRoute : '',
      theme: value.theme === 'light' ? 'light' : 'dark',
    }
  } catch { return empty }
}

export function writeProgress(value: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(value)) } catch { /* Storage can be disabled or full. */ }
}

export function scenarioKey(exercise: ExerciseId, scenario: string) { return `${exercise}:${scenario}` }
