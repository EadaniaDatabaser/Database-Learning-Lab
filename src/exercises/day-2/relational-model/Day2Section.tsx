import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { Check, Plus, Table2 } from 'lucide-react'
import { DataTable, Feedback, Panel } from '../../../components/Panel'
import type { ExerciseId } from '../../../curriculum'
import { ERDiagram } from '../../day-1/part-2/er-model/ERDiagram'
import { addEntity, addRelation, EXPECTED_ATTRIBUTES, EXPECTED_COMPOSITE_COMPONENTS, EXPECTED_KEYS, EXPECTED_KINDS, EXPECTED_MAXIMA, EXPECTED_MIN_MAX, EXPECTED_RELATIONS, EXPECTED_TOTAL_PARTICIPATION, FESTIVAL_REQUIREMENTS, placeAttribute, setAttributeKinds, setCompositeComponents, setMaximum, setMinMax, setPrimaryKey, setRelationAttributes, setTotalParticipation, createInitialModel, type AttributeId, type EntityId, type ERModel, type RelationId } from '../../day-1/part-2/er-model/model'
import '../../day-1/part-2/er-model/er-model.css'
import { addColumn, addTable, chooseDesign, ensureTable, hasColumn, isPrimaryKey, junctionKeysAreValid, markDesignApplied, operationIsRejected, removeColumn, removeTable, setColumnFlags, setColumnType, setTableRows, table, type LogicalModel, type RelationalTable } from './model'
import type { Dispatch, SetStateAction } from 'react'

type Props = { exercise: ExerciseId; scenario: string; isComplete: boolean; onComplete: () => void; model: LogicalModel; setModel: Dispatch<SetStateAction<LogicalModel>> }

const entitySteps = [
  { title: 'Artist', id: 'artist', key: 'ArtistID', attributes: [['Name', 'String'], ['Country', 'String'], ['FormationYear', 'Integer']], allowedHighlights: ['artistId', 'artistName', 'country', 'formationYear', 'genre'] },
  { title: 'Stage', id: 'stage', key: 'StageID', attributes: [['Name', 'String'], ['Capacity', 'Integer']], allowedHighlights: ['stageId', 'stageName', 'capacity'] },
  { title: 'Concert', id: 'concert', key: 'ConcertID', attributes: [['Date', 'Date'], ['StartTime', 'Time'], ['EndTime', 'Time']], allowedHighlights: ['concertId', 'date', 'startTime', 'endTime', 'duration'] },
  { title: 'Volunteer', id: 'volunteer', key: 'VolunteerID', attributes: [['Name', 'String'], ['Email', 'String']], allowedHighlights: ['volunteerId', 'volunteerName', 'email', 'address', 'streetName', 'houseNumber', 'postalCode', 'city', 'phoneNumber'] },
] as const

const artistSampleRows = [
  ['1', 'Iron Horizon', 'Denmark', '2012'],
  ['2', 'Northern Echo', 'Sweden', '2015'],
  ['3', 'Black Summit', 'USA', '2010'],
]

const sourceERModel = buildSourceERModel()

function buildSourceERModel(): ERModel {
  let model = createInitialModel()
  for (const entity of ['artist', 'stage', 'concert', 'volunteer'] as EntityId[]) model = addEntity(model, entity)
  for (const entity of Object.keys(EXPECTED_ATTRIBUTES) as EntityId[]) for (const attribute of EXPECTED_ATTRIBUTES[entity]) model = placeAttribute(model, attribute, entity)
  for (const [attribute, kinds] of Object.entries(EXPECTED_KINDS) as [AttributeId, NonNullable<ERModel['attributeKinds'][AttributeId]>][]) model = setAttributeKinds(model, attribute, kinds)
  model = setCompositeComponents(model, 'address', EXPECTED_COMPOSITE_COMPONENTS)
  for (const entity of Object.keys(EXPECTED_KEYS) as EntityId[]) model = setPrimaryKey(model, entity, EXPECTED_KEYS[entity])
  for (const relation of EXPECTED_RELATIONS) model = addRelation(model, relation)
  for (const relation of EXPECTED_RELATIONS) {
    const participation = EXPECTED_TOTAL_PARTICIPATION[relation]!
    const minimums = EXPECTED_MIN_MAX[relation]!
    model = setRelationAttributes(model, relation, relation === 'performsAt' ? ['fee'] : relation === 'worksAt' ? ['workFunction'] : [])
    model = setMaximum(model, relation, 'left', EXPECTED_MAXIMA[relation].left)
    model = setMaximum(model, relation, 'right', EXPECTED_MAXIMA[relation].right)
    model = setTotalParticipation(model, relation, 'left', participation.left)
    model = setTotalParticipation(model, relation, 'right', participation.right)
    model = setMinMax(model, relation, 'left', minimums.left.min, minimums.left.max)
    model = setMinMax(model, relation, 'right', minimums.right.min, minimums.right.max)
  }
  return model
}

export function Day2Section({ scenario, isComplete, onComplete, model, setModel }: Props) {
  const index = Number(scenario) - 1
  const entity = entitySteps[index]
  const relationScenarioIds = ['relation-hosts', 'relation-responsible', 'relation-performs', 'relation-fee', 'relation-works', 'relation-work-function']
  const relationIndex = relationScenarioIds.indexOf(scenario)
  const isRelationshipStep = relationIndex >= 0
  const constraintScenarioIds = ['constraints-email', 'constraints-concert', 'constraints-manager', 'constraints-verification']
  const isConstraintStep = constraintScenarioIds.includes(scenario)
  const isFinalConstraintStep = scenario === 'constraints-verification'
  const constraintFocusTable = scenario === 'constraints-email' ? 'Volunteer' : scenario === 'constraints-concert' ? 'Concert' : scenario === 'constraints-manager' ? 'Stage' : undefined
  const onlyConstraintTable = isConstraintStep && !isFinalConstraintStep
  const relationStep = isRelationshipStep ? relationshipSteps[relationIndex] : undefined
  const activeRelationKey = relationStep?.key ?? model.selectedDesigns['active-relation'] ?? 'hosts'
  const activeRelation = relationStep?.relation ?? relationshipSteps.find(item => item.key === activeRelationKey)?.relation
  const activeERAttribute = activeAttributeId(entity?.id, model.selectedDesigns['active-attribute'])
  useEffect(() => {
    if (!isConstraintStep || model.selectedDesigns['constraints-initialized'] === 'true') return
    setModel(current => {
      if (current.selectedDesigns['constraints-initialized'] === 'true') return current
      let next = current
      for (const [tableName, columnName] of [['Volunteer', 'Email'], ['Concert', 'StageID'], ['Stage', 'ManagerVolunteerID']] as const) {
        next = setColumnFlags(next, tableName, columnName, { notNull: false, unique: false })
      }
      return chooseDesign(next, 'constraints-initialized', 'true')
    })
  }, [isConstraintStep, model.selectedDesigns['constraints-initialized'], setModel])
  const requirements = <Panel title="Krav og udgangspunkt" className="day2-requirements"><details><summary>Vis kravspecifikationen K01–K14</summary><div className="day2-requirements-body"><p>En musikfestival vil administrere artister, scener, koncerter og frivillige.</p>{FESTIVAL_REQUIREMENTS.map(item => <p key={item.id}><b>{item.id}.</b> {item.text}</p>)}</div></details><p className="hint-text">Vi omsætter det færdige FestivalManager-diagram fra Chen-notation til et logisk skema. Samme skema bygges videre gennem alle trin.</p></Panel>
  return <div className="day2-relational">
    {requirements}
    <div className="day2-workspace">
      <div className="day2-work-column">
        {entity && <EntityDesign key={entity.id} entity={entity} model={model} setModel={setModel} isComplete={isComplete} onComplete={onComplete}/>}
        {isRelationshipStep && relationStep && <RelationshipDesign step={relationStep} model={model} setModel={setModel} isComplete={isComplete} onComplete={onComplete}/>}
        {!isConstraintStep && <SchemaEditorPanel model={model} setModel={setModel} focusEntity={entity?.title} relationKey={isRelationshipStep ? relationStep?.key : undefined} showAll={false}/>}
        {isConstraintStep && <ConstraintDesign key={scenario} model={model} setModel={setModel} isComplete={isComplete} onComplete={onComplete} scenario={scenario}/>}
      </div>
      <aside className="day2-diagram-column">
        {!isConstraintStep && <ERDiagram model={sourceERModel} title="Færdigt ER-diagram · Chen" focusEntity={entity?.id as EntityId | undefined} highlightRelation={isRelationshipStep ? activeRelation : undefined} highlightAttributes={activeERAttribute ? [activeERAttribute] : []} highlightEntities={entity ? [entity.id as EntityId] : []} fitViewport/>}
        <SchemaDiagramPanel model={model} focusEntity={entity?.title ?? constraintFocusTable} relationKey={isRelationshipStep ? relationStep?.key : undefined} showAll={isFinalConstraintStep} onlyFocusTable={onlyConstraintTable} showRelationships={isRelationshipStep || isFinalConstraintStep}/>
      </aside>
    </div>
  </div>
}

type SharedStepProps = { model: LogicalModel; setModel: Dispatch<SetStateAction<LogicalModel>>; isComplete: boolean; onComplete: () => void }

function activeAttributeId(entityId?: string, attribute?: string): AttributeId | undefined {
  const byEntity: Record<string, Record<string, AttributeId>> = {
    artist: { ArtistID: 'artistId', Name: 'artistName', Country: 'country', FormationYear: 'formationYear', Genre: 'genre' },
    stage: { StageID: 'stageId', Name: 'stageName', Capacity: 'capacity' },
    concert: { ConcertID: 'concertId', Date: 'date', StartTime: 'startTime', EndTime: 'endTime', Duration: 'duration' },
    volunteer: { VolunteerID: 'volunteerId', Name: 'volunteerName', Email: 'email', Address: 'address', StreetName: 'streetName', HouseNumber: 'houseNumber', PostalCode: 'postalCode', City: 'city', PhoneNumber: 'phoneNumber' },
  }
  const attributes = entityId ? byEntity[entityId] : undefined
  return attributes?.[attribute ?? ''] ?? (entityId ? Object.values(attributes ?? {})[0] : undefined)
}

