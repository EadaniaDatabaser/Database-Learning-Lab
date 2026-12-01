# Arbejdsregler for Database Learning Lab

## Arkitektur

- React-komponenter og navigation ligger i `src/app/`.
- Tilgængelige dage, sektioner og øvelser registreres i `src/curriculum.ts`.
- Øvelseskode ligger under `src/exercises/day-N/part-N/`.
- Genbrugelige UI-komponenter ligger i `src/components/`.
- Domænelogik og simulationer skal holdes adskilt fra præsentationslaget, hvor det giver mening.
- Progression gemmes lokalt gennem `src/progress/storage.ts`.
- Der er ingen runtime-backend eller ekstern database.

## Pædagogiske principper

- Sprog i brugerfladen og feedback er dansk; kode og datafelter navngives som udgangspunkt på engelsk.
- Øvelserne er formative: ingen pointstraf, karakterer, ranglister eller låste scenarier.
- Feedback forklarer den faglige pointe og hjælper den studerende videre uden at udskamme.
- Giv flere meningsfulde handlinger, når fagmålet lægger op til det.
- Introducér ikke formel notation eller begreber før det er angivet i undervisningsspecifikationen.
- De faglige afgrænsninger i `docs/day-1-part-1.md` må ikke ændres uden underviserens godkendelse.

## Scenarie- og tilstandskrav

- Scenarier skal kunne nulstilles uafhængigt, og starttilstanden skal være deterministisk.
- Facit eller validering må ikke afsløre løsningen før den studerende har forsøgt.
- Progression gemmes lokalt og må ikke indeholde personoplysninger.
- Den simulerede savegame i D1.01 skal holdes adskilt fra platformens progressionsdata.
- Forskellige visninger af samme datasæt skal afledes af én fælles tilstand.

## Tilgængelighed og deployment

- Interaktive funktioner skal kunne bruges med tastatur og have tydelige labels og focus-states.
- Drag-and-drop skal have et klik- eller tastaturalternativ.
- Farver er aldrig den eneste indikator på feedback eller datatilstand.
- Animationer respekterer `prefers-reduced-motion`.
- Appen skal fungere som statiske filer under repository-prefix på GitHub Pages.
- Direkte øvelseslinks bruger hash-routing; undgå afhængighed af server-side rewrites.
- Ændr ikke CI/deployment til at pushe eller oprette eksterne repositories automatisk.

## Kvalitet og nye øvelser

- Tilføj tests af domæneregler, gennemførelseskriterier og vigtige fejltilstande.
- Kør `npm run lint`, `npm test` og `npm run build`, før en implementering afleveres.
- Når en øvelse tilføjes, opdatér curriculum, renderer, tests og dokumentation.
- Registrér afvigelser fra den faglige specifikation i dokumentationen.
