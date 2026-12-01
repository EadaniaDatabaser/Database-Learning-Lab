# Database Learning Lab

Interaktive, dansksprogede databaseøvelser til datamatikeruddannelsens andet semester. Første version dækker Dag 1, del 1: data og datalagring.

## Teknologi

- React og TypeScript
- Vite til lokal udvikling og statisk build
- Node.js' indbyggede test-runner til simulationstests
- Hash-baseret navigation, så direkte scenarielinks virker på GitHub Pages
- LocalStorage til lokal progression; øvelserne kræver ingen server eller database

## Forudsætninger

- Node.js 24 LTS (eller en kompatibel version angivet i `package.json`)
- npm, som følger med Node.js
- Git

## Kør lokalt

```bash
npm install
npm run dev
```

Første `npm install` henter dependencies og opretter `package-lock.json`. Commit lockfilen til Git, så lokale installationer og CI bruger de samme afhængighedsversioner. Vite viser adressen til udviklingsserveren i terminalen.

## Kvalitetstjek og production build

```bash
npm run lint
npm test
npm run build
npm run preview
```

`npm run preview` viser den færdige statiske build lokalt.

## GitHub Pages

1. Opret et offentligt repository med navnet `databaser` i den relevante organization, og push projektet til repositoryets `main`-branch.
2. Åbn repositoryets **Settings → Pages**.
3. Vælg **GitHub Actions** som build and deployment source.
4. Workflowet `.github/workflows/deploy.yml` kører lint, tests og build ved push til `main`, før det deployer build-artifactet.
5. Når kørslen er grøn, findes adressen under **Settings → Pages**. For repositoryet `databaser` vil den normalt være `https://ORGANIZATION.github.io/databaser/`.

CI kører også ved pull requests til `main`. Ingen repository eller remote oprettes automatisk af projektet.

## Tilføj en øvelse

1. Opret en øvelsesmappe under `src/exercises/day-N/part-N/`.
2. Implementér øvelsens domænelogik separat fra dens visning, hvor det er praktisk.
3. Tilføj metadata og scenarier i `src/curriculum.ts`.
4. Tilføj en renderer i `src/app/Exercise.tsx`.
5. Brug genbrugelige komponenter fra `src/components/`, og registrér gennemførelse med den eksisterende progressionsfunktion.
6. Tilføj tests for simulationens regler og gennemførelseskriterier.
7. Opdatér den pædagogiske reference i `docs/`.

## Projektstruktur

Se [arkitekturbeskrivelsen](docs/architecture.md) og [undervisningsspecifikationen](docs/day-1-part-1.md).