function EntityDesign({ entity, model, setModel, isComplete, onComplete }: SharedStepProps & { entity: typeof entitySteps[number] }) {
  const fields: readonly (readonly [string, string])[] = [[entity.key, 'Integer'], ...entity.attributes]
  const isArtist = entity.id === 'artist'
  const isConcert = entity.id === 'concert'
  const isVolunteer = entity.id === 'volunteer'
  const hasSimpleLockFlow = isArtist || isConcert || isVolunteer
  const specials = isArtist ? ['genre'] : isConcert ? ['duration'] : isVolunteer ? ['address', 'phones'] : []
  const simpleLockMarker = isArtist ? 'artist-simple-verified' : isConcert ? 'concert-simple-verified' : isVolunteer ? 'volunteer-simple-verified' : ''
  const current = table(model, entity.title)
  const [started, setStarted] = useState(Boolean(current))
  const [feedback, setFeedback] = useState('')
  const simplePartLocked = hasSimpleLockFlow && model.selectedDesigns[simpleLockMarker] === 'true'
  const addressPartLocked = isVolunteer && model.selectedDesigns['volunteer-address-verified'] === 'true'
  const simpleValid = Boolean(current)
    && fields.every(([name, type]) => current?.columns.some(column => column.name === name && column.type === type))
    && current?.columns.length === fields.length
    && current?.columns.filter(column => column.pk).length === 1
    && isPrimaryKey(model, entity.title, entity.key as string)
  const tableValid = Boolean(current)
    && fields.every(([name, type]) => current?.columns.some(column => column.name === name && column.type === type))
    && current?.columns.every(column => fields.some(([name]) => name === column.name) || (isVolunteer && ['StreetName', 'HouseNumber', 'PostalCode', 'City'].includes(column.name)))
    && current?.columns.filter(column => column.pk).length === 1
    && isPrimaryKey(model, entity.title, entity.key as string)
  const complete = tableValid && specials.every(key => specialIsReady(key, model))
  const begin = () => {
    setModel(previous => {
      let next = addTable(previous, entity.title)
      for (const [name] of fields) next = addColumn(next, entity.title, name, '')
      next = setColumnFlags(next, entity.title, entity.key as string, { pk: true, notNull: true })
      if (isArtist) next = setTableRows(next, entity.title, artistSampleRows)
      return chooseDesign(next, 'active-attribute', entity.key as string)
    })
    setStarted(true)
  }
  const chooseSpecial = (key: string, value: string) => {
    setModel(previous => applySpecialStructure(chooseDesign(previous, key, value), key, value))
    setFeedback('')
  }
  const verifySimplePart = () => {
    if (!simpleValid) {
      const missing = fields.filter(([name, type]) => !table(model, entity.title)?.columns.some(column => column.name === name && column.type === type)).map(([name]) => name)
      const errors = missing.length ? ['Kontrollér datatyper for: ' + missing.join(', ') + '.'] : []
      if (current?.columns.filter(column => column.pk).length !== 1 || !isPrimaryKey(model, entity.title, entity.key as string)) errors.push(entity.key + ' skal være tabellens Primary Key.')
      if (current?.columns.length !== fields.length) errors.push('Kontrollér, at ' + entity.title + ' kun indeholder sine simple attributter i dette trin.')
      setFeedback(errors.join(' '))
      return
    }
    setModel(previous => chooseDesign(previous, simpleLockMarker, 'true'))
    setFeedback('Simple attributter er kontrolleret og låst. Fortsæt nu med ' + (isArtist ? 'Genre.' : isConcert ? 'Duration.' : 'Address.'))
  }
  const verifyAddressPart = () => {
    if (!specialIsReady('address', model)) { setFeedback(specialMissingMessage('address', model)); return }
    setModel(previous => chooseDesign(previous, 'volunteer-address-verified', 'true'))
    setFeedback('Address er kontrolleret og låst. Fortsæt nu med PhoneNumber.')
  }
  const finish = () => {
    if (complete) {
      setModel(previous => chooseDesign(previous, `${entity.id}-complete-verified`, 'true'))
      setFeedback('Kontrol bestået. Alle kolonner, datatyper, nøgler og attributstrukturer stemmer med ER-diagrammet.')
      onComplete()
      return
    }
    const errors: string[] = []
    const missingTypes = fields.filter(([name, type]) => !table(model, entity.title)?.columns.some(column => column.name === name && column.type === type)).map(([name]) => name)
    if (missingTypes.length) errors.push('Vælg eller ret datatype for: ' + missingTypes.join(', ') + '.')
    if (current?.columns.filter(column => column.pk).length !== 1 || !isPrimaryKey(model, entity.title, entity.key as string)) errors.push('Kontrollér Primary Key på ' + entity.key + '.')
    const allowed = new Set([...fields.map(([name]) => name), ...(isVolunteer ? ['StreetName', 'HouseNumber', 'PostalCode', 'City'] : [])])
    const unexpected = current?.columns.filter(column => !allowed.has(column.name)).map(column => column.name) ?? []
    if (unexpected.length) errors.push('Fjern eller omstrukturér ekstra kolonner: ' + unexpected.join(', ') + '.')
    for (const key of specials.filter(item => !specialIsReady(item, model))) errors.push(specialMissingMessage(key, model))
    setFeedback(errors.join(' '))
  }
  return <>
    <StepHeading label={'ENTITET ' + (entitySteps.findIndex(item => item.id === entity.id) + 1) + ' AF 4'} title={'Fra ER-entiteten ' + entity.title + ' til tabel'} text={hasSimpleLockFlow ? 'Først kontrollerer du de simple attributter. Derefter arbejder du med de særlige attributter én ad gangen, hvor hver del låses efter kontrol.' : 'Vælg datatyper for entitetens simple attributter samlet. Vælg også strukturer for eventuelle særlige attributter, og kontrollér derefter hele entiteten på én gang.'}/>
    {!started && <Panel title="Opret tabellen"><p className="muted">Attributterne fra ER-entiteten bliver kolonner i {entity.title}. Opret tabellen, og vælg derefter datatype for hver kolonne i redigeringen nedenfor.</p><button className="primary-button" onClick={begin}><Table2 size={14}/>Opret {entity.title}-tabellen</button></Panel>}
    {started && hasSimpleLockFlow && !simplePartLocked && <Panel title="Del 1 · Simple attributter"><p className="muted">Vælg datatyper for {fields.map(([name]) => name).join(', ')} i tabelredigeringen nedenfor. Kontrollér denne del én gang; derefter låses kolonnerne og Primary Key.</p>{isConcert && <p className="day2-explanation"><b>Date</b> er kalenderdatoen, og <b>Time</b> er klokkeslættet. Et timestamp kombinerer begge dele; Concert bruger dem separat her.</p>}<button className="primary-button" onClick={verifySimplePart}><Check size={14}/>Kontrollér simple attributter</button>{feedback && <Feedback kind="info">{feedback}</Feedback>}</Panel>}
    {started && isArtist && simplePartLocked && <>
      <LockedCheckpoint>{entity.key}, {entity.attributes.map(([name]) => name).join(', ')} og Primary Key er kontrolleret og låst. Næste trin: Genre.</LockedCheckpoint>
      <SpecialStep specialKey="genre" model={model} onSelect={chooseSpecial}/>
      <Panel title="Del 2 · Afsluttende kontrol"><p className="muted">Kontrollér Genre-tabellen og hele Artist-opsætningen. De simple attributter er allerede låst.</p><button className="primary-button" onClick={finish}><Check size={14}/>Kontrollér hele Artist-opsætningen</button>{feedback && <Feedback kind={complete ? 'success' : 'info'}>{feedback}</Feedback>}{isComplete && complete && <><Completion>Artist er korrekt opsat og kontrolleret.</Completion><ArtistGenreDataPreview/></>}</Panel>
    </>}
    {started && isConcert && simplePartLocked && <>
      <LockedCheckpoint>{entity.key}, {entity.attributes.map(([name]) => name).join(', ')} og Primary Key er kontrolleret og låst. Næste trin: Duration.</LockedCheckpoint>
      <SpecialStep specialKey="duration" model={model} onSelect={chooseSpecial}/>
      <Panel title="Del 2 · Afsluttende kontrol"><p className="muted">Kontrollér Duration og hele Concert-opsætningen. De simple attributter er allerede låst.</p><button className="primary-button" onClick={finish}><Check size={14}/>Kontrollér hele Concert-opsætningen</button>{feedback && <Feedback kind={complete ? 'success' : 'info'}>{feedback}</Feedback>}{isComplete && complete && <><Completion>Concert er korrekt opsat og kontrolleret.</Completion><EntityDataPreview entityId="concert"/></>}</Panel>
    </>}
    {started && isVolunteer && simplePartLocked && !addressPartLocked && <>
      <LockedCheckpoint>VolunteerID, Name, Email og Primary Key er kontrolleret og låst. Næste trin: Address.</LockedCheckpoint>
      <SpecialStep specialKey="address" model={model} onSelect={chooseSpecial}/>
      <Panel title="Del 2 · Kontrollér Address"><p className="muted">Kontrollér Address-strukturen og datatyperne. Når den er korrekt, låses felterne, og du fortsætter til PhoneNumber.</p><button className="primary-button" onClick={verifyAddressPart}><Check size={14}/>Kontrollér Address</button>{feedback && <Feedback kind={model.selectedDesigns.address === 'parts' && specialIsReady('address', model) ? 'success' : 'info'}>{feedback}</Feedback>}</Panel>
    </>}
    {started && isVolunteer && simplePartLocked && addressPartLocked && <>
      <LockedCheckpoint>VolunteerID, Name, Email og Primary Key er låst.</LockedCheckpoint>
      <LockedCheckpoint>StreetName, HouseNumber, PostalCode og City er kontrolleret og låst. Næste trin: PhoneNumber.</LockedCheckpoint>
      <SpecialStep specialKey="phones" model={model} onSelect={chooseSpecial}/>
      <Panel title="Del 3 · Afsluttende kontrol"><p className="muted">Kontrollér VolunteerPhoneNumber og hele Volunteer-opsætningen. De simple attributter og Address er allerede låst.</p><button className="primary-button" onClick={finish}><Check size={14}/>Kontrollér hele Volunteer-opsætningen</button>{feedback && <Feedback kind={complete ? 'success' : 'info'}>{feedback}</Feedback>}{isComplete && complete && <><Completion>Volunteer er korrekt opsat og kontrolleret.</Completion><EntityDataPreview entityId="volunteer"/></>}</Panel>
    </>}
    {started && !hasSimpleLockFlow && <>
      <Panel title={'Simple attributter · ' + entity.title}><p className="muted">Vælg datatype for alle kolonner i tabelredigeringen nedenfor. Du behøver ikke bekræfte hver kolonne enkeltvis.</p></Panel>
      {specials.map(key => <SpecialStep key={key} specialKey={key} model={model} onSelect={chooseSpecial}/>) }
      <Panel title={'Kontrollér ' + entity.title}><p className="muted">Når datatyper og eventuelle særlige attributter er valgt, kontrollerer knappen hele entiteten på én gang.</p><button className="primary-button" onClick={finish}><Check size={14}/>Kontrollér {entity.title}-tabellen</button>{feedback && <Feedback kind={complete ? 'success' : 'info'}>{feedback}</Feedback>}{isComplete && complete && <><Completion>{entity.title} er korrekt opsat og kontrolleret.</Completion><EntityDataPreview entityId={entity.id}/></>}</Panel>
    </>}
  </>
}
function specialExpected(key?: string) {
  return key === 'genre' || key === 'phones' ? 'table' : key === 'address' ? 'parts' : key === 'duration' ? 'derived' : ''
}

function specialAttributeName(key?: string) {
  return key === 'genre' ? 'Genre' : key === 'phones' ? 'PhoneNumber' : key === 'address' ? 'Address' : key === 'duration' ? 'Duration' : ''
}

function specialIsReady(key: string | undefined, model: LogicalModel) {
  if (!key || model.appliedDesigns[key] !== specialExpected(key)) return !key
  if (key === 'duration') return !hasColumn(model, 'Concert', 'Duration')
  if (key === 'address') return ['StreetName', 'HouseNumber', 'PostalCode', 'City'].every(name => table(model, 'Volunteer')?.columns.find(column => column.name === name)?.type === 'String')
  if (key === 'genre') return junctionKeysAreValid(model, 'ArtistGenre', { ArtistID: 'Artist.ArtistID' }, ['ArtistID', 'Genre']) && table(model, 'ArtistGenre')?.columns.every(column => column.type !== '')
  if (key === 'phones') return junctionKeysAreValid(model, 'VolunteerPhoneNumber', { VolunteerID: 'Volunteer.VolunteerID' }, ['VolunteerID', 'PhoneNumber']) && table(model, 'VolunteerPhoneNumber')?.columns.every(column => column.type !== '')
  return false
}

