import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Database, Home, Menu, RotateCcw, Settings2 } from 'lucide-react'
import { dayTitles, exercises, scenarioCount, sectionTitles, type DayId, type ExerciseId, type SectionId } from '../curriculum'
import { readProgress, scenarioKey, writeProgress } from '../progress/storage'
import { createInitialModel, readModel, writeModel, type ERModel } from '../exercises/day-1/part-2/er-model/model'
import { Exercise } from './Exercise'
import { EMPTY_LOGICAL_MODEL, readLogicalModel, writeLogicalModel, type LogicalModel } from '../exercises/day-2/relational-model/model'

type Route = { exercise?: ExerciseId; scenario: string }
function parseRoute(): Route {
  const raw = location.hash.replace(/^#/, '')
  const match = raw.match(/^\/day\/([12])\/part\/[12]\/exercise\/(d[12]-(?:0[1-9]|1[0-2]))(?:\/scenario\/([\w-]+))?$/)
  if (!match) return { scenario: '1' }
  const exercise = match[2] as ExerciseId
  const requestedScenario = match[3] ?? '1'
  const definition = exercises.find(item => item.id === exercise)
  const scenario = definition?.scenarios.some(item => item.id === requestedScenario) ? requestedScenario : definition?.scenarios[0]?.id ?? '1'
  return { exercise, scenario }
}
function href(exercise?: ExerciseId, scenario = '1') {
  const definition = exercise ? exercises.find(item => item.id === exercise) : undefined
  const section = definition?.section ?? 1
  const day = definition?.day ?? 1
  return exercise ? `#/day/${day}/part/${section}/exercise/${exercise}/scenario/${scenario}` : '#/'
}

export default function App() {
  const [route, setRoute] = useState(parseRoute)
  const [progress, setProgress] = useState(readProgress)
  const [model, setModel] = useState<ERModel>(readModel)
  const [logicalModel, setLogicalModel] = useState<LogicalModel>(readLogicalModel)
  const scenarioModelSnapshot = useRef<{ key: string; model: ERModel } | null>(null)
  const logicalModelSnapshot = useRef<{ key: string; model: LogicalModel } | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  useEffect(() => { const onHash = () => setRoute(parseRoute()); addEventListener('hashchange', onHash); return () => removeEventListener('hashchange', onHash) }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [route.exercise, route.scenario])
  useEffect(() => {
    const oldErModel = localStorage.getItem('database-learning-lab:er-model:v1') ?? localStorage.getItem('database-learning-lab:er-model:v2')
    const newErModel = localStorage.getItem('database-learning-lab:er-model:v3')
    if (oldErModel && !newErModel && location.hash.includes('/part/2/exercise/')) location.hash = '#/day/1/part/2/exercise/d1-05/scenario/1'
  }, [])
  useEffect(() => { if (!location.hash && progress.lastRoute) location.hash = progress.lastRoute }, [])
  useEffect(() => { document.documentElement.dataset.theme = progress.theme; writeProgress(progress) }, [progress])
  useEffect(() => { writeModel(model) }, [model])
  useEffect(() => { writeLogicalModel(logicalModel) }, [logicalModel])
  useEffect(() => { scenarioModelSnapshot.current = { key: String(route.exercise) + ':' + route.scenario, model } }, [route.exercise, route.scenario])
  useEffect(() => { logicalModelSnapshot.current = { key: String(route.exercise) + ':' + route.scenario, model: logicalModel } }, [route.exercise, route.scenario])
  useEffect(() => { setProgress(p => ({ ...p, lastRoute: location.hash })) }, [route])

  const active = useMemo(() => exercises.find(item => item.id === route.exercise), [route.exercise])
  const completedCount = progress.completed.length
  const markComplete = (id: string) => setProgress(p => p.completed.includes(id) ? p : { ...p, completed: [...p.completed, id] })
  const reset = (what: 'scenario' | 'exercise' | 'all', scenario?: string) => {
    const label = what === 'all' ? 'hele din lokale progression og datamodel' : what === 'exercise' ? active?.section === 2 && active.day !== 2 ? 'progressionen for denne øvelse og hele ER-modellen' : active?.day === 2 && active.id === 'd2-01' ? 'den logiske model og progressionen for begge dag 2-sektioner' : active?.day === 2 ? 'progressionen for denne øvelse' : 'progressionen for denne øvelse' : active?.section === 2 && active.day !== 2 ? 'dette scenaries progression og dets ændringer i diagrammet' : 'dette scenaries progression'
    if (!confirm(`Vil du nulstille ${label}?`)) return
    setProgress(p => ({ ...p, completed: what === 'all' ? [] : p.completed.filter(key => what === 'exercise' && active?.section === 2 && active.day !== 2 ? !exercises.filter(item => item.section === 2 && item.day !== 2).some(item => key.startsWith(item.id + ':')) : what === 'exercise' && active?.day === 2 && active.id === 'd2-01' ? !exercises.filter(item => item.day === 2).some(item => key.startsWith(item.id + ':')) : what === 'exercise' ? !key.startsWith(String(active?.id) + ':') : key !== scenarioKey(active!.id, scenario ?? route.scenario)) }))
    if (what === 'all' || (active?.section === 2 && active.day !== 2 && what === 'exercise')) {
      const emptyModel = createInitialModel()
      setModel(emptyModel)
      scenarioModelSnapshot.current = { key: String(route.exercise) + ':' + route.scenario, model: emptyModel }
    }
    if (what === 'all' || (active?.day === 2 && active.id === 'd2-01' && what === 'exercise')) {
      setLogicalModel(EMPTY_LOGICAL_MODEL)
      logicalModelSnapshot.current = { key: String(route.exercise) + ':' + route.scenario, model: EMPTY_LOGICAL_MODEL }
    }
    if (active?.day === 2 && active.id === 'd2-02' && what === 'exercise') {
      setLogicalModel(current => {
        const selectedDesigns = Object.fromEntries(Object.entries(current.selectedDesigns).filter(([key]) => !key.startsWith('normalization-answer:')))
        const nextModel = { ...current, selectedDesigns }
        logicalModelSnapshot.current = { key: String(route.exercise) + ':' + route.scenario, model: nextModel }
        return nextModel
      })
    }
    if (active?.section === 2 && what === 'scenario') {
      const key = String(active.id) + ':' + (scenario ?? route.scenario)
      const snapshot = scenarioModelSnapshot.current
      setModel(snapshot?.key === key ? snapshot.model : createInitialModel())
    }
    if (active?.day === 2 && what === 'scenario') {
      const key = String(active.id) + ':' + (scenario ?? route.scenario)
      const snapshot = logicalModelSnapshot.current
      setLogicalModel(snapshot?.key === key ? snapshot.model : EMPTY_LOGICAL_MODEL)
    }
    setResetToken(n => n + 1)
    if (what !== 'all') window.dispatchEvent(new CustomEvent('lab:reset', { detail: { exercise: active?.id, scenario: what === 'scenario' ? scenario ?? route.scenario : undefined } }))
  }
  const nextScenario = active ? active.scenarios.findIndex(item => item.id === route.scenario) : -1
  const prev = active?.scenarios[nextScenario - 1]
  const next = active?.scenarios[nextScenario + 1]
  const activeIndex = active ? exercises.findIndex(item => item.id === active.id) : -1
  const previousExercise = activeIndex > 0 ? exercises[activeIndex - 1] : undefined
  const nextExercise = activeIndex >= 0 ? exercises[activeIndex + 1] : undefined
  const currentSection = active?.section ?? 1
  const sectionGroups: SectionId[] = [1, 2]
  const activeDay: DayId = active?.day ?? 1

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#/" onClick={() => setMenuOpen(false)}><span className="brand-mark"><Database size={19}/></span><span>Database<span className="brand-light">Learning Lab</span></span></a>
      <div className="course-label">DATABASEØVELSER</div>
      <a className={`side-link ${!active ? 'selected' : ''}`} href={href()} onClick={() => setMenuOpen(false)}><Home size={17}/> Oversigt</a>
      <div className="side-section-title">UNDERVISNINGSDAGE</div>
      <nav className="section-navigation" aria-label="Undervisningsdage og sektioner">
        {([1, 2] as DayId[]).map(day => <div key={day} className="day-navigation-group">
          <div className={`day-card ${activeDay === day ? 'day-card-current' : ''}`}><div className="day-number">0{day}</div><div><strong>{dayTitles[day].title}</strong><small>{dayTitles[day].subtitle}</small></div></div>
          {sectionGroups.filter(section => exercises.some(item => (item.day ?? 1) === day && item.section === section)).map(section => <div key={section}>
          <div className="side-section-title part-label">DEL {section} <span>{day === 2 ? section === 1 ? 'Logisk datamodel' : 'Normalisering' : sectionTitles[section]}</span></div>
          <div className="exercise-nav">{exercises.filter(item => (item.day ?? 1) === day && item.section === section).map(item => {
            const done = item.scenarios.filter(scenario => progress.completed.includes(scenarioKey(item.id, scenario.id))).length
            const number = item.id.slice(-2)
            return <a key={item.id} className={`side-exercise ${active?.id === item.id ? 'selected' : ''}`} href={href(item.id)} onClick={() => setMenuOpen(false)}><span className="exercise-number">{number}</span><span className="exercise-name">{item.title}<small>{done}/{item.scenarios.length} scenarier</small></span>{done === item.scenarios.length && <Check size={15} className="done-icon"/>}</a>
          })}</div>
          </div>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom"><div className="progress-caption"><span>Din progression</span><strong>{completedCount} gennemført</strong></div><div className="progress-track"><i style={{ width: `${Math.min(100, completedCount / scenarioCount * 100)}%` }}/></div><button className="quiet-button" onClick={() => reset('all')}><RotateCcw size={14}/> Nulstil progression</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(value => !value)} aria-label="Åbn menu"><Menu size={19}/></button><div className="breadcrumbs"><span>Dag {activeDay}</span><span>/</span><span>{dayTitles[activeDay].title} · Del {currentSection}</span>{active && <><span>/</span><strong>{active.title}</strong></>}</div><div className="top-actions"><span className="local-badge"><span/> Gemmes lokalt</span><button className="icon-button" aria-label="Skift tema" onClick={() => setProgress(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}><Settings2 size={17}/></button></div></header>
      {active ? <div className={`content-wrap ${(active.section === 2 && active.day !== 2) || active.day === 2 ? 'content-wrap-er content-wrap-day2' : ''}`}><div className="exercise-topline"><div><div className="eyebrow">ØVELSE {active.id.toUpperCase()}</div><h1>{active.title}</h1><p className="lede">{active.description} <span className="learning-note"><BookOpen size={14}/>{active.learning}</span></p></div><div className="reset-actions"><button className="outline-button reset-current" onClick={() => reset('exercise')}><RotateCcw size={15}/> Nulstil øvelse</button><button className="outline-button reset-current" onClick={() => reset('scenario')}><RotateCcw size={15}/> Nulstil scenarie</button></div></div>
        <div className="scenario-strip"><div className="scenario-tabs">{active.scenarios.map((scenario, index) => <a key={scenario.id} href={href(active.id, scenario.id)} className={`scenario-tab ${route.scenario === scenario.id ? 'current' : ''} ${progress.completed.includes(scenarioKey(active.id, scenario.id)) ? 'complete' : ''}`}><span className="tab-index">{index + 1}</span><span>{scenario.title}</span>{progress.completed.includes(scenarioKey(active.id, scenario.id)) && <Check size={13}/>}</a>)}</div></div>
        <nav className="scenario-top-controls" aria-label="Navigér mellem scenarier">
          {prev && <a className="outline-button" href={href(active.id, prev.id)}><ArrowLeft size={14}/>{prev.title}</a>}
          {!prev && previousExercise && <a className="outline-button" href={href(previousExercise.id, previousExercise.scenarios[previousExercise.scenarios.length - 1].id)}><ArrowLeft size={14}/>Forrige øvelse</a>}
          {next && <a className="primary-button" href={href(active.id, next.id)}>Næste scenarie<ArrowRight size={15}/></a>}
          {!next && nextExercise && <a className="primary-button" href={href(nextExercise.id)}>Næste øvelse: {nextExercise.title}<ArrowRight size={15}/></a>}
        </nav>
        <Exercise key={`${active.id}:${route.scenario}:${resetToken}`} exercise={active.id} scenario={route.scenario} isComplete={progress.completed.includes(scenarioKey(active.id, route.scenario))} onComplete={() => markComplete(scenarioKey(active.id, route.scenario))} onReset={() => reset('scenario', route.scenario)} model={model} setModel={setModel} logicalModel={logicalModel} setLogicalModel={setLogicalModel}/>
        <div className="scenario-footer"><a href={href()} className="text-link"><ArrowLeft size={15}/> Til oversigten</a><div className="step-controls">{prev && <a className="outline-button" href={href(active.id, prev.id)}><ArrowLeft size={14}/>{prev.title}</a>}{!prev && previousExercise && <a className="outline-button" href={href(previousExercise.id, previousExercise.scenarios[previousExercise.scenarios.length - 1].id)}><ArrowLeft size={14}/>Forrige øvelse</a>}{next && <a className="primary-button" href={href(active.id, next.id)}>Næste scenarie<ArrowRight size={15}/></a>}{!next && nextExercise && <a className="primary-button" href={href(nextExercise.id)}>Næste øvelse: {nextExercise.title}<ArrowRight size={15}/></a>}</div></div>
        </div> : <div className="content-wrap home-content"><div className="welcome-row"><div><div className="eyebrow">DAG 1 <span>·</span> INTRODUKTION</div><h1>Data og datamodellering</h1><p className="lede">Interaktive øvelser, der undersøger hvordan data beskrives, forbindes og modelleres.</p></div><div className="hero-mark"><Database size={35}/><span>Dag 1</span></div></div><div className="intro-banner"><div className="intro-icon"><BookOpen size={19}/></div><div><strong>Arbejd dig gennem sektionerne</strong><p>Del 1 undersøger data og forbindelser. Del 2 bygger gradvist et ER-diagram ud fra FestivalManagers kravspecifikation.</p></div></div>{sectionGroups.map(section => <section className="home-section" key={section}><div className="section-heading"><div><h2>Del {section} · {sectionTitles[section]}</h2><p>{section === 1 ? 'Fire korte interaktive øvelser' : 'En sammenhængende modelleringsøvelse og en udvidelse'}</p></div><span className="completion-pill">{exercises.filter(item => item.section === section).reduce((sum, item) => sum + item.scenarios.filter(scenario => progress.completed.includes(scenarioKey(item.id, scenario.id))).length, 0)} gennemført</span></div><div className="exercise-grid">{exercises.filter(item => item.section === section && (item.day ?? 1) === 1).map(item => <a href={href(item.id)} className="exercise-card" key={item.id}><div className="card-top"><span className="card-id">{item.id.toUpperCase()}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="card-bottom"><span>{item.scenarios.length} scenarier</span><span className="card-open">Åbn øvelse <ArrowRight size={15}/></span></div></a>)}</div></section>)}<section className="home-section"><div className="section-heading"><div><h2>Dag 2 · Relationsmodellen</h2><p>Omsæt ER-modellen til et logisk databaseskema</p></div><span className="completion-pill">{exercises.filter(item => item.day === 2).reduce((sum, item) => sum + item.scenarios.filter(scenario => progress.completed.includes(scenarioKey(item.id, scenario.id))).length, 0)} gennemført</span></div><div className="exercise-grid">{exercises.filter(item => item.day === 2).map(item => <a href={href(item.id)} className="exercise-card" key={item.id}><div className="card-top"><span className="card-id">{item.id.toUpperCase()}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="card-bottom"><span>{item.scenarios.length} trin</span><span className="card-open">Åbn øvelse <ArrowRight size={15}/></span></div></a>)}</div></section><footer className="page-note"><span>Database Learning Lab</span><span>Din progression gemmes kun i denne browser.</span></footer></div>}
    </main>
  </div>
}
