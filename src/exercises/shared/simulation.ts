export type Player = { name: string; level: number; gold: number }
export type AppState = { running: boolean; player: Player | null; serialized: string; disk: string }
export const newPlayer = (): Player => ({ name: 'Player', level: 1, gold: 100 })
export function serializePlayer(player: Player) { return JSON.stringify(player, null, 2) }
export function savePlayer(player: Player): string { return serializePlayer(player) }
export function writeSnapshot(snapshot: string): string { return snapshot }
export function stopApplication(state: AppState): AppState { return { ...state, running: false, player: null, serialized: '' } }
export function startApplication(disk: string): AppState {
  return { running: true, player: disk ? JSON.parse(disk) as Player : newPlayer(), serialized: '', disk }
}
export function loadPlayer(state: AppState): AppState {
  return state.disk ? { ...state, player: JSON.parse(state.disk) as Player } : state
}
export function playerMatches(player: Player | null, level: number, gold: number) {
  return player?.level === level && player.gold === gold
}

export type RefMember = { memberId: number; name: string }
export type RefBook = { bookId: number; title: string }
export type RefLoan = { memberId: number | null; bookId: number }
export function invalidLoans(members: RefMember[], books: RefBook[], loans: RefLoan[]) {
  return loans.filter(loan => !members.some(member => member.memberId === loan.memberId) || !books.some(book => book.bookId === loan.bookId))
}
export function bookHasSingleActiveLoan(loans: RefLoan[]) {
  return new Set(loans.map(loan => loan.bookId)).size === loans.length
}

export type RedundancyCategory = 0 | 1 | 2
export function classifyRepeatedFact<T extends Record<string, string | number>>(rows: T[], ownerKey: keyof T, valueKey: keyof T): RedundancyCategory {
  const facts = new Map<string, Set<string>>()
  for (const row of rows) {
    const owner = String(row[ownerKey])
    const values = facts.get(owner) ?? new Set<string>()
    values.add(String(row[valueKey]))
    facts.set(owner, values)
  }
  const repeated = [...facts.values()].filter(values => values.size > 0)
  const hasRedundancy = rows.length > facts.size
  if (!hasRedundancy) return 0
  return repeated.some(values => values.size > 1) ? 2 : 1
}

export type ItemLocation = 'inventory' | 'stash' | 'lost' | 'both'
export function transferItem(start: ItemLocation, failBetweenSteps: boolean, atomic: boolean): ItemLocation {
  if (atomic) return failBetweenSteps ? start : start === 'inventory' ? 'stash' : 'inventory'
  if (start === 'inventory') return failBetweenSteps ? 'lost' : 'stash'
  return failBetweenSteps ? 'both' : 'inventory'
}
