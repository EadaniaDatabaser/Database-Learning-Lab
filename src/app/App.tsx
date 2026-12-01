import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, CircleHelp, Database, Home, Menu, RotateCcw, Settings2 } from 'lucide-react'
import { exercises, scenarioCount, type ExerciseId } from '../curriculum'
import { readProgress, scenarioKey, writeProgress } from '../progress/storage'
import { Exercise } from './Exercise'

type Route = { exercise?: ExerciseId; scenario: string }
function parseRoute(): Route {
  const raw = location.hash.replace(/^#/, '')
  const match = raw.match(/^\/day\/1\/part\/1\/exercise\/(d1-0[1-5])(?:\/scenario\/([\w-]+))?$/)
  return match ? { exercise: match[1] as ExerciseId, scenario: match[2] ?? '1' } : { scenario: '1' }
}
function href(exercise?: ExerciseId, scenario = '1') { return exercise ? `#/day/1/part/1/exercise/${exercise}/scenario/${scenario}` : '#/' }

export default function App() {
  const [route, setRoute] = useState(parseRoute)
  const [progress, setProgress] = useState(readProgress)
  const [menuOpen, setMenuOpen] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  useEffect(() => { const onHash = () => setRoute(parseRoute()); addEventListener('hashchange', onHash); return () => removeEventListener('hashchange', onHash) }, [])
  useEffect(() => { if (!location.hash && progress.lastRoute) location.hash = progress.lastRoute }, [])
  useEffect(() => { document.documentElement.dataset.theme = progress.theme; writeProgress(progress) }, [progress])
  useEffect(() => { setProgress(p => ({ ...p, lastRoute: location.hash })) }, [route])

  const active = useMemo(() => exercises.find(e => e.id === route.exercise), [route.exercise])
  const completedCount = progress.completed.length
  const markComplete = (id: string) => setProgress(p => p.completed.includes(id) ? p : { ...p, completed: [...p.completed, id] })
  const reset = (what: 'scenario' | 'exercise' | 'all', scenario?: string) => {
    const label = what === 'all' ? 'hele din lokale progression' : what === 'exercise' ? 'progressionen for denne øvelse' : 'dette scenaries progression'
    if (!confirm(`Vil du nulstille ${label}?`)) return
    setProgress(p => ({ ...p, completed: what === 'all' ? [] : p.completed.filter(key => what === 'exercise' ? !key.startsWith(`${active?.id}:`) : key !== scenarioKey(active!.id, scenario ?? route.scenario)) }))
    setResetToken(n => n + 1)
    if (what !== 'all') window.dispatchEvent(new CustomEvent('lab:reset', { detail: { exercise: active?.id, scenario: what === 'scenario' ? scenario ?? route.scenario : undefined } }))
  }
  const nextScenario = active ? active.scenarios.findIndex(s => s.id === route.scenario) : -1
  const prev = active?.scenarios[nextScenario - 1]
  const next = active?.scenarios[nextScenario + 1]

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#/" onClick={() => setMenuOpen(false)}><span className="brand-mark"><Database size={19}/></span><span>Database<span className="brand-light">Learning Lab</span></span></a>
      <div className="course-label">DATAMATIKER · 2. SEMESTER</div>
      <a className={`side-link ${!active ? 'selected' : ''}`} href={href()} onClick={() => setMenuOpen(false)}><Home size={17}/> Oversigt</a>
      <div className="side-section-title">UNDERVISNINGSDAG</div>
      <div className="day-card"><div className="day-number">01</div><div><strong>Introduktion</strong><small>Databaser og datamodellering</small></div><ChevronDown size={15}/></div>
      <div className="side-section-title part-label">SEKTION 1 <span>45 MIN</span></div>
      <nav className="exercise-nav" aria-label="Øvelser">{exercises.map((item, index) => {
        const done = item.scenarios.filter(s => !s.optional && progress.completed.includes(scenarioKey(item.id, s.id))).length
        return <a key={item.id} className={`side-exercise ${active?.id === item.id ? 'selected' : ''}`} href={href(item.id)} onClick={() => setMenuOpen(false)}><span className="exercise-number">0{index + 1}</span><span className="exercise-name">{item.title}<small>{done}/{item.scenarios.filter(s => !s.optional).length} scenarier</small></span>{done === item.scenarios.filter(s => !s.optional).length && <Check size={15} className="done-icon"/>}</a>
      })}</nav>
      <div className="sidebar-bottom"><div className="progress-caption"><span>Din progression</span><strong>{completedCount} gennemført</strong></div><div className="progress-track"><i style={{ width: `${Math.min(100, completedCount / scenarioCount * 100)}%` }}/></div><button className="quiet-button" onClick={() => reset('all')}><RotateCcw size={14}/> Nulstil progression</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(v => !v)} aria-label="Åbn menu"><Menu size={19}/></button><div className="breadcrumbs"><span>Dag 1</span><span>/</span><span>Del 1 · Data og datalagring</span>{active && <><span>/</span><strong>{active.title}</strong></>}</div><div className="top-actions"><span className="local-badge"><span/> Gemmes lokalt</span><button className="icon-button" aria-label="Skift tema" onClick={() => setProgress(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}><Settings2 size={17}/></button></div></header>
      {active ? <div className="content-wrap"><div className="exercise-topline"><div><div className="eyebrow">ØVELSE {active.id.toUpperCase()} <span>·</span> CA. {active.time} MIN</div><h1>{active.title}</h1><p className="lede">{active.description} <span className="learning-note"><BookOpen size={14}/>{active.learning}</span></p></div><div className="reset-actions"><button className="outline-button reset-current" onClick={() => reset('exercise')}><RotateCcw size={15}/> Nulstil øvelse</button><button className="outline-button reset-current" onClick={() => reset('scenario')}><RotateCcw size={15}/> Nulstil scenarie</button></div></div>
        <div className="scenario-strip"><div className="scenario-tabs">{active.scenarios.map((s, i) => <a key={s.id} href={href(active.id, s.id)} className={`scenario-tab ${route.scenario === s.id ? 'current' : ''} ${progress.completed.includes(scenarioKey(active.id, s.id)) ? 'complete' : ''}`}><span className="tab-index">{s.optional ? '✳' : i + 1}</span><span>{s.title}</span>{progress.completed.includes(scenarioKey(active.id, s.id)) && <Check size={13}/>}</a>)}</div><div className="scenario-time"><CircleHelp size={14}/>{active.scenarios.find(s => s.id === route.scenario)?.optional ? 'Frivillig' : `${active.scenarios.find(s => s.id === route.scenario)?.time ?? 0} min`}</div></div>
        <Exercise key={`${active.id}:${route.scenario}:${resetToken}`} exercise={active.id} scenario={route.scenario} isComplete={progress.completed.includes(scenarioKey(active.id, route.scenario))} onComplete={() => markComplete(scenarioKey(active.id, route.scenario))} onReset={() => reset('scenario', route.scenario)}/>
        <div className="scenario-footer"><a href={href()} className="text-link"><ArrowLeft size={15}/> Til oversigten</a><div className="step-controls">{prev && <a className="outline-button" href={href(active.id, prev.id)}><ArrowLeft size={14}/>{prev.title}</a>}{next && <a className="primary-button" href={href(active.id, next.id)}>Næste scenarie<ArrowRight size={15}/></a>}</div></div>
      </div> : <div className="content-wrap home-content"><div className="welcome-row"><div><div className="eyebrow">DAG 1 <span>·</span> DEL 1</div><h1>Data og datalagring</h1><p className="lede">Små eksperimenter, der viser hvorfor databaser skal strukturere, identificere og forbinde data.</p></div><div className="hero-mark"><Database size={35}/><span>45 min</span></div></div><div className="intro-banner"><div className="intro-icon"><BookOpen size={19}/></div><div><strong>Start med at undersøge</strong><p>Her er ingen point eller forkerte forsøg. Prøv dig frem, læs forklaringerne, og læg mærke til, hvad systemets regler betyder for data.</p></div></div><div className="section-heading"><div><h2>Øvelser</h2><p>Del 1 · fem korte interaktive øvelser</p></div><span className="completion-pill">{completedCount} scenarier gennemført</span></div><div className="exercise-grid">{exercises.map((e, i) => <a href={href(e.id)} className="exercise-card" key={e.id}><div className="card-top"><span className="card-id">D1.0{i + 1}</span><span className="card-time">{e.time} min</span></div><h3>{e.title}</h3><p>{e.description}</p><div className="card-bottom"><span>{e.scenarios.filter(s => !s.optional).length} scenarier</span><span className="card-open">Åbn øvelse <ArrowRight size={15}/></span></div></a>)}</div><footer className="page-note"><span>Database Learning Lab</span><span>Din progression gemmes kun i denne browser.</span></footer></div>}
    </main>
  </div>
}
