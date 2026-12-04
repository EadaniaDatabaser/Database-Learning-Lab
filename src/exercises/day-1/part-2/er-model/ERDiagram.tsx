import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Minus, Plus, Scan } from 'lucide-react'
import { ATTRIBUTE_DEFINITIONS, ENTITY_DEFINITIONS, RELATION_DEFINITIONS, type AttributeId, type EntityId, type ERModel, type RelationId } from './model'

type Point = { x: number; y: number }
const entityPoints: Record<EntityId, Point> = { artist: { x: 260, y: 250 }, stage: { x: 1480, y: 250 }, concert: { x: 1480, y: 900 }, volunteer: { x: 260, y: 900 } }
const relationPoints: Record<RelationId, Point> = { performsAt: { x: 850, y: 250 }, hosts: { x: 1480, y: 570 }, worksAt: { x: 850, y: 900 }, responsibleFor: { x: 850, y: 1110 } }
const attributePoints: Partial<Record<AttributeId, Point>> = {
  artistId: { x: 260, y: 70 }, artistName: { x: 75, y: 180 }, country: { x: 75, y: 315 }, formationYear: { x: 260, y: 440 }, genre: { x: 445, y: 315 },
  stageId: { x: 1480, y: 70 }, stageName: { x: 1690, y: 180 }, capacity: { x: 1690, y: 315 },
  concertId: { x: 1480, y: 690 }, date: { x: 1690, y: 780 }, startTime: { x: 1690, y: 900 }, endTime: { x: 1690, y: 1020 }, duration: { x: 1480, y: 1110 },
  volunteerId: { x: 260, y: 690 }, volunteerName: { x: 75, y: 780 }, email: { x: 75, y: 900 }, address: { x: 260, y: 1110 }, phoneNumber: { x: 445, y: 900 },
  streetName: { x: 70, y: 1295 }, houseNumber: { x: 330, y: 1295 }, postalCode: { x: 590, y: 1295 }, city: { x: 850, y: 1295 },
  fee: { x: 850, y: 365 }, workFunction: { x: 850, y: 1015 }, area: { x: 1200, y: 1280 }, stageNumber: { x: 1460, y: 1280 },
}
const viewBox = '0 0 1880 1400'
const entityViewBoxes: Record<EntityId, string> = {
  artist: '-25 20 565 470',
  stage: '1040 -20 880 540',
  concert: '1310 620 540 590',
  volunteer: '-25 620 915 730',
}

