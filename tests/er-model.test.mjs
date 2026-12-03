import test from 'node:test'
import assert from 'node:assert/strict'
import {
  addEntity,
  addRelation,
  connectionViolation,
  createInitialModel,
  DESCRIPTIVE_ATTRIBUTES,
  FESTIVAL_REQUIREMENTS,
  EXPECTED_COMPOSITE_COMPONENTS,
  KEY_REQUIREMENT,
  modelErrors,
  placeAttribute,
  removeEntity,
  removeRelation,
  setMinMax,
  setCompositeComponents,
  setNotation,
  setPrimaryKey,
  setRelationAttempt,
  setTotalParticipation,
} from '../src/exercises/day-1/part-2/er-model/model.ts'

test('ER model enforces attribute ownership and stable keys', () => {
  let model = addEntity(createInitialModel(), 'volunteer')
  model = placeAttribute(model, 'volunteerId', 'volunteer')
  assert.equal(model.placements.volunteerId, 'volunteer')
  assert.equal(placeAttribute(model, 'artistId', 'volunteer').placements.artistId, undefined)
  model = setPrimaryKey(model, 'volunteer', 'volunteerId')
  assert.equal(model.primaryKeys.volunteer, 'volunteerId')
  assert.equal(setPrimaryKey(model, 'volunteer', 'email').primaryKeys.volunteer, 'volunteerId')
})

test('removing an entity also removes its dependent relationships and key', () => {
  let model = addRelation(createInitialModel(), 'responsibleFor')
  model = placeAttribute(model, 'volunteerId', 'volunteer')
  model = setPrimaryKey(model, 'volunteer', 'volunteerId')
  model = removeEntity(model, 'volunteer')
  assert.deepEqual(model.entities, ['stage'])
  assert.deepEqual(model.relations, [])
  assert.equal(model.primaryKeys.volunteer, undefined)
  assert.equal(model.placements.volunteerId, undefined)
})

test('relationship removal clears only that relationship and its derived rules', () => {
  let model = addRelation(createInitialModel(), 'worksAt')
  model = addRelation(model, 'responsibleFor')
  model = setMinMax(model, 'worksAt', 'left', 0, 'N')
  model = placeAttribute(model, 'volunteerId', 'volunteer')
  model = setPrimaryKey(model, 'volunteer', 'volunteerId')
  model = removeRelation(model, 'worksAt')
  assert.deepEqual(model.relations, ['responsibleFor'])
  assert.equal(model.maxima.worksAt, undefined)
  assert.equal(model.minMax.worksAt, undefined)
  assert.ok(model.entities.includes('volunteer'))
  assert.equal(model.primaryKeys.volunteer, 'volunteerId')
})

test('incorrect relation endpoints remain visible as an attempt and block verification', () => {
  let model = addRelation(createInitialModel(), 'hosts')
  model = removeRelation(model, 'hosts')
  model = setRelationAttempt(model, 'hosts', { name: 'Hosts', left: 'artist', right: 'concert' })
  assert.equal(model.relationAttempts.hosts?.left, 'artist')
  assert.ok(modelErrors(model).some(error => error.includes('Hosts er stadig tegnet med forkerte entiteter')))
})

test('surrogate identifiers are introduced at the key step, not in the initial data requirements', () => {
  assert.ok(FESTIVAL_REQUIREMENTS.slice(0, 6).every(requirement => !/artistnummer|scenenummer|koncertnummer|medlemsnummer/i.test(requirement.text)))
  assert.match(KEY_REQUIREMENT, /surrogate key/i)
  assert.ok(Object.values(DESCRIPTIVE_ATTRIBUTES).every(attributes => !attributes.some(id => /Id$/.test(id))))
})

test('composite Address requires the learner-selected component attributes', () => {
  const incomplete = setCompositeComponents(createInitialModel(), 'address', ['streetName', 'phoneNumber'])
  assert.deepEqual(incomplete.compositeComponents.address, ['streetName', 'phoneNumber'])
  assert.ok(modelErrors(incomplete).some(error => error.includes('Address mangler de korrekte bestanddele')))
  const complete = setCompositeComponents(incomplete, 'address', EXPECTED_COMPOSITE_COMPONENTS)
  assert.ok(!modelErrors(complete).some(error => error.includes('Address mangler de korrekte bestanddele')))
})

test('connection rules reject duplicate pairs and one-to-many conflicts', () => {
  const oneToOne = [{ left: 'Anna', right: 'Main Stage' }]
  assert.ok(connectionViolation('responsibleFor', oneToOne, { left: 'Anna', right: 'Forest Stage' }))
  assert.ok(connectionViolation('responsibleFor', oneToOne, { left: 'Peter', right: 'Main Stage' }))
  assert.ok(connectionViolation('performsAt', oneToOne, { left: 'Anna', right: 'Main Stage' }))
  assert.equal(connectionViolation('performsAt', oneToOne, { left: 'Anna', right: 'Forest Stage' }), null)
})

test('notation and min-max updates preserve the shared rule values', () => {
  let model = setMinMax(createInitialModel(), 'performsAt', 'right', 1, 'N')
  model = setTotalParticipation(model, 'performsAt', 'right', true)
  model = setNotation(model, 'minmax')
  assert.deepEqual(model.minMax.performsAt, { left: { min: 0, max: 'N' }, right: { min: 1, max: 'N' } })
  assert.equal(model.totalParticipation.performsAt?.right, true)
  assert.equal(model.notation, 'minmax')
})
