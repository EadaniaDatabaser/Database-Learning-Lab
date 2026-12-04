import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { Feedback, Panel } from '../../../../components/Panel'
import type { ExerciseId } from '../../../../curriculum'
import { ERDiagram } from './ERDiagram'
import { ERAdvancedTasks } from './ERAdvancedTasks'
import { MarkedRequirementText, type MarkableTerm } from './MarkedRequirementText'
import './er-model.css'
import {
  ATTRIBUTE_DEFINITIONS, DESCRIPTIVE_ATTRIBUTES, ENTITY_DEFINITIONS, EXPECTED_KEYS, EXPECTED_KINDS, EXPECTED_MIN_MAX, KEY_REQUIREMENT, RELATION_DEFINITIONS,
  FESTIVAL_REQUIREMENTS,
  addEntity, placeAttribute, setAttributeKinds, setCompositeComponents,
  EXPECTED_COMPOSITE_COMPONENTS, type AttributeId, type AttributeKind, type EntityId, type ERModel, type RelationId,
} from './model'

type Props = { exercise: ExerciseId; scenario: string; isComplete: boolean; onComplete: () => void; onReset: () => void; model: ERModel; setModel: (update: (current: ERModel) => ERModel) => void }
const entityOrder: EntityId[] = ['artist', 'stage', 'concert', 'volunteer']
const volunteerAttributeIds: AttributeId[] = [...DESCRIPTIVE_ATTRIBUTES.volunteer, 'streetName', 'houseNumber', 'postalCode', 'city']
const attributesForEntity = (entity: EntityId) => entity === 'volunteer' ? volunteerAttributeIds : DESCRIPTIVE_ATTRIBUTES[entity]
const attributePhrases: { requirementIndex: number; phrase: string; attribute: AttributeId }[] = [
  { requirementIndex: 0, phrase: 'artistnavn', attribute: 'artistName' }, { requirementIndex: 0, phrase: 'oprindelsesland', attribute: 'country' }, { requirementIndex: 0, phrase: 'etableringsår', attribute: 'formationYear' },
  { requirementIndex: 1, phrase: 'musikgenrer', attribute: 'genre' },
  { requirementIndex: 2, phrase: 'navn', attribute: 'stageName' }, { requirementIndex: 2, phrase: 'publikumskapacitet', attribute: 'capacity' },
  { requirementIndex: 3, phrase: 'dato', attribute: 'date' }, { requirementIndex: 3, phrase: 'starttidspunkt', attribute: 'startTime' }, { requirementIndex: 3, phrase: 'sluttidspunkt', attribute: 'endTime' }, { requirementIndex: 3, phrase: 'varighed', attribute: 'duration' },
  { requirementIndex: 4, phrase: 'navn', attribute: 'volunteerName' }, { requirementIndex: 4, phrase: 'e-mail', attribute: 'email' }, { requirementIndex: 4, phrase: 'adresse', attribute: 'address' }, { requirementIndex: 4, phrase: 'vejnavn', attribute: 'streetName' }, { requirementIndex: 4, phrase: 'husnummer', attribute: 'houseNumber' }, { requirementIndex: 4, phrase: 'postnummer', attribute: 'postalCode' }, { requirementIndex: 4, phrase: 'by', attribute: 'city' },
  { requirementIndex: 5, phrase: 'telefonnumre', attribute: 'phoneNumber' }, { requirementIndex: 5, phrase: 'e-mailadressen', attribute: 'email' },
]
const entityCandidates: (MarkableTerm & { entity?: EntityId; explanation: string })[] = [
  { id: 'artist', phrases: ['artist', 'artister', 'artists'], entity: 'artist', explanation: 'Artist er en entitetstype: systemet gemmer flere selvstændige oplysninger om hver artist, og artister indgår i relationer.' },
  { id: 'stage', phrases: ['scene', 'scener'], entity: 'stage', explanation: 'Stage er en entitetstype: hver scene har egne oplysninger og forbindelser til koncerter og frivillige.' },
  { id: 'concert', phrases: ['koncert', 'koncerter', 'koncertens'], entity: 'concert', explanation: 'Concert er en entitetstype: hver koncert har egne oplysninger, og systemet skal forbinde den med scene og artister.' },
  { id: 'volunteer', phrases: ['frivillig', 'frivillige', 'frivilliges'], entity: 'volunteer', explanation: 'Volunteer er en entitetstype: hver frivillig har egne oplysninger og kan forbindes med scener.' },
  { id: 'context:festival', phrases: ['musikfestival', 'festivalens'], explanation: 'Festivalen giver domænekontekst, men kravene beskriver ikke selvstændige festivaloplysninger eller relationer, der kræver en Festival-entitet i denne model.' },
  { id: 'context:system', phrases: ['system'], explanation: 'Systemet er applikationen, der opbevarer oplysningerne. Det er ikke et objekt eller begreb, applikationen skal gemme data om.' },
  { id: 'attr:artistName', phrases: ['artistnavn'], explanation: 'Artistnavn beskriver en artist og er derfor en attribut på Artist.' },
  { id: 'attr:country', phrases: ['oprindelsesland'], explanation: 'Oprindelsesland er en egenskab ved en artist, ikke en entitetstype.' },
  { id: 'attr:formationYear', phrases: ['etableringsår'], explanation: 'Etableringsår er en egenskab ved en artist, ikke en entitetstype.' },
  { id: 'attr:genre', phrases: ['musikgenrer'], explanation: 'Genre beskriver en artist. Kravet siger desuden, at genrer ikke har egne oplysninger, så Genre er her en attribut og ikke en entitetstype.' },
  { id: 'attr:name', phrases: ['navn'], explanation: 'Navn beskriver en entitet. Det kan være en attribut på flere forskellige entitetstyper.' },
  { id: 'attr:date', phrases: ['dato'], explanation: 'Dato beskriver en koncert og er en attribut på Concert.' },
  { id: 'attr:times', phrases: ['starttidspunkt', 'sluttidspunkt'], explanation: 'Start- og sluttidspunkt beskriver en koncert og er attributter på Concert.' },
  { id: 'attr:email', phrases: ['e-mail', 'e-mailadressen'], explanation: 'E-mailadresse beskriver en frivillig og er en attribut på Volunteer.' },
  { id: 'attr:address', phrases: ['adresse'], explanation: 'Adresse beskriver en frivillig og er en attribut. Dens dele undersøges i attributøvelsen.' },
  { id: 'attr:addressParts', phrases: ['vejnavn', 'husnummer', 'postnummer'], explanation: 'Vejnavn, husnummer og postnummer er dele af den sammensatte adresse på Volunteer.' },
  { id: 'attr:city', phrases: ['by'], explanation: 'By er en del af den sammensatte adresse på Volunteer.' },
  { id: 'attr:phones', phrases: ['telefonnumre', 'telefonnummer'], explanation: 'Telefonnummer beskriver en frivillig og er en attribut på Volunteer.' },
  { id: 'attr:capacity', phrases: ['publikumskapacitet'], explanation: 'Publikumskapacitet beskriver en scene og er en attribut på Stage.' },
  { id: 'attr:duration', phrases: ['varighed'], explanation: 'Varighed er en egenskab ved en koncert, som kan beregnes ud fra start- og sluttidspunkt.' },
  { id: 'relation-attr:fee', phrases: ['honoraret'], explanation: 'Honorar hører til en artists deltagelse i en koncert. Det afhænger af parret Artist–Concert og bliver en relationsattribut.' },
  { id: 'relation-attr:function', phrases: ['arbejdsfunktionen'], explanation: 'Arbejdsfunktion beskriver en frivilligs tilknytning til en bestemt scene, ikke en selvstændig entitetstype.' },
  { id: 'relation:perform', phrases: ['optræde', 'optrædende'], explanation: 'Optræde beskriver en sammenhæng mellem Artist og Concert; et handlingsord er en kandidat til relationstype.' },
  { id: 'relation:hosts', phrases: ['afholdes'], explanation: 'Afholdes på beskriver en sammenhæng mellem Concert og Stage, ikke en entitetstype.' },
  { id: 'relation:work', phrases: ['tilknyttet', 'arbejde', 'arbejder'], explanation: 'Tilknytning eller arbejde beskriver en forbindelse mellem Volunteer og Stage.' },
  { id: 'relation:responsibility', phrases: ['ansvarlig'], explanation: 'Ansvarlig for beskriver en relation mellem Volunteer og Stage.' },
  { id: 'constraint:unique', phrases: ['unikt', 'unik', 'unikke'], explanation: 'Unik beskriver en regel for en værdi. Det er hverken en entitetstype eller en attribut.' },
  { id: 'constraint:required', phrases: ['mindst én', 'obligatorisk'], explanation: 'Mindst én og obligatorisk beskriver begrænsninger, ikke selvstændige typer.' },
  { id: 'constraint:permanent', phrases: ['permanent'], explanation: 'Permanent beskriver en regel om, at en identifikator ikke ændres.' },
].map(candidate => ({
  ...candidate,
  entity: candidate.entity as EntityId | undefined,
  markColor: candidate.entity ? 'entity' as const
    : candidate.id.startsWith('attr:') || candidate.id.startsWith('relation-attr:') ? 'attribute' as const
      : candidate.id.startsWith('relation:') ? 'relation' as const
        : candidate.id.startsWith('constraint:') ? 'rule' as const
          : undefined,
}))
const entityCandidateById = new Map(entityCandidates.map(candidate => [candidate.id, candidate]))

