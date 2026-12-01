export type RedundancyCategory = 0 | 1 | 2

export function isExactSelection(selected: string[], expected: string[]) {
  const selectedSet = new Set(selected)
  const expectedSet = new Set(expected)
  return selectedSet.size === selected.length
    && expectedSet.size === expected.length
    && selectedSet.size === expectedSet.size
    && [...expectedSet].every(value => selectedSet.has(value))
}

export function isCorrectCategoryChoice(selected: number | undefined, expected: RedundancyCategory) {
  return selected === expected
}

export function areRequiredCardsCorrect(correctCards: Record<number, boolean>, requiredCount: number) {
  return Array.from({ length: requiredCount }, (_, index) => correctCards[index] === true).every(Boolean)
}

export function areAllPairsCorrect(correctPairs: Record<number, boolean>, pairCount: number) {
  return Array.from({ length: pairCount }, (_, index) => correctPairs[index] === true).every(Boolean)
}
