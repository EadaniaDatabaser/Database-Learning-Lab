import { useEffect, useState } from 'react'
import { DataTable, Feedback, Panel } from '../../../../components/Panel'

const members = [{ memberId: 501, name: 'Noah' }, { memberId: 502, name: 'Sofia' }]
const books = [{ bookId: 601, title: 'Neuromancer' }, { bookId: 602, title: 'Snow Crash' }]
const target = [{ memberId: 501, bookId: 602 }, { memberId: 502, bookId: 601 }]
const rowKey = (loan: { memberId: number; bookId: number }) => `${loan.memberId}:${loan.bookId}`

export function ReferenceExtraTasks({ canComplete, isComplete, onComplete }: { canComplete: boolean; isComplete: boolean; onComplete: () => void }) {
  const [memberId, setMemberId] = useState('')
  const [bookId, setBookId] = useState('')
  const [manualLoans, setManualLoans] = useState<{ memberId: number; bookId: number }[]>([])
  const [manualResult, setManualResult] = useState<'created' | 'invalid' | 'already-loaned' | null>(null)
  const [sawInvalidManualId, setSawInvalidManualId] = useState(false)
  const [challengeMember, setChallengeMember] = useState('')
  const [challengeBook, setChallengeBook] = useState('')
  const [challengeLoans, setChallengeLoans] = useState<{ memberId: number; bookId: number }[]>([])
  const [returnLoans, setReturnLoans] = useState(target)

  const addManual = () => {
    const member = Number(memberId)
    const book = Number(bookId)
    const memberExists = members.some(item => item.memberId === member)
    const bookExists = books.some(item => item.bookId === book)
    if (!memberExists || !bookExists) {
      setManualResult('invalid')
      setSawInvalidManualId(true)
      return
    }
    if (manualLoans.some(loan => loan.bookId === book)) {
      setManualResult('already-loaned')
      return
    }
    setManualLoans(current => [...current, { memberId: member, bookId: book }])
    setManualResult('created')
  }

  const addChallenge = () => {
    const loan = { memberId: Number(challengeMember), bookId: Number(challengeBook) }
    setChallengeLoans(current => current.some(existing => rowKey(existing) === rowKey(loan)) ? current : [...current, loan])
  }

  const expectedLoansCreated = target.every(expected => challengeLoans.some(actual => rowKey(actual) === rowKey(expected)))
    && challengeLoans.length === target.length
  const returnedLoan = { memberId: 501, bookId: 602 }
  const returnRegistered = !returnLoans.some(loan => rowKey(loan) === rowKey(returnedLoan))
  const manualTaskComplete = manualLoans.length > 0 && sawInvalidManualId
  const allTasksComplete = canComplete && manualTaskComplete && expectedLoansCreated && returnRegistered
  const [completionSent, setCompletionSent] = useState(false)

  useEffect(() => {
    if (allTasksComplete && !completionSent) {
      setCompletionSent(true)
      onComplete()
    }
  }, [allTasksComplete, completionSent, onComplete])

  return <div className="exercise-stack extra-tasks">
    <div className="section-heading"><div><h2>Flere opgaver med de samme referencer</h2><p>Gennemfør alle tre opgaver for at afslutte scenariet.</p></div><span className="completion-pill">Del af scenariet</span></div>

    <Panel title="B · Opret et udlån med ID'er">
      <p>Et udlån forbinder ét medlem med ét fysisk bogeksemplar. Slå ID'erne op i tabellerne, og indtast dem her. Begge ID'er skal findes.</p>
      <div className="triple-tables">
        <div><h3>Members</h3><DataTable headers={['MemberID', 'Name']} rows={members.map(member => [member.memberId, member.name])}/></div>
        <div><h3>Books</h3><DataTable headers={['BookID', 'Title']} rows={books.map(book => [book.bookId, book.title])}/></div>
      </div>
      <div className="form-row">
        <label>MemberID<input inputMode="numeric" value={memberId} onChange={event => { setMemberId(event.target.value); setManualResult(null) }} placeholder="Fx 501"/></label>
        <label>BookID<input inputMode="numeric" value={bookId} onChange={event => { setBookId(event.target.value); setManualResult(null) }} placeholder="Fx 602"/></label>
        <button className="primary-button" onClick={addManual} disabled={!memberId || !bookId}>Opret udlånsforbindelse</button>
      </div>
      {manualResult === 'created' && <Feedback kind="success">Forbindelsen er oprettet. Tabellen viser både ID'erne og de tilhørende navne.</Feedback>}
      {manualResult === 'invalid' && <Feedback kind="warning">Der blev ikke oprettet et udlån. MemberID {memberId} eller BookID {bookId} findes ikke i tabellerne ovenfor.</Feedback>}
      {manualResult === 'already-loaned' && <Feedback kind="warning">Dette fysiske bogeksemplar har allerede et aktivt udlån. Vælg et andet BookID.</Feedback>}
      <p className="hint-text">Opgaven er gennemført, når du både har oprettet et gyldigt udlån og set, at et ukendt ID bliver afvist.</p>
      <DataTable caption="Oprettede udlån" headers={['MemberID', 'BookID', 'Member', 'Book']} rows={manualLoans.map(loan => [loan.memberId, loan.bookId, members.find(member => member.memberId === loan.memberId)?.name ?? 'Ukendt medlem', books.find(book => book.bookId === loan.bookId)?.title ?? 'Ukendt bog'])}/>
    </Panel>

    <Panel title="C · Genskab forbindelserne fra JSON">
      <p>JSON beskriver to aktive udlån. Opret de samme forbindelser i arbejdsområdet ved at vælge medlem og bogeksemplar.</p>
      <pre className="code-view">{JSON.stringify({ members, books, loans: target }, null, 2)}</pre>
      <div className="form-row">
        <label>Medlem<select value={challengeMember} onChange={event => setChallengeMember(event.target.value)}><option value="">Vælg medlem</option>{members.map(member => <option key={member.memberId} value={member.memberId}>{member.name} · {member.memberId}</option>)}</select></label>
        <label>Bogeksemplar<select value={challengeBook} onChange={event => setChallengeBook(event.target.value)}><option value="">Vælg bog</option>{books.map(book => <option key={book.bookId} value={book.bookId}>{book.title} · {book.bookId}</option>)}</select></label>
        <button className="primary-button" onClick={addChallenge} disabled={!challengeMember || !challengeBook}>Opret forbindelse</button>
      </div>
      <DataTable caption="Arbejdsområdets Loans" headers={['MemberID', 'BookID']} rows={challengeLoans.map(loan => [loan.memberId, loan.bookId])}/>
      {expectedLoansCreated && <Feedback kind="success">Arbejdsområdets udlån svarer til JSON-dataene.</Feedback>}
      <button className="outline-button" onClick={() => { setChallengeLoans([]); setChallengeMember(''); setChallengeBook('') }}>Nulstil arbejdsområde</button>
    </Panel>

    <Panel title="D · Noah afleverer Snow Crash">
      <p>Noah (MemberID 501) afleverer Snow Crash (BookID 602). Registrér afleveringen ved at fjerne rækken fra Loans. Noah og bogeksemplaret skal stadig findes bagefter.</p>
      <div className="triple-tables">
        <div><h3>Members</h3><DataTable headers={['MemberID', 'Name']} rows={members.map(member => [member.memberId, member.name])}/></div>
        <div><h3>Books</h3><DataTable headers={['BookID', 'Title']} rows={books.map(book => [book.bookId, book.title])}/></div>
        <div><h3>Loans</h3><DataTable headers={['MemberID', 'BookID']} rows={returnLoans.map(loan => [loan.memberId, loan.bookId])}/></div>
      </div>
      <button className="outline-button" onClick={() => setReturnLoans(current => current.filter(loan => rowKey(loan) !== rowKey(returnedLoan)))} disabled={returnRegistered}>Registrér aflevering</button>
      {returnRegistered && <Feedback kind="success">Rækken med MemberID 501 og BookID 602 er fjernet fra Loans. Noah og Snow Crash findes stadig i deres tabeller.</Feedback>}
    </Panel>
    <Panel title="Status for scenariet">
      <ul className="step-list">
        <li className={manualTaskComplete ? 'step-done' : ''}><span>1</span>Opret gyldigt udlån, og prøv et ukendt ID</li>
        <li className={expectedLoansCreated ? 'step-done' : ''}><span>2</span>Genskab forbindelserne fra JSON</li>
        <li className={returnRegistered ? 'step-done' : ''}><span>3</span>Registrér afleveringen</li>
        <li className={canComplete ? 'step-done' : ''}><span>4</span>Opret de tre udlån i hovedopgaven</li>
      </ul>
      {isComplete && <Feedback kind="success">Alle opgaver i scenariet er gennemført.</Feedback>}
    </Panel>
  </div>
}
