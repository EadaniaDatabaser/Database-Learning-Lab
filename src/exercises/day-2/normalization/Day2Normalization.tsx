import { useState } from 'react'
import { Check } from 'lucide-react'
import { DataTable, Feedback, Panel } from '../../../components/Panel'
import type { LogicalModel, RelationalTable } from '../relational-model/model'
import { chooseDesign } from '../relational-model/model'
import type { Dispatch, SetStateAction } from 'react'

type Props = {
  scenario: string
  isComplete: boolean
  onComplete: () => void
  model: LogicalModel
  setModel: Dispatch<SetStateAction<LogicalModel>>
}

type Choice = { id: string; label: string }
type NormalizationStep = {
  id: string
  form: string
  title: string
  rule: string
  prompt: string
  tables: string[]
  choices: Choice[]
  correct: string
  explanation: string
}

const steps: NormalizationStep[] = [
  {
    id: '1nf',
    form: 'FØRSTE NORMALFORM · 1NF',
    title: 'Genre og telefonnumre har atomare værdier',
    rule: 'Hver celle indeholder én atomar værdi. Lister og gentagne kolonner som Genre1, Genre2 og Genre3 hører ikke hjemme i samme relation.',
    prompt: 'Hvilken struktur opfylder 1NF for artisternes genrer og de frivilliges telefonnumre?',
    tables: ['Artist', 'ArtistGenre', 'Volunteer', 'VolunteerPhoneNumber'],
    choices: [
      { id: 'atomic-rows', label: 'ArtistGenre og VolunteerPhoneNumber har én værdi pr. række og én værdi pr. celle.' },
      { id: 'lists', label: 'Gem alle genrer og telefonnumre som kommaseparerede lister i Artist og Volunteer.' },
      { id: 'repeating-columns', label: 'Tilføj et fast antal kolonner: Genre1, Genre2, Genre3 og Phone1, Phone2, Phone3.' },
    ],
    correct: 'atomic-rows',
    explanation: 'ArtistGenre og VolunteerPhoneNumber har én genre eller ét telefonnummer pr. række. Det gør værdierne atomare og lader antallet variere uden nye kolonner. Address er allerede opdelt i vejnavn, husnummer, postnummer og by; Duration gemmes ikke, fordi den beregnes.',
  },
  {
    id: '2nf-performance',
    form: 'ANDEN NORMALFORM · 2NF',
    title: 'Fee afhænger af hele ArtistConcert-nøglen',
    rule: 'En relation skal først være i 1NF. Derefter skal hver attribut uden for en Candidate Key afhænge af hele nøglen, ikke kun en del af en sammensat nøgle.',
    prompt: 'ArtistConcert har den sammensatte Primary Key (ArtistID, ConcertID). Hvilken funktionel afhængighed beskriver Fee?',
    tables: ['ArtistConcert'],
    choices: [
      { id: 'artist-only', label: 'ArtistID → Fee. Honoraret afhænger kun af artisten.' },
      { id: 'concert-only', label: 'ConcertID → Fee. Honoraret afhænger kun af koncerten.' },
      { id: 'whole-performance-key', label: '(ArtistID, ConcertID) → Fee. Honoraret afhænger af den konkrete optræden.' },
    ],
    correct: 'whole-performance-key',
    explanation: 'Den samme artist kan få forskellige honorarer ved forskellige koncerter, og en koncert kan have flere artister med forskellige honorarer. Fee afhænger derfor af kombinationen ArtistID og ConcertID, ikke af én del alene.',
  },
  {
    id: '2nf-work',
    form: 'ANDEN NORMALFORM · 2NF',
    title: 'WorkFunction afhænger af hele VolunteerStage-nøglen',
    rule: 'Ved en sammensat nøgle skal en attribut uden for nøglen beskrive hele den identificerede række.',
    prompt: 'VolunteerStage har den sammensatte Primary Key (VolunteerID, StageID). Hvad bestemmer WorkFunction?',
    tables: ['VolunteerStage'],
    choices: [
      { id: 'volunteer-only', label: 'VolunteerID alene bestemmer WorkFunction.' },
      { id: 'stage-only', label: 'StageID alene bestemmer WorkFunction.' },
      { id: 'whole-assignment-key', label: '(VolunteerID, StageID) bestemmer WorkFunction for den konkrete tilknytning.' },
    ],
    correct: 'whole-assignment-key',
    explanation: 'En frivillig kan have én funktion på en scene og en anden funktion på en anden scene. WorkFunction afhænger derfor af hele kombinationen VolunteerID og StageID.',
  },
  {
    id: '2nf-junctions',
    form: 'ANDEN NORMALFORM · 2NF',
    title: 'Koblingstabeller uden ikke-nøgleattributter',
    rule: '2NF handler om partielle afhængigheder: en ikke-nøgleattribut må ikke afhænge af kun en del af en sammensat nøgle.',
    prompt: 'ArtistGenre har nøglen (ArtistID, Genre), og VolunteerPhoneNumber har (VolunteerID, PhoneNumber). Hvad kan vi konkludere?',
    tables: ['ArtistGenre', 'VolunteerPhoneNumber'],
    choices: [
      { id: 'composite-means-violation', label: 'Begge tabeller bryder 2NF, fordi deres Primary Keys har to kolonner.' },
      { id: 'no-non-key-columns', label: 'Begge tabeller har kun nøgleattributter. De indeholder derfor ingen ikke-nøgleattributter, som kan være delvist afhængige.' },
      { id: 'foreign-key-is-partial', label: 'ArtistID og VolunteerID skaber hver især en partiel afhængighed.' },
    ],
    correct: 'no-non-key-columns',
    explanation: 'En sammensat nøgle er ikke i sig selv et problem. Alle kolonner i disse to tabeller indgår i Primary Key, så der findes ingen ikke-nøgleattribut, som kan afhænge af kun en del af nøglen. De overholder derfor 2NF, når de også overholder 1NF.',
  },
  {
    id: '3nf-stage',
    form: 'TREDJE NORMALFORM · 3NF',
    title: 'Concert og Stage er allerede adskilt',
    rule: 'En relation skal først være i 2NF. En ikke-nøgleattribut må ikke afhænge transitivt af en Candidate Key gennem en determinant, der ikke selv er en Super Key.',
    prompt: 'I den aktuelle model har Concert StageID som Foreign Key, mens Name og Capacity ligger i Stage. Kræver denne del af modellen en ændring for at undgå gentagelse af sceneoplysninger?',
    tables: ['Concert', 'Stage'],
    choices: [
      { id: 'already-separated', label: 'Nej. Behold modellen som den er: Concert refererer til Stage, og sceneoplysningerne gemmes én gang i Stage.' },
      { id: 'copy-stage-details', label: 'Ja. Kopiér Stage.Name og Stage.Capacity ind i hver Concert-række, så oplysningerne er tættere på koncerten.' },
      { id: 'move-concert-to-stage', label: 'Ja. Flyt Date og StartTime til Stage, fordi StageID bestemmer scenens oplysninger.' },
    ],
    correct: 'already-separated',
    explanation: 'Her skal vi ikke ændre modellen. Concert indeholder kun StageID som reference, og navn og kapacitet findes én gang i Stage. Hvis Stage.Name eller Capacity blev kopieret ind i Concert, ville afhængighederne ConcertID → StageID og StageID → Name, Capacity give gentagelser. Det er netop den situation, den nuværende opdeling allerede undgår.',
  },
  {
    id: '3nf-postal-area',
    form: 'TREDJE NORMALFORM · 3NF',
    title: 'Postnummer bestemmer postdistrikt',
    rule: 'I denne forenklede danske case bruger vi postdistriktets navn, ikke adressens eventuelle lokale stednavn. Vi undersøger, om postdistriktet gentages for mange frivillige.',
    prompt: 'Her gælder den enkle regel: PostalCode → PostalDistrict. Flere frivillige bor i postnummer 8000, hvor postdistriktet hedder Aarhus C. Hvilken struktur undgår at gentage postdistriktsnavnet?',
    tables: ['Volunteer'],
    choices: [
      { id: 'keep-city-in-volunteer', label: 'Behold PostalDistrict i Volunteer. VolunteerID er Primary Key, så der kan ikke være gentagelser.' },
      { id: 'postal-code-global', label: 'Lav PostalArea(PostalCode, PostalDistrict) med PostalCode som Primary Key, og behold PostalCode som Foreign Key i Volunteer.' },
      { id: 'postal-area-country', label: 'Lav PostalArea(PostalCode, PostalDistrict), men brug PostalDistrict som Primary Key, fordi navne er lettere at læse.' },
    ],
    correct: 'postal-code-global',
    explanation: 'I denne afgrænsede case gælder PostalCode → PostalDistrict, og VolunteerID → PostalCode. PostalDistrict afhænger derfor transitivt af VolunteerID. Flyt postdistriktsnavnet til PostalArea, og lad Volunteer referere med PostalCode. Det giver ét sted at rette navnet. Hvis systemet skulle dække flere lande eller faktiske lokalitetsnavne, skulle afhængighederne afklares på ny.',
  },
  {
    id: 'final-review',
    form: 'SAMLET KONTROL · OP TIL 3NF',
    title: 'Hvilke ændringer kræver modellen for at nå 3NF?',
    rule: 'Normalisering afhænger af funktionelle afhængigheder i domænet. Vi skal både undgå unødvendige opsplitninger og opdage beskrivende værdier, der gentages.',
    prompt: 'Saml resultaterne: vurder de eksisterende tabeller og tag højde for postnummerreglen fra forrige trin.',
    tables: ['Artist', 'ArtistGenre', 'Stage', 'Concert', 'ArtistConcert', 'Volunteer', 'VolunteerPhoneNumber', 'VolunteerStage'],
    choices: [
      { id: 'split-everything', label: 'Alle tabeller skal deles igen, fordi normalisering altid betyder flere tabeller.' },
      { id: 'postal-area-needed', label: 'Behold de øvrige opdelinger, og flyt postdistriktsnavnet til PostalArea med PostalCode som nøgle i denne danske case.' },
      { id: 'remove-foreign-keys', label: 'Fjern Foreign Keys, så tabellerne ikke længere afhænger af hinanden.' },
    ],
    correct: 'postal-area-needed',
    explanation: 'ArtistGenre og VolunteerPhoneNumber håndterer gentagne værdier. Fee og WorkFunction afhænger af hele deres sammensatte nøgler, og Stage-oplysninger ligger i Stage. I den danske postnummercase gælder PostalCode → PostalDistrict, så postdistriktsnavnet flyttes ud af Volunteer. De øvrige dele kræver ikke en ny opsplitning.',
  },
]

