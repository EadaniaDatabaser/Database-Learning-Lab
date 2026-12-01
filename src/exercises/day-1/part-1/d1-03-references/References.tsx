import { useMemo, useState } from 'react'
import { Link2, RotateCcw, Table2 } from 'lucide-react'
import { DataTable, Feedback, Panel } from '../../../../components/Panel'
import { bookHasSingleActiveLoan, invalidLoans } from '../../../shared/simulation'
import { ReferenceExtraTasks } from './ReferenceExtraTasks'
import { CartDeletionPreview, LibraryDeletionPreview } from './DeletionPreview'

type Member = { memberId: number; name: string; birthDate?: string; postalCode?: string }
type Loan = { memberId: number | null; bookId: number }

const initialMembers: Member[] = [
  { memberId: 101, name: 'Peter Jensen', birthDate: '1998-04-12', postalCode: '8000' },
  { memberId: 102, name: 'Anna Hansen', birthDate: '2001-08-23', postalCode: '8200' },
  { memberId: 103, name: 'Maria Nielsen', birthDate: '1995-02-14', postalCode: '8000' },
]
const books = [
  { bookId: 201, title: 'The Hobbit' },
  { bookId: 202, title: 'Dune' },
  { bookId: 203, title: 'Foundation' },
  { bookId: 204, title: 'The Witcher' },
]
const wanted: Loan[] = [
  { memberId: 101, bookId: 201 },
  { memberId: 101, bookId: 202 },
  { memberId: 102, bookId: 203 },
]
const rowKey = (loan: Loan) => `${loan.memberId}:${loan.bookId}`
const initLoans = (): Loan[] => wanted.map(loan => ({ ...loan }))
const pretty = (value: unknown) => JSON.stringify(value, null, 2)

