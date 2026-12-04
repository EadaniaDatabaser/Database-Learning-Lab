import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EMPTY_LOGICAL_MODEL,
  addColumn,
  addTable,
  ensureTable,
  isForeignKey,
  isPrimaryKey,
  junctionKeysAreValid,
  markDesignApplied,
  markOperation,
  operationIsRejected,
  removeColumn,
  setColumnFlags,
  table,
} from '../src/exercises/day-2/relational-model/model.ts'

test('logical model adds each table and column once and permits correction', () => {
  let model = addTable(EMPTY_LOGICAL_MODEL, 'Artist')
  model = addTable(model, 'Artist')
  model = addColumn(model, 'Artist', 'ArtistID')
  model = addColumn(model, 'Artist', 'ArtistID')
  assert.equal(model.tables.length, 1)
  assert.equal(table(model, 'Artist').columns.length, 1)
  model = removeColumn(model, 'Artist', 'ArtistID')
  assert.equal(table(model, 'Artist').columns.length, 0)
})

test('new columns start without an implicitly chosen datatype', () => {
  const model = addColumn(addTable(EMPTY_LOGICAL_MODEL, 'Artist'), 'Artist', 'ArtistID')
  assert.equal(table(model, 'Artist').columns[0].type, '')
})

test('a multivalued artist genre is represented by a composite-key table', () => {
  let model = addTable(EMPTY_LOGICAL_MODEL, 'Artist')
  model = addColumn(model, 'Artist', 'ArtistID', 'Integer')
  model = setColumnFlags(model, 'Artist', 'ArtistID', { pk: true })
  model = ensureTable(model, 'ArtistGenre', [
    { name: 'ArtistID', type: 'Integer', pk: true, fk: true, reference: 'Artist.ArtistID' },
    { name: 'Genre', type: 'String', pk: true },
  ])
  assert.equal(junctionKeysAreValid(model, 'ArtistGenre', { ArtistID: 'Artist.ArtistID' }, ['ArtistID', 'Genre']), true)
})

test('a junction table can use a composite primary key and reference both entities', () => {
  let model = ensureTable(EMPTY_LOGICAL_MODEL, 'ArtistConcert', [
    { name: 'ArtistID', type: 'Integer', pk: true, fk: true, reference: 'Artist.ArtistID' },
    { name: 'ConcertID', type: 'Integer', pk: true, fk: true, reference: 'Concert.ConcertID' },
  ])
  model = setColumnFlags(model, 'ArtistConcert', 'ArtistID', { pk: true, fk: true, reference: 'Artist.ArtistID' })
  assert.equal(isPrimaryKey(model, 'ArtistConcert', 'ArtistID'), true)
  assert.equal(isPrimaryKey(model, 'ArtistConcert', 'ConcertID'), true)
  assert.equal(isForeignKey(model, 'ArtistConcert', 'ArtistID', 'Artist.ArtistID'), true)
  assert.equal(isForeignKey(model, 'ArtistConcert', 'ConcertID', 'Concert.ConcertID'), true)
  assert.equal(junctionKeysAreValid(model, 'ArtistConcert', {
    ArtistID: 'Artist.ArtistID',
    ConcertID: 'Concert.ConcertID',
  }, ['ArtistID', 'ConcertID']), true)
  assert.equal(junctionKeysAreValid(model, 'ArtistConcert', {
    ArtistID: 'Artist.ArtistID',
    ConcertID: 'Stage.StageID',
  }, ['ArtistID', 'ConcertID']), false)
  assert.equal(junctionKeysAreValid(model, 'ArtistConcert', {
    ArtistID: 'Artist.ArtistID',
    ConcertID: 'Concert.ConcertID',
  }, ['ArtistID']), false)
})

test('attribute and relationship design checkpoints keep selection separate from application', () => {
  const model = markDesignApplied({ ...EMPTY_LOGICAL_MODEL, selectedDesigns: { address: 'parts' } }, 'address', 'parts')
  assert.equal(model.selectedDesigns.address, 'parts')
  assert.equal(model.appliedDesigns.address, 'parts')
})

test('the simulated operations are rejected only when their relevant constraint is enabled', () => {
  assert.equal(operationIsRejected('missing-stage', ['fk']), true)
  assert.equal(operationIsRejected('missing-stage', []), false)
  assert.equal(operationIsRejected('no-stage', ['notnull']), true)
  assert.equal(operationIsRejected('same-genre', ['pk']), true)
  assert.equal(operationIsRejected('two-manages', ['unique']), true)
  assert.equal(operationIsRejected('duplicate-email', ['unique']), true)
  assert.equal(operationIsRejected('no-email', ['notnull']), true)
  assert.equal(operationIsRejected('multi-stage', ['fk', 'notnull']), false)
  assert.equal(operationIsRejected('unused-artist', ['fk', 'pk']), false)
  assert.deepEqual(markOperation(EMPTY_LOGICAL_MODEL, 'multi-stage').verifiedOperations, ['multi-stage'])
})