function specialMissingMessage(key: string, model: LogicalModel) {
  const expected = specialExpected(key)
  if (model.selectedDesigns[key] !== expected || model.appliedDesigns[key] !== expected) return `Valget for ${specialAttributeName(key)} viser ikke den rigtige måde at repræsentere attributten på. Gennemgå strukturvalget.`
  const tableName = key === 'genre' ? 'ArtistGenre' : key === 'phones' ? 'VolunteerPhoneNumber' : ''
  if (tableName) {
    const item = table(model, tableName)
    const missingTypes = item?.columns.filter(column => !column.type).map(column => column.name) ?? []
    if (missingTypes.length) return `Vælg datatype for ${missingTypes.join(' og ')} i ${tableName}.`
    const expectedKeys = key === 'genre' ? ['ArtistID', 'Genre'] : ['VolunteerID', 'PhoneNumber']
    const missingKeys = expectedKeys.filter(name => !item?.columns.find(column => column.name === name)?.pk)
    if (missingKeys.length) return `Markér ${missingKeys.join(' og ')} som PK. Tilsammen identificerer de hver række i ${tableName}.`
    const fkName = key === 'genre' ? 'ArtistID' : 'VolunteerID'
    const target = key === 'genre' ? 'Artist.ArtistID' : 'Volunteer.VolunteerID'
    if (!hasForeignKey(model, tableName, fkName, target)) return `Markér ${tableName}.${fkName} som FK, og vælg ${target} som reference.`
  }
  if (key === 'address') {
    const numberType = table(model, 'Volunteer')?.columns.find(column => column.name === 'HouseNumber')?.type
    const postalType = table(model, 'Volunteer')?.columns.find(column => column.name === 'PostalCode')?.type
    if (numberType === 'Integer' || postalType === 'Integer') return 'HouseNumber og PostalCode skal være String: husnumre kan indeholde bogstaver som 28B, og postnumre kan have foranstillede nuller eller bogstaver. Ret de felter, du har sat til Integer.'
    return 'Vælg String som datatype for StreetName, HouseNumber, PostalCode og City.'
  }
  if (key === 'duration') return 'Fjern Duration som gemt kolonne. Den beregnes ud fra StartTime og EndTime.'
  return 'Kontrollér tabellens kolonner, datatyper og nøgler.'
}

function applySpecialStructure(model: LogicalModel, key: string, choice: string): LogicalModel {
  if (key === 'genre') {
    const previousChoice = model.appliedDesigns.genre
    let next = model
    if (previousChoice !== choice) {
      next = removeColumn(next, 'Artist', 'Genre')
      for (const name of ['Genre1', 'Genre2', 'Genre3']) next = removeColumn(next, 'Artist', name)
      next = removeTable(next, 'ArtistGenre')
    }
    if (choice === 'table') {
      next = ensureTable(next, 'ArtistGenre', [{ name: 'ArtistID', type: '' }, { name: 'Genre', type: '' }], [['1', 'Metal'], ['1', 'Thrash'], ['2', 'Rock'], ['3', 'Metal'], ['3', 'Death Metal']])
      next = setTableRows(next, 'Artist', artistSampleRows)
      return markDesignApplied(next, key, choice)
    }
    if (choice === 'column') {
      next = addColumn(next, 'Artist', 'Genre', '')
      next = setTableRows(next, 'Artist', [['1', 'Iron Horizon', 'Denmark', '2012', 'Metal / Thrash'], ['2', 'Northern Echo', 'Sweden', '2015', 'Rock'], ['3', 'Black Summit', 'USA', '2010', 'Metal / Death Metal']])
      return markDesignApplied(next, key, choice)
    }
    next = ['Genre1', 'Genre2', 'Genre3'].reduce((current, name) => addColumn(current, 'Artist', name, ''), next)
    next = setTableRows(next, 'Artist', [['1', 'Iron Horizon', 'Denmark', '2012', 'Metal', 'Thrash', 'NULL'], ['2', 'Northern Echo', 'Sweden', '2015', 'Rock', 'NULL', 'NULL'], ['3', 'Black Summit', 'USA', '2010', 'Metal', 'Death Metal', 'NULL']])
    return markDesignApplied(next, key, choice)
  }
  if (key === 'duration') return markDesignApplied(choice === 'derived' ? removeColumn(model, 'Concert', 'Duration') : addColumn(model, 'Concert', 'Duration', ''), key, choice)
  if (key === 'address') {
    let next = model
    for (const name of ['Address', 'StreetName', 'HouseNumber', 'PostalCode', 'City']) next = removeColumn(next, 'Volunteer', name)
    next = removeTable(next, 'Address')
    if (choice === 'address' || choice === 'both') next = addColumn(next, 'Volunteer', 'Address', '')
    if (choice === 'parts' || choice === 'both') for (const name of ['StreetName', 'HouseNumber', 'PostalCode', 'City']) next = addColumn(next, 'Volunteer', name, '')
    if (choice === 'table') next = ensureTable(next, 'Address', [{ name: 'AddressID', type: '' }, { name: 'StreetName', type: '' }, { name: 'HouseNumber', type: '' }, { name: 'PostalCode', type: '' }, { name: 'City', type: '' }])
    return markDesignApplied(next, key, choice)
  }
  if (key === 'phones') {
    let next = model
    for (const name of ['PhoneNumber', 'PhoneNumber1', 'PhoneNumber2']) next = removeColumn(next, 'Volunteer', name)
    next = removeTable(next, 'VolunteerPhoneNumber')
    if (choice === 'column') next = addColumn(next, 'Volunteer', 'PhoneNumber', '')
    if (choice === 'repeat') { next = addColumn(next, 'Volunteer', 'PhoneNumber1', ''); next = addColumn(next, 'Volunteer', 'PhoneNumber2', '') }
    if (choice === 'table') next = ensureTable(next, 'VolunteerPhoneNumber', [{ name: 'VolunteerID', type: '' }, { name: 'PhoneNumber', type: '' }], [['1', '86123456'], ['1', '40112233']])
    return markDesignApplied(next, key, choice)
  }
  return model
}

function SpecialStep({ specialKey, model, onSelect }: { specialKey: string; model: LogicalModel; onSelect: (key: string, value: string) => void }) {
  const selected = model.selectedDesigns[specialKey] ?? ''
  const options = specialKey === 'genre' ? [['column', 'Én Genre-kolonne'], ['repeat', 'Genre1, Genre2, Genre3'], ['table', 'Separat ArtistGenre-tabel']]
    : specialKey === 'duration' ? [['stored', 'Gem Duration som kolonne'], ['derived', 'Beregn fra start- og sluttid']]
      : specialKey === 'address' ? [['address', 'Én Address-kolonne'], ['parts', 'StreetName, HouseNumber, PostalCode og City'], ['both', 'Address plus de fire dele'], ['table', 'Separat Address-tabel']]
        : [['column', 'PhoneNumber-kolonne'], ['repeat', 'PhoneNumber1 og PhoneNumber2'], ['table', 'Separat VolunteerPhoneNumber-tabel']]
  const title = specialKey === 'genre' ? 'Flerværdig attribut · Artist.Genre' : specialKey === 'duration' ? 'Afledt attribut · Concert.Duration' : specialKey === 'address' ? 'Sammensat attribut · Volunteer.Address' : 'Flerværdig attribut · Volunteer.PhoneNumber'
  const instruction = specialKey === 'genre' ? 'Én artist kan have flere genrer. Vælg en struktur, hvor hver genre kan stå som en værdi.' : specialKey === 'duration' ? 'Duration kan beregnes ud fra StartTime og EndTime. Beslut om beregningen skal gemmes som en selvstændig kolonne.' : specialKey === 'address' ? 'Address består af dele, som kan bruges hver for sig. Vælg hvordan de skal indgå i Volunteer.' : 'En frivillig kan have flere telefonnumre. Hvert nummer skal kunne stå som sin egen værdi.'
  return <Panel title={title}><p className="muted">{instruction} Valget opdaterer skemaet med det samme; kontrollér det sammen med resten til sidst.</p>
    <div className="day2-choice-list">{options.map(([value, label]) => <label key={value} className={'day2-radio ' + (selected === value ? 'selected' : '')}><input type="radio" name={specialKey} value={value} checked={selected === value} onChange={() => onSelect(specialKey, value)}/><span>{label}</span></label>)}</div>
  </Panel>
}
const relationshipSteps = [
  { key: 'hosts', label: 'Hosts', relation: 'hosts' as RelationId, source: 'Stage', target: 'Concert', id: 'K07', expected: 'concert-fk', choices: [['concert-fk', 'StageID som Foreign Key i Concert'], ['stage-fk', 'ConcertID som Foreign Key i Stage'], ['junction', 'Egen Hosts-tabel']] },
  { key: 'responsible', label: 'Responsible for', relation: 'responsibleFor' as RelationId, source: 'Volunteer', target: 'Stage', id: 'K12', expected: 'stage-fk', choices: [['stage-fk', 'ManagerVolunteerID i Stage'], ['volunteer-fk', 'StageID i Volunteer'], ['junction', 'Egen ResponsibleFor-tabel']] },
  { key: 'performs', label: 'Performs at', relation: 'performsAt' as RelationId, source: 'Artist', target: 'Concert', id: 'K08–K09', expected: 'junction', choices: [['artist-fk', 'ConcertID i Artist'], ['concert-fk', 'ArtistID i Concert'], ['junction', 'ArtistConcert med begge nøgler']] },
  { key: 'fee', label: 'Fee', relation: 'performsAt' as RelationId, source: 'Artist', target: 'Concert', id: 'K09', expected: 'artist-concert', choices: [['artist', 'Fee i Artist'], ['concert', 'Fee i Concert'], ['artist-concert', 'Fee i ArtistConcert']] },
  { key: 'works', label: 'Works at', relation: 'worksAt' as RelationId, source: 'Volunteer', target: 'Stage', id: 'K10-K11', expected: 'junction', choices: [['volunteer-fk', 'StageID i Volunteer'], ['stage-fk', 'VolunteerID i Stage'], ['junction', 'VolunteerStage med begge nøgler']] },
  { key: 'work-function', label: 'WorkFunction', relation: 'worksAt' as RelationId, source: 'Volunteer', target: 'Stage', id: 'K11', expected: 'volunteer-stage', choices: [['volunteer', 'WorkFunction i Volunteer'], ['stage', 'WorkFunction i Stage'], ['volunteer-stage', 'WorkFunction i VolunteerStage']] },
] as const