function lineBetween(start: Point, end: Point, className = 'er-line') {
  return <line key={`${start.x}-${start.y}-${end.x}-${end.y}-${className}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y} className={className}/>
}

export function ERDiagram({ model, title = 'FestivalManager · ER-diagram', focusEntity, highlightRelation, highlightAttributes = [], highlightEntities = [], fitViewport = false }: { model: ERModel; title?: string; focusEntity?: EntityId; highlightRelation?: RelationId; highlightAttributes?: AttributeId[]; highlightEntities?: EntityId[]; fitViewport?: boolean }) {
  const [zoom, setZoom] = useState(1)
  const [isPanning, setIsPanning] = useState(false)
  const dragStart = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null)
  const visibleEntities = focusEntity ? model.entities.filter(id => id === focusEntity) : model.entities
  const visibleRelations = focusEntity ? [] : model.relations
  const visibleAttributes = useMemo(() => Object.keys(model.placements).filter(key => model.placements[key as AttributeId] && (!focusEntity || model.placements[key as AttributeId] === focusEntity)) as AttributeId[], [model.placements, focusEntity])
  const compositeGroups = visibleAttributes.filter(id => model.attributeKinds[id]?.includes('composite')).flatMap(parent => (model.compositeComponents[parent] ?? []).map(child => ({ parent, child })))
  const childSet = new Set(compositeGroups.map(group => group.child))
  const beginPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    dragStart.current = { x: event.clientX, y: event.clientY, scrollLeft: event.currentTarget.scrollLeft, scrollTop: event.currentTarget.scrollTop }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsPanning(true)
  }
  const movePan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return
    event.currentTarget.scrollLeft = dragStart.current.scrollLeft - (event.clientX - dragStart.current.x)
    event.currentTarget.scrollTop = dragStart.current.scrollTop - (event.clientY - dragStart.current.y)
  }
  const endPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragStart.current = null
    setIsPanning(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const renderAttribute = (id: AttributeId, point: Point, labelOverride?: string) => {
    const label = labelOverride ?? ATTRIBUTE_DEFINITIONS[id].label
    const kinds = model.attributeKinds[id] ?? []
    const multivalued = kinds.includes('multivalued')
    const derived = kinds.includes('derived')
    const primaryKey = Object.values(model.primaryKeys).includes(id)
    const partialKey = id === 'stageNumber'
    return <g key={id} className={`er-node er-attribute ${highlightAttributes.includes(id) ? 'er-highlighted' : ''}`}>
      <title>{label}{primaryKey ? ', Primary Key' : ''}{multivalued ? ', multiværdig' : ''}{derived ? ', afledt' : ''}</title>
      {lineBetween(point, entityPoints[model.placements[id] ?? 'volunteer'], 'er-line er-attribute-line')}
      {multivalued && <ellipse cx={point.x} cy={point.y} rx="93" ry="34" className="er-attribute-shape er-multivalued"/>}
      <ellipse cx={point.x} cy={point.y} rx="85" ry="29" className={`er-attribute-shape ${derived ? 'er-derived' : ''} ${primaryKey ? 'er-key' : ''}`}/>
      <text x={point.x} y={point.y + 5} textAnchor="middle" className="er-label">{label}</text>
      {primaryKey && <line x1={point.x - Math.min(64, label.length * 4)} y1={point.y + 11} x2={point.x + Math.min(64, label.length * 4)} y2={point.y + 11} className="er-key-underline"/>}
      {partialKey && <line x1={point.x - 42} y1={point.y + 13} x2={point.x + 42} y2={point.y + 13} className="er-partial-key"/>}
    </g>
  }

  const relationLine = (relation: RelationId, side: 'left' | 'right') => {
    if (!model.relations.includes(relation)) return null
    const definition = RELATION_DEFINITIONS[relation]
    const entity = side === 'left' ? definition.left : definition.right
    const start = entityPoints[entity]
    const end = relationPoints[relation]
    const total = model.totalParticipation[relation]?.[side] ?? false
    const cardinality = model.maxima[relation]?.[side === 'left' ? 'right' : 'left']
    const minMax = model.minMax[relation]?.[side]
    const midpoint = { x: start.x + (end.x - start.x) * (side === 'left' ? 0.64 : 0.36), y: start.y + (end.y - start.y) * (side === 'left' ? 0.64 : 0.36) }
    const angle = Math.atan2(end.y - start.y, end.x - start.x)
    const offset = { x: Math.sin(angle) * 7, y: -Math.cos(angle) * 7 }
    const minMaxLabel = minMax ? `(${minMax.min},${minMax.max})` : ''
    const manyToMany = model.maxima[relation]?.left === 'many' && model.maxima[relation]?.right === 'many'
    const classicLabel = cardinality ? cardinality === 'one' ? '1' : manyToMany ? side === 'left' ? 'N' : 'M' : 'N' : ''
    const activeClass = relation === highlightRelation ? ' er-highlighted' : ''
    return <g key={`${relation}-${side}`}>
      {lineBetween(start, end, 'er-line er-relation-line' + activeClass)}
      {total && lineBetween({ x: start.x + offset.x, y: start.y + offset.y }, { x: end.x + offset.x, y: end.y + offset.y }, 'er-line er-total-line' + activeClass)}
      <text x={midpoint.x} y={midpoint.y - 12} className={'er-rule-label' + activeClass} textAnchor="middle">{model.notation === 'minmax' ? minMaxLabel : classicLabel}</text>
    </g>
  }

  const relationAttempts = Object.entries(model.relationAttempts) as [RelationId, NonNullable<ERModel['relationAttempts'][RelationId]>][]
  const renderRelationAttempt = (relation: RelationId, attempt: NonNullable<ERModel['relationAttempts'][RelationId]>, index: number) => {
    const start = entityPoints[attempt.left]
    const end = entityPoints[attempt.right]
    const shift = (index - (relationAttempts.length - 1) / 2) * 105
    const point = { x: (start.x + end.x) / 2 + shift, y: (start.y + end.y) / 2 + (index % 2 ? 40 : -40) }
    return <g key={'attempt-' + relation} className={`er-relation-attempt ${relation === highlightRelation ? 'er-highlighted' : ''}`}>
      {lineBetween(start, point, 'er-line er-relation-line er-attempt-line')}
      {lineBetween(end, point, 'er-line er-relation-line er-attempt-line')}
      <polygon points={`${point.x},${point.y - 42} ${point.x + 90},${point.y} ${point.x},${point.y + 42} ${point.x - 90},${point.y}`} className="er-relation-attempt-shape"/>
      <text x={point.x} y={point.y + 5} textAnchor="middle" className="er-label">{attempt.name || 'Relation uden navn'}</text>
    </g>
  }

  return <section className="panel er-diagram-panel" aria-label={title}>
    <div className="er-panel-header"><div><h2>{title}</h2><p className="muted">Chen-notation · blå: entitet · gul: attribut · turkis: relation · lilla: kardinalitet og deltagelse. Træk i diagrammet for at panorere.</p></div><div className="er-diagram-controls"><button className="icon-button" onClick={() => setZoom(value => Math.max(0.7, +(value - 0.1).toFixed(2)))} aria-label="Zoom ud"><Minus size={16}/></button><span>{Math.round(zoom * 100)}%</span><button className="icon-button" onClick={() => setZoom(value => Math.min(2, +(value + 0.1).toFixed(2)))} aria-label="Zoom ind"><Plus size={16}/></button><button className="icon-button" onClick={() => setZoom(1)} aria-label="Tilpas til tegnefeltets bredde" title="Tilpas til bredden"><Scan size={16}/></button></div></div>
    <div className={`er-diagram-viewport ${isPanning ? 'is-panning' : ''} ${fitViewport ? 'er-fit-viewport' : ''}`} aria-label="Diagramområde; træk for at panorere" onPointerDown={beginPan} onPointerMove={movePan} onPointerUp={endPan} onPointerCancel={endPan}>
      <svg className="er-diagram-svg" viewBox={focusEntity ? entityViewBoxes[focusEntity] : viewBox} style={{ width: `${zoom * 100}%`, height: fitViewport ? `${zoom * 100}%` : 'auto' }} role="img" aria-label={title}>
        <title>{title}</title>
        {visibleRelations.flatMap(relation => [relationLine(relation, 'left'), relationLine(relation, 'right')])}
        {relationAttempts.map(([relation, attempt], index) => renderRelationAttempt(relation, attempt, index))}
        {visibleAttributes.filter(id => !childSet.has(id)).map(id => {
          const point = attributePoints[id]
          return point ? renderAttribute(id, point) : null
        })}
        {compositeGroups.map(({ parent, child }) => {
          const parentPoint = attributePoints[parent]!
          const point = attributePoints[child]!
          return <g key={`${parent}-${child}`}>{lineBetween(parentPoint, point, 'er-line er-composite-line')}<ellipse cx={point.x} cy={point.y} rx="82" ry="29" className="er-attribute-shape"/><text x={point.x} y={point.y + 5} textAnchor="middle" className="er-label">{ATTRIBUTE_DEFINITIONS[child].label}</text></g>
        })}
        {visibleRelations.map(id => {
          const point = relationPoints[id]
          const label = model.relationNames[id] ?? RELATION_DEFINITIONS[id].label
          return <g key={id} className={`er-node er-relation ${id === highlightRelation ? 'er-highlighted' : ''}`}><title>Relation: {label}</title><polygon points={`${point.x},${point.y - 42} ${point.x + 90},${point.y} ${point.x},${point.y + 42} ${point.x - 90},${point.y}`} className="er-relation-shape"/><text x={point.x} y={point.y + 5} textAnchor="middle" className="er-label">{label}</text></g>
        })}
        {(!focusEntity ? Object.entries(model.relationAttributes) as [RelationId, AttributeId[]][] : []).flatMap(([relation, attributes]) => attributes.map(id => {
          const point = attributePoints[id]
          const relationPoint = relationPoints[relation]
          return point ? <g key={`${relation}-${id}`} className={`er-node er-attribute ${highlightAttributes.includes(id) || relation === highlightRelation ? 'er-highlighted' : ''}`}>{lineBetween(relationPoint, point, 'er-line er-relation-attribute-line')}<ellipse cx={point.x} cy={point.y} rx="85" ry="29" className="er-attribute-shape"/><text x={point.x} y={point.y + 5} textAnchor="middle" className="er-label">{ATTRIBUTE_DEFINITIONS[id].label}</text></g> : null
        }))}
        {visibleEntities.map(id => {
          const point = entityPoints[id]
          return <g key={id} className={`er-node er-entity ${highlightEntities.includes(id) ? 'er-highlighted' : ''}`}><title>Entitetstype: {ENTITY_DEFINITIONS[id].label}</title><rect x={point.x - 78} y={point.y - 30} width="156" height="60" rx="3" className="er-entity-shape"/><text x={point.x} y={point.y + 5} textAnchor="middle" className="er-label">{ENTITY_DEFINITIONS[id].label}</text></g>
        })}
      </svg>
    </div>
    {visibleEntities.length === 0 && <p className="er-empty-hint">{focusEntity ? 'Denne entitetstype er endnu ikke føjet til modellen.' : 'Diagrammet starter tomt. Når du arbejder med entiteter, attributter og relationer, bliver de vist her.'}</p>}
  </section>
}
