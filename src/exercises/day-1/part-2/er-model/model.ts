export type EntityId = 'artist' | 'stage' | 'concert' | 'volunteer'
export type AttributeId =
  | 'artistId' | 'artistName' | 'country' | 'formationYear' | 'genre'
  | 'stageId' | 'stageName' | 'capacity'
  | 'concertId' | 'date' | 'startTime' | 'endTime' | 'duration'
  | 'volunteerId' | 'volunteerName' | 'email' | 'address' | 'streetName' | 'houseNumber' | 'postalCode' | 'city' | 'phoneNumber'
  | 'fee' | 'workFunction' | 'area' | 'stageNumber'
export type RelationId = 'performsAt' | 'hosts' | 'worksAt' | 'responsibleFor'
export type AttributeKind = 'simple' | 'composite' | 'single' | 'multivalued' | 'derived'
export type Maximum = 'one' | 'many'
export type Notation = 'classic' | 'minmax'

export type ERModel = {
  entities: EntityId[]
  placements: Partial<Record<AttributeId, EntityId>>
  attributeKinds: Partial<Record<AttributeId, AttributeKind[]>>
  compositeComponents: Partial<Record<AttributeId, AttributeId[]>>
  primaryKeys: Partial<Record<EntityId, AttributeId>>
  relations: RelationId[]
  identifiedRelations: RelationId[]
  identifiedRelationAttributes: AttributeId[]
  relationNames: Partial<Record<RelationId, string>>
  relationAttempts: Partial<Record<RelationId, { name: string; left: EntityId; right: EntityId }>>
  relationAttributes: Partial<Record<RelationId, AttributeId[]>>
  maxima: Partial<Record<RelationId, { left: Maximum; right: Maximum }>>
  totalParticipation: Partial<Record<RelationId, { left: boolean; right: boolean }>>
  minMax: Partial<Record<RelationId, { left: { min: number; max: number | 'N' }; right: { min: number; max: number | 'N' } }>>
  notation: Notation
}

export const ENTITY_DEFINITIONS: Record<EntityId, { label: string; labelDa: string }> = {
  artist: { label: 'Artist', labelDa: 'Artist' },
  stage: { label: 'Stage', labelDa: 'Scene' },
  concert: { label: 'Concert', labelDa: 'Koncert' },
  volunteer: { label: 'Volunteer', labelDa: 'Frivillig' },
}

export const ATTRIBUTE_DEFINITIONS: Record<AttributeId, { label: string; owner?: EntityId; initialKinds?: AttributeKind[] }> = {
  artistId: { label: 'ArtistID', owner: 'artist' },
  artistName: { label: 'Name', owner: 'artist' },
  country: { label: 'Country', owner: 'artist' },
  formationYear: { label: 'FormationYear', owner: 'artist' },
  genre: { label: 'Genre', owner: 'artist' },
  stageId: { label: 'StageID', owner: 'stage' },
  stageName: { label: 'Name', owner: 'stage' },
  capacity: { label: 'Capacity', owner: 'stage' },
  concertId: { label: 'ConcertID', owner: 'concert' },
  date: { label: 'Date', owner: 'concert' },
  startTime: { label: 'StartTime', owner: 'concert' },
  endTime: { label: 'EndTime', owner: 'concert' },
  duration: { label: 'Duration', owner: 'concert' },
  volunteerId: { label: 'VolunteerID', owner: 'volunteer' },
  volunteerName: { label: 'Name', owner: 'volunteer' },
  email: { label: 'Email', owner: 'volunteer' },
  address: { label: 'Address', owner: 'volunteer', initialKinds: ['composite', 'single'] },
  streetName: { label: 'StreetName', owner: 'volunteer' },
  houseNumber: { label: 'HouseNumber', owner: 'volunteer' },
  postalCode: { label: 'PostalCode', owner: 'volunteer' },
  city: { label: 'City', owner: 'volunteer' },
  phoneNumber: { label: 'PhoneNumber', owner: 'volunteer' },
  fee: { label: 'Fee' },
  workFunction: { label: 'WorkFunction' },
  area: { label: 'Area' },
  stageNumber: { label: 'StageNumber' },
}