function RelationshipDesign({ step, model, setModel, isComplete, onComplete }: SharedStepProps & { step: typeof relationshipSteps[number] }) {
  const [feedback, setFeedback] = useState('')
  const item = step
  const designChoice = model.selectedDesigns[item.key] ?? ''
  const applyMapping = (choice: string) => {
    setModel(previous => {
      let next = chooseDesign(previous, item.key, choice)
      next = chooseDesign(next, `${item.key}-verified`, 'false')
      if (previous.appliedDesigns[item.key] && previous.appliedDesigns[item.key] !== choice) {
        if (item.key === 'hosts') { next = removeColumn(next, 'Concert', 'StageID'); next = removeColumn(next, 'Stage', 'ConcertID'); next = removeTable(next, 'StageConcert') }
        if (item.key === 'responsible') { next = removeColumn(next, 'Stage', 'ManagerVolunteerID'); next = removeColumn(next, 'Volunteer', 'StageID'); next = removeTable(next, 'VolunteerStageManager') }
        if (item.key === 'performs') { next = removeColumn(next, 'Artist', 'ConcertID'); next = removeColumn(next, 'Concert', 'ArtistID'); next = removeTable(next, 'ArtistConcert') }
        if (item.key === 'fee') { next = removeColumn(next, 'Artist', 'Fee'); next = removeColumn(next, 'Concert', 'Fee'); next = removeColumn(next, 'ArtistConcert', 'Fee') }
        if (item.key === 'works') { next = removeColumn(next, 'Volunteer', 'StageID'); next = removeColumn(next, 'Stage', 'VolunteerID'); next = removeColumn(next, 'VolunteerStage', 'WorkFunction'); next = removeTable(next, 'VolunteerStage') }
        if (item.key === 'work-function') { next = removeColumn(next, 'Volunteer', 'WorkFunction'); next = removeColumn(next, 'Stage', 'WorkFunction'); next = removeColumn(next, 'VolunteerStage', 'WorkFunction') }
      }
      if (item.key === 'hosts') {
        if (choice === 'concert-fk') { next = removeColumn(next, 'Stage', 'ConcertID'); next = removeTable(next, 'StageConcert'); next = addColumn(next, 'Concert', 'StageID', '') }
        else if (choice === 'stage-fk') next = addColumn(next, 'Stage', 'ConcertID', '')
        else next = ensureTable(next, 'StageConcert', [{ name: 'StageID', type: '' }, { name: 'ConcertID', type: '' }])
      }
      if (item.key === 'responsible') {
        if (choice === 'stage-fk') { next = removeColumn(next, 'Volunteer', 'StageID'); next = removeTable(next, 'VolunteerStageManager'); next = addColumn(next, 'Stage', 'ManagerVolunteerID', '') }
        else if (choice === 'volunteer-fk') next = addColumn(next, 'Volunteer', 'StageID', '')
        else next = ensureTable(next, 'VolunteerStageManager', [{ name: 'VolunteerID', type: '' }, { name: 'StageID', type: '' }])
      }
      if (item.key === 'performs') {
        if (choice === 'junction') { next = removeColumn(removeColumn(next, 'Artist', 'ConcertID'), 'Concert', 'ArtistID'); next = ensureTable(next, 'ArtistConcert', [{ name: 'ArtistID', type: '' }, { name: 'ConcertID', type: '' }], [['1', '101'], ['1', '102'], ['2', '101'], ['3', '102']]) }
        else if (choice === 'artist-fk') next = setColumnFlags(addColumn(next, 'Artist', 'ConcertID'), 'Artist', 'ConcertID', { fk: true, reference: 'Concert.ConcertID' })
        else next = setColumnFlags(addColumn(next, 'Concert', 'ArtistID'), 'Concert', 'ArtistID', { fk: true, reference: 'Artist.ArtistID' })
      }
      if (item.key === 'fee') {
        if (choice === 'artist-concert') next = addColumn(ensureTable(removeColumn(removeColumn(next, 'Artist', 'Fee'), 'Concert', 'Fee'), 'ArtistConcert', [{ name: 'ArtistID', type: '' }, { name: 'ConcertID', type: '' }]), 'ArtistConcert', 'Fee', '')
        else next = addColumn(next, choice === 'artist' ? 'Artist' : 'Concert', 'Fee', '')
      }
      if (item.key === 'works') {
        if (choice === 'junction') { next = removeColumn(removeColumn(next, 'Volunteer', 'StageID'), 'Stage', 'VolunteerID'); next = ensureTable(next, 'VolunteerStage', [{ name: 'VolunteerID', type: '' }, { name: 'StageID', type: '' }], [['1', '1'], ['1', '2'], ['2', '1']]) }
        else if (choice === 'volunteer-fk') next = addColumn(next, 'Volunteer', 'StageID', '')
        else next = addColumn(next, 'Stage', 'VolunteerID', '')
      }
      if (item.key === 'work-function') next = addColumn(next, choice === 'volunteer-stage' ? 'VolunteerStage' : choice === 'volunteer' ? 'Volunteer' : 'Stage', 'WorkFunction', '')
      return markDesignApplied(next, item.key, choice)
    })
    setFeedback(choice === item.expected ? 'Valget er anvendt automatisk paa skemaet. Angiv Foreign Keys og referencer i tabelredigeringen, og brug Crow\'s foot til at kontrollere forbindelsen.' : 'Valget er anvendt automatisk. Se i skemaet, hvilke konsekvenser denne struktur faar.')
  }
  const allMappingsReady = relationIsReady(item, model)
  const complete = allMappingsReady
  const verify = () => {
    if (complete) {
      setModel(previous => chooseDesign(previous, `${item.key}-verified`, 'true'))
      setFeedback('Kontrol bestået: relationen er korrekt repræsenteret i skemaet.')
      onComplete()
    }
    else setFeedback(relationMissingMessage(item, model))
  }
  return <>
    <StepHeading label={'RELATION · ' + item.label.toUpperCase()} title={'Omsæt relationen ' + item.label} text='Arbejd med denne relation alene. Vælg en struktur, færdiggør nøglerne, og kontrollér den, før du går videre.'/>
    <Panel title={item.label}><p className="day2-requirement-quote">{requirementText(item.id)}</p>
      <p className="muted">ER-diagrammet viser <b>{item.source}</b> og <b>{item.target}</b>. Brug kardinaliteten i den markerede relation til at vælge, hvordan den bliver repræsenteret i tabellerne. Valget opdaterer skemaet med det samme.</p>
      {item.key === 'fee' && <p className="day2-explanation"><b>Datatype for Fee:</b> Vælg Integer, hvis festivalen kun registrerer hele beløb, eller Decimal, hvis beløb kan have øre. Decimal er et præcist decimaltal, ikke floating point.</p>}
      {item.key === 'work-function' && <p className="day2-explanation"><b>Placering af WorkFunction:</b> Den beskriver, hvad den frivillige laver på den konkrete scene. Den afhænger derfor af kombinationen Volunteer + Stage og hører hjemme i VolunteerStage.</p>}
      <div className="day2-choice-list">{item.choices.map(([value, label]) => <label key={value} className={`day2-radio ${designChoice === value ? 'selected' : ''}`}><input type="radio" name={`relation-${item.key}`} value={value} checked={designChoice === value} onChange={() => applyMapping(value)}/><span>{label}</span></label>)}</div>

      <button className="primary-button" onClick={verify}>Kontrollér relationen</button>
      {feedback && <Feedback kind={complete ? 'success' : 'info'}>{feedback}</Feedback>}
    </Panel>

    {isComplete && complete && <><Completion>Relationen {item.label} er kontrolleret og gennemført.</Completion><RelationDataPreview step={item} model={model}/></>}
  </>
}

function requirementText(id: string) {
  if (id === 'K07') return FESTIVAL_REQUIREMENTS[6].text
  if (id === 'K12') return FESTIVAL_REQUIREMENTS[11].text
  if (id === 'K08–K09' || id === 'K09') return `${FESTIVAL_REQUIREMENTS[7].text} ${FESTIVAL_REQUIREMENTS[8].text}`
  if (id === 'K11') return FESTIVAL_REQUIREMENTS[10].text
  return `${FESTIVAL_REQUIREMENTS[9].text} ${FESTIVAL_REQUIREMENTS[10].text}`
}

function hasForeignKey(model: LogicalModel, tableName: string, columnName: string, reference: string) {
  const column = table(model, tableName)?.columns.find(item => item.name === columnName)
  return Boolean(column?.fk && column.reference === reference)
}

function relationIsReady(step: typeof relationshipSteps[number], model: LogicalModel) {
  if (model.selectedDesigns[step.key] !== step.expected || model.appliedDesigns[step.key] !== step.expected) return false
  if (step.key === 'hosts') return hasForeignKey(model, 'Concert', 'StageID', 'Stage.StageID') && table(model, 'Concert')?.columns.find(column => column.name === 'StageID')?.type === 'Integer'
  if (step.key === 'responsible') return hasForeignKey(model, 'Stage', 'ManagerVolunteerID', 'Volunteer.VolunteerID') && table(model, 'Stage')?.columns.find(column => column.name === 'ManagerVolunteerID')?.type === 'Integer'
  if (step.key === 'performs') return junctionKeysAreValid(model, 'ArtistConcert', { ArtistID: 'Artist.ArtistID', ConcertID: 'Concert.ConcertID' }, ['ArtistID', 'ConcertID']) && ['ArtistID', 'ConcertID'].every(name => table(model, 'ArtistConcert')?.columns.find(column => column.name === name)?.type === 'Integer')
  if (step.key === 'fee') return junctionKeysAreValid(model, 'ArtistConcert', { ArtistID: 'Artist.ArtistID', ConcertID: 'Concert.ConcertID' }, ['ArtistID', 'ConcertID']) && ['Integer', 'Decimal'].includes(table(model, 'ArtistConcert')?.columns.find(column => column.name === 'Fee')?.type ?? '')
  if (step.key === 'works') return junctionKeysAreValid(model, 'VolunteerStage', { VolunteerID: 'Volunteer.VolunteerID', StageID: 'Stage.StageID' }, ['VolunteerID', 'StageID']) && ['VolunteerID', 'StageID'].every(name => table(model, 'VolunteerStage')?.columns.find(column => column.name === name)?.type === 'Integer')
  return model.selectedDesigns.works === 'junction' && model.appliedDesigns.works === 'junction' && model.selectedDesigns['work-function'] === step.expected && model.appliedDesigns['work-function'] === step.expected && table(model, 'VolunteerStage')?.columns.find(column => column.name === 'WorkFunction')?.type === 'String'
}

function relationMissingMessage(step: typeof relationshipSteps[number], model: LogicalModel) {
  if (!model.selectedDesigns[step.key]) return 'Vælg først, hvordan relationen skal repræsenteres.'
  if (model.selectedDesigns[step.key] !== step.expected) return 'Den valgte struktur passer ikke til kardinaliteten i kravet. Ret valget, og kontrollér igen.'
  if (model.appliedDesigns[step.key] !== step.expected) return 'Anvend først det valgte design på skemaet.'
  if (step.key === 'hosts') return 'Kontrollér Concert.StageID: vælg Integer, markér FK, og vælg Stage.StageID som reference.'
  if (step.key === 'responsible') return 'Kontrollér Stage.ManagerVolunteerID: vælg Integer, markér FK, og vælg Volunteer.VolunteerID som reference.'
  if (step.key === 'performs') return 'ArtistConcert skal have ArtistID og ConcertID som sammensat PK. Begge skal også være FK til deres respektive tabeller og have typen Integer.'
  if (step.key === 'fee') return 'Kontrollér først PK- og FK-nøglerne i ArtistConcert. Fee skal være Integer for hele beløb eller Decimal, hvis beløb kan have øre.'
  if (step.key === 'works') return 'VolunteerStage skal have VolunteerID og StageID som sammensat PK og FK. Begge nøgler skal have typen Integer.'
  return 'Vælg VolunteerStage som placering for WorkFunction, og vælg String som datatype. Arbejdsfunktionen afhænger af både den frivillige og scenen.'
}