export function Task({ title, children }: { title: string; children: ReactNode }) {
  return <Panel className="er-task-panel"><h2>{title}</h2>{children}</Panel>
}

export function CheckAnswer({ onClick, disabled, children = 'Kontrollér svar' }: { onClick: () => void; disabled?: boolean; children?: ReactNode }) {
  return <button className="primary-button" onClick={onClick} disabled={disabled}><Check size={14}/>{children}</button>
}

const specificationContext = 'En musikfestival ønsker et system til administration af festivalens artister, scener, koncerter og frivillige.'
const entityHighlightTerms = entityCandidates.filter(candidate => candidate.entity)
const persistedRelationTerms: { id: string; relation: RelationId; phrases: string[] }[] = [
  { id: 'relation:performsAt', relation: 'performsAt', phrases: ['optræde ved', 'artists deltagelse'] },
  { id: 'relation:hosts', relation: 'hosts', phrases: ['afholdes på'] },
  { id: 'relation:worksAt', relation: 'worksAt', phrases: ['almindelige tilknytninger', 'almindelig frivilligtilknytning'] },
  { id: 'relation:responsibleFor', relation: 'responsibleFor', phrases: ['ansvarlig for'] },
]

function getPersistedRequirementMarks(requirementIndex: number | undefined, model: ERModel) {
  const terms: MarkableTerm[] = entityHighlightTerms.filter(candidate => candidate.entity && model.entities.includes(candidate.entity)).map(candidate => ({ id: 'entity:' + candidate.entity, phrases: candidate.phrases, markColor: 'entity' }))
  if (requirementIndex !== undefined) {
    terms.push(...attributePhrases.filter(item => item.requirementIndex === requirementIndex && model.placements[item.attribute]).map(item => ({ id: 'attribute:' + item.attribute, phrases: [item.phrase], markColor: 'attribute' as const })))
    terms.push(...persistedRelationTerms.filter(term => model.identifiedRelations.includes(term.relation) || model.relations.includes(term.relation)).map(term => ({ id: term.id, phrases: term.phrases, markColor: 'relation' as const })))
    const relationAttributes = [
      { id: 'fee', relation: 'performsAt', phrase: 'honoraret', requirementIndex: 8 },
      { id: 'workFunction', relation: 'worksAt', phrase: 'arbejdsfunktionen', requirementIndex: 10 },
    ] as const
    terms.push(...relationAttributes.filter(item => item.requirementIndex === requirementIndex && (model.identifiedRelationAttributes.includes(item.id) || model.relationAttributes[item.relation]?.includes(item.id) || model.placements[item.id])).map(item => ({ id: 'attribute:' + item.id, phrases: [item.phrase], markColor: 'attribute' as const })))
  }
  return { terms, selected: terms.map(term => term.id) }
}