export function References({ scenario, isComplete, onComplete, onReset }: { scenario: string; isComplete: boolean; onComplete: () => void; onReset: () => void }) {
  const [columns, setColumns] = useState<string[]>([])
  const [includeNew, setIncludeNew] = useState(false)
  const [tested, setTested] = useState(false)
  const [sawNaturalKeyCollision, setSawNaturalKeyCollision] = useState(false)
  const [sawMemberIdStayUnique, setSawMemberIdStayUnique] = useState(false)
  const [members, setMembers] = useState<Member[]>(initialMembers)
  const [loans, setLoans] = useState<Loan[]>(() => scenario === '2' ? [] : initLoans())
  const [view, setView] = useState<'visual' | 'json' | 'tables'>('visual')
  const [memberId, setMemberId] = useState('')
  const [bookId, setBookId] = useState('')
  const [newMemberId, setNewMemberId] = useState('104')
  const [newMemberName, setNewMemberName] = useState('Peter Jensen')
  const [newMemberBirthDate, setNewMemberBirthDate] = useState('1998-04-12')
  const [newMemberPostalCode, setNewMemberPostalCode] = useState('8000')
  const [annaMemberId, setAnnaMemberId] = useState(102)
  const [editName, setEditName] = useState('Anna Sørensen')
  const [editId, setEditId] = useState('202')
  const [staleMemberId, setStaleMemberId] = useState<number | null>(null)
  const [nameChanged, setNameChanged] = useState(false)
  const [idChanged, setIdChanged] = useState(false)
  const [updatedRefs, setUpdatedRefs] = useState(false)
  const [deleteStrategy, setDeleteStrategy] = useState('')
  const [deleteChecked, setDeleteChecked] = useState(false)
  const [cartStrategy, setCartStrategy] = useState('')
  const [cartChecked, setCartChecked] = useState(false)

  const reset = () => {
    setColumns([])
    setIncludeNew(false)
    setTested(false)
    setSawNaturalKeyCollision(false)
    setSawMemberIdStayUnique(false)
    setMembers(initialMembers)
    setLoans(scenario === '2' ? [] : initLoans())
    setView('visual')
    setMemberId('')
    setBookId('')
    setNewMemberId('104')
    setNewMemberName('Peter Jensen')
    setNewMemberBirthDate('1998-04-12')
    setNewMemberPostalCode('8000')
    setAnnaMemberId(102)
    setEditName('Anna Sørensen')
    setEditId('202')
    setStaleMemberId(null)
    setNameChanged(false)
    setIdChanged(false)
    setUpdatedRefs(false)
    setDeleteStrategy('')
    setDeleteChecked(false)
    setCartStrategy('')
    setCartChecked(false)
    onReset()
  }

  const membersById = useMemo(() => new Map(members.map(member => [member.memberId, member])), [members])
  const idExists = (id: number | null) => id !== null && membersById.has(id)
  const relations = loans.map(loan => ({
    loan,
    member: membersById.get(loan.memberId ?? -1),
    book: books.find(book => book.bookId === loan.bookId),
  }))
  const hasInvalidLoan = invalidLoans(members, books, loans).length > 0

  if (scenario === '1') {
    const newMember: Member = {
      memberId: Number(newMemberId) || 104,
      name: newMemberName,
      birthDate: newMemberBirthDate,
      postalCode: newMemberPostalCode,
    }
    const rows = includeNew ? [...members, newMember] : members
    const keys = columns.length === 0 ? [] : rows.map(member => columns.map(column => String(member[column as keyof Member] ?? '')).join('|'))
    const collisions = new Set(keys.filter((key, index) => keys.indexOf(key) !== index))
    const collisionRows = columns.length === 0 ? [] : rows.filter(member => collisions.has(columns.map(column => String(member[column as keyof Member] ?? '')).join('|')))
    const isNaturalKey = !columns.includes('memberId')

    const testCombination = () => {
      setTested(true)
      if (!includeNew) return
      if (isNaturalKey && collisionRows.length > 0) setSawNaturalKeyCollision(true)
      if (columns.includes('memberId') && collisionRows.length === 0) setSawMemberIdStayUnique(true)
      if ((sawNaturalKeyCollision || (isNaturalKey && collisionRows.length > 0))
        && (sawMemberIdStayUnique || (columns.includes('memberId') && collisionRows.length === 0))) onComplete()
    }

    const updateCandidate = (update: { name?: string; birthDate?: string; postalCode?: string }) => {
      if (update.name !== undefined) setNewMemberName(update.name)
      if (update.birthDate !== undefined) setNewMemberBirthDate(update.birthDate)
      if (update.postalCode !== undefined) setNewMemberPostalCode(update.postalCode)
      setTested(false)
      setSawNaturalKeyCollision(false)
      setSawMemberIdStayUnique(false)
    }

    return <div className="exercise-stack">
      <div className="task-row">
        <div>
          <h2>Hvilke oplysninger kan systemet bruge til at kende et medlem igen?</h2>
          <p className="muted">Test først de eksisterende medlemmer. Tilføj derefter et nyt medlem med de samme personoplysninger som Peter, og test igen.</p>
          <p className="muted">Vælg en eller flere egenskaber. En kombination, der er unik i det lille datasæt nu, er ikke nødvendigvis unik fremover.</p>
        </div>
        <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
      </div>
      <Panel title="1. Vælg egenskaber, og test kombinationen">
        <div className="choice-row">
          {[[ 'memberId', 'MemberID' ], [ 'name', 'Navn' ], [ 'birthDate', 'Fødselsdato' ], [ 'postalCode', 'Postnummer' ]].map(([key, label]) => <label className="check-chip" key={key}>
            <input type="checkbox" checked={columns.includes(key)} onChange={() => { setColumns(current => current.includes(key) ? current.filter(value => value !== key) : [...current, key]); setTested(false) }}/>{label}
          </label>)}
        </div>
        <DataTable headers={['MemberID', 'Name', 'BirthDate', 'PostalCode']} rows={rows.map(member => [member.memberId, member.name, member.birthDate ?? '', member.postalCode ?? ''])}/>
        <div className="inline-actions">
          <button className="primary-button" onClick={testCombination} disabled={columns.length === 0}>Test valgte egenskaber</button>
          {columns.length === 0 && <span className="muted">Vælg mindst én egenskab først.</span>}
        </div>
        {tested && <Feedback kind={collisionRows.length ? 'warning' : 'info'}>
          {collisionRows.length
            ? `Denne kombination giver samme resultat for ${collisionRows.map(member => member.name).join(' og ')}. Systemet kan ikke skelne mellem dem ud fra de valgte egenskaber.`
            : !includeNew
              ? 'Ingen af de nuværende medlemmer kolliderer. Det viser kun, at kombinationen virker på disse rækker. Tilføj testmedlemmet og prøv igen.'
              : columns.includes('memberId')
                ? 'Ingen medlemmer kolliderer, selv efter at testmedlemmet er tilføjet. MemberID er tildelt særskilt og garanteret unikt.'
                : 'Ingen medlemmer kolliderer i denne prøve. Det beviser ikke, at kombinationen altid vil være unik.'}
        </Feedback>}
      </Panel>
      <Panel title="2. Tilføj en person med de samme personoplysninger som Peter">
        <p>Testmedlemmet får et nyt MemberID, men starter med Peters navn, fødselsdato og postnummer. Felterne kan ændres, hvis du vil undersøge andre kombinationer.</p>
        <div className="form-row">
          <label>MemberID<input value={newMemberId} disabled aria-label="Tildelt MemberID"/></label>
          <label>Navn<input value={newMemberName} onChange={event => updateCandidate({ name: event.target.value })} disabled={includeNew}/></label>
          <label>Fødselsdato<input type="date" value={newMemberBirthDate} onChange={event => updateCandidate({ birthDate: event.target.value })} disabled={includeNew}/></label>
          <label>Postnummer<input value={newMemberPostalCode} onChange={event => updateCandidate({ postalCode: event.target.value })} disabled={includeNew}/></label>
          <button className="outline-button" onClick={() => { setIncludeNew(true); setTested(false) }} disabled={includeNew}>Tilføj testmedlem</button>
        </div>
        {includeNew && <Feedback>Testmedlemmet er tilføjet. Prøv personoplysningerne alene og derefter en kombination, der indeholder MemberID.</Feedback>}
      </Panel>
      {includeNew && <Panel title="Undersøgelsens to observationer">
        <ul className="step-list">
          <li className={sawNaturalKeyCollision ? 'step-done' : ''}><span>1</span>En kombination uden MemberID gav en kollision{sawNaturalKeyCollision && <span aria-label="observeret">✓</span>}</li>
          <li className={sawMemberIdStayUnique ? 'step-done' : ''}><span>2</span>En kombination med MemberID forblev unik{sawMemberIdStayUnique && <span aria-label="observeret">✓</span>}</li>
        </ul>
      </Panel>}
      {isComplete && <Feedback kind="success">Du har set forskellen: personoplysninger kan deles af to medlemmer, mens et særskilt MemberID kan garanteres unikt.</Feedback>}
    </div>
  }

  if (scenario === '2') {
    const visual = <div className="reference-board">
      <div className="reference-column"><h3>Medlemmer</h3>{members.map(member => <div key={member.memberId} className="entity-card"><span className="id-tag">ID {member.memberId}</span><strong>{member.name}</strong><small>Medlem</small></div>)}</div>
      <div className="reference-links"><h3>Aktive udlån <Link2 size={14}/></h3>{relations.map(({ loan, member, book }, index) => <div className={`loan-link ${!member ? 'invalid-link' : ''}`} key={index}>
        <span>{loan.memberId ?? '(tom)'}{member && <small>{member.name}</small>}</span><b>→</b><span>{loan.bookId}<small>{book?.title ?? 'Ukendt bog'}</small></span>
        <button aria-label="Fjern udlån" onClick={() => setLoans(current => current.filter((_, rowIndex) => rowIndex !== index))}>×</button>
      </div>)}</div>
      <div className="reference-column"><h3>Fysiske bogeksemplarer</h3>{books.map(book => <div key={book.bookId} className="entity-card"><span className="id-tag">ID {book.bookId}</span><strong>{book.title}</strong><small>{loans.some(loan => loan.bookId === book.bookId) ? 'Udlånt' : 'Ledig'}</small></div>)}</div>
    </div>
    const activeBookAlreadyLoaned = loans.some(loan => loan.bookId === Number(bookId))
    const canAddLoan = memberId !== '' && bookId !== '' && !activeBookAlreadyLoaned
      && membersById.has(Number(memberId)) && books.some(book => book.bookId === Number(bookId))
    const addLoan = () => {
      const newLoan = { memberId: Number(memberId), bookId: Number(bookId) }
      if (!canAddLoan || !bookHasSingleActiveLoan([...loans, newLoan])) return
      setLoans(current => [...current, newLoan])
      setMemberId('')
      setBookId('')
    }
    const correctLoans = loans.length === wanted.length && wanted.every(target => loans.some(loan => rowKey(target) === rowKey(loan)))

    return <div className="exercise-stack">
      <div className="task-row">
        <div>
          <h2>Opret tre udlån ved at forbinde medlem og bogeksemplar.</h2>
          <p className="muted">Start med en tom liste. Vælg én person og ét fysisk eksemplar ad gangen. Hvert eksemplar kan have ét aktivt udlån.</p>
        </div>
        <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
      </div>
      <Panel title="Opret disse forbindelser">
        <ul className="step-list">
          {wanted.map((target, index) => {
            const member = membersById.get(target.memberId!)
            const book = books.find(item => item.bookId === target.bookId)
            const done = loans.some(loan => rowKey(loan) === rowKey(target))
            return <li key={rowKey(target)} className={done ? 'step-done' : ''}><span>{index + 1}</span>{member?.name} → {book?.title}{done && <span aria-label="oprettet">✓</span>}</li>
          })}
        </ul>
      </Panel>
      <Panel title="1. Vælg person og bogeksemplar" icon={<Link2 size={15}/> }>
        <div className="form-row">
          <label>Medlem<select value={memberId} onChange={event => setMemberId(event.target.value)}><option value="">Vælg et medlem</option>{members.map(member => <option key={member.memberId} value={member.memberId}>{member.name} · {member.memberId}</option>)}</select></label>
          <label>Bogeksemplar<select value={bookId} onChange={event => setBookId(event.target.value)}><option value="">Vælg et bogeksemplar</option>{books.map(book => <option key={book.bookId} value={book.bookId}>{book.title} · {book.bookId}</option>)}</select></label>
          <button className="primary-button" onClick={addLoan} disabled={!canAddLoan}>Opret udlånsforbindelse</button>
        </div>
        {memberId && bookId && activeBookAlreadyLoaned && <p className="form-hint">Dette fysiske eksemplar har allerede et aktivt udlån.</p>}
      </Panel>
      <Panel title="2. Se den samme tilstand på tre måder" icon={<Table2 size={15}/> }>
        <p>Forbindelsesoversigten, JSON og tabellerne nedenfor viser alle de samme data.</p>
        <div className="view-tabs">{(['visual', 'json', 'tables'] as const).map(value => <button key={value} className={view === value ? 'active' : ''} onClick={() => setView(value)}>{value === 'visual' ? 'Forbindelser' : value === 'json' ? 'JSON' : 'Tabeller'}</button>)}</div>
        {view === 'visual' ? visual : view === 'json' ? <pre className="code-view">{pretty({ members, books, loans })}</pre> : <div className="triple-tables">
          <div><h3>Members</h3><DataTable headers={['MemberID', 'Name']} rows={members.map(member => [member.memberId, member.name])}/></div>
          <div><h3>Books</h3><DataTable headers={['BookID', 'Title']} rows={books.map(book => [book.bookId, book.title])}/></div>
          <div><h3>Loans</h3><DataTable headers={['MemberID', 'BookID']} rows={loans.map(loan => [loan.memberId, loan.bookId])}/></div>
        </div>}
      </Panel>
      {correctLoans && <Feedback kind="success">De tre udlån fra hovedopgaven er på plads. Gennemfør nu alle opgaver med de samme referencer nedenfor.</Feedback>}
      <ReferenceExtraTasks canComplete={correctLoans} isComplete={isComplete} onComplete={onComplete}/>
    </div>
  }

  if (scenario === '3') {
    const anna = membersById.get(annaMemberId)
    const canChangeToId = Number.isInteger(Number(editId)) && Number(editId) > 0 && !members.some(member => member.memberId === Number(editId))
    const loanRows = loans.map(loan => [loan.bookId, loan.memberId, membersById.get(loan.memberId ?? -1)?.name ?? 'Ukendt medlem', idExists(loan.memberId) ? 'Gyldig reference' : 'Ugyldig reference'])

    const saveAnnaName = () => {
      if (!editName.trim()) return
      setMembers(current => current.map(member => member.memberId === annaMemberId ? { ...member, name: editName.trim() } : member))
      setNameChanged(true)
    }
    const changeAnnaId = () => {
      const newId = Number(editId)
      if (!canChangeToId) return
      setMembers(current => current.map(member => member.memberId === annaMemberId ? { ...member, memberId: newId } : member))
      setStaleMemberId(annaMemberId)
      setAnnaMemberId(newId)
      setIdChanged(true)
      setUpdatedRefs(false)
    }
    const updateLoanRefs = () => {
      if (staleMemberId === null) return
      setLoans(current => current.map(loan => loan.memberId === staleMemberId ? { ...loan, memberId: annaMemberId } : loan))
      setUpdatedRefs(true)
    }

    return <div className="exercise-stack">
      <div className="task-row">
        <div>
          <h2>Prøv først at ændre navn og derefter MemberID.</h2>
          <p className="muted">Et navn beskriver medlemmet. Et udlån gemmer MemberID'et, så du kan se, hvordan de to ændringer påvirker forbindelsen forskelligt.</p>
        </div>
        <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
      </div>
      <Panel title="1. Omdøb Anna">
        <p>Når kun navnet ændres, skal de aktive udlån stadig pege på det samme MemberID.</p>
        <div className="form-row"><label>Nyt navn<input value={editName} onChange={event => setEditName(event.target.value)}/></label><button className="primary-button" onClick={saveAnnaName} disabled={!editName.trim() || editName.trim() === anna?.name}>Gem navn</button></div>
        {nameChanged && <Feedback kind="success">Navnet er ændret. ID {annaMemberId} er det samme, så udlånene kan stadig finde medlemmet.</Feedback>}
      </Panel>
      <Panel title="2. Ændr MemberID, og undersøg udlånene">
        <p>Prøv et nyt ID. De gemte udlån ændrer ikke automatisk deres MemberID-værdi.</p>
        <div className="form-row"><label>Nyt MemberID<input value={editId} onChange={event => setEditId(event.target.value)} disabled={idChanged}/></label><button className="outline-button" onClick={changeAnnaId} disabled={!nameChanged || idChanged || !canChangeToId}>Ændr MemberID</button></div>
        {!nameChanged && <p className="form-hint">Omdøb Anna først, så du kan sammenligne de to ændringer.</p>}
        {idChanged && hasInvalidLoan && <Feedback kind="warning">Anna har nu ID {annaMemberId}, men hendes udlån peger stadig på det gamle ID {staleMemberId}. De gemte forbindelser er blevet ugyldige.</Feedback>}
      </Panel>
      <div className="lower-grid">
        <Panel title="Members — Annas aktuelle oplysninger">
          <DataTable headers={['MemberID', 'Name']} rows={members.map(member => [member.memberId, member.name])}/>
        </Panel>
        <Panel title="Loans — de gemte udlånsreferencer">
          <DataTable headers={['BookID', 'MemberID i udlånet', 'Fundet medlem', 'Status']} rows={loanRows}/>
          {idChanged && hasInvalidLoan && <button className="primary-button" onClick={updateLoanRefs}>Ret udlånene til MemberID {annaMemberId}</button>}
          {updatedRefs && !hasInvalidLoan && <Feedback kind="success">Udlånene peger nu på Annas nye MemberID.</Feedback>}
        </Panel>
      </div>
      <button className="primary-button" disabled={!nameChanged || !idChanged || !updatedRefs || hasInvalidLoan} onClick={onComplete}>Afslut undersøgelsen</button>
      {isComplete && <Feedback kind="success">Navneændringen bevarede forbindelsen. ID-ændringen krævede, at de gemte udlån blev opdateret.</Feedback>}
    </div>
  }

  return <div className="exercise-stack">
    <div className="task-row">
      <div>
        <h2>Sletning afhænger af, hvad forbindelserne betyder.</h2>
        <p className="muted">Vælg den handling, der opfylder kravet i hver situation, og se konsekvensen i tabellerne.</p>
      </div>
      <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
    </div>
    <Panel title="Bibliotek · Anna beder om at få sit medlemskab slettet">
      <p>Anna flytter og ønsker sin medlemsprofil slettet, men hun har stadig to bøger ude. Bibliotekets regel er, at det skal kunne se, hvem der har lånt hver bog, indtil den er afleveret. Vælg, hvad der skal ske med hendes medlemsprofil og udlån.</p>
      <div className="choice-row vertical-choice">{[['delete-only', 'Slet kun medlemmet'], ['delete-all', 'Slet medlem og udlån'], ['null', 'Slet medlem og fjern referencer'], ['reject', 'Afvis sletning']].map(([value, label]) => <label className="radio-card" key={value}>
        <input type="radio" name="delete" checked={deleteStrategy === value} onChange={() => { setDeleteStrategy(value); setDeleteChecked(false) }}/><span>{label}</span>
      </label>)}</div>
      <button className="primary-button" onClick={() => setDeleteChecked(true)} disabled={!deleteStrategy}>Afprøv bibliotekets strategi</button>
      {deleteChecked && <Feedback kind={deleteStrategy === 'reject' ? 'success' : 'warning'}>{deleteStrategy === 'delete-only' ? 'Anna fjernes, men udlånene peger på et ID, der ikke findes.' : deleteStrategy === 'delete-all' ? 'Udlånene slettes også. Biblioteket mister oplysninger om bøger, der stadig er ude.' : deleteStrategy === 'null' ? 'Udlånene bevares, men det er ukendt, hvem der har bøgerne.' : 'Sletningen afvises. Medlem og udlån bevares, indtil bøgerne er afleveret.'}</Feedback>}
      {deleteChecked && <LibraryDeletionPreview strategy={deleteStrategy}/>}
    </Panel>
    <Panel title="Webshop · en kunde beder om at få sin forladte kurv slettet">
      <p>Kunden har forladt sin indkøbskurv og ønsker den slettet. Kurvens varelinjer har ingen selvstændig betydning uden kurven, men produkterne skal stadig findes i webshoppen.</p>
      <CartDeletionPreview strategy={cartChecked ? cartStrategy : ''}/>
      <div className="choice-row vertical-choice">{[['delete-items', 'Slet kurven og dens varelinjer'], ['delete-only', 'Slet kun kurven'], ['null', 'Behold varelinjer uden kurv'], ['reject', 'Afvis sletning']].map(([value, label]) => <label className="radio-card" key={value}>
        <input type="radio" name="cart" checked={cartStrategy === value} onChange={() => { setCartStrategy(value); setCartChecked(false) }}/><span>{label}</span>
      </label>)}</div>
      <button className="outline-button" onClick={() => setCartChecked(true)} disabled={!cartStrategy}>Afprøv indkøbskurvens strategi</button>
      {cartChecked && <Feedback kind={cartStrategy === 'delete-items' ? 'success' : 'warning'}>{cartStrategy === 'delete-items' ? 'Kurven og dens varelinjer slettes. Produkterne bevares.' : 'Denne strategi efterlader forældreløse varelinjer eller en kurv uden den ønskede oprydning.'}</Feedback>}
    </Panel>
    <button className="primary-button" disabled={!deleteChecked || !cartChecked || deleteStrategy !== 'reject' || cartStrategy !== 'delete-items'} onClick={onComplete}>Bekræft de to strategier</button>
    {isComplete && <Feedback kind="success">Den rigtige strategi afhænger af dataenes betydning: afvis sletning i biblioteket, og slet kurvens varelinjer sammen med kurven.</Feedback>}
  </div>
}