function ConstraintDesign({ model, setModel, isComplete, onComplete, scenario }: SharedStepProps & { scenario: string }) {
  const [feedback, setFeedback] = useState('')
  const [attemptedOperation, setAttemptedOperation] = useState<{ id: string; rejected: boolean; explanation: string } | null>(null)
  const constraintSteps = ['constraints-email', 'constraints-concert', 'constraints-manager', 'constraints-verification']
  const stepIndex = constraintSteps.indexOf(scenario)
  const isFinal = scenario === 'constraints-verification'
  const activeTableLabel = scenario === 'constraints-email' ? 'Volunteer' : scenario === 'constraints-concert' ? 'Concert' : 'Stage'
  const activeColumnLabel = scenario === 'constraints-email' ? 'Email' : scenario === 'constraints-concert' ? 'StageID' : 'ManagerVolunteerID'
  const constraints = [
    { table: 'Concert', column: 'StageID', flag: 'notNull', requirementId: 'K07', step: 'constraints-concert' },
    { table: 'Stage', column: 'ManagerVolunteerID', flag: 'notNull', requirementId: 'K12', step: 'constraints-manager' },
    { table: 'Stage', column: 'ManagerVolunteerID', flag: 'unique', requirementId: 'K12', step: 'constraints-manager' },
    { table: 'Volunteer', column: 'Email', flag: 'notNull', requirementId: 'K06', step: 'constraints-email' },
    { table: 'Volunteer', column: 'Email', flag: 'unique', requirementId: 'K06', step: 'constraints-email' },
  ] as const
  const activeConstraints = constraints.filter(item => item.step === scenario)
  const activeRequirements = [...new Set(activeConstraints.map(item => item.requirementId))]
    .map(id => FESTIVAL_REQUIREMENTS.find(item => item.id === id))
    .filter((item): item is (typeof FESTIVAL_REQUIREMENTS)[number] => Boolean(item))
  const constraintsReady = constraints.every(item => table(model, item.table)?.columns.find(col => col.name === item.column)?.[item.flag])
  const fkReady = [
    hasForeignKey(model, 'Concert', 'StageID', 'Stage.StageID'),
    hasForeignKey(model, 'Stage', 'ManagerVolunteerID', 'Volunteer.VolunteerID'),
    hasForeignKey(model, 'ArtistGenre', 'ArtistID', 'Artist.ArtistID'),
    hasForeignKey(model, 'VolunteerPhoneNumber', 'VolunteerID', 'Volunteer.VolunteerID'),
    hasForeignKey(model, 'ArtistConcert', 'ArtistID', 'Artist.ArtistID'),
    hasForeignKey(model, 'ArtistConcert', 'ConcertID', 'Concert.ConcertID'),
    hasForeignKey(model, 'VolunteerStage', 'VolunteerID', 'Volunteer.VolunteerID'),
    hasForeignKey(model, 'VolunteerStage', 'StageID', 'Stage.StageID'),
  ].every(Boolean)
  const pkReady = ['Artist', 'Stage', 'Concert', 'Volunteer'].every(name => table(model, name)?.columns.filter(column => column.pk).length === 1 && table(model, name)?.columns.some(column => column.pk && column.name.endsWith('ID')))
    && junctionKeysAreValid(model, 'ArtistGenre', { ArtistID: 'Artist.ArtistID' }, ['ArtistID', 'Genre'])
    && junctionKeysAreValid(model, 'VolunteerPhoneNumber', { VolunteerID: 'Volunteer.VolunteerID' }, ['VolunteerID', 'PhoneNumber'])
    && junctionKeysAreValid(model, 'ArtistConcert', { ArtistID: 'Artist.ArtistID', ConcertID: 'Concert.ConcertID' }, ['ArtistID', 'ConcertID'])
    && junctionKeysAreValid(model, 'VolunteerStage', { VolunteerID: 'Volunteer.VolunteerID', StageID: 'Stage.StageID' }, ['VolunteerID', 'StageID'])
  const allReady = constraintsReady && fkReady && pkReady
  const stepReady = scenario === 'constraints-email'
    ? activeConstraints.every(item => table(model, item.table)?.columns.find(col => col.name === item.column)?.[item.flag])
    : scenario === 'constraints-concert'
      ? Boolean(table(model, 'Concert')?.columns.find(col => col.name === 'StageID')?.notNull && hasForeignKey(model, 'Concert', 'StageID', 'Stage.StageID'))
      : scenario === 'constraints-manager'
        ? Boolean(table(model, 'Stage')?.columns.find(col => col.name === 'ManagerVolunteerID')?.notNull && table(model, 'Stage')?.columns.find(col => col.name === 'ManagerVolunteerID')?.unique && hasForeignKey(model, 'Stage', 'ManagerVolunteerID', 'Volunteer.VolunteerID'))
        : allReady
  const sampleOps = [
    ['missing-stage', 'Indsaet Concert med StageID 99', 'Afvises, fordi 99 ikke findes i Stage.'],
    ['no-stage', 'Indsaet Concert uden StageID', 'Afvises, fordi K07 kræver en scene.'],
    ['two-manages', 'Tildel samme VolunteerID til to scener', 'Afvises, fordi ManagerVolunteerID er UNIQUE.'],
    ['duplicate-email', 'Registrer alex@example.dk igen', 'Afvises, fordi Email er UNIQUE.'],
    ['no-email', 'Opret Volunteer uden e-mail', 'Afvises, fordi Email er NOT NULL.'],
    ['multi-stage', 'Indsaet endnu en Concert på StageID 1', 'Tilladt: én scene må have flere koncerter.'],
  ] as const
  const visibleOperations = sampleOps.filter(([id]) => scenario === 'constraints-email'
    ? id === 'duplicate-email' || id === 'no-email'
    : scenario === 'constraints-concert'
      ? id === 'missing-stage' || id === 'no-stage' || id === 'multi-stage'
      : scenario === 'constraints-manager' ? id === 'two-manages' : false)
  const attempt = (id: string, explanation: string) => {
    const enabled = id === 'missing-stage'
      ? hasForeignKey(model, 'Concert', 'StageID', 'Stage.StageID') ? ['fk'] : []
      : id === 'no-stage'
        ? table(model, 'Concert')?.columns.find(column => column.name === 'StageID')?.notNull ? ['notnull'] : []
        : id === 'two-manages'
          ? table(model, 'Stage')?.columns.find(column => column.name === 'ManagerVolunteerID')?.unique ? ['unique'] : []
          : id === 'duplicate-email'
            ? table(model, 'Volunteer')?.columns.find(column => column.name === 'Email')?.unique ? ['unique'] : []
            : id === 'no-email'
              ? table(model, 'Volunteer')?.columns.find(column => column.name === 'Email')?.notNull ? ['notnull'] : [] : []
    const rejected = operationIsRejected(id, enabled)
    const acceptedExplanation = id === 'multi-stage'
      ? explanation
      : id === 'missing-stage' ? 'Rækken accepteres, fordi der ikke er en aktiv Foreign Key, som afviser StageID 99.'
        : id === 'no-stage' || id === 'no-email' ? 'Rækken accepteres, fordi NOT NULL ikke er slået til på kolonnen.'
          : 'Rækken accepteres, fordi UNIQUE ikke er slået til på kolonnen.'
    setAttemptedOperation({ id, rejected, explanation: rejected ? explanation : acceptedExplanation })
  }
  const operationExamples: Record<string, { table: string; headers: string[]; rows: (string | number)[][] }> = {
    'missing-stage': { table: 'Concert', headers: ['ConcertID', 'StageID (FK)', 'Resultat'], rows: [['104', '99', 'Afvist: ID 99 findes ikke i Stage']] },
    'no-stage': { table: 'Concert', headers: ['ConcertID', 'StageID', 'Resultat'], rows: [['105', '—', 'Afvist: StageID er obligatorisk']] },
    'multi-stage': { table: 'Concert', headers: ['ConcertID', 'StageID (FK)', 'Resultat'], rows: [['101', '1', 'Eksisterende'], ['102', '1', 'Eksisterende'], ['106', '1', 'Accepteret: flere koncerter må bruge samme scene']] },
    'two-manages': { table: 'Stage', headers: ['StageID', 'ManagerVolunteerID (FK, UNIQUE)', 'Resultat'], rows: [['1', '1', 'Eksisterende'], ['2', '2', 'Eksisterende'], ['3', '1', 'Afvist: Volunteer 1 er allerede ansvarlig for en scene']] },
    'duplicate-email': { table: 'Volunteer', headers: ['VolunteerID', 'Name', 'Email (UNIQUE)', 'Resultat'], rows: [['2', 'Alex Jensen', 'alex@example.dk', 'Eksisterende'], ['3', 'Alex Two', 'alex@example.dk', 'Afvist: e-mailen findes allerede']] },
    'no-email': { table: 'Volunteer', headers: ['VolunteerID', 'Name', 'Email (NOT NULL)', 'Resultat'], rows: [['4', 'Jamie Holm', '—', 'Afvist: e-mail er obligatorisk']] },
  }
  const attemptedExample = attemptedOperation ? operationExamples[attemptedOperation.id] : undefined
  const attemptedRows = attemptedExample && attemptedOperation
    ? attemptedExample.rows.map((row, index) => index === attemptedExample.rows.length - 1
      ? [...row.slice(0, -1), `${attemptedOperation.rejected ? 'Afvist' : 'Accepteret'}: ${attemptedOperation.explanation}`]
      : row)
    : []
  const finish = () => {
    if (stepReady) {
      if (!isFinal) setModel(previous => chooseDesign(previous, `${scenario}-verified`, 'true'))
      setFeedback(isFinal ? 'Den samlede kontrol bestod: nøgler, referencer og kravstyrede constraints hænger sammen.' : 'Kontrollen bestod. Disse kravstyrede constraints er nu på plads.')
      onComplete()
    } else setFeedback(isFinal ? 'Gennemgaa nøgler, referencer og constraints fra de tidligere trin.' : 'Vælg de constraints, som dette krav begrunder, og kontrollér igen.')
  }
  const stepTitles = ['Email: unik og påkrævet', 'Concert skal have en Stage', 'Stage skal have én ansvarlig', 'Saml kontrol af hele modellen']
  return <>
    <StepHeading label={`CONSTRAINTS · DEL ${stepIndex + 1} AF 4`} title={stepTitles[stepIndex] ?? 'Kontrollér constraints'} text={isFinal ? 'Saml Primary Keys, Foreign Keys og de valgte constraints. Afslut med at vurdere, hvad Foreign Keys ikke kan sikre.' : 'Tag ét krav ad gangen. Slå kun den constraint til, som kravet begrunder, og afprøv virkningen.'}/>
    {!isFinal && <Panel title={'Sæt constraints på ' + activeTableLabel}><p className="muted">Brug kravspecifikationens formulering til at afgøre, hvilke regler der skal gælde for {activeColumnLabel}. Tabellen {activeTableLabel} vises i skemaet ved siden af. Vælg NN (NOT NULL) og/eller UQ (UNIQUE) ved kolonnen, og kontrollér bagefter dit valg.</p><div className="day2-requirement-quote">{activeRequirements.map(item => <p key={item.id}><b>{item.id} · Kravspecifikationen:</b> {item.text}</p>)}</div></Panel>}
    <SchemaEditorPanel model={model} setModel={setModel} focusEntity={isFinal ? undefined : activeTableLabel} showAll={isFinal} onlyFocusTable={!isFinal} constraintsEditable={!isFinal} constraintEditableColumn={activeColumnLabel} constraintApproved={model.selectedDesigns[`${scenario}-verified`] === 'true'}/>
    {!isFinal && <Panel title="Afprøv en operation"><p className="muted">Vælg en række, og undersøg om skemaet med dine constraints vil acceptere den.</p><div className="day2-operation-list">{visibleOperations.map(([id, label, explanation]) => <button key={id} className={`outline-button ${attemptedOperation?.id === id ? 'selected' : ''}`} aria-pressed={attemptedOperation?.id === id} onClick={() => attempt(id, explanation)}>{label}</button>)}</div></Panel>}
    {!isFinal && attemptedOperation && attemptedExample && <Panel title="Virkning på eksempeldata"><Feedback kind={attemptedOperation.rejected ? 'info' : 'success'}>{attemptedOperation.rejected ? 'Denne række afvises.' : 'Denne række accepteres.'} {attemptedOperation.explanation}</Feedback><div className="day2-operation-preview"><h3>{attemptedExample.table}</h3><DataTable headers={attemptedExample.headers} rows={attemptedRows}/></div></Panel>}
    {isFinal && <Panel title="Samlet kontrol"><p className="muted">Kontrollér, at alle tabeller har deres Primary Key, at alle Foreign Keys peger på de rigtige nøgler, og at K06, K07 og K12 er omsat til constraints.</p><div className="day2-constraint-summary"><p>{pkReady ? '✓' : '○'} Primary Keys og sammensatte nøgler</p><p>{fkReady ? '✓' : '○'} Foreign Keys og referencer</p><p>{constraintsReady ? '✓' : '○'} NOT NULL og UNIQUE fra kravene</p></div><details><summary>Hvad kan Foreign Keys ikke sikre?</summary><p className="muted">K02 kræver mindst én genre pr. artist, og K08 kræver mindst én artist pr. koncert. Foreign Keys sikrer, at en reference peger på en eksisterende række, men ikke at der findes mindst én koblingsrække.</p><div className="day2-two-column"><DataTable headers={['ArtistID (PK)', 'Name']} rows={[[1, 'Iron Horizon'], [2, 'Northern Echo']]}/><DataTable headers={['ArtistID (FK)', 'Genre']} rows={[[1, 'Metal'], [1, 'Thrash']]} caption="Artist 2 har endnu ingen genre"/></div></details><details><summary>Er der svage entiteter i FestivalManager?</summary><p className="muted">Nej. Artist, Stage, Concert og Volunteer har hver deres egen ID-nøgle. Derfor skal ingen tabel identificeres med både en ejers nøgle og en partial key.</p></details></Panel>}
    <button className="primary-button" onClick={finish}><Check size={14}/>{isFinal ? 'Kontrollér den samlede model' : 'Kontrollér dette trin'}</button>
    {feedback && (isFinal || !visibleOperations.length) && <Feedback kind={stepReady ? 'success' : 'info'}>{feedback}</Feedback>}
    {isComplete && stepReady && <Completion>{isFinal ? 'Den samlede logiske model er færdig.' : 'Dette constraint-trin er gennemført.'}</Completion>}
  </>
}
function StepHeading({ label, title, text }: { label: string; title: string; text: string }) {
  return <div className="task-row"><div><div className="eyebrow">D2.01 · {label}</div><h2>{title}</h2><p className="muted">{text}</p></div></div>
}

