import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { DataTable, Feedback, Panel } from '../../../../components/Panel'
import {
  areAllPairsCorrect,
  areRequiredCardsCorrect,
  isCorrectCategoryChoice,
  isExactSelection,
  type RedundancyCategory,
} from './logic'

type ConflictSet = {
  title: string
  rule: string
  headers: string[]
  rows: (string | number)[][]
  answer: string[]
  explanation: string
  hint: string
}

const conflictSets: ConflictSet[] = [
  {
    title: 'Webshop · Producenter',
    rule: 'Hver producent har præcis ét registreret hjemland.',
    headers: ['ProductID', 'ProductName', 'Manufacturer', 'Country'],
    rows: [[101, 'G915', 'Logitech', 'Schweiz'], [102, 'G502', 'Logitech', 'Schweiz'], [103, 'MX Master', 'Logitech', 'USA'], [104, 'DeathAdder', 'Razer', 'USA'], [105, 'BlackWidow', 'Razer', 'USA'], [106, 'K70', 'Corsair', 'USA'], [107, 'K100', 'Corsair', 'Tyskland']],
    answer: ['101', '102', '103', '106', '107'],
    explanation: 'Godt set. Logitech og Corsair har hver fået registreret flere forskellige hjemlande. Razer har samme hjemland på begge produkter.',
    hint: 'Sammenlign alle produkterne fra hver producent med reglen. Markér alle rækker, der indgår i et brud på reglen — og ingen andre.',
  },
  {
    title: 'Spilbutik · Udviklere',
    rule: 'Hver udvikler har ét registreret oprindelsesland.',
    headers: ['GameID', 'Title', 'Studio', 'Country'],
    rows: [[11, 'Skybound', 'Northstar', 'Canada'], [12, 'Deep Space', 'Northstar', 'USA'], [13, 'Red Valley', 'Ember Works', 'Sverige'], [14, 'Ashes', 'Ember Works', 'Sverige'], [15, 'Meadow', 'Tiny Oak', 'Danmark']],
    answer: ['11', '12'],
    explanation: 'Godt set. Northstar har to forskellige registrerede oprindelseslande. De andre udviklere har kun én værdi hver.',
    hint: 'Se på rækkerne for samme udvikler. Er der en udvikler, som har fået registreret mere end ét land?',
  },
  {
    title: 'Bibliotek · Filialer',
    rule: 'Hver filial har præcis én registreret adresse.',
    headers: ['BranchID', 'Branch', 'Address'],
    rows: [[1, 'Nord', 'Nørregade 8'], [2, 'Syd', 'Parkvej 3'], [3, 'Øst', 'Nørregade 8']],
    answer: [],
    explanation: 'Godt set. Der er ingen konflikt: de to filialer med samme adresse er forskellige filialer. Reglen siger, at hver filial skal have én adresse.',
    hint: 'Sammenlign filialerne ud fra deres ID. At to forskellige filialer har samme adresse bryder ikke reglen om én adresse pr. filial.',
  },
]

type ClassificationCard = {
  title: string
  rule: string
  headers: string[]
  rows: (string | number)[][]
  answer: RedundancyCategory
  explanation: string
}

