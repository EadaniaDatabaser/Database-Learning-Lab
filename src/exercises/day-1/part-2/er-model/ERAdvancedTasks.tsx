import { useState } from 'react'
import { DataTable, Feedback } from '../../../../components/Panel'
import { CheckAnswer, Task } from './ERSection'
import { MarkedRequirementText, type MarkableTerm } from './MarkedRequirementText'
import {
  ATTRIBUTE_DEFINITIONS, DESCRIPTIVE_ATTRIBUTES, ENTITY_DEFINITIONS, EXPECTED_ATTRIBUTES, EXPECTED_KEYS, EXPECTED_MAXIMA,
  EXPECTED_MIN_MAX, EXPECTED_RELATIONS, EXPECTED_TOTAL_PARTICIPATION, RELATION_DEFINITIONS, FESTIVAL_REQUIREMENTS,
  addRelation, modelErrors, placeAttribute, removeRelation, setIdentifiedRelationAttributes, setIdentifiedRelations, setMaximum, setMinMax, setNotation, setPrimaryKey, setRelationAttributes, setRelationAttempt, setTotalParticipation,
  type AttributeId, type EntityId, type ERModel, type Maximum, type RelationId,
} from './model'

type Props = { exercise: string; scenario: string; model: ERModel; setModel: (update: (current: ERModel) => ERModel) => void; onComplete: () => void; isComplete: boolean }
const entities: EntityId[] = ['artist', 'stage', 'concert', 'volunteer']
const relationMarkTerms: (MarkableTerm & { relation?: RelationId; explanation: string })[] = [
  { id: 'performsAt', relation: 'performsAt', phrases: ['optræde ved'], markColor: 'relation', explanation: 'K08 forbinder Artist og Concert. K09 tilføjer honorar og en regel om gentagne forbindelser.' },
  { id: 'hosts', relation: 'hosts', phrases: ['afholdes på'], markColor: 'relation', explanation: 'Afholdes på forbinder Concert og Stage.' },
  { id: 'worksAt', relation: 'worksAt', phrases: ['almindelige tilknytninger'], markColor: 'relation', explanation: 'Almindelige tilknytninger forbinder Volunteer og Stage. K13 gør det klart, at dette er uafhængigt af sceneansvar.' },
  { id: 'responsibleFor', relation: 'responsibleFor', phrases: ['ansvarlig for'], markColor: 'relation', explanation: 'Ansvarlig for forbinder Volunteer og Stage som en særskilt relation.' },
  { id: 'wrong:fee', phrases: ['honoraret'], markColor: 'attribute', explanation: 'Honorar er en attribut ved relationen mellem Artist og Concert, ikke selv en relationstype.' },
  { id: 'wrong:function', phrases: ['arbejdsfunktionen'], markColor: 'attribute', explanation: 'Arbejdsfunktion beskriver en frivilligtilknytning. Den er en relationsattribut, ikke en relationstype.' },
  { id: 'wrong:limit', phrases: ['højst én'], markColor: 'rule', explanation: 'Dette udtryk beskriver en kardinalitet, ikke en relationstype.' },
  { id: 'wrong:exact', phrases: ['præcis én'], markColor: 'rule', explanation: 'Dette udtryk beskriver en begrænsning for relationen, ikke en relationstype.' },
]
const relationCandidateById = new Map(relationMarkTerms.map(term => [term.id, term]))
function KeyExercise({ scenario, model, setModel, onComplete, isComplete }: Props) {
  const entity = entities[Number(scenario) - 1]
  const [classification, setClassification] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState('')
  const attributes = entity ? [...DESCRIPTIVE_ATTRIBUTES[entity], ...(entity === 'volunteer' ? ['streetName', 'houseNumber', 'postalCode', 'city'] as AttributeId[] : [])] : []
  const expectedClassification = (id: AttributeId) => entity === 'volunteer' && id === 'email' ? 'unique-changeable' : 'not-guaranteed'
  if (scenario !== '5' && entity) {
    const attributesComplete = attributes.every(id => model.placements[id] === entity)
    const correct = attributesComplete && attributes.every(id => classification[id] === expectedClassification(id))
    return <Task title={`Nøgler for ${ENTITY_DEFINITIONS[entity].label}`}>
      <p>K01-K06 beskriver festivalens oplysninger, men ingen feltværdi er garanteret både unik og permanent. Vurder oplysningerne, før du læser det nye identifikationskrav.</p>
      <div className="er-classifier-list">{attributes.map(id => <label key={id}><span>{ATTRIBUTE_DEFINITIONS[id].label}</span><select aria-label={`Identifikationsegenskaber for ${ATTRIBUTE_DEFINITIONS[id].label}`} value={classification[id] ?? ''} onChange={event => setClassification(current => ({ ...current, [id]: event.target.value }))}><option value="">Vælg vurdering</option><option value="not-guaranteed">Unikhed eller varighed er ikke garanteret</option><option value="stable-unique">Unik og permanent</option><option value="unique-changeable">Unik, men kan ændres</option></select></label>)}</div>
      {!attributesComplete && <p className="candidate-missing">Nogle attributter mangler fra forrige trin. Gå tilbage og færdiggør attributterne for {ENTITY_DEFINITIONS[entity].label} først.</p>}
      <CheckAnswer onClick={() => { setFeedback(correct ? `Ingen eksisterende attribut identificerer ${ENTITY_DEFINITIONS[entity].label} stabilt. K15 kræver derfor en ny, systemtildelt ${ATTRIBUTE_DEFINITIONS[EXPECTED_KEYS[entity]].label} — en surrogatnøgle (surrogate key).` : 'Kontrollér hvilke oplysninger kravene garanterer som unikke, og om de kan ændres.'); if (correct) { setModel(current => placeAttribute(current, EXPECTED_KEYS[entity], entity)); onComplete() } }}/>
      {feedback && <Feedback kind={correct ? 'success' : 'info'}>{feedback}</Feedback>}
      {feedback && !correct && attributes.filter(id => classification[id] !== expectedClassification(id)).map(id => <p className="candidate-missing" key={id}><b>{ATTRIBUTE_DEFINITIONS[id].label}:</b> {expectedClassification(id) === 'unique-changeable' ? 'e-mail er unik ifølge kravene, men kan ændres og er derfor ikke en stabil identifikator.' : 'kravene garanterer ikke både unikhed og varighed.'}</p>)}
      {isComplete && <div className="er-key-added" role="status"><span className="er-key-added-label">NY ATTRIBUT TILFØJET</span><strong>{ATTRIBUTE_DEFINITIONS[EXPECTED_KEYS[entity]].label}</strong><span>Surrogate key på entiteten {ENTITY_DEFINITIONS[entity].label}. Den giver hver registrering en stabil, systemtildelt identifikator.</span></div>}
    </Task>
  }
  const keysAvailable = entities.every(id => model.placements[EXPECTED_KEYS[id]] === id)
  return <Task title="Vælg Primary Keys">
    <p>Vælg den stabile identifikator, som Primary Key for hver entitetstype. E-mail er unik, men kan ændres; ID-felterne blev føjet til, fordi ingen af de oprindelige attributter opfyldte K15.</p>
    {!keysAvailable && <p className="candidate-missing">En eller flere ID-attributter mangler fra modellen. Gå tilbage og færdiggør attribut- og nøgletrinnene først.</p>}
    <div className="er-classifier-list">{entities.map(id => <label key={id}><span>{ENTITY_DEFINITIONS[id].label}</span><select aria-label={`Primary Key for ${ENTITY_DEFINITIONS[id].label}`} value={model.primaryKeys[id] ?? ''} onChange={event => setModel(current => setPrimaryKey(current, id, (event.target.value || null) as AttributeId | null))}><option value="">Vælg Primary Key</option>{EXPECTED_ATTRIBUTES[id].filter(attribute => model.placements[attribute] === id).map(attribute => <option key={attribute} value={attribute}>{ATTRIBUTE_DEFINITIONS[attribute].label}</option>)}</select></label>)}</div>
    <CheckAnswer onClick={() => { const correct = keysAvailable && entities.every(id => model.primaryKeys[id] === EXPECTED_KEYS[id]); setFeedback(correct ? 'Alle fire Primary Keys er valgt. De systemtildelte ID-attributter er stabile, mens e-mail kan ændres.' : 'Vælg den stabile, systemtildelte ID-attribut som Primary Key for hver entitetstype.'); if (correct) onComplete() }}/>
    {feedback && <Feedback kind={feedback.startsWith('Alle fire') ? 'success' : 'info'}>{feedback}</Feedback>}
    {isComplete && <Feedback kind="success">Primary Keys er understreget i det fulde ER-diagram.</Feedback>}
  </Task>
}
function assignRelationAttribute(model: ERModel, attribute: AttributeId, relation: RelationId, target: string): ERModel {
  const relationAttributes = Object.fromEntries(Object.entries(model.relationAttributes).map(([id, attributes]) => [id, attributes?.filter(value => value !== attribute)])) as ERModel['relationAttributes']
  let next = placeAttribute({ ...model, relationAttributes }, attribute, null)
  if (target === 'relation') return setRelationAttributes(next, relation, [...(next.relationAttributes[relation] ?? []), attribute])
  if (target === 'artist' || target === 'concert' || target === 'volunteer' || target === 'stage') return placeAttribute(next, attribute, target)
  return next
}

