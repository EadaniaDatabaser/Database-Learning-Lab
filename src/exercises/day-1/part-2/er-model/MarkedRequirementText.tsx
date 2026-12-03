export type MarkableTerm = { id: string; phrases: string[]; markColor?: 'entity' | 'attribute' | 'relation' | 'rule'; locked?: boolean }

export function MarkedRequirementText({ text, terms, selected, onToggle, markColor, readOnly = false }: {
  text: string
  terms: MarkableTerm[]
  selected: string[]
  onToggle: (id: string) => void
  markColor?: 'entity' | 'attribute' | 'relation' | 'rule'
  readOnly?: boolean
}) {
  const phraseMap = new Map(terms.flatMap(term => term.phrases.map(phrase => [phrase.toLocaleLowerCase('da-DK'), term] as const)))
  const phrases = [...phraseMap.keys()].sort((a, b) => b.length - a.length)
  const escaped = phrases.map(phrase => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}_])(${escaped.join('|')})(?![\\p{L}\\p{N}_])`, 'giu')
  return <>{text.split(pattern).map((part, index) => {
    const term = phraseMap.get(part.toLocaleLowerCase('da-DK'))
    const color = term?.markColor ?? markColor ?? 'entity'
    const isSelected = Boolean(term && selected.includes(term.id))
    return term
      ? (readOnly || term.locked) && isSelected
        ? <span key={`${term.id}-${index}`} className={`requirement-term requirement-term-static mark-${color} marked`} title="Allerede valgt i et tidligere trin">{part}</span>
        : <button type="button" key={`${term.id}-${index}`} className={`requirement-term mark-${color} ${isSelected ? 'marked' : ''}`} aria-pressed={isSelected} onClick={() => onToggle(term.id)}>{part}</button>
      : <span key={index}>{part}</span>
  })}</>
}