function Completion({ children }: { children: ReactNode }) {
  return <section className="day2-completion" role="status" aria-live="polite"><span className="day2-completion-icon"><Check size={18}/></span><div><strong>Korrekt og gennemført</strong><p>{children}</p></div></section>
}

function LockedCheckpoint({ children }: { children: ReactNode }) {
  return <section className="day2-locked-checkpoint" role="status" aria-live="polite"><span><Check size={16}/></span><div><strong>Del kontrolleret og låst</strong><p>{children}</p></div></section>
}
function visibleTablesFor(model: LogicalModel, focusEntity?: string, relationKey?: string, showAll = false, onlyFocusTable = false) {
  if (onlyFocusTable && focusEntity) return model.tables.filter(item => item.name === focusEntity)
  const activeRelation = relationKey ?? model.selectedDesigns['active-relation'] ?? 'hosts'
  const entityTables: Record<string, string[]> = { Artist: ['Artist', 'ArtistGenre'], Stage: ['Stage'], Concert: ['Concert'], Volunteer: ['Volunteer', 'Address', 'VolunteerPhoneNumber'] }
  const relatedTables: Record<string, string[]> = { hosts: ['Stage', 'Concert', 'StageConcert'], responsible: ['Volunteer', 'Stage', 'VolunteerStageManager'], performs: ['Artist', 'Concert', 'ArtistConcert'], fee: ['Artist', 'Concert', 'ArtistConcert'], works: ['Volunteer', 'Stage', 'VolunteerStage'], 'work-function': ['Volunteer', 'Stage', 'VolunteerStage'] }
  const scopeNames = showAll ? undefined : focusEntity ? entityTables[focusEntity] ?? [focusEntity] : relatedTables[activeRelation] ?? []
  return scopeNames ? model.tables.filter(item => scopeNames.includes(item.name)) : model.tables
}

function SchemaEditorPanel({ model, setModel, focusEntity, relationKey, showAll, onlyFocusTable = false, constraintsEditable = false, constraintEditableColumn, constraintApproved = false }: { model: LogicalModel; setModel: Dispatch<SetStateAction<LogicalModel>>; focusEntity?: string; relationKey?: string; showAll: boolean; onlyFocusTable?: boolean; constraintsEditable?: boolean; constraintEditableColumn?: string; constraintApproved?: boolean }) {
  const visibleTables = visibleTablesFor(model, focusEntity, relationKey, showAll, onlyFocusTable)
  const highlightedTables = focusEntity ? [focusEntity] : visibleTables.map(item => item.name)
  const isVerified = (key: string) => model.selectedDesigns[key] === 'true'
  const lockedColumnsByTable: Record<string, string[]> = {
    Artist: isVerified('artist-simple-verified') ? ['ArtistID', 'Name', 'Country', 'FormationYear'] : [],
    ArtistGenre: isVerified('artist-complete-verified') ? ['ArtistID', 'Genre'] : [],
    Stage: [...(isVerified('stage-simple-verified') ? ['StageID', 'Name', 'Capacity'] : []), ...(isVerified('responsible-verified') ? ['ManagerVolunteerID'] : [])],
    Concert: [...(isVerified('concert-simple-verified') ? ['ConcertID', 'Date', 'StartTime', 'EndTime'] : []), ...(isVerified('hosts-verified') ? ['StageID'] : [])],
    Volunteer: [
      ...(isVerified('volunteer-simple-verified') ? ['VolunteerID', 'Name', 'Email'] : []),
      ...(isVerified('volunteer-address-verified') ? ['StreetName', 'HouseNumber', 'PostalCode', 'City'] : []),
    ],
    VolunteerPhoneNumber: isVerified('volunteer-complete-verified') ? ['VolunteerID', 'PhoneNumber'] : [],
    ArtistConcert: isVerified('performs-verified') ? ['ArtistID', 'ConcertID'] : [],
    VolunteerStage: isVerified('works-verified') ? ['VolunteerID', 'StageID'] : [],
  }
  return <Panel title="Redigér tabeller, datatyper og nøgler" className="day2-schema-editor-panel"><p className="muted">Brug felterne her sammen med opgaven. ændringerne vises med det samme i diagrammet til højre.</p>
    {constraintsEditable && <p className="day2-constraint-key"><b>NN</b> = NOT NULL <span>·</span> <b>UQ</b> = UNIQUE</p>}
    {visibleTables.length === 0 ? <div className="empty-state">{model.tables.length === 0 ? 'Opret den første entitetstabel i opgaven.' : 'Tabeller for dette trin vises her, når de er oprettet.'}</div> : <div className="day2-schema-grid">{visibleTables.map(item => <SchemaTable key={item.name} item={item} setModel={setModel} highlighted={highlightedTables.includes(item.name)} availableTables={visibleTables} lockedColumnNames={lockedColumnsByTable[item.name] ?? []} constraintsEditable={constraintsEditable} constraintEditableColumn={constraintEditableColumn} constraintApproved={constraintApproved}/>)}</div>}
  </Panel>
}
function SchemaDiagramPanel({ model, focusEntity, relationKey, showAll, onlyFocusTable = false, showRelationships }: { model: LogicalModel; focusEntity?: string; relationKey?: string; showAll: boolean; onlyFocusTable?: boolean; showRelationships: boolean }) {
  const activeRelation = relationKey ?? model.selectedDesigns['active-relation'] ?? 'hosts'
  const visibleTables = visibleTablesFor(model, focusEntity, relationKey, showAll, onlyFocusTable)
  const highlightedTables = focusEntity ? [focusEntity] : visibleTables.map(item => item.name)
  return <Panel title="Logisk skema" className="day2-schema-panel"><p className="muted">Tabeller, kolonner og Foreign Key-forbindelser fra dine valg.</p>
    {visibleTables.length === 0 ? <div className="empty-state">{model.tables.length === 0 ? 'Skemadiagrammet vises, når du opretter den første tabel.' : 'Tabeller for dette trin vises her, når de er oprettet.'}</div> : <LogicalSchemaDiagram tables={visibleTables} highlightedTables={highlightedTables}/>}
    {showRelationships && <CrowFootSchema model={model} activeRelation={focusEntity ? '' : activeRelation === 'fee' ? 'performs' : activeRelation === 'work-function' ? 'works' : activeRelation} visibleTableNames={new Set(visibleTables.map(item => item.name))}/>}
  </Panel>
}