function RequirementPanel({ initiallyOpen, entitySelection, onToggleEntity, entitySelectionEnabled, rulesRelevant, keysRelevant, model }: { initiallyOpen: boolean; entitySelection: string[]; onToggleEntity: (id: string) => void; entitySelectionEnabled: boolean; rulesRelevant: boolean; keysRelevant: boolean; model: ERModel }) {
  const [open, setOpen] = useState(initiallyOpen)
  const [rulesOpen, setRulesOpen] = useState(rulesRelevant)
  const [keysOpen, setKeysOpen] = useState(keysRelevant)
  const renderRequirementText = (text: string, requirementIndex?: number) => {
    if (entitySelectionEnabled) return <MarkedRequirementText text={text} terms={entityCandidates} selected={entitySelection} onToggle={onToggleEntity} markColor="entity"/>
    const marks = getPersistedRequirementMarks(requirementIndex, model)
    return marks.terms.length ? <MarkedRequirementText text={text} {...marks} onToggle={() => undefined} readOnly/> : text
  }
  return <details className="panel er-requirements-drawer" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><span><b>FestivalManager · kravspecifikation</b><small>{entitySelectionEnabled ? 'Markér mulige entitetstyper direkte i teksten. Kandidater fra de øvrige ord skal også vurderes.' : 'Kravene kan åbnes igen, mens du arbejder videre med modellen.'}</small></span><span className="requirement-toggle-label">{open ? 'Skjul krav' : 'Vis krav'}</span></summary>
    <div className="requirement-document">
      <h3>FestivalManager</h3><p>{renderRequirementText(specificationContext)}</p>
      <h4>Datakrav</h4>
      {FESTIVAL_REQUIREMENTS.slice(0, 6).map((requirement, index) => <p className="requirement-paragraph" key={requirement.id}><b>{requirement.id}.</b> {renderRequirementText(requirement.text, index)}</p>)}
      <details className="business-rules-disclosure" open={rulesOpen} onToggle={event => setRulesOpen(event.currentTarget.open)}>
        <summary><b>Forretningsregler K07-K14</b><span>{rulesRelevant ? 'Bruges i modellens næste trin' : 'Gemmes, indtil grundstrukturen er på plads'}</span></summary>
        <div>{FESTIVAL_REQUIREMENTS.slice(6).map((requirement, offset) => <p className="requirement-paragraph" key={requirement.id}><b>{requirement.id}.</b> {renderRequirementText(requirement.text, offset + 6)}</p>)}</div>
      </details>
      {keysRelevant && <details className="business-rules-disclosure" open={keysOpen} onToggle={event => setKeysOpen(event.currentTarget.open)}>
        <summary><b>K15 · Stabil identifikation</b><span>Introduceres i nøgletrinnet</span></summary>
        <div><p className="requirement-paragraph">{KEY_REQUIREMENT}</p><p className="requirement-paragraph">K01-K06 beskriver de oplysninger, der allerede er nødvendige for festivalen. De indeholder ikke en stabil identifikator for hver registrering.</p></div>
      </details>}
    </div>
  </details>
}
function RequirementAttributeText({ requirementIndex, selected, onToggle, terms }: { requirementIndex: number; selected: string[]; onToggle: (id: string) => void; terms: MarkableTerm[] }) {
  const requirement = FESTIVAL_REQUIREMENTS[requirementIndex]
  return <p className="requirement-marking-row"><b>{requirement.id}.</b> <MarkedRequirementText text={requirement.text} terms={terms} selected={selected} onToggle={onToggle} markColor="attribute"/></p>
}
function EntityTask({ entitySelection, setModel, onComplete, isComplete }: Pick<Props, 'setModel' | 'onComplete' | 'isComplete'> & { entitySelection: string[] }) {
  const [feedback, setFeedback] = useState('')
  const [reviewed, setReviewed] = useState(false)
  return <Task title="Find entitetstyperne">
    <p>Udled entitetstyperne fra kravspecifikationen. Klik på alle relevante ord, også hvis du er i tvivl. Du får begrundelser for både gode og dårlige kandidater.</p>
    <div className="candidate-selection-summary"><b>Markerede kandidater: {entitySelection.length}</b><span>Blå understregning viser de markerede ord.</span></div>
    <CheckAnswer onClick={() => {
      setReviewed(true)
      const expected = entityCandidates.filter(candidate => candidate.entity).map(candidate => candidate.id)
      const selectedGood = entitySelection.filter(id => entityCandidateById.get(id)?.entity)
      const selectedBad = entitySelection.filter(id => !entityCandidateById.get(id)?.entity)
      const missing = expected.filter(id => !selectedGood.includes(id))
      const correct = selectedGood.length === expected.length && selectedBad.length === 0
      setFeedback(correct ? 'De fire entitetstyper er fundet. Nu undersøger vi deres attributter én ad gangen.' : 'Gennemgå begrundelserne nedenfor. Se efter begreber, systemet gemmer flere oplysninger om og forbinder til andre begreber.')
      if (correct) {
        setModel(current => expected.reduce((next, id) => addEntity(next, entityCandidateById.get(id)!.entity!), current))
        onComplete()
      }
      if (!missing.length && !selectedBad.length) setReviewed(true)
    }}/>
    {feedback && <Feedback kind={feedback.startsWith('De fire') ? 'success' : 'info'}>{feedback}</Feedback>}
    {reviewed && <div className="candidate-review"><h3>Begrundelse for valgene</h3>
      {entitySelection.map(id => { const candidate = entityCandidateById.get(id)!; return <p className={candidate.entity ? 'candidate-good' : 'candidate-rejected'} key={id}><b>{candidate.phrases[0]}:</b> {candidate.explanation}</p> })}
      {entityCandidates.filter(candidate => candidate.entity && !entitySelection.includes(candidate.id)).map(candidate => <p className="candidate-missing" key={candidate.id}><b>Mangler: {candidate.phrases[0]}.</b> {candidate.explanation}</p>)}
    </div>}
    {isComplete && <Feedback kind="success">De fire entitetstyper er registreret. Fortsæt til attributterne for Artist.</Feedback>}
  </Task>
}
function AttributePlacementTask({ scenario, model, setModel, onComplete, isComplete }: Pick<Props, 'scenario' | 'model' | 'setModel' | 'onComplete' | 'isComplete'>) {
  const entity = entityOrder[Number(scenario) - 1] ?? 'artist'
  const focus = {
    artist: { title: 'Artist', requirementIndexes: [0, 1] },
    stage: { title: 'Scene', requirementIndexes: [2] },
    concert: { title: 'Koncert', requirementIndexes: [3] },
    volunteer: { title: 'Frivillig', requirementIndexes: [4, 5] },
  }[entity]
  const entityAttributes = attributesForEntity(entity)
  const [selected, setSelected] = useState<string[]>(() => entityAttributes.filter(id => model.placements[id] === entity))
  const [feedback, setFeedback] = useState('')
  const toggleCandidate = (id: string) => {
    const isAttribute = entityAttributes.includes(id as AttributeId)
    const wasSelected = selected.includes(id)
    setSelected(current => wasSelected ? current.filter(value => value !== id) : [...current, id])
    if (isAttribute) setModel(current => placeAttribute(current, id as AttributeId, wasSelected ? null : entity))
  }
  const expectedTerms: MarkableTerm[] = attributePhrases.filter(item => focus.requirementIndexes.includes(item.requirementIndex) && entityAttributes.includes(item.attribute)).map(item => ({ id: item.attribute, phrases: [item.phrase] }))
  const expectedPhrases = new Set(expectedTerms.flatMap(term => term.phrases.map(phrase => phrase.toLocaleLowerCase('da-DK'))))
  const distractorTerms = entityCandidates.filter(candidate => candidate.id.startsWith('context:') || candidate.entity || candidate.id.startsWith('relation') || candidate.id.startsWith('attr:') || candidate.id.startsWith('constraint:')).map(candidate => ({ ...candidate, locked: Boolean(candidate.entity && model.entities.includes(candidate.entity)), phrases: candidate.phrases.filter(phrase => !expectedPhrases.has(phrase.toLocaleLowerCase('da-DK'))) })).filter(candidate => candidate.phrases.length > 0)
  const terms = [...expectedTerms, ...distractorTerms]
  const displaySelection = [...selected, ...model.entities]
  const allFound = entityAttributes.every(id => selected.includes(id)) && selected.length === entityAttributes.length
  const allPlaced = entityAttributes.every(id => model.placements[id] === entity)
  return <Task title={`Find attributterne for ${focus.title}`}>
    <p>Vi arbejder kun med {focus.title} nu. Markér de oplysninger, der beskriver denne entitetstype. Du må også vælge ord, der virker relevante, men ikke er attributter for {focus.title}; du får en forklaring på valgene. De valgte felter føjes til diagrammet.</p>
    <div className="requirement-marking-list">{focus.requirementIndexes.map(requirementIndex => <RequirementAttributeText key={FESTIVAL_REQUIREMENTS[requirementIndex].id} requirementIndex={requirementIndex} selected={displaySelection} onToggle={toggleCandidate} terms={terms}/>)}</div>
    <div className="er-entity-attribute-card"><h3>{focus.title}</h3><p className="muted">Attributter valgt fra kravteksten</p><div className="er-attribute-chips">{entityAttributes.filter(id => model.placements[id] === entity).map(id => <span key={id}>{ATTRIBUTE_DEFINITIONS[id].label}</span>)}{!entityAttributes.some(id => model.placements[id] === entity) && <span className="muted">Ingen attributter valgt endnu</span>}</div></div>
    {selected.filter(id => !entityAttributes.includes(id as AttributeId)).map(id => { const candidate = entityCandidateById.get(id); return candidate ? <p className="candidate-rejected" key={id}><b>{candidate.phrases[0]} er ikke en attribut for {focus.title}.</b> {candidate.explanation}</p> : null })}
    {!model.entities.includes(entity) && <p className="hint-text">{focus.title} mangler fra modellen. Gå tilbage til entitetstrinnet og identificér den først.</p>}
    <CheckAnswer onClick={() => { const correct = allFound && allPlaced && model.entities.includes(entity); setFeedback(correct ? `Attributterne for ${focus.title} er fundet og bundet til den rigtige entitetstype.` : `Find de manglende oplysninger i kravteksten, og kontrollér at de hører til ${focus.title}.`); if (correct) onComplete() }}/>
    {feedback && <Feedback kind={feedback.startsWith('Attributterne') ? 'success' : 'info'}>{feedback}</Feedback>}
    {feedback && expectedTerms.filter(term => !selected.includes(term.id)).map(term => <p className="candidate-missing" key={term.id}><b>Mangler: {ATTRIBUTE_DEFINITIONS[term.id as AttributeId].label}.</b> Dette felt beskriver {focus.title} ifølge kravteksten.</p>)}
    {isComplete && <Feedback kind="success">Attributterne for {focus.title} er en del af den fælles ER-model.</Feedback>}
  </Task>
}
function AttributeExercise({ scenario, model, setModel, onComplete, isComplete }: Pick<Props, 'scenario' | 'model' | 'setModel' | 'onComplete' | 'isComplete'>) {
  const entity = entityOrder[Number(scenario) - 1] ?? 'artist'
  const focus = {
    artist: { title: 'Artist', source: 'K01-K02' },
    stage: { title: 'Scene', source: 'K03' },
    concert: { title: 'Koncert', source: 'K04' },
    volunteer: { title: 'Frivillig', source: 'K05-K06' },
  }[entity]
  const entityAttributes = attributesForEntity(entity)
  const [chosenKinds, setChosenKinds] = useState<Record<AttributeId, AttributeKind[]>>(() => Object.fromEntries(entityAttributes.map(id => [id, model.attributeKinds[id] ?? []])) as Record<AttributeId, AttributeKind[]>)
  const [feedback, setFeedback] = useState('')
  const structuralOptions: AttributeKind[] = ['simple', 'composite', 'derived']
  const valueOptions: AttributeKind[] = ['single', 'multivalued']
  const setKind = (id: AttributeId, category: 'structure' | 'values', value: AttributeKind) => {
    const group = category === 'structure' ? structuralOptions : valueOptions
    const otherGroup = category === 'structure' ? valueOptions : structuralOptions
    setChosenKinds(current => {
      const existing = current[id] ?? []
      const next = [...existing.filter(kind => !group.includes(kind)), value, ...existing.filter(kind => otherGroup.includes(kind))]
      return { ...current, [id]: [...new Set(next)] }
    })
    setModel(current => {
      const existing = current.attributeKinds[id] ?? []
      const next = [...existing.filter(kind => !group.includes(kind)), value, ...existing.filter(kind => otherGroup.includes(kind))]
      return setAttributeKinds(current, id, [...new Set(next)])
    })
  }
  const expectedKinds = (id: AttributeId) => EXPECTED_KINDS[id] ?? ['simple', 'single'] as AttributeKind[]
  const allCorrect = entityAttributes.every(id => {
    const actual = chosenKinds[id] ?? []
    const expected = expectedKinds(id)
    return actual.length === expected.length && expected.every(kind => actual.includes(kind))
  })
  const compositeAttributes = entityAttributes.filter(id => (chosenKinds[id] ?? []).includes('composite'))
  const selectedAddressComponents = model.compositeComponents.address ?? []
  const addressComponentsCorrect = selectedAddressComponents.length === EXPECTED_COMPOSITE_COMPONENTS.length && EXPECTED_COMPOSITE_COMPONENTS.every(id => selectedAddressComponents.includes(id))
  const exerciseCorrect = allCorrect && (!compositeAttributes.includes('address') || addressComponentsCorrect)
  const toggleCompositeComponent = (parent: AttributeId, child: AttributeId) => {
    const selectedComponents = model.compositeComponents[parent] ?? []
    const next = selectedComponents.includes(child) ? selectedComponents.filter(value => value !== child) : [...selectedComponents, child]
    setModel(current => setCompositeComponents(current, parent, next))
    setFeedback('')
  }
  return <Task title={`Attributtyper for ${focus.title}`}>
    <p>Nu undersøger vi kun attributterne for {focus.title} fra {focus.source}. For hver attribut vælger du én strukturtype og én værditype. Simple, composite og derived beskriver attributtens struktur; single og multivalued beskriver antallet af værdier.</p>
    <div className="attribute-kind-list">{entityAttributes.map(id => {
      const kinds = chosenKinds[id] ?? []
      const structure = structuralOptions.find(kind => kinds.includes(kind)) ?? ''
      const values = valueOptions.find(kind => kinds.includes(kind)) ?? ''
      return <div className="attribute-kind-row" key={id}><b>{ATTRIBUTE_DEFINITIONS[id].label}</b><div className="attribute-kind-selects"><label>Struktur<select aria-label={`${ATTRIBUTE_DEFINITIONS[id].label}: struktur`} value={structure} onChange={event => { if (event.target.value) setKind(id, 'structure', event.target.value as AttributeKind) }}><option value="">Vælg struktur</option>{structuralOptions.map(kind => <option key={kind} value={kind}>{kind}</option>)}</select></label><label>Værdier<select aria-label={`${ATTRIBUTE_DEFINITIONS[id].label}: antal værdier`} value={values} onChange={event => { if (event.target.value) setKind(id, 'values', event.target.value as AttributeKind) }}><option value="">Vælg antal</option>{valueOptions.map(kind => <option key={kind} value={kind}>{kind}</option>)}</select></label></div></div>
    })}</div>
    {compositeAttributes.map(parent => <section className="er-composite-components" key={parent}><h3>Hvilke attributter består {ATTRIBUTE_DEFINITIONS[parent].label} af?</h3><p>En composite-attribut samler flere mindre attributter. Vælg de felter, der udgør {ATTRIBUTE_DEFINITIONS[parent].label}. De valgte dele forbindes til den i diagrammet.</p><div className="er-composite-options">{entityAttributes.filter(id => id !== parent).map(id => <label key={id}><input type="checkbox" checked={(model.compositeComponents[parent] ?? []).includes(id)} onChange={() => toggleCompositeComponent(parent, id)}/><span>{ATTRIBUTE_DEFINITIONS[id].label}</span></label>)}</div></section>)}
    <CheckAnswer onClick={() => { setFeedback(exerciseCorrect ? `Attributtyperne for ${focus.title} er klassificeret${compositeAttributes.length ? ', og de sammensatte attributters dele er valgt.' : '.'}` : compositeAttributes.includes('address') && !addressComponentsCorrect ? 'Kontrollér hvilke selvstændige felter der udgør en adresse. Prøv at fravælge kontaktoplysninger og vælge de fire dele af adressen.' : `Gennemgå struktur og antal værdier for attributterne i ${focus.title}.`); if (exerciseCorrect) onComplete() }}/>
    {feedback && <Feedback kind={exerciseCorrect ? 'success' : 'info'}>{feedback}</Feedback>}
    {feedback && !allCorrect && entityAttributes.filter(id => !(chosenKinds[id] ?? []).every(kind => expectedKinds(id).includes(kind)) || (chosenKinds[id] ?? []).length !== expectedKinds(id).length).map(id => <p className="candidate-missing" key={id}><b>{ATTRIBUTE_DEFINITIONS[id].label}:</b> {expectedKinds(id).join(' og ')}.</p>)}
    {isComplete && <Feedback kind="success">Attributterne for {focus.title} er klassificeret i den fælles model.</Feedback>}
  </Task>
}
function ERExerciseTask(props: Props & { entitySelection: string[]; onToggleEntity: (id: string) => void }) {
  const { exercise, scenario, model, setModel, onComplete, isComplete } = props
  if (exercise === 'd1-05') return <EntityTask entitySelection={props.entitySelection} setModel={setModel} onComplete={onComplete} isComplete={isComplete}/>
  if (exercise === 'd1-06') return <AttributePlacementTask scenario={scenario} model={model} setModel={setModel} onComplete={onComplete} isComplete={isComplete}/>
  if (exercise === 'd1-07') return <AttributeExercise scenario={scenario} model={model} setModel={setModel} onComplete={onComplete} isComplete={isComplete}/>
  return <ERAdvancedTasks {...props} />
}

