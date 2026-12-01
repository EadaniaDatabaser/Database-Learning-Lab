# Arkitektur

Appen er en statisk React/TypeScript-webapp bygget med Vite. Hash-routing gør, at scenarielinks fungerer ved direkte åbning på GitHub Pages uden serverkonfiguration. Vite bruger repository-prefixet `database-learning-lab` i Actions-buildet.

## Lag

- `src/app/`: skal, navigation og valg af øvelseskomponent.
- `src/curriculum.ts`: central metadataregistrering.
- `src/exercises/`: øvelser og små domænemodeller.
- `src/components/`: fælles paneler, feedback og tabeller.
- `src/progress/`: lokal, versionsmærket progression med robust indlæsning.

Progression bruger nøglen `database-learning-lab:progress:v1`. Den simulerede savegame i øvelse D1.01 håndteres separat i øvelsens tilstand og blandes ikke med progressionen.

## Udvidelse

En ny øvelse registreres i curriculum, får en separat komponent under den relevante dag/sektion og tilføjes som en case i øvelsesvælgeren. Delte simulationer skal bo i `src/exercises/shared/`, så de kan testes uden UI.

## Deployment

Pull requests og push til `main` kører lint, tests og build. Vite bruger repository-navnet fra GitHubs `GITHUB_REPOSITORY`-miljøvariabel som project-site-prefix, så repositoryet kan hedde `databaser` uden hardcodede asset-stier. Deploy-workflowet uploader `dist/` som GitHub Pages-artifact og deployer først efter et succesfuldt build. Repository-indstillingen Pages skal sættes til GitHub Actions.