function RelationExercise({ scenario, model, setModel, onComplete, isComplete }: Props) {
  const [selected, setSelected] = useState<string[]>(() => scenario === '1' ? model.identifiedRelations : [])
  const [feedback, setFeedback] = useState('')
  const [attributeSelected, setAttributeSelected] = useState<string[]>([])
  const [attributeFeedback, setAttributeFeedback] = useState('')
  const [placementFeedback, setPlacementFeedback] = useState<Partial<Record<AttributeId, string>>>({})
  const [relationInputs, setRelationInputs] = useState<Record<RelationId, { name: string; left: EntityId | ''; right: EntityId | '' }>>(() => Object.fromEntries(EXPECTED_RELATIONS.map(id => [id, { name: model.relationNames[id] ?? '', left: model.relations.includes(id) ? RELATION_DEFINITIONS[id].left : model.relationAttempts[id]?.left ?? '', right: model.relations.includes(id) ? RELATION_DEFINITIONS[id].right : model.relationAttempts[id]?.right ?? '' }])) as Record<RelationId, { name: string; left: EntityId | ''; right: EntityId | '' }>)
  const toggle = (id: string) => setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  const markedEntityIds = model.entities.map(entity => 'entity:' + entity)
  const selectableRelationTerms = relationMarkTerms.map(term => ({ ...term, locked: Boolean(term.relation && model.identifiedRelations.includes(term.relation)) }))
  const entityTerms: MarkableTerm[] = model.entities.map(entity => ({
    id: 'entity:' + entity,
    phrases: entity === 'artist' ? ['artist', 'artister', 'artists'] : entity === 'stage' ? ['scene', 'scener'] : entity === 'concert' ? ['koncert', 'koncerter'] : ['frivillig', 'frivillige'],
    markColor: 'entity',
    locked: true,
  }))
  if (scenario === '1') return <Task title="Find relationerne i kravene">
    <p>Artist, Scene, Koncert og Frivillig er allerede identificeret og fremhævet. Markér kun de ord eller formuleringer, der beskriver en relation mellem entitetstyper. Markér ikke entiteter, attributter eller regler om antal.</p>
    <div className="requirement-marking-list">{FESTIVAL_REQUIREMENTS.slice(6).map(requirement => <p className="requirement-marking-row" key={requirement.id}><b>{requirement.id}.</b> <MarkedRequirementText text={requirement.text} terms={[...selectableRelationTerms, ...entityTerms]} selected={[...selected, ...markedEntityIds]} onToggle={id => id.startsWith('entity:') ? undefined : toggle(id)} markColor="relation"/></p>)}</div>
    <CheckAnswer onClick={() => {
      const expected = EXPECTED_RELATIONS as string[]
      const good = selected.filter(id => relationCandidateById.get(id)?.relation)
      const bad = selected.filter(id => !relationCandidateById.get(id)?.relation)
      const correct = expected.every(id => good.includes(id)) && good.length === expected.length && bad.length === 0
      setFeedback(correct ? 'Du har fundet de fire relationer. De forbindes nu med entiteterne i diagrammet.' : 'Vælg kun udtryk, der beskriver forbindelser. Attributter som honorar og regler om antal hører til i senere trin.')
      if (correct) {
        setModel(current => setIdentifiedRelations(current, EXPECTED_RELATIONS))
        onComplete()
      }
    }}/>
    {feedback && <Feedback kind={feedback.startsWith('Du har') ? 'success' : 'info'}>{feedback}</Feedback>}
    {feedback && <div className="candidate-review"><h3>Begrundelse for valgene</h3>
      {selected.map(id => { const candidate = relationCandidateById.get(id); return candidate ? <p className={candidate.relation ? 'candidate-good' : 'candidate-rejected'} key={id}><b>{candidate.phrases[0]}:</b> {candidate.explanation}</p> : null })}
      {relationMarkTerms.filter(candidate => candidate.relation && !selected.includes(candidate.id)).map(candidate => <p className="candidate-missing" key={candidate.id}><b>Mangler: {candidate.phrases[0]}.</b> {candidate.explanation}</p>)}
    </div>}
  </Task>
  if (scenario === '2') return <Task title="Navngiv og forbind relationerne">
    <p>Relationstyperne er identificeret. Giv hver relation et navn fra kravene, vælg de to entitetstyper, og føj forbindelsen til diagrammet. Du kan bevidst afprøve en forkert forbindelse; den vises med rød, stiplet linje, indtil du retter eller fjerner den.</p>
    <div className="er-relation-builder">{EXPECTED_RELATIONS.map(id => {
      const input = relationInputs[id]
      const isBuilt = model.relations.includes(id) || Boolean(model.relationAttempts[id])
      const expectedEndpoints = [RELATION_DEFINITIONS[id].left, RELATION_DEFINITIONS[id].right]
      const endpointsCorrect = Boolean(input.left && input.right && [input.left, input.right].every(entity => expectedEndpoints.includes(entity as EntityId)))
      return <div key={id} className="er-relation-builder-row">
        <b>{id === 'performsAt' ? 'K08 · Artist optræder ved koncert' : id === 'hosts' ? 'K07 · Koncert afholdes på scene' : id === 'worksAt' ? 'K10 · Almindelig frivilligtilknytning' : 'K12 · Frivillig er ansvarlig for scene'}</b>
        <label>Navn på relation<input value={input.name} placeholder="Skriv et kort relationsnavn" onChange={event => setRelationInputs(current => ({ ...current, [id]: { ...current[id], name: event.target.value } }))}/></label>
        <div className="er-relation-endpoints">
          <label>Vælg en entitet
            <select value={input.left} onChange={event => setRelationInputs(current => {
              const left = event.target.value as EntityId | ''
              return { ...current, [id]: { ...current[id], left, right: current[id].right === left ? '' : current[id].right } }
            })}>
              <option value="">Vælg entitet</option>
              {entities.map(entity => <option key={entity} value={entity}>{ENTITY_DEFINITIONS[entity].labelDa}</option>)}
            </select>
          </label>
          <span aria-hidden="true">—</span>
          <label>Vælg den anden entitet
            <select value={input.right} onChange={event => setRelationInputs(current => ({ ...current, [id]: { ...current[id], right: event.target.value as EntityId | '' } }))}>
              <option value="">Vælg entitet</option>
              {entities.filter(entity => entity !== input.left).map(entity => <option key={entity} value={entity}>{ENTITY_DEFINITIONS[entity].labelDa}</option>)}
            </select>
          </label>
        </div>
        <div className="er-relation-builder-actions"><button className="outline-button" disabled={!input.name.trim() || !input.left || !input.right} onClick={() => {
          setModel(current => {
            const cleared = removeRelation(current, id)
            if (endpointsCorrect && input.name.trim()) return addRelation(cleared, id, input.name.trim())
            return setRelationAttempt(cleared, id, { name: input.name.trim(), left: input.left as EntityId, right: input.right as EntityId })
          })
          setFeedback('')
        }}>{isBuilt ? 'Opdatér i diagrammet' : 'Føj til diagrammet'}</button>{isBuilt && <button className="quiet-button" onClick={() => { setModel(current => removeRelation(current, id)); setFeedback('') }}>Fjern fra diagrammet</button>}
        </div>
        {isBuilt && !endpointsCorrect && <p className="candidate-rejected">Denne relation forbinder de forkerte entitetstyper. Ret valgene eller fjern forbindelsen.</p>}
      </div>
    })}</div>
    <CheckAnswer disabled={!EXPECTED_RELATIONS.every(id => model.relations.includes(id)) || EXPECTED_RELATIONS.some(id => model.relationAttempts[id])} onClick={onComplete}/>
    {isComplete && <Feedback kind="success">Alle fire relationer har et navn og forbinder de rigtige entitetstyper.</Feedback>}
  </Task>
  if (scenario === '3') {
    const relationAttributeTerms: (MarkableTerm & { relationAttribute?: AttributeId; explanation: string })[] = [
        { id: 'fee', relationAttribute: 'fee', phrases: ['honoraret'], markColor: 'attribute', explanation: 'Fee er en oplysning om en bestemt artists deltagelse i en bestemt koncert.' },
        { id: 'workFunction', relationAttribute: 'workFunction', phrases: ['arbejdsfunktionen'], markColor: 'attribute', explanation: 'WorkFunction beskriver en bestemt frivilligtilknytning til en bestemt scene.' },
        { id: 'wrong:participation', phrases: ['artists deltagelse'], markColor: 'relation', explanation: 'Deltagelsen er selve relationen mellem Artist og Concert; honoraret er oplysningen om relationen.' },
        { id: 'wrong:limit', phrases: ['højst én', 'præcis én'], markColor: 'rule', explanation: 'Dette er regler om antal forbindelser, ikke attributter.' },
    ]
    const selectedExpected = attributeSelected.filter(id => id === 'fee' || id === 'workFunction')
    const selectedWrong = attributeSelected.filter(id => !['fee', 'workFunction'].includes(id))
    const correct = selectedExpected.length === 2 && selectedWrong.length === 0
    return <Task title="Find attributter, der hører til relationer">
      <p>Undersøg K09 og K11. Markér de oplysninger, der beskriver en konkret relation. Markér ikke relationens navn eller en regel om, hvor mange forbindelser der er tilladt.</p>
      <div className="requirement-marking-list">{FESTIVAL_REQUIREMENTS.filter(requirement => requirement.id === 'K09' || requirement.id === 'K11').map(requirement => <p className="requirement-marking-row" key={requirement.id}><b>{requirement.id}.</b> <MarkedRequirementText text={requirement.text} terms={relationAttributeTerms} selected={attributeSelected} onToggle={id => setAttributeSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])} markColor="attribute"/></p>)}</div>
      <CheckAnswer onClick={() => { setAttributeFeedback(correct ? 'Du har fundet Fee og WorkFunction. Nu placeres de én ad gangen på diagrammet.' : 'Læs K09 og K11: find de gemte oplysninger, som varierer fra én relation til en anden.'); if (correct) { setModel(current => setIdentifiedRelationAttributes(current, ['fee', 'workFunction'])); onComplete() } }}/>
      {attributeFeedback && <Feedback kind={attributeFeedback.startsWith('Du har') ? 'success' : 'info'}>{attributeFeedback}</Feedback>}
      {attributeFeedback && <div className="candidate-review">{attributeSelected.map(id => { const term = relationAttributeTerms.find(item => item.id === id); return term ? <p className={term.relationAttribute ? 'candidate-good' : 'candidate-rejected'} key={id}><b>{term.phrases[0]}:</b> {term.explanation}</p> : null })}{relationAttributeTerms.filter(term => term.relationAttribute && !attributeSelected.includes(term.id)).map(term => <p className="candidate-missing" key={term.id}><b>Mangler: {term.phrases[0]}.</b> {term.explanation}</p>)}</div>}
    </Task>
  }
  if (scenario === '4' || scenario === '5') {
    const fee = scenario === '4'
    const attribute: AttributeId = fee ? 'fee' : 'workFunction'
    const relation: RelationId = fee ? 'performsAt' : 'worksAt'
    const label = fee ? 'Fee' : 'WorkFunction'
    const selection = model.placements[attribute] ?? (model.relationAttributes[relation]?.includes(attribute) ? 'relation' : '')
    const locationIsCorrect = selection === 'relation'
    return <Task title={'Placér ' + label + ' på diagrammet'}>
      <p>{fee ? 'K09: Et honorar knytter sig til én bestemt Artist–Concert-kombination. Hvis samme Artist får forskellige honorarer ved forskellige koncerter, skal Fee stå på relationen Performs at.' : 'K11: Arbejdsfunktionen kan variere mellem en frivillig og de scener, personen er tilknyttet. Derfor hører WorkFunction til på Works at.'}</p>
      {fee
        ? <DataTable headers={['Artist', 'Concert', 'Fee']} rows={ [['Northern Echoes', 'C101', '12.000'], ['Northern Echoes', 'C205', '18.000'], ['Static Horizon', 'C101', '8.000']] }/>
        : <DataTable headers={['Frivillig', 'Scene', 'Arbejdsfunktion']} rows={ [['Anna', 'Main Stage', 'Lyd'], ['Anna', 'Forest Stage', 'Adgangskontrol'], ['Peter', 'Main Stage', 'Lys']] }/>}
      <div className="er-placement-list"><label><span>Hvor skal attributten placeres?</span><select value={selection} onChange={event => { setModel(current => assignRelationAttribute(current, attribute, relation, event.target.value)); setPlacementFeedback(current => ({ ...current, [attribute]: '' })) }}><option value="">Vælg placering</option><option value="relation">På relationen {RELATION_DEFINITIONS[relation].label}</option>{entities.map(entity => <option key={entity} value={entity}>På entiteten {ENTITY_DEFINITIONS[entity].labelDa}</option>)}</select></label></div>
      <CheckAnswer disabled={!selection} onClick={() => {
        setPlacementFeedback(current => ({ ...current, [attribute]: locationIsCorrect ? (fee ? 'K09 siger, at Fee gemmes for hver deltagelse. De viste værdier varierer både mellem artister og koncerter, så attributten hører til Performs at.' : 'K11 gemmer arbejdsfunktionen for hver frivilligtilknytning. Den kan variere mellem scener, så attributten hører til Works at.') : (fee ? 'Fee varierer for samme Artist på tværs af koncerter. Det kan derfor ikke beskrive Artist eller Concert alene. Den forkerte placering er vist i diagrammet.' : 'WorkFunction kan variere for samme frivillig på tværs af scener. Den kan derfor ikke beskrive Volunteer eller Stage alene. Den forkerte placering er vist i diagrammet.') }))
        if (locationIsCorrect) onComplete()
      }}/>
      {placementFeedback[attribute] && <Feedback kind={locationIsCorrect ? 'success' : 'info'}>{placementFeedback[attribute]}</Feedback>}
    </Task>
  }
  return <Task title="Relationsøvelsen er gennemført"><p>Du har fundet og modelleret relationerne fra kravene.</p>{isComplete && <Feedback kind="success">Relationerne og deres attributter er synlige i diagrammet.</Feedback>}</Task>
}
function CardinalityExercise({ scenario, model, setModel, onComplete, isComplete }: Props) {
  const [answers, setAnswers] = useState<Record<string, Maximum>>({})
  const [feedback, setFeedback] = useState('')
  const relations: RelationId[] = ['hosts', 'performsAt', 'worksAt', 'responsibleFor']
  const relation = relations[Number(scenario) - 1] ?? 'hosts'
  const definition = RELATION_DEFINITIONS[relation]
  const relationName = model.relationNames[relation] ?? definition.label
  const requirementId = relation === 'hosts' ? 'K07' : relation === 'performsAt' ? 'K08' : relation === 'worksAt' ? 'K10' : 'K12'
  const requirement = FESTIVAL_REQUIREMENTS.find(item => item.id === requirementId)!
  const answerFor = (side: 'left' | 'right') => answers[relation + ':' + side] ?? model.maxima[relation]?.[side] ?? ''
  const correct = answerFor('left') === EXPECTED_MAXIMA[relation].left && answerFor('right') === EXPECTED_MAXIMA[relation].right
  const notationValue = (value: string) => value === 'many' ? 'N' : value === 'one' ? '1' : '?'
  const writtenCardinality = answerFor('left') === 'many' && answerFor('right') === 'many' ? 'N:M' : notationValue(answerFor('right')) + ':' + notationValue(answerFor('left'))
  const correctNotation = relation === 'hosts' ? '1:N' : relation === 'responsibleFor' ? '1:1' : 'N:M'
  return <Task title={'Kardinalitet: ' + ENTITY_DEFINITIONS[definition.left].label + ' og ' + ENTITY_DEFINITIONS[definition.right].label}>
    <p>Brug relationen <b>{relationName}</b> i dit diagram. Brug formuleringen i kravet til at afgøre, hvor mange forbindelser der højst må gå fra hver entitet. Her undersøger vi maksimum; minimumsdeltagelse kommer i D1.11. Diagrammets notation læses i rækkefølgen {ENTITY_DEFINITIONS[definition.left].label} : {ENTITY_DEFINITIONS[definition.right].label}.</p>
    {relation === 'responsibleFor' && <p className="hint-text">Vælg den relation, du selv navngav ud fra K12 (fx Manages), ikke Works at. Begge forbinder Volunteer og Stage, men de beskriver forskellige forhold.</p>}
    <div className="requirement-marking-row"><b>{requirement.id}.</b> {requirement.text}</div>
    <div className="er-placement-list">
      {(['left', 'right'] as const).map(side => {
        const entity = side === 'left' ? definition.left : definition.right
        const other = side === 'left' ? definition.right : definition.left
        return <label key={side}><span>For én {ENTITY_DEFINITIONS[entity].label}, højst hvor mange {ENTITY_DEFINITIONS[other].label}?</span><select aria-label={'Maksimum for ' + ENTITY_DEFINITIONS[entity].label + ' i ' + definition.label} value={answerFor(side)} onChange={event => {
          const value = event.target.value as Maximum
          setAnswers(current => ({ ...current, [relation + ':' + side]: value }))
          setModel(current => setMaximum(current, relation, side, value))
        }}><option value="">Vælg</option><option value="one">1</option><option value="many">Mange</option></select></label>
      })}
    </div>
    <p className="hint-text">Dit nuværende svar skriver {writtenCardinality} mellem {ENTITY_DEFINITIONS[definition.left].labelDa} og {ENTITY_DEFINITIONS[definition.right].labelDa}. Det korrekte svar bliver {correctNotation}. Om en forbindelse er obligatorisk afgøres separat i D1.11.</p>
          <CheckAnswer onClick={() => {
      const completed = answerFor('left') === EXPECTED_MAXIMA[relation].left && answerFor('right') === EXPECTED_MAXIMA[relation].right
      setFeedback(completed ? requirement.id + ' giver ' + correctNotation + ' mellem ' + ENTITY_DEFINITIONS[definition.left].labelDa + ' og ' + ENTITY_DEFINITIONS[definition.right].labelDa + '. ' + (relation === 'hosts' ? 'Én scene kan have mange koncerter; hver koncert har én scene.' : relation === 'performsAt' ? 'En artist kan optræde ved mange koncerter, og en koncert kan have mange artister.' : relation === 'worksAt' ? 'Frivillige og scener kan have mange almindelige tilknytninger.' : 'En frivillig kan højst have én scene, og en scene har én ansvarlig.') : 'Ud fra ' + requirement.id + ' skal svaret være ' + correctNotation + ' mellem ' + ENTITY_DEFINITIONS[definition.left].labelDa + ' og ' + ENTITY_DEFINITIONS[definition.right].labelDa + '.')
      if (completed) onComplete()
    }}/>
    {feedback && <Feedback kind={correct ? 'success' : 'info'}>{feedback}</Feedback>}
    {isComplete && <Feedback kind="success">Kardinaliteten er gemt på relationen.</Feedback>}
  </Task>
}

