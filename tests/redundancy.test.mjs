import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  areAllPairsCorrect,
  areRequiredCardsCorrect,
  isCorrectCategoryChoice,
  isExactSelection,
} from '../src/exercises/day-1/part-1/d1-02-redundancy/logic.ts'

describe('D1.02 answer evaluation', () => {
  it('accepts a row selection only when it contains exactly the conflict rows', () => {
    const expected = ['101', '102', '103']
    assert.equal(isExactSelection(['103', '101', '102'], expected), true)
    assert.equal(isExactSelection(['101', '102'], expected), false)
    assert.equal(isExactSelection(['101', '102', '103', '104'], expected), false)
    assert.equal(isExactSelection([], []), true)
  })

  it('does not count an incorrect or missing classification as correct', () => {
    assert.equal(isCorrectCategoryChoice(2, 2), true)
    assert.equal(isCorrectCategoryChoice(1, 2), false)
    assert.equal(isCorrectCategoryChoice(undefined, 2), false)
  })

  it('requires all mandatory cards to be correct before completion', () => {
    assert.equal(areRequiredCardsCorrect({ 0: true, 1: true, 2: true, 3: true, 4: true }, 5), true)
    assert.equal(areRequiredCardsCorrect({ 0: true, 1: true, 2: false, 3: true, 4: true }, 5), false)
    assert.equal(areRequiredCardsCorrect({ 0: true, 1: true, 2: true, 3: true }, 5), false)
  })

  it('requires every comparison pair to be correct before completion', () => {
    assert.equal(areAllPairsCorrect({ 0: true, 1: true, 2: true }, 3), true)
    assert.equal(areAllPairsCorrect({ 0: true, 1: false, 2: true }, 3), false)
  })
})