function LogicalSchemaDiagram({ tables, highlightedTables }: { tables: RelationalTable[]; highlightedTables: string[] }) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragStart = useRef<{ pointerX: number; pointerY: number; panX: number; panY: number } | null>(null)
  if (!tables.length) return <div className="day2-logical-diagram empty-state">Tabellen vises her, naar den er oprettet.</div>
  const columnCount = Math.min(2, tables.length)
  const tableWidth = 235
  const columnGap = 105
  const columnPitch = tableWidth + columnGap
  const boxHeights = tables.map(item => 43 + Math.max(1, item.columns.length) * 25)
  const rowCount = Math.ceil(tables.length / columnCount)
  const rowHeights = Array.from({ length: rowCount }, (_, row) => Math.max(...boxHeights.slice(row * columnCount, (row + 1) * columnCount)) + 36)
  const rowTops = rowHeights.map((_, row) => rowHeights.slice(0, row).reduce((sum, height) => sum + height, 0) + 18)
  const width = columnCount === 1 ? tableWidth + 36 : columnCount * tableWidth + (columnCount - 1) * columnGap + 36
  const height = Math.max(160, rowHeights.reduce((sum, value) => sum + value, 0) + 18)
  const positions = new Map(tables.map((item, index) => [item.name, {
    x: columnCount === 1 ? 18 : (index % columnCount) * columnPitch + 18,
    y: rowTops[Math.floor(index / columnCount)],
  }]))
  const refs = tables.flatMap(item => item.columns.filter(column => column.fk && column.reference).map(column => {
    const [targetName] = (column.reference ?? '').split('.')
    return { from: item.name, to: targetName, label: column.name }
  })).filter(edge => positions.has(edge.to))
  const edges = refs.map(edge => {
    const from = positions.get(edge.from)!
    const to = positions.get(edge.to)!
    const fromHeight = boxHeights[tables.findIndex(item => item.name === edge.from)]
    const toHeight = boxHeights[tables.findIndex(item => item.name === edge.to)]
    const fromCenter = { x: from.x + tableWidth / 2, y: from.y + fromHeight / 2 }
    const toCenter = { x: to.x + tableWidth / 2, y: to.y + toHeight / 2 }
    const dx = toCenter.x - fromCenter.x
    const dy = toCenter.y - fromCenter.y
    let sx: number, sy: number, ex: number, ey: number
    if (Math.abs(dx) >= Math.abs(dy)) {
      const direction = Math.sign(dx) || 1
      sx = direction > 0 ? from.x + tableWidth : from.x
      sy = fromCenter.y
      ex = direction > 0 ? to.x : to.x + tableWidth
      ey = toCenter.y
    } else {
      const direction = Math.sign(dy) || 1
      sx = fromCenter.x
      sy = direction > 0 ? from.y + fromHeight : from.y
      ex = toCenter.x
      ey = direction > 0 ? to.y : to.y + toHeight
    }
    const vx = ex - sx
    const vy = ey - sy
    const length = Math.hypot(vx, vy) || 1
    const ux = vx / length
    const uy = vy / length
    const px = -uy
    const py = ux
    const forkX = sx + ux * 12
    const forkY = sy + uy * 12
    const childMarks = `M ${sx} ${sy} L ${forkX + px * 7} ${forkY + py * 7} M ${sx} ${sy} L ${forkX} ${forkY} M ${sx} ${sy} L ${forkX - px * 7} ${forkY - py * 7}`
    const oneMarks = [5, 11].map(offset => {
      const x = ex - ux * offset
      const y = ey - uy * offset
      return `M ${x + px * 7} ${y + py * 7} L ${x - px * 7} ${y - py * 7}`
    }).join(' ')
    const middleX = (forkX + ex) / 2
    const middleY = (forkY + ey) / 2 - 5
    return { ...edge, path: `M ${forkX} ${forkY} C ${(forkX + ex) / 2} ${forkY}, ${(forkX + ex) / 2} ${ey}, ${ex} ${ey}`, childMarks, oneMarks, middleX, middleY }
  })
  const startPan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return
    dragStart.current = { pointerX: event.clientX, pointerY: event.clientY, panX: pan.x, panY: pan.y }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }
  const movePan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragStart.current) return
    setPan({ x: dragStart.current.panX + event.clientX - dragStart.current.pointerX, y: dragStart.current.panY + event.clientY - dragStart.current.pointerY })
  }
  const stopPan = () => { dragStart.current = null; setDragging(false) }
  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }) }
  return <div className="day2-logical-diagram" aria-label="Visuelt logisk databaseskema">
    <div className="day2-logical-diagram-controls"><div className="day2-logical-zoom-controls"><button type="button" aria-label="Zoom ud" title="Zoom ud" onClick={() => setZoom(value => Math.max(.55, value - .15))}>−</button><output>{Math.round(zoom * 100)}%</output><button type="button" aria-label="Zoom ind" title="Zoom ind" onClick={() => setZoom(value => Math.min(2.5, value + .15))}>+</button></div><button type="button" className="day2-logical-reset" onClick={resetView}>Nulstil visning</button><span>Træk i diagrammet for at panorere</span></div>
    <div className="day2-logical-canvas">
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="logical-schema-title" onPointerDown={startPan} onPointerMove={movePan} onPointerUp={stopPan} onPointerCancel={stopPan} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center center', touchAction: 'none', cursor: dragging ? 'grabbing' : 'grab' }}>
      <title id="logical-schema-title">Logisk skema med tabeller og Crow's foot-forbindelser</title>
      {edges.map((edge, index) => <g key={`${edge.from}.${edge.label}.${index}`} className="day2-logical-edge"><path className="relation-line" d={edge.path}/><path className="many-end" d={edge.childMarks}/><path className="one-end" d={edge.oneMarks}/><text x={edge.middleX} y={edge.middleY} textAnchor="middle">{edge.label}</text></g>)}
      {tables.map((item, index) => {
        const pos = positions.get(item.name)!
        const boxHeight = boxHeights[index]
        return <g key={item.name} className={`day2-logical-table ${highlightedTables.includes(item.name) ? 'active' : ''}`} transform={`translate(${pos.x} ${pos.y})`}>
          <rect className="table-frame" width={tableWidth} height={boxHeight} rx="8"/><path className="table-header" d={`M 1 8 Q 1 1 8 1 H ${tableWidth - 8} Q ${tableWidth - 1} 1 ${tableWidth - 1} 8 V 37 H 1 Z`}/><text className="table-name" x="12" y="25">{item.name}</text>
          {item.columns.length ? item.columns.map((column, columnIndex) => <g key={column.name}><line className="column-divider" x1="1" x2={tableWidth - 1} y1={43 + columnIndex * 25} y2={43 + columnIndex * 25}/><text className="column-name" x="12" y={60 + columnIndex * 25}>{column.pk ? 'PK ' : ''}{column.fk ? 'FK ' : ''}{column.name}</text><text className="column-type" x={tableWidth - 12} y={60 + columnIndex * 25} textAnchor="end">{column.type || '-'}</text></g>) : <text className="column-name" x="12" y="60">Ingen kolonner endnu</text>}
        </g>
      })}
    </svg>
    </div>
  </div>
}
function ArtistGenreDataPreview() {
  const artists = artistSampleRows
  const artistHeaders = ['ArtistID (PK)', 'Name', 'Country', 'FormationYear']
  return <section className="day2-data-preview" aria-live="polite">
    <div className="day2-data-preview-heading"><div><span className="eyebrow">EFTER KONTROLLEN</span><h3>Eksempeldata i de færdige tabeller</h3></div></div>
    <p className="muted">ArtistGenre har én række pr. artist og genre. Derfor kan samme artist optræde flere gange uden at samle genrer i en celle eller reservere tomme Genre-kolonner.</p>
    <div className="day2-preview-tables">
      <div><h4>Artist</h4><DataTable headers={artistHeaders} rows={artists}/></div>
      <div><h4>ArtistGenre</h4><DataTable headers={['ArtistID (PK, FK)', 'Genre (PK)']} rows={[[1, 'Metal'], [1, 'Thrash'], [2, 'Rock'], [3, 'Metal'], [3, 'Death Metal']]}/></div>
    </div>
  </section>
}

function EntityDataPreview({ entityId }: { entityId: 'stage' | 'concert' | 'volunteer' }) {
  const heading = entityId === 'stage' ? 'Stage' : entityId === 'concert' ? 'Concert' : 'Volunteer'
  const tables = entityId === 'stage'
    ? [{ name: 'Stage', headers: ['StageID (PK)', 'Name', 'Capacity'], rows: [[1, 'Main Stage', 12000], [2, 'Metal Stage', 4500]] }]
    : entityId === 'concert'
      ? [{ name: 'Concert', headers: ['ConcertID (PK)', 'Date', 'StartTime', 'EndTime'], rows: [[101, '2027-06-13', '18:00', '19:30'], [102, '2027-06-13', '20:00', '21:00']] }]
      : [
        { name: 'Volunteer', headers: ['VolunteerID (PK)', 'Name', 'Email', 'StreetName', 'HouseNumber', 'PostalCode', 'City'], rows: [[1, 'Anna Jensen', 'anna@example.dk', 'Nørregade', '28B', '8000', 'Aarhus'], [2, 'Mikkel Holm', 'mikkel@example.dk', 'Stationsvej', '7', '8500', 'Grenaa']] },
        { name: 'VolunteerPhoneNumber', headers: ['VolunteerID (PK, FK)', 'PhoneNumber (PK)'], rows: [[1, '86123456'], [1, '40112233'], [2, '22334455']] },
      ]
  return <section className="day2-data-preview" aria-live="polite">
    <div className="day2-data-preview-heading"><div><span className="eyebrow">EFTER KONTROLLEN</span><h3>Eksempeldata i de færdige {heading}-tabeller</h3></div></div>
    <div className="day2-preview-tables">{tables.map(item => <div key={item.name}><h4>{item.name}</h4><DataTable headers={item.headers} rows={item.rows}/></div>)}</div>
  </section>
}
function RelationDataPreview({ step, model }: { step: typeof relationshipSteps[number]; model: LogicalModel }) {
  const feeType = table(model, 'ArtistConcert')?.columns.find(column => column.name === 'Fee')?.type
  const examples: Record<string, { explanation: string; tables: { name: string; headers: string[]; rows: (string | number)[][] }[] }> = {
    hosts: { explanation: 'StageID står på hver Concert. Flere koncerter kan pege på samme scene, og scenens oplysninger gemmes kun én gang.', tables: [
      { name: 'Stage', headers: ['StageID (PK)', 'Name'], rows: [[1, 'Main Stage'], [2, 'Metal Stage']] },
      { name: 'Concert', headers: ['ConcertID (PK)', 'Date', 'StageID (FK)'], rows: [[101, '2027-06-13', 1], [102, '2027-06-13', 1], [103, '2027-06-14', 2]] },
    ] },
    responsible: { explanation: 'ManagerVolunteerID gemmes i Stage, fordi hver Stage har én ansvarlig Volunteer. UNIQUE forhindrer, at samme Volunteer står for flere Stages.', tables: [
      { name: 'Volunteer', headers: ['VolunteerID (PK)', 'Name'], rows: [[1, 'Anna Jensen'], [2, 'Mikkel Holm']] },
      { name: 'Stage', headers: ['StageID (PK)', 'Name', 'ManagerVolunteerID (FK, UNIQUE)'], rows: [[1, 'Main Stage', 1], [2, 'Metal Stage', 2]] },
    ] },
    performs: { explanation: 'ArtistConcert har én række for hver artist-koncert-kombination. Så kan begge sider have flere forbindelser uden gentagne ID-kolonner.', tables: [
      { name: 'Artist', headers: ['ArtistID (PK)', 'Name'], rows: [[1, 'Iron Horizon'], [2, 'Northern Echo'], [3, 'Black Summit']] },
      { name: 'Concert', headers: ['ConcertID (PK)', 'Date'], rows: [[101, '2027-06-13'], [102, '2027-06-14'], [103, '2027-06-15']] },
      { name: 'ArtistConcert', headers: ['ArtistID (PK, FK)', 'ConcertID (PK, FK)'], rows: [[1, 101], [1, 102], [2, 101], [3, 103]] },
    ] },
    fee: { explanation: 'Fee varierer fra én optræden til en anden, så værdien hører til rækken i ArtistConcert. Den gentages ikke i Artist eller Concert.', tables: [
      { name: 'Artist', headers: ['ArtistID (PK)', 'Name'], rows: [[1, 'Iron Horizon'], [2, 'Northern Echo']] },
      { name: 'Concert', headers: ['ConcertID (PK)', 'Date'], rows: [[101, '2027-06-13'], [102, '2027-06-14']] },
      { name: 'ArtistConcert', headers: ['ArtistID (PK, FK)', 'ConcertID (PK, FK)', `Fee (${feeType})`], rows: [[1, 101, feeType === 'Integer' ? 8500 : 8500.5], [1, 102, feeType === 'Integer' ? 9200 : 9200.75], [2, 101, feeType === 'Integer' ? 7000 : 7000.25]] },
    ] },
    works: { explanation: 'VolunteerStage bruger én række for hver kombination af frivillig og scene. Den sammensatte nøgle forhindrer samme person i at blive registreret to gange på samme scene.', tables: [
      { name: 'Volunteer', headers: ['VolunteerID (PK)', 'Name'], rows: [[1, 'Anna Jensen'], [2, 'Mikkel Holm']] },
      { name: 'Stage', headers: ['StageID (PK)', 'Name'], rows: [[1, 'Main Stage'], [2, 'Metal Stage']] },
      { name: 'VolunteerStage', headers: ['VolunteerID (PK, FK)', 'StageID (PK, FK)'], rows: [[1, 1], [1, 2], [2, 1]] },
    ] },
    'work-function': { explanation: 'WorkFunction gemmes sammen med kombinationen, fordi en frivillig kan have forskellige opgaver på forskellige scener.', tables: [
      { name: 'Volunteer', headers: ['VolunteerID (PK)', 'Name'], rows: [[1, 'Anna Jensen'], [2, 'Mikkel Holm']] },
      { name: 'Stage', headers: ['StageID (PK)', 'Name'], rows: [[1, 'Main Stage'], [2, 'Metal Stage']] },
      { name: 'VolunteerStage', headers: ['VolunteerID (PK, FK)', 'StageID (PK, FK)', 'WorkFunction'], rows: [[1, 1, 'Sound'], [1, 2, 'Lighting'], [2, 1, 'Safety']] },
    ] },
  }
  const example = examples[step.key]
  if (!example) return null
  return <section className="day2-data-preview" aria-live="polite"><div className="day2-data-preview-heading"><div><span className="eyebrow">EFTER KONTROLLEN</span><h3>Eksempeldata for {step.label}</h3></div></div><p className="muted">{example.explanation}</p><div className="day2-preview-tables">{example.tables.map(item => <div key={item.name}><h4>{item.name}</h4><DataTable headers={item.headers} rows={item.rows}/></div>)}</div></section>
}