function ParticipationExercise({ scenario, model, setModel, onComplete, isComplete }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState('')
  const [understood, setUnderstood] = useState(false)
  const [minMaxStep, setMinMaxStep] = useState(0)
  const [minMaxFeedback, setMinMaxFeedback] = useState('')
  const relations: RelationId[] = ['hosts', 'performsAt', 'worksAt', 'responsibleFor']
  if (Number(scenario) >= 1 && Number(scenario) <= 4) {
    const relation = relations[Number(scenario) - 1]
    const definition = RELATION_DEFINITIONS[relation]
    const requirementId = relation === 'hosts' ? 'K07' : relation === 'performsAt' ? 'K08' : relation === 'worksAt' ? 'K10' : 'K12'
    const requirement = FESTIVAL_REQUIREMENTS.find(item => item.id === requirementId)!
    const title = relation === 'hosts' ? 'Scene og koncert' : relation === 'performsAt' ? 'Artist og koncert' : relation === 'worksAt' ? 'Almindelig tilknytning' : 'Sceneansvar'
    const examples = relation === 'hosts'
      ? [['Main Stage', 'C101', 'Koncert på scenen'], ['Forest Stage', '—', 'Scene uden koncerter'], ['—', 'C102', 'Koncert uden scene']]
      : relation === 'performsAt'
        ? [['Northern Echoes', 'C101', 'Artist spiller til koncert'], ['Midnight Signal', '—', 'Artist uden koncert'], ['—', 'C102', 'Koncert uden artist']]
        : relation === 'worksAt'
          ? [['Anna', 'Main Stage', 'Almindelig tilknytning'], ['Peter', '—', 'Frivillig uden almindeligt arbejde'], ['—', 'Forest Stage', 'Scene uden almindelige tilknytninger']]
          : [['Anna', 'Main Stage', 'Scene med ansvarlig'], ['Maria', '—', 'Frivillig uden sceneansvar'], ['—', 'Arena Stage', 'Scene uden ansvarlig']]
    const valueFor = (side: 'left' | 'right') => answers[relation + ':' + side] ?? (model.totalParticipation[relation]?.[side] === undefined ? '' : model.totalParticipation[relation][side] ? 'total' : 'partial')
    const correct = (['left', 'right'] as const).every(side => valueFor(side) === (EXPECTED_TOTAL_PARTICIPATION[relation]![side] ? 'total' : 'partial'))
    const explanation = (side: 'left' | 'right') => {
      const entity = side === 'left' ? definition.left : definition.right
      if (relation === 'hosts') return side === 'left' ? 'K07 tillader en scene uden planlagte koncerter: Partial.' : 'K07 siger, at en koncert skal afholdes på præcis én scene: Total.'
      if (relation === 'performsAt') return side === 'left' ? 'K08 tillader en artist uden koncerter: Partial.' : 'K08 siger, at en koncert skal have mindst én artist: Total.'
      if (relation === 'worksAt') return 'K10 og K14 tillader, at ' + ENTITY_DEFINITIONS[entity].labelDa + ' står uden almindelig tilknytning: Partial.'
      return side === 'left' ? 'K14 tillader, at en frivillig ikke er ansvarlig for en scene: Partial.' : 'K12 siger, at hver scene skal have præcis én ansvarlig frivillig: Total.'
    }
    return <Task title={'Participation: ' + title}>
      <p>Her afgør vi minimumsdeltagelse for relationen <b>{model.relationNames[relation] ?? definition.label}</b>. Vælg for hver entitetstype, om den må stå uden denne forbindelse.</p>
      <div className="requirement-marking-row"><b>{requirement.id}.</b> {requirement.text}</div>
      {relation === 'worksAt' && <div className="requirement-marking-row"><b>K14.</b> {FESTIVAL_REQUIREMENTS.find(item => item.id === 'K14')!.text}</div>}
      {relation === 'responsibleFor' && <div className="requirement-marking-row"><b>K14.</b> {FESTIVAL_REQUIREMENTS.find(item => item.id === 'K14')!.text}</div>}
      <DataTable headers={[ENTITY_DEFINITIONS[definition.left].labelDa, ENTITY_DEFINITIONS[definition.right].labelDa, 'Eksempel']} rows={examples}/>
      <div className="er-classifier-list">{(['left', 'right'] as const).map(side => {
        const entity = side === 'left' ? definition.left : definition.right
        return <label key={side}><span>{ENTITY_DEFINITIONS[entity].labelDa}: deltagelse</span><select value={valueFor(side)} onChange={event => {
          const value = event.target.value
          setAnswers(current => ({ ...current, [relation + ':' + side]: value }))
          setModel(current => setTotalParticipation(current, relation, side, value === 'total'))
          setFeedback('')
        }}><option value="">Vælg</option><option value="partial">Partial · må stå uden forbindelse</option><option value="total">Total · skal have forbindelse</option></select></label>
      })}</div>
      <CheckAnswer onClick={() => {
        const done = (['left', 'right'] as const).every(side => valueFor(side) === (EXPECTED_TOTAL_PARTICIPATION[relation]![side] ? 'total' : 'partial'))
        setFeedback(done ? explanation('left') + ' ' + explanation('right') : explanation('left') + ' ' + explanation('right') + ' Sammenlign begrundelserne med dine valg.')
        if (done) onComplete()
      }}/>
      {feedback && <Feedback kind={correct ? 'success' : 'info'}>{feedback}</Feedback>}{isComplete && <Feedback kind="success">Minimumsdeltagelsen for {definition.label} følger nu kravene.</Feedback>}
    </Task>
  }
  if (scenario === '5') {
    const minMaxOrder = EXPECTED_RELATIONS.flatMap(id => (['left', 'right'] as const).map(side => ({ id, side })))
    const current = minMaxOrder[minMaxStep]
    const requirementIds: Record<RelationId, string[]> = { hosts: ['K07'], performsAt: ['K08'], worksAt: ['K10', 'K14'], responsibleFor: ['K12', 'K14'] }
    const valueFor = (kind: 'min' | 'max') => answers[current.id + ':' + current.side + ':' + kind] ?? String(model.minMax[current.id]?.[current.side]?.[kind] ?? '')
    const definition = RELATION_DEFINITIONS[current.id]
    const relationName = model.relationNames[current.id] ?? definition.label
    const entity = current.side === 'left' ? definition.left : definition.right
    const expected = EXPECTED_MIN_MAX[current.id]![current.side]
    const requirements = requirementIds[current.id].map(reqId => FESTIVAL_REQUIREMENTS.find(item => item.id === reqId)!)
    const checked = minMaxFeedback.startsWith('Korrekt:')
    return <Task title="Angiv Min-Max for hver relation">
      <p>Vi kontrollerer ét Min-Max-par ad gangen. Læs det konkrete krav, og svar for entitetstypen nedenfor. Når begge værdier er rigtige, kan du fortsætte til næste par.</p>
      <div className="er-minmax-progress">Min-Max-par {minMaxStep + 1} af {minMaxOrder.length}</div>
      <section className="er-minmax-card er-minmax-current">
        <h3>{relationName} · {ENTITY_DEFINITIONS[definition.left].label} — {ENTITY_DEFINITIONS[definition.right].label}</h3>
        {requirements.map(requirement => <p className="requirement-marking-row" key={requirement.id}><b>{requirement.id}.</b> {requirement.text}</p>)}
        <div className="er-minmax-direction">
          <b>For hver {ENTITY_DEFINITIONS[entity].label}:</b>
          <label>Mindst hvor mange {relationName}-forbindelser?<select aria-label={relationName + ' ' + ENTITY_DEFINITIONS[entity].label + ' minimum'} value={valueFor('min')} disabled={checked} onChange={event => {
            const min = Number(event.target.value)
            setAnswers(currentAnswers => ({ ...currentAnswers, [current.id + ':' + current.side + ':min']: event.target.value }))
            const old = model.minMax[current.id]?.[current.side]
            setModel(currentModel => setMinMax(currentModel, current.id, current.side, min, old?.max ?? (EXPECTED_MAXIMA[current.id][current.side] === 'one' ? 1 : 'N')))
            setMinMaxFeedback('')
          }}><option value="">Vælg minimum</option><option value="0">0</option><option value="1">1</option></select></label>
          <label>Højst hvor mange {relationName}-forbindelser?<select aria-label={relationName + ' ' + ENTITY_DEFINITIONS[entity].label + ' maksimum'} value={valueFor('max')} disabled={checked} onChange={event => {
            const max = event.target.value === 'N' ? 'N' : Number(event.target.value)
            setAnswers(currentAnswers => ({ ...currentAnswers, [current.id + ':' + current.side + ':max']: event.target.value }))
            const old = model.minMax[current.id]?.[current.side]
            setModel(currentModel => setMinMax(currentModel, current.id, current.side, old?.min ?? (EXPECTED_TOTAL_PARTICIPATION[current.id]![current.side] ? 1 : 0), max))
            setMinMaxFeedback('')
          }}><option value="">Vælg maksimum</option><option value="1">1</option><option value="N">N</option></select></label>
        </div>
      </section>
      {!checked && <CheckAnswer disabled={!valueFor('min') || !valueFor('max')} onClick={() => {
        const correct = valueFor('min') === String(expected.min) && valueFor('max') === String(expected.max)
        setMinMaxFeedback(correct
          ? 'Korrekt: ' + ENTITY_DEFINITIONS[entity].label + ' deltager mindst ' + expected.min + ' og højst ' + expected.max + ' gang(e) i ' + definition.label + '.'
          : 'Tjek begge dele af kravet: Må ' + ENTITY_DEFINITIONS[entity].label + ' stå uden denne relation, og hvor mange forbindelser må den højst have?')
      }}>Kontrollér dette Min-Max-par</CheckAnswer>}
      {minMaxFeedback && <Feedback kind={checked ? 'success' : 'info'}>{minMaxFeedback}</Feedback>}
      {checked && <button className="primary-button" onClick={() => {
        if (minMaxStep === minMaxOrder.length - 1) onComplete()
        else { setMinMaxStep(step => step + 1); setMinMaxFeedback('') }
      }}>{minMaxStep === minMaxOrder.length - 1 ? 'Afslut Min-Max' : 'Næste Min-Max-par'}</button>}
      {isComplete && <div className="er-scenario-completion"><b>Alle otte Min-Max-par er gennemgået.</b> Hvert par er kontrolleret enkeltvis mod kravene.</div>}
    </Task>
  }
  return <MinMaxNotationExercise model={model} setModel={setModel} onComplete={onComplete} isComplete={isComplete} understood={understood} setUnderstood={setUnderstood}/>
}

