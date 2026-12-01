import { useState } from 'react'
import { ArrowDown, Link2, RotateCcw } from 'lucide-react'
import { DataTable, Feedback, Panel } from '../../../../components/Panel'

const members = [
  { memberId: 101, name: 'Peter Jensen' },
  { memberId: 102, name: 'Anna Hansen' },
  { memberId: 103, name: 'Maria Nielsen' },
  { memberId: 104, name: 'Thomas Larsen' },
]
const authors = [
  { authorId: 301, name: 'J.R.R. Tolkien' },
  { authorId: 302, name: 'Frank Herbert' },
  { authorId: 303, name: 'Isaac Asimov' },
]
const books = [
  { bookId: 201, title: 'The Hobbit', authorId: 301 },
  { bookId: 202, title: 'Dune', authorId: 302 },
  { bookId: 203, title: 'Foundation', authorId: 303 },
  { bookId: 204, title: 'The Lord of the Rings', authorId: 301 },
  { bookId: 205, title: 'The Silmarillion', authorId: 301 },
]
const loans = [
  { memberId: 101, bookId: 201 },
  { memberId: 101, bookId: 202 },
  { memberId: 102, bookId: 203 },
  { memberId: 104, bookId: 204 },
]
const tasks = [
  { title: 'Hvilke bøger har Peter Jensen lånt?', answer: ['The Hobbit', 'Dune'], hint: 'Find først Peters MemberID. Følg det til Loans, og brug BookID til at finde bøgerne.' },
  { title: 'Hvilke medlemmer har lånt bøger skrevet af J.R.R. Tolkien?', answer: ['Peter Jensen', 'Thomas Larsen'], hint: 'Følg AuthorID til bøgerne, derefter BookID til aktive udlån, og til sidst MemberID til medlemmerne. The Silmarillion er ikke udlånt.' },
  { title: 'Hvilke medlemmer har ingen aktive udlån?', answer: ['Maria Nielsen'], hint: 'Sammenlign alle medlemmer med MemberID-værdierne i Loans. Maria har ingen match.' },
]
const allIds = [101, 102, 103, 104, 201, 202, 203, 204, 205, 301, 302, 303]

export function Queries({ scenario, isComplete, onComplete, onReset }: { scenario: string; isComplete: boolean; onComplete: () => void; onReset: () => void }) {
  const index = Math.max(0, Number(scenario) - 1)
  const task = tasks[index] ?? tasks[0]
  const [selected, setSelected] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const [focusIds, setFocusIds] = useState<number[]>([])

  const toggleAnswer = (value: string) => {
    setSelected(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value])
    setChecked(false)
  }
  const toggleFocus = (id: number) => {
    setFocusIds(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
  }
  const reset = () => {
    setSelected([])
    setChecked(false)
    setFocusIds([])
    onReset()
  }
  const correct = selected.length === task.answer.length && task.answer.every(value => selected.includes(value))
  const answerOptions = index === 0 ? books : members

  return <div className="exercise-stack">
    <div className="task-row">
      <div>
        <h2>{task.title}</h2>
        <p className="muted">Følg sammenhængene mellem tabellerne. Du behøver ikke skrive SQL.</p>
      </div>
      <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil</button>
    </div>

    <div className="query-tables">
      <Panel title="Members"><DataTable headers={['MemberID', 'Name']} rows={members.map(member => [member.memberId, member.name])} highlight={focusIds}/></Panel>
      <Panel title="Authors"><DataTable headers={['AuthorID', 'Name']} rows={authors.map(author => [author.authorId, author.name])} highlight={focusIds}/></Panel>
      <Panel title="Books"><DataTable headers={['BookID', 'Title', 'AuthorID']} rows={books.map(book => [book.bookId, book.title, book.authorId])} highlight={focusIds}/></Panel>
      <Panel title="Loans"><DataTable headers={['MemberID', 'BookID']} rows={loans.map(loan => [loan.memberId, loan.bookId])} highlight={focusIds}/></Panel>
    </div>

    <Panel title="Følg ID'er på tværs af tabeller" icon={<Link2 size={15}/> }>
      <p>Vælg en eller flere ID'er. Alle matchende værdier bliver fremhævet, så du kan følge forbindelserne gennem tabellerne.</p>
      <div className="choice-row">
        {allIds.map(id => <button key={id} className={`id-chip ${focusIds.includes(id) ? 'chosen' : ''}`} onClick={() => toggleFocus(id)} aria-pressed={focusIds.includes(id)}>{id}</button>)}
      </div>
      {focusIds.length > 0 && <Feedback>{focusIds.length === 1 ? 'Én ID er markeret.' : `${focusIds.length} ID’er er markeret.`} Klik på en markeret ID igen for at fjerne markeringen.</Feedback>}
    </Panel>

    <Panel title="Vælg alle svar, der passer">
      <p className="task-hint"><ArrowDown size={15}/>{task.hint}</p>
      <div className="selectable-rows">
        {answerOptions.map(row => {
          const label = 'title' in row ? row.title : row.name
          const isSelected = selected.includes(label)
          return <button key={label} className={`row-choice ${isSelected ? 'selected' : ''}`} onClick={() => toggleAnswer(label)} aria-pressed={isSelected}>
            <span className="checkbox">{isSelected ? '✓' : ''}</span>{label}
          </button>
        })}
      </div>
      <div className="inline-actions">
        <button className="primary-button" onClick={() => { setChecked(true); if (correct) onComplete() }}>Kontrollér svar</button>
        {index < 2 && <a className="outline-button" href={`#/day/1/part/1/exercise/d1-04/scenario/${index + 2}`}>Næste spørgsmål</a>}
      </div>
      {checked && <Feedback kind={correct ? 'success' : 'info'}>{correct
        ? index === 2 ? 'Maria Nielsen har ingen MemberID i Loans. Fraværet af en reference giver svaret.' : 'Du har fulgt referencerne gennem de relevante datasæt.'
        : `Prøv igen. ${task.hint}`}</Feedback>}
    </Panel>
    {isComplete && <Feedback kind="success">Scenariet er gennemført.</Feedback>}
  </div>
}
