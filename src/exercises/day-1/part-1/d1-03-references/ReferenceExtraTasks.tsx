import { useState } from 'react'
import { DataTable, Feedback, Panel } from '../../../../components/Panel'

const members = [{ memberId: 501, name: 'Noah' }, { memberId: 502, name: 'Sofia' }]
const books = [{ bookId: 601, title: 'Neuromancer' }, { bookId: 602, title: 'Snow Crash' }]
const target = [{ memberId: 501, bookId: 602 }, { memberId: 502, bookId: 601 }]
const key = (loan: { memberId: number; bookId: number }) => `${loan.memberId}:${loan.bookId}`

export function ReferenceExtraTasks() {
  const [memberId, setMemberId] = useState('501')
  const [bookId, setBookId] = useState('601')
  const [manualLoans, setManualLoans] = useState<{ memberId: number; bookId: number }[]>([])
  const [challengeMember, setChallengeMember] = useState('501')
  const [challengeBook, setChallengeBook] = useState('601')
  const [challengeLoans, setChallengeLoans] = useState<{ memberId: number; bookId: number }[]>([])
  const [returned, setReturned] = useState(false)
  const addManual = () => {
    const member = Number(memberId), book = Number(bookId)
    if (!members.some(m => m.memberId === member) || !books.some(b => b.bookId === book)) return
    setManualLoans(rows => rows.some(x => x.bookId === book) ? rows : [...rows, { memberId: member, bookId: book }])
  }
  const addChallenge = () => {
    const loan = { memberId: Number(challengeMember), bookId: Number(challengeBook) }
    setChallengeLoans(rows => rows.some(x => key(x) === key(loan)) ? rows : [...rows, loan])
  }
  const complete = target.every(x => challengeLoans.some(y => key(x) === key(y))) && challengeLoans.length === target.length
  return <div className="exercise-stack extra-tasks">
    <div className="section-heading"><div><h2>Ekstra træning med ID-referencer</h2><p>Tre små opgaver, der kan prøves i vilkårlig rækkefølge.</p></div><span className="completion-pill">Frivilligt</span></div>
    <Panel title="B · Indtast ID'er"><p>Indtast et MemberID og et BookID. Hvad sker der, hvis et ID ikke findes?</p><div className="form-row"><label>MemberID<input value={memberId} onChange={e => setMemberId(e.target.value)} /></label><label>BookID<input value={bookId} onChange={e => setBookId(e.target.value)} /></label><button className="primary-button" onClick={addManual}>Opret udlånsregistrering</button></div><DataTable headers={['MemberID','BookID','Member','Book']} rows={manualLoans.map(x => [x.memberId,x.bookId,members.find(m=>m.memberId===x.memberId)?.name??'Ukendt',books.find(b=>b.bookId===x.bookId)?.title??'Ukendt'])} />{(memberId !== '501' && memberId !== '502' || bookId !== '601' && bookId !== '602') && <Feedback kind="warning">Et ID, der ikke findes, kan ikke forbindes til et medlem eller bogeksemplar.</Feedback>}</Panel>
    <Panel title="C · Fortolk JSON"><p>Genskab forbindelserne i arbejdsområdet ud fra JSON-dataene.</p><pre className="code-view">{JSON.stringify({ members, books, loans: target }, null, 2)}</pre><div className="form-row"><label>Medlem<select value={challengeMember} onChange={e=>setChallengeMember(e.target.value)}>{members.map(m=><option key={m.memberId} value={m.memberId}>{m.name} · {m.memberId}</option>)}</select></label><label>Bog<select value={challengeBook} onChange={e=>setChallengeBook(e.target.value)}>{books.map(b=><option key={b.bookId} value={b.bookId}>{b.title} · {b.bookId}</option>)}</select></label><button className="primary-button" onClick={addChallenge}>Opret forbindelse</button></div><DataTable headers={['MemberID','BookID']} rows={challengeLoans.map(x=>[x.memberId,x.bookId])}/>{complete&&<Feedback kind="success">Arbejdsområdets forbindelser svarer til JSON-dataene.</Feedback>}<button className="outline-button" onClick={()=>setChallengeLoans([])}>Nulstil arbejdsområde</button></Panel>
    <Panel title="D · Aflevering"><p>Peter afleverer Dune. Fjern udlånsforbindelsen, men behold både medlem og bogeksemplar.</p><DataTable headers={['MemberID','BookID','Status']} rows={returned?[[101,202,'Afleveret']]:[[101,202,'Aktivt udlån']]}/><button className="outline-button" onClick={()=>setReturned(true)}>Registrér aflevering</button>{returned&&<Feedback kind="success">Udlånet er fjernet. Medlemmet og bogeksemplaret er stadig registreret.</Feedback>}</Panel>
  </div>
}