export function ERSection(props: Props) {
  const { exercise, scenario, model } = props
  const [entitySelection, setEntitySelection] = useState<string[]>([])
  const toggleEntityCandidate = (id: string) => setEntitySelection(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  const isEntityFocusedExercise = exercise === 'd1-06' || exercise === 'd1-07' || (exercise === 'd1-08' && scenario !== '5')
  const focusEntity = isEntityFocusedExercise ? entityOrder[Number(scenario) - 1] : undefined
  const relationOrder = ['hosts', 'performsAt', 'worksAt', 'responsibleFor'] as const
  const relationByScenario = relationOrder[Number(scenario) - 1]
  const highlightRelation = exercise === 'd1-09'
    ? scenario === '2' ? relationOrder.find(id => !model.relations.includes(id)) ?? 'responsibleFor' : scenario === '4' ? 'performsAt' : scenario === '5' ? 'worksAt' : undefined
    : exercise === 'd1-10' || exercise === 'd1-11' && Number(scenario) <= 4
      ? relationByScenario
      : exercise === 'd1-11' && scenario === '5'
        ? relationOrder.find(id => {
          const expected = EXPECTED_MIN_MAX[id]!
          const actual = model.minMax[id]
          return !actual || actual.left.min !== expected.left.min || actual.left.max !== expected.left.max || actual.right.min !== expected.right.min || actual.right.max !== expected.right.max
        })
        : undefined
  const highlightAttributes = exercise === 'd1-08' && scenario !== '5'
    ? [EXPECTED_KEYS[entityOrder[Number(scenario) - 1]]]
    : exercise === 'd1-06' || exercise === 'd1-07'
      ? focusEntity ? attributesForEntity(focusEntity).filter(id => model.placements[id] === focusEntity) : []
      : exercise === 'd1-09' && scenario === '4' ? ['fee' as AttributeId] : exercise === 'd1-09' && scenario === '5' ? ['workFunction' as AttributeId] : []
  const highlightEntities = exercise === 'd1-05'
    ? model.entities
    : focusEntity ? [focusEntity]
      : highlightRelation ? [RELATION_DEFINITIONS[highlightRelation].left, RELATION_DEFINITIONS[highlightRelation].right]
        : []
  const sectionName = useMemo(() => focusEntity ? 'ER-diagram · ' + ENTITY_DEFINITIONS[focusEntity].label : 'FestivalManager · ' + exercise.toUpperCase(), [exercise, focusEntity])
  const rulesRelevant = ['d1-09', 'd1-10', 'd1-11', 'd1-12'].includes(exercise)
  const keysRelevant = ['d1-08', 'd1-09', 'd1-10', 'd1-11', 'd1-12'].includes(exercise)
  return <div className="er-section-layout">
    <RequirementPanel initiallyOpen={exercise === 'd1-05' && scenario === '1'} entitySelection={entitySelection} onToggleEntity={toggleEntityCandidate} entitySelectionEnabled={exercise === 'd1-05' && scenario === '1'} rulesRelevant={rulesRelevant} keysRelevant={keysRelevant} model={model}/>
    <div className="er-section-workspace">
      <div className="er-section-main">
        <div className="exercise-stack">
          <ERExerciseTask {...props} entitySelection={entitySelection} onToggleEntity={toggleEntityCandidate}/>
          {props.isComplete && <div className="er-scenario-completion" role="status"><b>Scenariet er gennemført</b><span>Diagrammet viser ændringerne fra dette trin. Du kan stadig rette modellen og vende tilbage til tidligere trin.</span></div>}
        </div>
      </div>
      <div className="er-section-diagram"><ERDiagram model={model} title={sectionName} focusEntity={focusEntity} highlightRelation={highlightRelation} highlightAttributes={highlightAttributes} highlightEntities={highlightEntities} fitViewport/></div>
    </div>
  </div>
}