export const RELATION_DEFINITIONS: Record<RelationId, { label: string; left: EntityId; right: EntityId }> = {
  performsAt: { label: 'Performs at', left: 'artist', right: 'concert' },
  hosts: { label: 'Hosts', left: 'stage', right: 'concert' },
  worksAt: { label: 'Works at', left: 'volunteer', right: 'stage' },
  responsibleFor: { label: 'Responsible for', left: 'volunteer', right: 'stage' },
}

export const FESTIVAL_REQUIREMENTS = [
  { id: 'K01', text: 'For hver artist gemmes artistnavn, oprindelsesland og etableringsår.' },
  { id: 'K02', text: 'En artist kan være tilknyttet flere musikgenrer, men skal have mindst én. Systemet har ikke behov for at registrere yderligere information om de enkelte musikgenrer.' },
  { id: 'K03', text: 'For hver scene gemmes navn og publikumskapacitet.' },
  { id: 'K04', text: 'For hver koncert gemmes dato, starttidspunkt og sluttidspunkt. En koncert starter og slutter på samme dato. Koncertens varighed skal kunne beregnes ud fra start- og sluttidspunktet.' },
  { id: 'K05', text: 'For hver frivillig gemmes navn, e-mail og adresse. Adressen består af vejnavn, husnummer, postnummer og by.' },
  { id: 'K06', text: 'En frivillig kan have flere telefonnumre, men kan også registreres uden et telefonnummer. E-mailadressen er obligatorisk og unik, men kan ændres.' },
  { id: 'K07', text: 'En koncert skal afholdes på præcis én scene. En scene kan bruges til flere koncerter eller registreres uden planlagte koncerter.' },
  { id: 'K08', text: 'En koncert skal have mindst én artist. En artist kan optræde ved flere koncerter eller registreres uden koncerter.' },
  { id: 'K09', text: 'For hver artists deltagelse gemmes honoraret. Samme artist kan kun være tilknyttet samme koncert én gang.' },
  { id: 'K10', text: 'Frivillige og scener kan forbindes på kryds og tværs eller eksistere uden almindelige tilknytninger.' },
  { id: 'K11', text: 'En almindelig frivilligtilknytning gemmer arbejdsfunktionen. Der er højst én funktion for samme frivillige på samme scene.' },
  { id: 'K12', text: 'En frivillig kan være ansvarlig for højst én scene. Hver scene skal have præcis én ansvarlig frivillig.' },
  { id: 'K13', text: 'Sceneansvar og almindeligt arbejde på en scene er uafhængige forbindelser.' },
  { id: 'K14', text: 'Frivillige kan registreres uden at arbejde på eller være ansvarlige for en scene.' },
]

export const KEY_REQUIREMENT = 'Systemet skal kunne skelne mellem hver enkelt artist, scene, koncert og frivillig, også hvis oplysninger som navn ændres eller deles af flere. Tilføj derfor en stabil, unik identifikator, som systemet selv tildeler. Den nye identifikator kaldes en surrogate key.'

export const EXPECTED_ATTRIBUTES: Record<EntityId, AttributeId[]> = {
  artist: ['artistId', 'artistName', 'country', 'formationYear', 'genre'],
  stage: ['stageId', 'stageName', 'capacity'],
  concert: ['concertId', 'date', 'startTime', 'endTime', 'duration'],
  volunteer: ['volunteerId', 'volunteerName', 'email', 'address', 'phoneNumber'],
}

export const DESCRIPTIVE_ATTRIBUTES: Record<EntityId, AttributeId[]> = {
  artist: EXPECTED_ATTRIBUTES.artist.filter(id => id !== 'artistId'),
  stage: EXPECTED_ATTRIBUTES.stage.filter(id => id !== 'stageId'),
  concert: EXPECTED_ATTRIBUTES.concert.filter(id => id !== 'concertId'),
  volunteer: EXPECTED_ATTRIBUTES.volunteer.filter(id => id !== 'volunteerId'),
}