const cards: ClassificationCard[] = [
  { title: 'Samme alder', rule: 'Anna, Peter og Lise er forskellige ansatte.', headers: ['Employee', 'Age'], rows: [['Anna', 25], ['Peter', 25], ['Lise', 25]], answer: 0, explanation: 'Alder beskriver tre forskellige personer. Ens værdier betyder ikke, at den samme information er gentaget.' },
  { title: 'Producentoplysninger', rule: 'Logitech har ét registreret hjemland.', headers: ['Product', 'Manufacturer', 'Country'], rows: [['Mouse', 'Logitech', 'Schweiz'], ['Keyboard', 'Logitech', 'Schweiz']], answer: 1, explanation: 'Den samme oplysning om producentens hjemland gemmes flere gange, og kopierne er ens.' },
  { title: 'Modstridende producentoplysninger', rule: 'Logitech har ét registreret hjemland.', headers: ['Product', 'Manufacturer', 'Country'], rows: [['Mouse', 'Logitech', 'Schweiz'], ['Keyboard', 'Logitech', 'USA']], answer: 2, explanation: 'Den samme oplysning om producentens hjemland er gentaget med to forskellige værdier.' },
  { title: 'Forskellige producenter', rule: 'Hver producent kan have sit eget hjemland.', headers: ['Manufacturer', 'Country'], rows: [['Razer', 'USA'], ['Corsair', 'USA']], answer: 0, explanation: 'Oplysningerne handler om forskellige producenter. Det samme land gør dem ikke til gentagne oplysninger.' },
  { title: 'PurchasePrice', rule: 'PurchasePrice er prisen kunden betalte ved den konkrete handel.', headers: ['OrderID', 'ProductID', 'PurchasePrice'], rows: [[101, 42, 899], [102, 42, 1099]], answer: 0, explanation: 'Prisen hører til hver handel. Det samme produkt kan være købt til forskellige priser.' },
  { title: 'Gentagne købspriser', rule: 'PurchasePrice er prisen i den konkrete handel.', headers: ['OrderID', 'ProductID', 'PurchasePrice'], rows: [[201, 42, 899], [202, 42, 899]], answer: 0, explanation: 'Ens priser ved to handler er ikke gentaget information: hver pris beskriver en selvstændig handel.' },
  { title: 'To personer med samme navn', rule: 'Hver række beskriver en separat person.', headers: ['PersonID', 'Name'], rows: [[7, 'Alex Lee'], [8, 'Alex Lee']], answer: 0, explanation: 'Navnet er ens, men de to rækker beskriver forskellige personer.' },
  { title: 'Afdelingsadresse', rule: 'En afdeling har én gældende adresse.', headers: ['Department', 'Address'], rows: [['Support', 'Havnevej 2'], ['Support', 'Havnevej 9']], answer: 2, explanation: 'Den samme afdelings adresse er gentaget med to modstridende værdier.' },
]

type MeaningExample = {
  title: string
  meaning: string
  headers: string[]
  rows: (string | number)[][]
  answer: RedundancyCategory
  explanation: string
}

type MeaningPair = {
  title: string
  examples: [MeaningExample, MeaningExample]
}

const meaningPairs: MeaningPair[] = [
  {
    title: 'Priser',
    examples: [
      { title: 'CurrentPrice', meaning: 'Produktets ene aktuelle salgspris.', headers: ['OrderID', 'ProductID', 'CurrentPrice'], rows: [[101, 42, 899], [102, 42, 1099]], answer: 2, explanation: 'Systemet siger, at produktet har én aktuel pris. De to forskellige værdier er modstridende kopier af den aktuelle pris.' },
      { title: 'PurchasePrice', meaning: 'Prisen kunden betalte ved den enkelte handel.', headers: ['OrderID', 'ProductID', 'PurchasePrice'], rows: [[101, 42, 899], [102, 42, 1099]], answer: 0, explanation: 'Hver pris beskriver en selvstændig handel. Produktet kan være købt til forskellige priser på forskellige tidspunkter.' },
    ],
  },
  {
    title: 'Adresser',
    examples: [
      { title: 'CurrentAddress', meaning: 'Personens ene nuværende adresse.', headers: ['PersonID', 'CurrentAddress'], rows: [[12, 'Birkevej 4'], [12, 'Skovvej 9']], answer: 2, explanation: 'Personen har én nuværende adresse ifølge reglen. De to forskellige værdier modsiger hinanden.' },
      { title: 'AddressAtDelivery', meaning: 'Adressen, der gjaldt for den enkelte levering.', headers: ['DeliveryID', 'PersonID', 'AddressAtDelivery'], rows: [[81, 12, 'Birkevej 4'], [94, 12, 'Skovvej 9']], answer: 0, explanation: 'Leveringerne skete på forskellige tidspunkter. Adressen kan derfor godt være forskellig fra levering til levering.' },
    ],
  },
  {
    title: 'Spillerniveauer',
    examples: [
      { title: 'CurrentLevel', meaning: 'Spillerens ene aktuelle level lige nu.', headers: ['PlayerID', 'CurrentLevel'], rows: [[5, 14], [5, 15]], answer: 2, explanation: 'Spilleren kan kun have ét aktuelt level på samme tidspunkt. De to værdier er modstridende.' },
      { title: 'LevelAtMatchStart', meaning: 'Spillerens level ved starten af den enkelte kamp.', headers: ['MatchID', 'PlayerID', 'LevelAtMatchStart'], rows: [[100, 5, 14], [104, 5, 15]], answer: 0, explanation: 'Værdierne beskriver spilleren ved starten af to forskellige kampe. Level kan have ændret sig imellem dem.' },
    ],
  },
]

