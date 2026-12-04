# Database Learning Lab

Interaktive databaseøvelser på dansk. Dag 1 introducerer data, datalagring og ER-modellering for FestivalManager. Dag 2 omsætter FestivalManager-modellen til et logisk databaseskema og undersøger normalisering op til tredje normalform.

## Brug projektet lokalt

Du skal have Node.js og npm installeret. Åbn projektmappen i en terminal og kør:

```bash
npm install
npm run dev
```

Terminalen viser adressen til den lokale side. Gemmer du ændringer i koden, opdaterer siden normalt automatisk.

For at kontrollere eller bygge projektet lokalt:

```bash
npm run lint
npm test
npm run build
npm run preview
```

`npm run lint` kører TypeScript-kontrollen. `npm test` kører tests af simulationernes regler. `npm run build` laver den færdige hjemmeside i mappen `dist`, og `npm run preview` viser den build lokalt.

## GitHub Pages og workflows

Siden er allerede sat op på [GitHub Pages](https://eadaniadatabaser.github.io/Database-Learning-Lab/). Når der pushes til `main`, starter GitHub Actions automatisk to workflows:

- **CI** kontrollerer TypeScript, kører tests og bygger siden. Et grønt resultat betyder, at disse kontroller er bestået. CI udgiver ikke siden.
- **Deploy to GitHub Pages** kører de samme kontroller, pakker den byggede side fra `dist` og udgiver den på Pages. Et grønt resultat betyder, at udgivelsen er gennemført. Et rødt resultat betyder, at et trin fejlede; åbn workflowkørslen under fanen **Actions** for at se hvilket trin og fejlbeskeden.

Efter et push kan der gå et øjeblik, før den nye version vises på Pages. Workflowet kan også startes manuelt fra **Actions** med `workflow_dispatch`.

## Projektets indhold

Øvelserne er en statisk webapp uden backend eller ekstern database. Progression gemmes lokalt i browseren. Direkte links til øvelser bruger hash-navigation, så de virker på GitHub Pages.

- `src/app/` indeholder appens visning og navigation.
- `src/curriculum.ts` registrerer øvelser og scenarier.
- `src/exercises/` indeholder øvelsernes brugerflade og simulationer.
- `src/components/` indeholder genbrugelige UI-komponenter.
- `tests/` indeholder tests.
- `docs/` indeholder undervisningsspecifikationen og arkitekturdetaljer.

Se [specifikationen for dag 1, del 1](docs/day-1-part-1.md), [specifikationen for ER-modelleringen](docs/day-1-part-2.md), [specifikationen for dag 2, del 1](docs/day-2-part-1.md), [normaliseringssektionen for dag 2](docs/day-2-part-2.md) og [arkitekturbeskrivelsen](docs/architecture.md).