export const EXPECTED_KEYS: Record<EntityId, AttributeId> = {
  artist: 'artistId', stage: 'stageId', concert: 'concertId', volunteer: 'volunteerId',
}

export const EXPECTED_KINDS: Partial<Record<AttributeId, AttributeKind[]>> = {
  genre: ['simple', 'multivalued'],
  phoneNumber: ['simple', 'multivalued'],
  address: ['composite', 'single'],
  duration: ['derived', 'single'],
  streetName: ['simple', 'single'], houseNumber: ['simple', 'single'], postalCode: ['simple', 'single'], city: ['simple', 'single'],
}

export const EXPECTED_COMPOSITE_COMPONENTS: AttributeId[] = ['streetName', 'houseNumber', 'postalCode', 'city']

export const EXPECTED_RELATIONS: RelationId[] = ['performsAt', 'hosts', 'worksAt', 'responsibleFor']

export const EXPECTED_MAXIMA: Record<RelationId, { left: Maximum; right: Maximum }> = {
  performsAt: { left: 'many', right: 'many' },
  hosts: { left: 'many', right: 'one' },
  worksAt: { left: 'many', right: 'many' },
  responsibleFor: { left: 'one', right: 'one' },
}

export const EXPECTED_MIN_MAX: NonNullable<ERModel['minMax']> = {
  performsAt: { left: { min: 0, max: 'N' }, right: { min: 1, max: 'N' } },
  hosts: { left: { min: 0, max: 'N' }, right: { min: 1, max: 1 } },
  worksAt: { left: { min: 0, max: 'N' }, right: { min: 0, max: 'N' } },
  responsibleFor: { left: { min: 0, max: 1 }, right: { min: 1, max: 1 } },
}

export const EXPECTED_TOTAL_PARTICIPATION: NonNullable<ERModel['totalParticipation']> = {
  performsAt: { left: false, right: true },
  hosts: { left: false, right: true },
  worksAt: { left: false, right: false },
  responsibleFor: { left: false, right: true },
}

export function createInitialModel(): ERModel {
  return { entities: [], placements: {}, attributeKinds: {}, compositeComponents: {}, primaryKeys: {}, relations: [], identifiedRelations: [], identifiedRelationAttributes: [], relationNames: {}, relationAttempts: {}, relationAttributes: {}, maxima: {}, totalParticipation: {}, minMax: {}, notation: 'classic' }
}

export function setCompositeComponents(model: ERModel, attribute: AttributeId, components: AttributeId[]): ERModel {
  return { ...model, compositeComponents: { ...model.compositeComponents, [attribute]: [...new Set(components)] } }
}

export function addEntity(model: ERModel, entity: EntityId): ERModel {
  return model.entities.includes(entity) ? model : { ...model, entities: [...model.entities, entity] }
}

export function removeEntity(model: ERModel, entity: EntityId): ERModel {
  const placements = Object.fromEntries(Object.entries(model.placements).filter(([, owner]) => owner !== entity)) as ERModel['placements']
  const relations = model.relations.filter(id => RELATION_DEFINITIONS[id].left !== entity && RELATION_DEFINITIONS[id].right !== entity)
  const relationAttempts = Object.fromEntries(Object.entries(model.relationAttempts).filter(([, attempt]) => attempt.left !== entity && attempt.right !== entity)) as ERModel['relationAttempts']
  const primaryKeys = { ...model.primaryKeys }
  delete primaryKeys[entity]
  return { ...model, entities: model.entities.filter(id => id !== entity), placements, primaryKeys, relations, relationAttempts, compositeComponents: entity === 'volunteer' ? {} : model.compositeComponents,
    relationNames: Object.fromEntries(Object.entries(model.relationNames).filter(([id]) => relations.includes(id as RelationId))),
    relationAttributes: Object.fromEntries(Object.entries(model.relationAttributes).filter(([id]) => relations.includes(id as RelationId))),
    maxima: Object.fromEntries(Object.entries(model.maxima).filter(([id]) => relations.includes(id as RelationId))),
    totalParticipation: Object.fromEntries(Object.entries(model.totalParticipation).filter(([id]) => relations.includes(id as RelationId))),
    minMax: Object.fromEntries(Object.entries(model.minMax).filter(([id]) => relations.includes(id as RelationId))),
  }
}