const labels = ['Ingen redundant information', 'Redundant, men konsistent', 'Redundant og inkonsistent']
const REQUIRED_CARD_COUNT = cards.length

export function Redundancy({ scenario, isComplete, onComplete, onReset }: { scenario: string; isComplete: boolean; onComplete: () => void; onReset: () => void }) {
  const [setIndex, setSetIndex] = useState(0)
  const [selections, setSelections] = useState<Record<number, string[]>>({})
  const [checkedSets, setCheckedSets] = useState<Record<number, boolean>>({})
  const [correctSets, setCorrectSets] = useState<Record<number, boolean>>({})
  const [cardIndex, setCardIndex] = useState(0)
  const [cardChoices, setCardChoices] = useState<Record<number, RedundancyCategory>>({})
  const [checkedCards, setCheckedCards] = useState<Record<number, boolean>>({})
  const [correctCards, setCorrectCards] = useState<Record<number, boolean>>({})
  const [pairIndex, setPairIndex] = useState(0)
  const [pairChoices, setPairChoices] = useState<Record<number, Record<number, RedundancyCategory>>>({})
  const [checkedPairs, setCheckedPairs] = useState<Record<number, boolean>>({})
  const [correctPairs, setCorrectPairs] = useState<Record<number, boolean>>({})

  const reset = () => {
    setSetIndex(0)
    setSelections({})
    setCheckedSets({})
    setCorrectSets({})
    setCardIndex(0)
    setCardChoices({})
    setCheckedCards({})
    setCorrectCards({})
    setPairIndex(0)
    setPairChoices({})
    setCheckedPairs({})
    setCorrectPairs({})
    onReset()
  }

  if (scenario === '1') {
    const dataSet = conflictSets[setIndex]
    const selected = selections[setIndex] ?? []
    const matches = isExactSelection(selected, dataSet.answer)
    const checked = checkedSets[setIndex] === true
    const correct = correctSets[setIndex] === true

    const toggleRow = (id: string) => {
      const next = selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id]
      setSelections(current => ({ ...current, [setIndex]: next }))
      setCheckedSets(current => ({ ...current, [setIndex]: false }))
      setCorrectSets(current => ({ ...current, [setIndex]: false }))
    }

    const checkRows = () => {
      setCheckedSets(current => ({ ...current, [setIndex]: true }))
      setCorrectSets(current => ({ ...current, [setIndex]: matches }))
      const nextCorrect = { ...correctSets, [setIndex]: matches }
      if (conflictSets.every((_, index) => nextCorrect[index])) onComplete()
    }

    return <div className="exercise-stack">
      <div className="task-row">
        <div>
          <h2>Markér alle registreringer, hvor reglen bliver brudt.</h2>
          <p className="muted">Datasæt {setIndex + 1} af {conflictSets.length} · {dataSet.title} · Regel: {dataSet.rule}</p>
          <p className="muted">Vurder hver producent eller filial samlet. Hvis en producent har modstridende lande på tværs af flere produkter, skal alle dens produktregistreringer markeres — også dem, der gentager samme land.</p>
        </div>
        <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
      </div>
      <Panel title="Datasæt">
        <div className="table-scroll"><table><thead><tr><th scope="col">Markér</th>{dataSet.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>
          {dataSet.rows.map(row => {
            const id = String(row[0])
            return <tr key={id}><td><input type="checkbox" aria-label={`Markér registrering ${id}`} checked={selected.includes(id)} onChange={() => toggleRow(id)}/></td>{row.map((value, cellIndex) => <td key={cellIndex}>{value}</td>)}</tr>
          })}
        </tbody></table></div>
      </Panel>
      <div className="inline-actions">
        <button className="outline-button" disabled={setIndex === 0} onClick={() => setSetIndex(index => Math.max(0, index - 1))}>Forrige datasæt</button>
        <button className="primary-button" onClick={checkRows}>Kontrollér markering</button>
        <button className="outline-button" disabled={setIndex === conflictSets.length - 1} onClick={() => setSetIndex(index => Math.min(conflictSets.length - 1, index + 1))}>Næste datasæt</button>
        <span className="muted">Korrekt vurderet: {Object.values(correctSets).filter(Boolean).length}/{conflictSets.length}</span>
      </div>
      {checked && (correct
        ? <Feedback kind="success">{dataSet.explanation}</Feedback>
        : <Feedback kind="warning">Markeringen passer ikke helt endnu. {dataSet.hint}</Feedback>)}
      {isComplete && <Feedback kind="success">Du har vurderet alle tre datasæt korrekt. Læg mærke til, at gentagelse alene ikke afgør, om der er en konflikt.</Feedback>}
    </div>
  }

  if (scenario === '2') {
    const card = cards[cardIndex]
    const choice = cardChoices[cardIndex]
    const checked = checkedCards[cardIndex] === true
    const correct = correctCards[cardIndex] === true

    const chooseCategory = (category: RedundancyCategory) => {
      setCardChoices(current => ({ ...current, [cardIndex]: category }))
      setCheckedCards(current => ({ ...current, [cardIndex]: false }))
      setCorrectCards(current => ({ ...current, [cardIndex]: false }))
    }

    const checkCard = () => {
      if (choice === undefined) return
      const isCorrect = isCorrectCategoryChoice(choice, card.answer)
      const nextCorrect = { ...correctCards, [cardIndex]: isCorrect }
      setCheckedCards(current => ({ ...current, [cardIndex]: true }))
      setCorrectCards(nextCorrect)
      if (areRequiredCardsCorrect(nextCorrect, REQUIRED_CARD_COUNT)) onComplete()
    }

    return <div className="exercise-stack">
      <div className="task-row">
        <div>
          <h2>Vurdér, om de samme oplysninger gentages.</h2>
          <p className="muted">Kort {cardIndex + 1} af {cards.length} · Alle kort er en del af opgaven.</p>
          <p className="muted">Læs først reglen og spørg: handler rækkerne om samme objekt eller hændelse?</p>
        </div>
        <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
      </div>
      <div className="classification-layout">
        <Panel title={card.title} className="dataset-card">
          <p className="rule-text">{card.rule}</p>
          <DataTable headers={card.headers} rows={card.rows.map(row => row.map(String))}/>
        </Panel>
        <Panel title="Vælg en vurdering">
          <div className="category-list">
            {labels.map((label, index) => <button key={label} className={`category-option ${choice === index ? 'chosen' : ''}`} onClick={() => chooseCategory(index as RedundancyCategory)} aria-pressed={choice === index}>
              <span className="radio-dot"/>{label}
            </button>)}
          </div>
          <button className="primary-button" onClick={checkCard} disabled={choice === undefined}>Kontrollér svar</button>
        </Panel>
      </div>
      {checked && (correct
        ? <Feedback kind="success">{card.explanation}</Feedback>
        : <Feedback kind="warning">Prøv igen. Sammenlign, hvad hver række beskriver, med den regel der står på kortet. Ens værdier alene afgør ikke svaret.</Feedback>)}
      <div className="inline-actions">
        <button className="outline-button" disabled={cardIndex === 0} onClick={() => setCardIndex(index => Math.max(0, index - 1))}>Forrige kort</button>
        <button className="outline-button" disabled={cardIndex === cards.length - 1} onClick={() => setCardIndex(index => Math.min(cards.length - 1, index + 1))}>Næste kort</button>
        <span className="muted">Korrekte kort: {Array.from({ length: REQUIRED_CARD_COUNT }, (_, index) => correctCards[index] === true).filter(Boolean).length}/{REQUIRED_CARD_COUNT}</span>
      </div>
      {isComplete && <Feedback kind="success">Alle otte klassifikationskort er gennemført.</Feedback>}
    </div>
  }

  const pair = meaningPairs[pairIndex]
  const choices = pairChoices[pairIndex] ?? {}
  const checked = checkedPairs[pairIndex] === true
  const correct = correctPairs[pairIndex] === true

  const choosePairCategory = (exampleIndex: number, category: RedundancyCategory) => {
    setPairChoices(current => ({ ...current, [pairIndex]: { ...current[pairIndex], [exampleIndex]: category } }))
    setCheckedPairs(current => ({ ...current, [pairIndex]: false }))
    setCorrectPairs(current => ({ ...current, [pairIndex]: false }))
  }

  const checkPair = () => {
    const hasBothChoices = pair.examples.every((_, index) => choices[index] !== undefined)
    if (!hasBothChoices) return
    const isCorrect = pair.examples.every((example, index) => isCorrectCategoryChoice(choices[index], example.answer))
    const nextCorrect = { ...correctPairs, [pairIndex]: isCorrect }
    setCheckedPairs(current => ({ ...current, [pairIndex]: true }))
    setCorrectPairs(nextCorrect)
    if (areAllPairsCorrect(nextCorrect, meaningPairs.length)) onComplete()
  }

  return <div className="exercise-stack">
    <div className="task-row">
      <div>
        <h2>Sammenlign oplysninger, der beskriver noget forskelligt.</h2>
        <p className="muted">Sammenligning {pairIndex + 1} af {meaningPairs.length} · {pair.title}</p>
        <p className="muted">Klassificér begge datasæt. Den ene type beskriver én aktuel værdi; den anden beskriver værdien ved en bestemt hændelse.</p>
      </div>
      <button className="outline-button" onClick={reset}><RotateCcw size={14}/> Nulstil scenarie</button>
    </div>
    <div className="lower-grid">
      {pair.examples.map((example, index) => {
        const choice = choices[index]
        return <Panel key={example.title} title={example.title} className="dataset-card">
          <p className="rule-text">{example.meaning}</p>
          <DataTable headers={example.headers} rows={example.rows.map(row => row.map(String))}/>
          <p className="muted">Vælg en vurdering:</p>
          <div className="category-list">
            {labels.map((label, categoryIndex) => <button key={label} className={`category-option ${choice === categoryIndex ? 'chosen' : ''}`} onClick={() => choosePairCategory(index, categoryIndex as RedundancyCategory)} aria-pressed={choice === categoryIndex}>
              <span className="radio-dot"/>{label}
            </button>)}
          </div>
        </Panel>
      })}
    </div>
    <div className="inline-actions">
      <button className="outline-button" disabled={pairIndex === 0} onClick={() => setPairIndex(index => Math.max(0, index - 1))}>Forrige sammenligning</button>
      <button className="primary-button" onClick={checkPair} disabled={pair.examples.some((_, index) => choices[index] === undefined)}>Kontrollér begge svar</button>
      <button className="outline-button" disabled={pairIndex === meaningPairs.length - 1} onClick={() => setPairIndex(index => Math.min(meaningPairs.length - 1, index + 1))}>Næste sammenligning</button>
      <span className="muted">Korrekt vurderet: {Object.values(correctPairs).filter(Boolean).length}/{meaningPairs.length}</span>
    </div>
    {checked && (correct
      ? <div className="exercise-stack">{pair.examples.map(example => <Feedback key={example.title} kind="success">{example.explanation}</Feedback>)}</div>
      : <Feedback kind="warning">Ikke helt endnu. Se på, om feltet beskriver én værdi lige nu, eller om hver række knytter værdien til sin egen handel, levering eller kamp.</Feedback>)}
    {isComplete && <Feedback kind="success">Du har gennemført alle tre sammenligninger. Aktuelle oplysninger og oplysninger om historiske hændelser følger forskellige regler.</Feedback>}
  </div>
}
