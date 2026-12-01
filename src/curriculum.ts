export type ExerciseId = 'd1-01' | 'd1-02' | 'd1-03' | 'd1-04' | 'd1-05'
export type ScenarioMeta = { id: string; title: string; time: number; optional?: boolean }
export type ExerciseMeta = { id: ExerciseId; title: string; description: string; time: number; learning: string; scenarios: ScenarioMeta[] }

export const exercises: ExerciseMeta[] = [
  { id: 'd1-01', title: 'Persistence og serialisering', description: 'Hvad overlever, når spillet lukkes?', time: 10, learning: 'Skeln mellem data i RAM, serialisering og data på disk.', scenarios: [
    { id: '1', title: 'Unsaved progress', time: 2 }, { id: '2', title: 'Save and restore', time: 2 }, { id: '3', title: 'Lost progress', time: 1 }, { id: '4', title: 'Loading old data', time: 1 }, { id: '5', title: 'Serialization without saving', time: 2 }, { id: '6', title: 'Recover the player', time: 2 }, { id: 'sandbox', title: 'Sandbox', time: 0, optional: true },
  ] },
  { id: 'd1-02', title: 'Redundans og inkonsistens', description: 'Ens værdier, gentagne oplysninger og konflikter.', time: 10, learning: 'Vurdér data ud fra reglerne og den betydning, de repræsenterer.', scenarios: [
    { id: '1', title: 'Find konflikter', time: 3 }, { id: '2', title: 'Klassificér datasæt', time: 4 }, { id: '3', title: 'Hvad betyder data?', time: 3 },
  ] },
  { id: 'd1-03', title: 'Identifikation og referencer', description: 'Identificér objekter og følg forbindelser mellem dem.', time: 15, learning: 'Brug identifikatorer og referencer til at repræsentere sammenhænge.', scenarios: [
    { id: '1', title: 'Entydig identifikation', time: 3 }, { id: '2', title: 'Opret og fortolk referencer', time: 5 }, { id: '3', title: 'Identitet og ændringer', time: 3 }, { id: '4', title: 'Ugyldige referencer', time: 4 },
  ] },
  { id: 'd1-04', title: 'Forespørgsler på data', description: 'Find svar ved at følge referencer mellem tabeller.', time: 5, learning: 'Udled information fra flere datasæt uden SQL.', scenarios: [
    { id: '1', title: 'Find relaterede data', time: 2 }, { id: '2', title: 'Følg flere referencer', time: 2 }, { id: '3', title: 'Find manglende sammenhænge', time: 1 },
  ] },
  { id: 'd1-05', title: 'Transaktioner', description: 'Hvad sker der, hvis en samlet handling fejler halvvejs?', time: 5, learning: 'Forstå hvorfor relaterede ændringer skal lykkes samlet.', scenarios: [
    { id: '1', title: 'Ufuldstændig operation', time: 2 }, { id: '2', title: 'Ændret rækkefølge', time: 1 }, { id: '3', title: 'Samlet operation', time: 2 },
  ] },
]

export const scenarioCount = exercises.reduce((sum, item) => sum + item.scenarios.filter(s => !s.optional).length, 0)