export function placeAttribute(model: ERModel, attribute: AttributeId, entity: EntityId | null): ERModel {
  if (entity && ATTRIBUTE_DEFINITIONS[attribute].owner !== entity) return model
  if (entity && !model.entities.includes(entity)) return model
  if (entity && Object.entries(model.placements).some(([id, owner]) => id !== attribute && owner === entity && ATTRIBUTE_DEFINITIONS[id as AttributeId].label === ATTRIBUTE_DEFINITIONS[attribute].label)) return model
  const placements = { ...model.placements }
  if (entity) placements[attribute] = entity
  else delete placements[attribute]
  return { ...model, placements }
}

export function setAttributeKinds(model: ERModel, attribute: AttributeId, kinds: AttributeKind[]): ERModel {
  return { ...model, attributeKinds: { ...model.attributeKinds, [attribute]: [...new Set(kinds)] } }
}

export function setPrimaryKey(model: ERModel, entity: EntityId, attribute: AttributeId | null): ERModel {
  if (attribute && model.placements[attribute] !== entity) return model
  const primaryKeys = { ...model.primaryKeys }
  if (attribute) primaryKeys[entity] = attribute
  else delete primaryKeys[entity]
  return { ...model, primaryKeys }
}

export function addRelation(model: ERModel, relation: RelationId, name = RELATION_DEFINITIONS[relation].label): ERModel {
  if (model.relations.includes(relation)) return model
  const definition = RELATION_DEFINITIONS[relation]
  const withEntities = addEntity(addEntity(model, definition.left), definition.right)
  const relationAttempts = { ...withEntities.relationAttempts }
  delete relationAttempts[relation]
  return { ...withEntities, relations: [...withEntities.relations, relation], relationNames: { ...withEntities.relationNames, [relation]: name }, relationAttempts }
}

export function setIdentifiedRelations(model: ERModel, relations: RelationId[]): ERModel {
  return { ...model, identifiedRelations: [...new Set(relations)] }
}

export function setIdentifiedRelationAttributes(model: ERModel, attributes: AttributeId[]): ERModel {
  return { ...model, identifiedRelationAttributes: [...new Set(attributes)] }
}

export function setRelationAttempt(model: ERModel, relation: RelationId, attempt: ERModel['relationAttempts'][RelationId] | null): ERModel {
  const relationAttempts = { ...model.relationAttempts }
  if (attempt) relationAttempts[relation] = attempt
  else delete relationAttempts[relation]
  return { ...model, relationAttempts }
}

export function removeRelation(model: ERModel, relation: RelationId): ERModel {
  const without = <T,>(record: Record<string, T>, key: string): Record<string, T> => Object.fromEntries(Object.entries(record).filter(([id]) => id !== key))
  return {
    ...model,
    relations: model.relations.filter(id => id !== relation),
    relationNames: without(model.relationNames, relation),
    relationAttempts: without(model.relationAttempts, relation),
    relationAttributes: without(model.relationAttributes, relation),
    maxima: without(model.maxima, relation),
    totalParticipation: without(model.totalParticipation, relation),
    minMax: without(model.minMax, relation),
  }
}

export function setRelationAttributes(model: ERModel, relation: RelationId, attributes: AttributeId[]): ERModel {
  return { ...model, relationAttributes: { ...model.relationAttributes, [relation]: [...new Set(attributes)] } }
}

export function setMaximum(model: ERModel, relation: RelationId, side: 'left' | 'right', maximum: Maximum): ERModel {
  const current = model.maxima[relation] ?? { left: 'many' as Maximum, right: 'many' as Maximum }
  return { ...model, maxima: { ...model.maxima, [relation]: { ...current, [side]: maximum } } }
}