function SchemaTable({ item, setModel, highlighted, availableTables, lockedColumnNames = [], constraintsEditable = false, constraintEditableColumn, constraintApproved = false }: { item: RelationalTable; setModel: Dispatch<SetStateAction<LogicalModel>>; highlighted: boolean; availableTables: RelationalTable[]; lockedColumnNames?: string[]; constraintsEditable?: boolean; constraintEditableColumn?: string; constraintApproved?: boolean }) {
  const references = availableTables.flatMap(target => target.columns.map(column => `${target.name}.${column.name}`))
  const tableLocked = lockedColumnNames.length > 0
  return <section className={`day2-schema-table ${highlighted ? 'day2-schema-highlighted' : ''}`}><div className="day2-schema-heading"><h3>{item.name}</h3>{tableLocked && <span className="day2-locked-pill">Godkendte felter låst</span>}</div>
    {item.columns.map(column => {
      const locked = lockedColumnNames.includes(column.name)
      return <div key={column.name} className={`day2-schema-column ${locked ? 'day2-schema-column-locked' : ''}`}><div className="day2-schema-column-title"><span>{column.name}</span><small>{column.pk ? 'PK' : ''}{column.pk && column.fk ? ' · ' : ''}{column.fk ? 'FK' : ''}{column.unique ? ' · UNIQUE' : ''}{column.notNull ? ' · NOT NULL' : ''}{locked ? ' · LåST' : ''}</small></div>
        <select aria-label={`Datatype for ${item.name}.${column.name}`} value={column.type} disabled={locked} onChange={event => setModel(current => setColumnType(current, item.name, column.name, event.target.value))}><option value="">Vælg datatype.</option><option>Integer</option><option>Decimal</option><option>String</option><option>Date</option><option>Time</option><option>Boolean</option></select>
        <div className="day2-schema-flags"><button disabled={locked} className={column.pk ? 'active' : ''} aria-pressed={Boolean(column.pk)} onClick={() => setModel(current => setColumnFlags(current, item.name, column.name, { pk: !column.pk, notNull: !column.pk || column.notNull }))}>PK</button><button disabled={locked} className={column.fk ? 'active' : ''} aria-pressed={Boolean(column.fk)} onClick={() => setModel(current => setColumnFlags(current, item.name, column.name, { fk: !column.fk, reference: column.fk ? undefined : '' }))}>FK</button>{constraintsEditable && column.name === constraintEditableColumn && <><button type="button" disabled={constraintApproved} className={column.notNull ? "active" : ""} aria-label={`Toggle NOT NULL for ${item.name}.${column.name}`} aria-pressed={Boolean(column.notNull)} title="NOT NULL" onClick={() => setModel(current => setColumnFlags(current, item.name, column.name, { notNull: !column.notNull }))}>NN</button><button type="button" disabled={constraintApproved} className={column.unique ? "active" : ""} aria-label={`Toggle UNIQUE for ${item.name}.${column.name}`} aria-pressed={Boolean(column.unique)} title="UNIQUE" onClick={() => setModel(current => setColumnFlags(current, item.name, column.name, { unique: !column.unique }))}>UQ</button></>}<button disabled={locked} className="remove-column" aria-label={`Fjern ${item.name}.${column.name}`} onClick={() => setModel(current => removeColumn(current, item.name, column.name))}>Fjern</button></div>
        {column.fk && <select aria-label={`Reference for ${item.name}.${column.name}`} value={column.reference ?? ''} disabled={locked} onChange={event => setModel(current => setColumnFlags(current, item.name, column.name, { reference: event.target.value }))}><option value="">Vælg refereret nøgle</option>{references.filter(reference => reference !== `${item.name}.${column.name}`).map(reference => <option key={reference}>{reference}</option>)}</select>}
      </div>
    })}
    <button className="quiet-button" disabled={tableLocked} onClick={() => setModel(current => addColumn(current, item.name, `NewColumn${item.columns.length + 1}`))}><Plus size={12}/>Tilføj kolonne</button>
  </section>
}
function CrowFootSchema({ model, activeRelation, visibleTableNames }: { model: LogicalModel; activeRelation: string; visibleTableNames: Set<string> }) {
  const definitions = [
    { key: 'Concert.StageID', relation: 'hosts', parent: 'Stage', child: 'Concert', parentMultiplicity: '1', childMultiplicity: '0..N', childMany: true },
    { key: 'Stage.ManagerVolunteerID', relation: 'responsible', parent: 'Volunteer', child: 'Stage', parentMultiplicity: '1', childMultiplicity: '0..1', childMany: false },
    { key: 'ArtistGenre.ArtistID', relation: 'genre', parent: 'Artist', child: 'ArtistGenre', parentMultiplicity: '1', childMultiplicity: '1..N', childMany: true },
    { key: 'VolunteerPhoneNumber.VolunteerID', relation: 'phones', parent: 'Volunteer', child: 'VolunteerPhoneNumber', parentMultiplicity: '1', childMultiplicity: '0..N', childMany: true },
    { key: 'ArtistConcert.ArtistID', relation: 'performs', parent: 'Artist', child: 'ArtistConcert', parentMultiplicity: '1', childMultiplicity: '0..N', childMany: true },
    { key: 'ArtistConcert.ConcertID', relation: 'performs', parent: 'Concert', child: 'ArtistConcert', parentMultiplicity: '1', childMultiplicity: '1..N', childMany: true },
    { key: 'VolunteerStage.VolunteerID', relation: 'works', parent: 'Volunteer', child: 'VolunteerStage', parentMultiplicity: '1', childMultiplicity: '0..N', childMany: true },
    { key: 'VolunteerStage.StageID', relation: 'works', parent: 'Stage', child: 'VolunteerStage', parentMultiplicity: '1', childMultiplicity: '0..N', childMany: true },
  ]
  const relationships = definitions.filter(edge => visibleTableNames.has(edge.parent) && visibleTableNames.has(edge.child) && (() => {
    const [tableName, columnName] = edge.key.split('.')
    const primaryKey = table(model, edge.parent)?.columns.find(column => column.pk)?.name
    return Boolean(primaryKey && hasForeignKey(model, tableName, columnName, `${edge.parent}.${primaryKey}`))
  })())
  const explanations: Record<string, string> = {
    hosts: 'Crow\'s foot står ved Concert, fordi én Stage kan have nul eller mange Concerts. Hver Concert peger på præcis én Stage, så Stage-siden viser én.',
    responsible: 'For hver Stage er der præcis én ansvarlig Volunteer. For hver Volunteer er der 0 eller 1 Stage, som vedkommende er ansvarlig for. Derfor står der 1 ved Volunteer og 0..1 ved Stage.',
    performs: 'Artist og Concert kan have flere forbindelser på begge sider. Derfor bruges en koblingstabel, og Crow\'s foot står ved ArtistConcert på begge forbindelser.',
    works: 'En Volunteer kan arbejde på flere Stages, og en Stage kan have flere Volunteers. Derfor forbinder to Foreign Keys koblingstabellen med hver sin entitet.',
    genre: 'Hver ArtistGenre-række refererer til én Artist, mens en Artist kan have flere genrer.',
    phones: 'Hvert telefonnummer tilhører én Volunteer, og en Volunteer kan have flere telefonnumre.',
  }
  return <div className="day2-crowfoot"><h4>Referencer · Crow's foot</h4><p className="day2-crowfoot-explanation"><b>Sådan læses enderne:</b> Tallet ved en entitet angiver, hvor mange af den entitet der kan knyttes til én af entiteten i den modsatte ende.</p><p className="day2-crowfoot-explanation">{explanations[activeRelation] ?? 'Kig på Foreign Key-kolonnen for at se, hvilken tabel der peger på hvilken.'}</p>{relationships.length === 0 ? <p className="muted">Når du markerer en Foreign Key og vælger dens reference, vises forbindelsen her.</p> : relationships.map(edge => <div className={`day2-crowfoot-row ${edge.relation === activeRelation ? 'day2-schema-highlighted' : ''}`} key={edge.key}><b>{edge.parent}</b><CrowFootEdge parentMultiplicity={edge.parentMultiplicity} childMultiplicity={edge.childMultiplicity}/><span><b>{edge.child}</b><small>{edge.key}</small></span></div>)}</div>
}
function CrowFootEdge({ parentMultiplicity, childMultiplicity }: { parentMultiplicity: string; childMultiplicity: string }) {
  const marks = (multiplicity: string, side: 'left' | 'right') => {
    const left = side === 'left'
    const boundaryX = left ? 20 : 150
    const direction = left ? 1 : -1
    const optional = multiplicity.startsWith('0')
    const many = multiplicity.endsWith('N')
    const innerX = boundaryX + direction * (optional ? 7 : 7)
    return <g>
      {optional && <circle cx={boundaryX} cy="24" r="3"/>}
      {many
        ? <path d={`M ${innerX} 24 L ${innerX + direction * 13} 16 M ${innerX} 24 L ${innerX + direction * 13} 24 M ${innerX} 24 L ${innerX + direction * 13} 32`}/>
        : <><line x1={innerX} y1="16" x2={innerX} y2="32"/>{!optional && <line x1={boundaryX} y1="16" x2={boundaryX} y2="32"/>}</>}
    </g>
  }
  return <svg className="day2-crowfoot-edge" viewBox="0 0 170 42" role="img" aria-label={`${parentMultiplicity} ved venstre ende, ${childMultiplicity} ved højre ende`}>
    <text x="3" y="12">{parentMultiplicity}</text><text x="132" y="12">{childMultiplicity}</text><line x1="20" y1="24" x2="150" y2="24"/>
    {marks(parentMultiplicity, 'left')}{marks(childMultiplicity, 'right')}
  </svg>
}