const exampleRows: Record<string, (string | number)[][]> = {
  Artist: [['1', 'Iron Horizon', 'Denmark', '2012']],
  ArtistGenre: [['1', 'Metal'], ['1', 'Thrash'], ['2', 'Rock']],
  Volunteer: [['1', 'Anna Jensen', 'anna@example.dk']],
  VolunteerPhoneNumber: [['1', '86123456'], ['1', '40112233']],
  ArtistConcert: [['1', '101', '8500'], ['1', '102', '9200'], ['2', '101', '7000']],
  VolunteerStage: [['1', '1', 'Sound'], ['1', '2', 'Lighting'], ['2', '1', 'Safety']],
  Concert: [['101', '2027-06-13', '18:00', '19:30', '1'], ['102', '2027-06-13', '20:00', '21:00', '1']],
  Stage: [['1', 'Main Stage', '12000', '1']],
}

export function Day2Normalization({ scenario, isComplete, onComplete, model, setModel }: Props) {
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null)
  const step = steps.find(item => item.id === scenario) ?? steps[0]
  const choiceKey = `normalization-answer:${step.id}`
  const selected = model.selectedDesigns[choiceKey] ?? ''
  const relevantTables = step.tables.map(name => model.tables.find(item => item.name === name)).filter((item): item is RelationalTable => Boolean(item))
  const requiredColumns: Record<string, string[]> = {
    Artist: ['ArtistID', 'Name', 'Country', 'FormationYear'],
    ArtistGenre: ['ArtistID', 'Genre'],
    Stage: ['StageID', 'Name', 'Capacity', 'ManagerVolunteerID'],
    Concert: ['ConcertID', 'Date', 'StartTime', 'EndTime', 'StageID'],
    ArtistConcert: ['ArtistID', 'ConcertID', 'Fee'],
    Volunteer: ['VolunteerID', 'Name', 'Email', 'StreetName', 'HouseNumber', 'PostalCode', 'City'],
    VolunteerPhoneNumber: ['VolunteerID', 'PhoneNumber'],
    VolunteerStage: ['VolunteerID', 'StageID', 'WorkFunction'],
  }
  const expectedPrimaryKeys: Record<string, string[]> = {
    Artist: ['ArtistID'], ArtistGenre: ['ArtistID', 'Genre'], Stage: ['StageID'], Concert: ['ConcertID'],
    ArtistConcert: ['ArtistID', 'ConcertID'], Volunteer: ['VolunteerID'],
    VolunteerPhoneNumber: ['VolunteerID', 'PhoneNumber'], VolunteerStage: ['VolunteerID', 'StageID'],
  }
  const sourceModelReady = Object.entries(requiredColumns).every(([name, columns]) => {
    const current = model.tables.find(item => item.name === name)
    const primaryKeyColumns = current?.columns.filter(column => column.pk).map(column => column.name).sort() ?? []
    const expectedKey = [...expectedPrimaryKeys[name]].sort()
    return current && columns.every(column => current.columns.some(item => item.name === column))
      && primaryKeyColumns.length === expectedKey.length && expectedKey.every((column, index) => column === primaryKeyColumns[index])
  }) && !['StageName', 'Capacity', 'ManagerName'].some(column => model.tables.find(item => item.name === 'Concert')?.columns.some(item => item.name === column))

  const choose = (value: string) => {
    setModel(current => chooseDesign(current, choiceKey, value))
    setFeedback(null)
  }

  const check = () => {
    if (!selected) {
      setFeedback({ correct: false, text: 'Vælg en vurdering, før du kontrollerer svaret.' })
      return
    }
    const answerMatches = selected === step.correct
    const correct = answerMatches && (step.id !== 'final-review' || sourceModelReady)
    const text = correct
      ? step.explanation
      : answerMatches && step.id === 'final-review'
        ? 'Den samlede vurdering passer, men tabellerne fra D2.01 mangler eller indeholder stadig andre felter. Kontrollér dem først, og vend derefter tilbage.'
        : 'Prøv at følge den funktionelle afhængighed: Hvilken attribut eller nøgle bestemmer værdien, og er hele den relevante nøgle med?'
    setFeedback({ correct, text })
    if (correct) onComplete()
  }

  return <div className="day2-normalization day2-workspace">
    <div className="day2-work-column">
      <StepHeading label={step.form} title={step.title} text={step.rule}/>
      {scenario === '1nf' && <Panel title="Udgangspunkt"><p className="muted">Vi genbruger den logiske FestivalManager-model fra D2.01. Målet er at kontrollere dens struktur, ikke at tvinge ændringer igennem. Du kan se de aktuelle tabeller og data ved siden af.</p><p className="muted">Normalisering i denne sektion går til og med 3NF, som i undervisningsmaterialet. BCNF, 4NF og 5NF indgår ikke.</p></Panel>}
      <Panel title="Undersøg afhængigheden"><p className="day2-requirement-quote">{step.prompt}</p>
        {scenario === '2nf-performance' && <p className="day2-normalization-fd"><code>ArtistID → ArtistName</code><code>ConcertID → Date, StartTime</code><code>(ArtistID, ConcertID) → Fee</code></p>}
        {scenario === '2nf-work' && <p className="day2-normalization-fd"><code>VolunteerID → Name</code><code>StageID → Name</code><code>(VolunteerID, StageID) → WorkFunction</code></p>}
        {scenario === '3nf-stage' && <p className="day2-normalization-fd"><code>ConcertID → StageID</code><code>StageID → Name, Capacity</code></p>}
        <div className="day2-choice-list">{step.choices.map(choice => <label key={choice.id} className={`day2-radio ${selected === choice.id ? 'selected' : ''}`}><input type="radio" name={`normalization-${step.id}`} value={choice.id} checked={selected === choice.id} onChange={() => choose(choice.id)}/><span>{choice.label}</span></label>)}</div>
        <button className="primary-button" onClick={check}><Check size={14}/>Kontrollér vurderingen</button>
        {feedback && <Feedback kind={feedback.correct ? 'success' : 'info'}>{feedback.text}</Feedback>}
        {isComplete && selected === step.correct && (step.id !== 'final-review' || sourceModelReady) && <div className="day2-completion" role="status"><span className="day2-completion-icon"><Check size={18}/></span><div><strong>Trinnet er gennemført</strong><p>Gå videre til næste normalform eller case.</p></div></div>}
      </Panel>
      {scenario === '3nf-postal-area' && <Panel title="Før normalisering: gentaget postdistriktsnavn"><p className="muted">I denne danske case betyder feltet postdistriktets navn. Det er ikke nødvendigvis det samme som et faktisk lokalt bynavn.</p><DataTable headers={['VolunteerID', 'Name', 'PostalCode', 'PostalDistrict']} rows={[[1, 'Anna Jensen', '8000', 'Aarhus C'], [2, 'Mikkel Holm', '8000', 'Aarhus C'], [3, 'Sam Lee', '8500', 'Grenaa']]}/>{feedback?.correct && <><h3>Efter normalisering</h3><p className="muted">Postdistriktsnavnet gemmes én gang i PostalArea. Volunteer peger på postområdet med PostalCode.</p><div className="day2-normalization-tables"><section className="day2-normalization-table"><div className="day2-normalization-table-heading"><h3>Volunteer</h3><span>PostalCode er FK</span></div><DataTable headers={['VolunteerID (PK)', 'Name', 'PostalCode (FK)']} rows={[[1, 'Anna Jensen', '8000'], [2, 'Mikkel Holm', '8000'], [3, 'Sam Lee', '8500']]}/></section><section className="day2-normalization-table"><div className="day2-normalization-table-heading"><h3>PostalArea</h3><span>PostalCode (PK)</span></div><DataTable headers={['PostalCode (PK)', 'PostalDistrict']} rows={ [['8000', 'Aarhus C'], ['8500', 'Grenaa']]}/></section></div><p className="muted">Nu findes Aarhus C ét sted, selvom flere frivillige bor i postnummer 8000. Postnummeret er stadig tekst, så formateringen kan bevares.</p></>}</Panel>}
      {scenario === 'final-review' && <Panel title="Hvad skal afleveres fra kontrollen?"><p className="muted">Skriv hvilke afhængigheder der begrunder de eksisterende tabeller, og forklar hvorfor postdistriktsnavnet flyttes til PostalArea i denne case. En normalisering er begrundet i domænets regler, ikke blot i ønsket om flere tabeller.</p></Panel>}
    </div>
    <aside className="day2-diagram-column">
      <Panel title={scenario === 'final-review' ? 'FestivalManager · alle relevante tabeller' : 'Tabeller i denne case'} className="day2-normalization-schema">
        {relevantTables.length === 0
          ? <div className="empty-state">Byg tabellerne i D2.01 først. Du kan stadig læse casen, men den færdige model vises her, når den findes.</div>
          : <div className="day2-normalization-tables">{relevantTables.map(item => {
            const rows = item.rows.length ? item.rows : exampleRows[item.name] ?? []
            return <section className="day2-normalization-table" key={item.name}>
              <div className="day2-normalization-table-heading"><h3>{item.name}</h3><span>{item.columns.filter(column => column.pk).map(column => column.name).join(' + ') || 'Primary Key ikke markeret'}</span></div>
              <DataTable headers={item.columns.map(column => `${column.name}${column.pk ? ' (PK)' : ''}${column.fk ? ' (FK)' : ''}`)} rows={rows}/>
            </section>
          })}</div>}
      </Panel>
      {scenario === '1nf' && <Panel title="1NF-tjek"><p className="muted">Én værdi pr. celle · ingen lister i en celle · ingen faste gentagelseskolonner. Flere genrer eller telefonnumre repræsenteres med flere rækker i deres koblingstabel.</p></Panel>}
      {scenario.startsWith('2nf') && <Panel title="2NF-tjek"><p className="muted">Se efter ikke-nøgleattributter, der kun afhænger af én del af en sammensat Primary Key. En sammensat nøgle er ikke i sig selv et brud på 2NF.</p></Panel>}
      {(scenario === '3nf-stage' || scenario === '3nf-postal-area' || scenario === 'final-review') && <Panel title="3NF-tjek"><p className="muted">Se efter om en ikke-nøgleattribut bestemmer en anden ikke-nøgleattribut. Foreign Keys må gerne forbinde tabeller; det er gentagne beskrivende værdier, der kan skabe redundans.</p></Panel>}
    </aside>
  </div>
}

function StepHeading({ label, title, text }: { label: string; title: string; text: string }) {
  return <div className="task-row"><div><div className="eyebrow">D2.02 · {label}</div><h2>{title}</h2><p className="muted">{text}</p></div></div>
}