export function setTotalParticipation(model: ERModel, relation: RelationId, side: 'left' | 'right', total: boolean): ERModel {
  const current = model.totalParticipation[relation] ?? { left: false, right: false }
  return { ...model, totalParticipation: { ...model.totalParticipation, [relation]: { ...current, [side]: total } } }
}

export function setMinMax(model: ERModel, relation: RelationId, side: 'left' | 'right', min: number, max: number | 'N'): ERModel {
  const current = model.minMax[relation] ?? { left: { min: 0, max: 'N' as const }, right: { min: 0, max: 'N' as const } }
  return { ...model, minMax: { ...model.minMax, [relation]: { ...current, [side]: { min, max } } } }
}

export function setNotation(model: ERModel, notation: Notation): ERModel {
  return { ...model, notation }
}

export function modelErrors(model: ERModel) {
  const errors: string[] = []
  if (!EXPECTED_ATTRIBUTES.artist.every(id => model.placements[id] === 'artist')) errors.push('Artist mangler en eller flere af sine attributter.')
  if (!EXPECTED_ATTRIBUTES.stage.every(id => model.placements[id] === 'stage')) errors.push('Stage mangler en eller flere af sine attributter.')
  if (!EXPECTED_ATTRIBUTES.concert.every(id => model.placements[id] === 'concert')) errors.push('Concert mangler en eller flere af sine attributter.')
  if (!EXPECTED_ATTRIBUTES.volunteer.every(id => model.placements[id] === 'volunteer')) errors.push('Volunteer mangler en eller flere af sine attributter.')
  for (const entity of Object.keys(EXPECTED_KEYS) as EntityId[]) if (model.primaryKeys[entity] !== EXPECTED_KEYS[entity]) errors.push(`${ENTITY_DEFINITIONS[entity].label} mangler den forventede Primary Key.`)
  const attributesToClassify = [...Object.values(DESCRIPTIVE_ATTRIBUTES).flat(), 'streetName', 'houseNumber', 'postalCode', 'city'] as AttributeId[]
  for (const attribute of attributesToClassify) {
    const expectedKinds = EXPECTED_KINDS[attribute] ?? ['simple', 'single']
    const actualKinds = model.attributeKinds[attribute] ?? []
    if (!expectedKinds.every(kind => actualKinds.includes(kind))) errors.push(`${ATTRIBUTE_DEFINITIONS[attribute].label} mangler en attributtype.`)
  }
  for (const attribute of Object.keys(model.attributeKinds) as AttributeId[]) {
    if (model.attributeKinds[attribute]?.includes('composite') && !(model.compositeComponents[attribute]?.length)) errors.push(`${ATTRIBUTE_DEFINITIONS[attribute].label} er markeret composite, men mangler valgte bestanddele.`)
  }
  const actualCompositeComponents = model.compositeComponents.address ?? []
  if (actualCompositeComponents.length !== EXPECTED_COMPOSITE_COMPONENTS.length || !EXPECTED_COMPOSITE_COMPONENTS.every(id => actualCompositeComponents.includes(id))) errors.push('Address mangler de korrekte bestanddele: StreetName, HouseNumber, PostalCode og City.')
  if (!EXPECTED_RELATIONS.every(id => model.relations.includes(id))) errors.push('Diagrammet mangler en eller flere relationer.')
  for (const relation of EXPECTED_RELATIONS) {
    const attempt = model.relationAttempts[relation]
    if (attempt) errors.push(`${attempt.name} er stadig tegnet med forkerte entiteter.`)
    const expected = EXPECTED_MAXIMA[relation]
    const actual = model.maxima[relation]
    if (!actual || actual.left !== expected.left || actual.right !== expected.right) errors.push(`Kardinaliteten for ${RELATION_DEFINITIONS[relation].label} mangler eller afviger.`)
    const total = model.totalParticipation[relation]
    const expectedTotal = EXPECTED_TOTAL_PARTICIPATION[relation]
    if (!total || !expectedTotal || total.left !== expectedTotal.left || total.right !== expectedTotal.right) errors.push(`Participation for ${RELATION_DEFINITIONS[relation].label} mangler eller afviger.`)
    const minMax = model.minMax[relation]
    const expectedMinMax = EXPECTED_MIN_MAX[relation]
    if (!minMax || !expectedMinMax || minMax.left.min !== expectedMinMax.left.min || minMax.left.max !== expectedMinMax.left.max || minMax.right.min !== expectedMinMax.right.min || minMax.right.max !== expectedMinMax.right.max) errors.push(`Min-Max-reglerne for ${RELATION_DEFINITIONS[relation].label} mangler eller afviger.`)
  }
  if (!model.relationAttributes.performsAt?.includes('fee')) errors.push('Fee mangler pa relationen Performs at.')
  if (!model.relationAttributes.worksAt?.includes('workFunction')) errors.push('WorkFunction mangler pa relationen Works at.')
  return errors
}