function MinMaxNotationExercise({ model, setModel, onComplete, isComplete, understood, setUnderstood }: Pick<Props, 'model' | 'setModel' | 'onComplete' | 'isComplete'> & { understood: boolean; setUnderstood: (value: boolean) => void }) {
  return <Task title="Vælg den notation, du foretrækker">
    <p>Klassisk kardinalitet/participation og Min-Max viser de samme regler. Begge notationer er korrekte. Vælg den visning, du foretrækker; der er ikke et rigtigt eller forkert valg.</p>
    <div className="choice-row"><button className={'choice-chip ' + (model.notation === 'minmax' ? 'chosen' : '')} onClick={() => setModel(current => setNotation(current, 'minmax'))}>Min-Max</button><button className={'choice-chip ' + (model.notation === 'classic' ? 'chosen' : '')} onClick={() => setModel(current => setNotation(current, 'classic'))}>Klassisk</button></div>
    <label className="er-check-choice"><input type="checkbox" checked={understood} onChange={event => setUnderstood(event.target.checked)}/><span>Jeg forstår, at de to notationer viser de samme forbindelsesregler.</span></label>
    <button className="primary-button" disabled={!understood} onClick={onComplete}>Bekræft forståelse</button>
    {isComplete && <Feedback kind="success">Du har valgt den notation, du foretrækker. Begge visninger er gyldige.</Feedback>}
  </Task>
}

