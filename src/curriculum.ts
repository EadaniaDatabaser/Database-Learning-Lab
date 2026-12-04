export type ExerciseId = 'd1-01' | 'd1-02' | 'd1-03' | 'd1-04' | 'd1-05' | 'd1-06' | 'd1-07' | 'd1-08' | 'd1-09' | 'd1-10' | 'd1-11' | 'd1-12' | 'd2-01' | 'd2-02'
export type SectionId = 1 | 2
export type DayId = 1 | 2
export type ScenarioMeta = { id: string; title: string }
export type ExerciseMeta = { id: ExerciseId; day?: DayId; section: SectionId; title: string; description: string; learning: string; scenarios: ScenarioMeta[] }

export const exercises: ExerciseMeta[] = [
  { id: 'd1-01', section: 1, title: 'Persistence og serialisering', description: 'Hvad overlever, når spillet lukkes?', learning: 'Skeln mellem data i RAM, serialisering og data på disk.', scenarios: [
    { id: '1', title: 'Unsaved progress' }, { id: '2', title: 'Save and restore' }, { id: '3', title: 'Lost progress' }, { id: '4', title: 'Loading old data' }, { id: '5', title: 'Serialization without saving' }, { id: '6', title: 'Recover the player' }, { id: 'sandbox', title: 'Guided save and restore' },
  ] },
  { id: 'd1-02', section: 1, title: 'Redundans og inkonsistens', description: 'Ens værdier, gentagne oplysninger og konflikter.', learning: 'Vurdér data ud fra reglerne og den betydning, de repræsenterer.', scenarios: [
    { id: '1', title: 'Find konflikter' }, { id: '2', title: 'Klassificér datasæt' }, { id: '3', title: 'Hvad betyder data?' },
  ] },
  { id: 'd1-03', section: 1, title: 'Identifikation og referencer', description: 'Identificér objekter og følg forbindelser mellem dem.', learning: 'Brug identifikatorer og referencer til at repræsentere sammenhænge.', scenarios: [
    { id: '1', title: 'Entydig identifikation' }, { id: '2', title: 'Opret og fortolk referencer' }, { id: '3', title: 'Identitet og ændringer' }, { id: '4', title: 'Ugyldige referencer' },
  ] },
  { id: 'd1-04', section: 1, title: 'Forespørgsler på data', description: 'Find svar ved at følge referencer mellem tabeller.', learning: 'Udled information fra flere datasæt uden SQL.', scenarios: [
    { id: '1', title: 'Find relaterede data' }, { id: '2', title: 'Følg flere referencer' }, { id: '3', title: 'Find manglende sammenhænge' },
  ] },
  { id: 'd1-05', section: 2, title: 'Identifikation af entitetstyper', description: 'Find de selvstændige typer af information i FestivalManager.', learning: 'Skeln mellem entitetstyper, attributter og konkrete entiteter.', scenarios: [
    { id: '1', title: 'Find entitetstyperne' },
  ] },
  { id: 'd1-06', section: 2, title: 'Find attributter for hver entitetstype', description: 'Undersøg én entitetstype ad gangen, og føj dens attributter til diagrammet.', learning: 'Udled attributter fra kravteksten, og bind dem til den entitetstype, de beskriver.', scenarios: [
    { id: '1', title: 'Artist' }, { id: '2', title: 'Scene' }, { id: '3', title: 'Koncert' }, { id: '4', title: 'Frivillig' },
  ] },
  { id: 'd1-07', section: 2, title: 'Attributtyper', description: 'Undersøg sammensatte, flerværdige og afledte attributter.', learning: 'Beskriv hvordan attributværdier er struktureret.', scenarios: [
    { id: '1', title: 'Artist' }, { id: '2', title: 'Scene' }, { id: '3', title: 'Koncert' }, { id: '4', title: 'Frivillig' },
  ] },
  { id: 'd1-08', section: 2, title: 'Stabil identifikation og primærnøgler', description: 'Vurdér de eksisterende attributter, tilføj en surrogate key, og vælg primærnøgler.', learning: 'Begrund behovet for en stabil identifikator, og brug den som Primary Key.', scenarios: [
    { id: '1', title: 'Artist' }, { id: '2', title: 'Scene' }, { id: '3', title: 'Koncert' }, { id: '4', title: 'Frivillig' }, { id: '5', title: 'Vælg Primary Keys' },
  ] },
  { id: 'd1-09', section: 2, title: 'Relationer og relationsattributter', description: 'Forbind entiteter, og placér oplysninger om forbindelsen.', learning: 'Identificér relationstyper og deres attributter.', scenarios: [
    { id: '1', title: 'Find relationerne' }, { id: '2', title: 'Navngiv og forbind' }, { id: '3', title: 'Find relationsattributter' }, { id: '4', title: 'Placér honoraret' }, { id: '5', title: 'Placér arbejdsfunktionen' },
  ] },
  { id: 'd1-10', section: 2, title: 'Kardinalitet ud fra kravene', description: 'Aflæs forbindelsernes maksimum direkte i FestivalManager-kravene.', learning: 'Bestem kardinalitet i begge retninger for hver relation.', scenarios: [
    { id: '1', title: 'Scene og koncert' }, { id: '2', title: 'Artist og koncert' }, { id: '3', title: 'Frivillig og scene: arbejde' }, { id: '4', title: 'Frivillig og scene: ansvar' },
  ] },
  { id: 'd1-11', section: 2, title: 'Participation og Min-Max-notation', description: 'Undersøg obligatoriske forbindelser og minimumsdeltagelse.', learning: 'Angiv participation og Min-Max-regler på begge sider af en relation.', scenarios: [
    { id: '1', title: 'Scene og koncert' }, { id: '2', title: 'Artist og koncert' }, { id: '3', title: 'Almindelig tilknytning' }, { id: '4', title: 'Sceneansvar' }, { id: '5', title: 'Min-Max for relationerne' }, { id: '6', title: 'Vælg notation' },
  ] },
  { id: 'd1-12', section: 2, title: 'Verifikation af ER-diagrammet', description: 'Afprøv FestivalManager-modellen mod krav og konkrete data.', learning: 'Kontrollér at diagrammet understøtter systemets informationsbehov.', scenarios: [
    { id: '1', title: 'Find oplysninger case for case' }, { id: '2', title: 'Afprøv kravene med data' }, { id: '3', title: 'Kontrollér den samlede model' },
  ] },
  { id: 'd2-01', day: 2, section: 1, title: 'Fra ER-model til logisk datamodel', description: 'Omsæt FestivalManager til tabeller, nøgler, referencer og constraints.', learning: 'Forstå hvordan relationer og data repræsenteres i et logisk databaseskema.', scenarios: [
    { id: '1', title: 'Artist' },
    { id: '2', title: 'Stage' },
    { id: '3', title: 'Concert' },
    { id: '4', title: 'Volunteer' },
    { id: 'relation-hosts', title: 'Scene er vært for koncerter' },
    { id: 'relation-responsible', title: 'Frivillig er ansvarlig for scene' },
    { id: 'relation-performs', title: 'Artist optræder ved koncert' },
    { id: 'relation-fee', title: 'Honorar hører til optræden' },
    { id: 'relation-works', title: 'Frivillig arbejder på scene' },
    { id: 'relation-work-function', title: 'Placér WorkFunction' },
    { id: 'constraints-email', title: 'Email: unik og påkrævet' },
    { id: 'constraints-concert', title: 'Koncert skal have en scene' },
    { id: 'constraints-manager', title: 'Sceneansvarlig: én til én' },
    { id: 'constraints-verification', title: 'Samlet kontrol' },
  ] },
  { id: 'd2-02', day: 2, section: 2, title: 'Normalisering til 3NF', description: 'Undersøg om FestivalManager-tabellerne overholder de første tre normalformer.', learning: 'Brug funktionelle afhængigheder til at finde eller afkræfte redundans.', scenarios: [
    { id: '1nf', title: '1NF · Atomare værdier' },
    { id: '2nf-performance', title: '2NF · ArtistConcert' },
    { id: '2nf-work', title: '2NF · VolunteerStage' },
    { id: '2nf-junctions', title: '2NF · Koblingstabeller' },
    { id: '3nf-stage', title: '3NF · Concert og Stage' },
    { id: '3nf-postal-area', title: '3NF · Postnummer og by' },
    { id: 'final-review', title: 'Samlet kontrol til 3NF' },
  ] },
]

export const scenarioCount = exercises.reduce((sum, item) => sum + item.scenarios.length, 0)
export const sectionTitles: Record<SectionId, string> = { 1: 'Data og datalagring', 2: 'ER-modellering' }
export const dayTitles: Record<DayId, { title: string; subtitle: string }> = {
  1: { title: 'Introduktion', subtitle: 'Databaser og datamodellering' },
  2: { title: 'Relationsmodellen', subtitle: 'Logisk datamodel' },
}