export type Link = { left: string; right: string }
export function connectionViolation(relation: RelationId, links: Link[], candidate: Link): string | null {
  if (links.some(link => link.left === candidate.left && link.right === candidate.right)) return 'Den samme forbindelse er allerede oprettet.'
  const rule = EXPECTED_MAXIMA[relation]
  if (rule.left === 'one' && links.some(link => link.left === candidate.left)) return 'Dette element må højst have én forbindelse i denne retning.'
  if (rule.right === 'one' && links.some(link => link.right === candidate.right)) return 'Dette element må højst have én forbindelse i den modsatte retning.'
  return null
}

const STORAGE_KEY = 'database-learning-lab:er-model:v3'
export function readModel(): ERModel {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialModel()
    const parsed = JSON.parse(raw) as Partial<ERModel>
    return {
      ...createInitialModel(), ...parsed,
      entities: Array.isArray(parsed.entities) ? parsed.entities.filter(id => id in ENTITY_DEFINITIONS) : [],
      relations: Array.isArray(parsed.relations) ? parsed.relations.filter(id => id in RELATION_DEFINITIONS) : [],
      identifiedRelations: Array.isArray(parsed.identifiedRelations) ? parsed.identifiedRelations.filter(id => id in RELATION_DEFINITIONS) : [],
      identifiedRelationAttributes: Array.isArray(parsed.identifiedRelationAttributes) ? parsed.identifiedRelationAttributes.filter(id => id in ATTRIBUTE_DEFINITIONS) : [],
      notation: parsed.notation === 'minmax' ? 'minmax' : 'classic',
      placements: parsed.placements && typeof parsed.placements === 'object' ? parsed.placements : {},
      attributeKinds: parsed.attributeKinds && typeof parsed.attributeKinds === 'object' ? parsed.attributeKinds : {},
      compositeComponents: parsed.compositeComponents && typeof parsed.compositeComponents === 'object' ? parsed.compositeComponents : {},
      primaryKeys: parsed.primaryKeys && typeof parsed.primaryKeys === 'object' ? parsed.primaryKeys : {},
      relationNames: parsed.relationNames && typeof parsed.relationNames === 'object' ? parsed.relationNames : {},
      relationAttempts: parsed.relationAttempts && typeof parsed.relationAttempts === 'object' ? parsed.relationAttempts : {},
      relationAttributes: parsed.relationAttributes && typeof parsed.relationAttributes === 'object' ? parsed.relationAttributes : {},
      maxima: parsed.maxima && typeof parsed.maxima === 'object' ? parsed.maxima : {},
      totalParticipation: parsed.totalParticipation && typeof parsed.totalParticipation === 'object' ? parsed.totalParticipation : {},
      minMax: parsed.minMax && typeof parsed.minMax === 'object' ? parsed.minMax : {},
    }
  } catch { return createInitialModel() }
}

export function writeModel(model: ERModel) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(model)) } catch { /* Storage can be disabled or full. */ }
}