function VerificationExercise({ scenario, model, onComplete, isComplete }: Props) {
  const cases: { id: string; question: string; entities: EntityId[]; relations: RelationId[]; attributes: AttributeId[]; result: string; explanation: string }[] = [
    { id: 'artists-on-stage', question: 'Hvilke artister spiller på Main Stage?', entities: ['artist', 'concert', 'stage'], relations: ['performsAt', 'hosts'], attributes: [], result: 'Northern Echoes spiller på Main Stage.', explanation: 'Artist kobles til Concert med Performs at. Concert kobles til Stage med Hosts.' },
    { id: 'volunteers-at-stage', question: 'Hvem arbejder på Forest Stage?', entities: ['volunteer', 'stage'], relations: ['worksAt'], attributes: [], result: 'Anna arbejder på Forest Stage.', explanation: 'Works at forbinder Volunteer direkte med Stage.' },
    { id: 'stage-responsible', question: 'Hvem er ansvarlig for Main Stage?', entities: ['volunteer', 'stage'], relations: ['responsibleFor'], attributes: [], result: 'Peter er ansvarlig for Main Stage.', explanation: 'Responsible for er en anden relation end almindeligt arbejde.' },
    { id: 'fee-for-artist', question: 'Hvilket honorar får Northern Echoes ved C101?', entities: ['artist', 'concert'], relations: ['performsAt'], attributes: ['fee'], result: 'Northern Echoes får 12.000 kr. ved C101.', explanation: 'Fee findes på den konkrete Performs at-relation mellem artisten og koncerten.' },
  ]
  const [selections, setSelections] = useState<Record<string, string[]>>({})
  const [solved, setSolved] = useState<string[]>([])
  const [feedback, setFeedback] = useState<Record<string, string>>({})
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [dataFeedback, setDataFeedback] = useState<Record<string, string>>({})
  const options = [
    ...entities.map(id => ({ id: 'entity:' + id, label: ENTITY_DEFINITIONS[id].labelDa })),
    ...EXPECTED_RELATIONS.map(id => ({ id: 'relation:' + id, label: RELATION_DEFINITIONS[id].label })),
    { id: 'attribute:fee', label: 'Fee' },
  ]
  if (scenario === '1') return <Task title="Find oplysninger gennem modellen">
    <p>Undersøg ét informationsbehov ad gangen. For hver case vælger du kun de entiteter, relationer og eventuelle attributter, der skal bruges til at følge data gennem diagrammet. Tryk derefter på Find svar.</p>
    <div className="er-verification-cases">{cases.map(item => {
      const expected = [...item.entities.map(id => 'entity:' + id), ...item.relations.map(id => 'relation:' + id), ...item.attributes.map(id => 'attribute:' + id)]
      const selected = selections[item.id] ?? []
      const checkCase = () => {
        const correct = selected.length === expected.length && expected.every(id => selected.includes(id))
        const missing = expected.filter(id => !selected.includes(id))
        const extra = selected.filter(id => !expected.includes(id))
        const explanation = correct
          ? item.result + ' ' + item.explanation
          : [missing.length ? 'Der mangler mindst ét led for at følge oplysningerne fra spørgsmålets start til mål.' : '', extra.length ? 'Mindst ét af dine valg er ikke nødvendigt for denne informationssøgning.' : ''].filter(Boolean).join(' ')
        setFeedback(current => ({ ...current, [item.id]: explanation }))
        setSolved(current => correct ? current.includes(item.id) ? current : [...current, item.id] : current.filter(id => id !== item.id))
        if (correct && cases.every(other => other.id === item.id || solved.includes(other.id))) onComplete()
      }
      return <section className="er-verification-case" key={item.id}>
        <h3>{item.question}</h3>
        <div className="er-verification-options"><b>Entiteter</b>{options.filter(option => option.id.startsWith('entity:')).map(option => <label key={option.id}><input type="checkbox" checked={selected.includes(option.id)} onChange={() => { setSelections(current => ({ ...current, [item.id]: selected.includes(option.id) ? selected.filter(value => value !== option.id) : [...selected, option.id] })); setSolved(current => current.filter(id => id !== item.id)) }}/>{option.label}</label>)}</div>
        <div className="er-verification-options"><b>Relationer</b>{options.filter(option => option.id.startsWith('relation:')).map(option => <label key={option.id}><input type="checkbox" checked={selected.includes(option.id)} onChange={() => { setSelections(current => ({ ...current, [item.id]: selected.includes(option.id) ? selected.filter(value => value !== option.id) : [...selected, option.id] })); setSolved(current => current.filter(id => id !== item.id)) }}/>{option.label}</label>)}</div>
        {item.attributes.length > 0 && <div className="er-verification-options"><b>Relationsattributter</b>{options.filter(option => option.id.startsWith('attribute:')).map(option => <label key={option.id}><input type="checkbox" checked={selected.includes(option.id)} onChange={() => { setSelections(current => ({ ...current, [item.id]: selected.includes(option.id) ? selected.filter(value => value !== option.id) : [...selected, option.id] })); setSolved(current => current.filter(id => id !== item.id)) }}/>{option.label}</label>)}</div>}
        <button className="outline-button" onClick={checkCase}>Find svar</button>
        {feedback[item.id] && <Feedback kind={solved.includes(item.id) ? 'success' : 'info'}>{feedback[item.id]}</Feedback>}
      </section>
    })}</div>
    {isComplete && <Feedback kind="success">Alle fire informationsbehov er løst ved at følge de relevante dele af modellen.</Feedback>}
  </Task>
  if (scenario === '2') {
    const dataCases = [
      { id: 'artist-without-concert', situation: 'Northern Echoes er registreret, men har endnu ingen koncert.', answer: 'yes', reason: 'K08 tillader en artist uden koncerter.' },
      { id: 'concert-without-artist', situation: 'Koncert C102 er registreret uden en tilknyttet artist.', answer: 'no', reason: 'K08 kræver mindst én artist for hver koncert.' },
      { id: 'stage-without-concert', situation: 'Forest Stage har ingen planlagte koncerter.', answer: 'yes', reason: 'K07 tillader en scene uden planlagte koncerter.' },
      { id: 'concert-two-stages', situation: 'Koncert C104 er planlagt på både Main Stage og Forest Stage.', answer: 'no', reason: 'K07 kræver præcis én scene for hver koncert.' },
    ]
    return <Task title="Afprøv kravene med eksempeldata">
      <p>Vurdér hver registrering separat. Vælg Ja eller Nej på det konkrete kort, og kontrollér derefter netop det svar.</p>
      <div className="er-data-cases">{dataCases.map(item => <section className="er-data-case" key={item.id}>
        <h3>{item.situation}</h3>
        <label>Kan denne registrering følge kravene?<select value={answers[item.id] ?? ''} onChange={event => { setAnswers(current => ({ ...current, [item.id]: event.target.value })); setDataFeedback(current => ({ ...current, [item.id]: '' })) }}><option value="">Vælg vurdering</option><option value="yes">Ja, den er gyldig</option><option value="no">Nej, den bryder et krav</option></select></label>
        <button className="outline-button" disabled={!answers[item.id]} onClick={() => {
          const answerCorrect = answers[item.id] === item.answer
          const hint = item.id === 'concert-without-artist'
            ? 'Se på minimumskravet i K08 for en Concert.'
            : item.id === 'concert-two-stages'
              ? 'Læs K07 igen, og se hvor mange scener én Concert må høre til.'
              : item.id === 'stage-without-concert'
                ? 'Se på K07: Hvad siger kravet om en Stage uden planlagte koncerter?'
                : 'Se på K08: Hvad siger kravet om en Artist, der endnu ikke er knyttet til en Concert?'
          setDataFeedback(current => ({ ...current, [item.id]: answerCorrect ? item.reason : hint }))
          const allCorrect = dataCases.every(other => other.id === item.id ? answerCorrect : answers[other.id] === other.answer)
          if (allCorrect) onComplete()
        }}>Kontrollér dette forslag</button>
        {dataFeedback[item.id] && <Feedback kind={dataFeedback[item.id] === item.reason ? 'success' : 'info'}>{dataFeedback[item.id]}</Feedback>}
      </section>)}</div>
      {isComplete && <Feedback kind="success">Alle fire forslag er vurderet ud fra kravene.</Feedback>}
    </Task>
  }
  const errors = modelErrors(model)
  return <Task title="Kontrollér den samlede model">
    <p>Sammenhold dit diagram med FestivalManager-kravene. Hvis der mangler noget eller en forbindelse stadig er tegnet forkert, står det på kontrollisten.</p>
    <div className="er-link-list"><b>Kontrol af modellen</b>{errors.length ? errors.map(error => <p key={error}>{error}</p>) : <Feedback kind="success">Diagrammet indeholder entiteter, attributter, nøgler, relationer og regler, der stemmer med de gennemgåede krav.</Feedback>}</div>
    <p className="hint-text">Du kan gå tilbage til det angivne trin, rette diagrammet og derefter kontrollere modellen igen.</p>
    <CheckAnswer disabled={errors.length > 0} onClick={onComplete}/>
    {isComplete && <Feedback kind="success">FestivalManager-modellen er kontrolleret mod kravene.</Feedback>}
  </Task>
}

export function ERAdvancedTasks(props: Props) {
  const { exercise } = props
  if (exercise === 'd1-08') return <KeyExercise {...props}/>
  if (exercise === 'd1-09') return <RelationExercise {...props}/>
  if (exercise === 'd1-10') return <CardinalityExercise {...props}/>
  if (exercise === 'd1-11') return <ParticipationExercise {...props}/>
  if (exercise === 'd1-12') return <VerificationExercise {...props}/>
  return <Task title="Øvelsen er ikke tilgængelig"><p>Vælg en af de registrerede øvelser i Del 2.</p></Task>
}
