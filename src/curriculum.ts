export type ExerciseId = 'd1-01' | 'd1-02' | 'd1-03' | 'd1-04'
export type ScenarioMeta = { id: string; title: string }
export type ExerciseMeta = { id: ExerciseId; title: string; description: string; learning: string; scenarios: ScenarioMeta[] }

export const exercises: ExerciseMeta[] = [
  { id: 'd1-01', title: 'Persistence og serialisering', description: 'Hvad overlever, når spillet lukkes?', learning: 'Skeln mellem data i RAM, serialisering og data på disk.', scenarios: [
    { id: '1', title: 'Unsaved progress' }, { id: '2', title: 'Save and restore' }, { id: '3', title: 'Lost progress' }, { id: '4', title: 'Loading old data' }, { id: '5', title: 'Serialization without saving' }, { id: '6', title: 'Recover the player' }, { id: 'sandbox', title: 'Guided save and restore' },
  ] },
  { id: 'd1-02', title: 'Redundans og inkonsistens', description: 'Ens værdier, gentagne oplysninger og konflikter.', learning: 'Vurdér data ud fra reglerne og den betydning, de repræsenterer.', scenarios: [
    { id: '1', title: 'Find konflikter' }, { id: '2', title: 'Klassificér datasæt' }, { id: '3', title: 'Hvad betyder data?' },
  ] },
  { id: 'd1-03', title: 'Identifikation og referencer', description: 'Identificér objekter og følg forbindelser mellem dem.', learning: 'Brug identifikatorer og referencer til at repræsentere sammenhænge.', scenarios: [
    { id: '1', title: 'Entydig identifikation' }, { id: '2', title: 'Opret og fortolk referencer' }, { id: '3', title: 'Identitet og ændringer' }, { id: '4', title: 'Ugyldige referencer' },
  ] },
  { id: 'd1-04', title: 'Forespørgsler på data', description: 'Find svar ved at følge referencer mellem tabeller.', learning: 'Udled information fra flere datasæt uden SQL.', scenarios: [
    { id: '1', title: 'Find relaterede data' }, { id: '2', title: 'Følg flere referencer' }, { id: '3', title: 'Find manglende sammenhænge' },
  ] },
]

export const scenarioCount = exercises.reduce((sum, item) => sum + item.scenarios.length, 0)
