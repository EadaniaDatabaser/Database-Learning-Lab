# Dag 1, del 2 — ER-modellering

## Placering i undervisningen

Del 2 løses efter de vedhæftede slides. Del 1 slutter før slide 30, hvor præsentationen begynder på datamodellering med ER-diagrammer. Del 2 må derfor bruge begreber fra ER-undervisningen, herunder Chen-notation, entitetstyper, attributter, nøgler, relationer, kardinalitet, participation, Min-Max og svage entitetstyper. Den introducerer ikke SQL, foreign keys, normalisering eller implementering i et DBMS.

## Øvelsesforløb

| ID | Fokus | Hovedaktivitet |
| --- | --- | --- |
| D1.05 | Entitetstyper | Gennemgå hele kravspecifikationen og markér mulige entitetstyper direkte i teksten. Fejlagtige kandidater kan vælges og får en begrundelse. De fire forventede entitetstyper føjes først til modellen efter kontrollen. |
| D1.06 | Attributter | Undersøg Artist, Scene, Koncert og Frivillig i hver sit scenarie. Markér felter i de relevante datakrav; hver valgt attribut bliver automatisk bundet til den entitetstype, scenariet handler om. |
| D1.07 | Attributtyper | Undersøg Artist, Scene, Koncert og Frivillig i samme rækkefølge. For hver entitetstype klassificeres dens attributter som simple, composite eller derived samt single- eller multivalued. |
| D1.08 | Stabil identifikation og primærnøgler | Vurdér de eksisterende attributter én entitet ad gangen. Et nyt krav K15 introducerer behovet for en stabil identifikator; føj derfor en systemtildelt surrogate key til hver entitetstype, og vælg derefter Primary Keys. |
| D1.09 | Relationer og relationsattributter | Find relationer, giv dem navne, vælg entiteter og tegn forbindelserne. Fejlforbindelser vises i diagrammet. Find derefter Fee og WorkFunction i kravene, og placér dem én ad gangen. |
| D1.10 | Kardinalitet ud fra kravene | Afgør maksimum i begge retninger direkte fra det relevante krav for Hosts, Performs at, Works at og Responsible for. Minimumsdeltagelse behandles særskilt i D1.11. |
| D1.11 | Participation og Min-Max | Aflæs minimumsdeltagelse i kravene for alle fire relationer. Angiv derefter min-max særskilt for hver entitetstype og vælg til sidst den notation, du foretrækker. |
| D1.12 | Verifikation | Løs fire informationsbehov hver for sig ved at vælge relevante entiteter og relationer. Afprøv derefter foreslåede data, og kontrollér til sidst hele modellen mod kravene. |

## FestivalManager-krav

Den interaktive sektion indeholder krav K01–K14 i selve brugerfladen, så de kan genbesøges under modelleringen. Den fælles model indeholder Artist, Stage, Concert og Volunteer. Kravene omfatter attributter og deres egenskaber, fire relationer, relationernes attributter Fee og WorkFunction, cardinalities samt minimumsdeltagelse. Stage-ID, Artist-ID, Concert-ID og Volunteer-ID er stabile systemtildelte identifikatorer. Volunteer Email er også unik og obligatorisk, men kan ændres.

Hele kravspecifikationen kan åbnes som et almindeligt panel over øvelsen og følger sidens normale scroll. K07-K14 står i et særskilt, sammenklappeligt afsnit, så relationer og regler kommer i spil efter grundstrukturen. K15 er skjult indtil D1.08. I D1.09 fremhæves entiteterne i kravene, så de studerende kan læse relationerne i forhold til de allerede fundne entitetstyper. Markeringerne bruger farver, men feedback har også tekst, så farver ikke står alene.

Attributarbejdet og klassifikationen af attributtyper er opdelt i fire scenarier, ét for hver entitetstype og altid i rækkefølgen Artist, Scene, Koncert, Frivillig. I D1.06 placeres valgte felter direkte på den aktuelle entitet; i D1.07 vises kun denne entitet i diagrammet. I D1.08 vurderes de eksisterende attributter, og en ny systemtildelt surrogate key føjes til hver entitetstype, før Primary Keys vælges samlet. De formelle betegnelser Candidate Key og Super Key indgår ikke i opgaven.

## Tilstand og pædagogik

FestivalManager-modellen bygges på tværs af D1.05-D1.12 og gemmes lokalt i browseren. Progression og diagrammodel bruger adskilte storage-nøgler. Der er ingen runtime-backend eller persondata. K01-K06 indeholder ingen systemtildelte ID-attributter; K15 introducerer dem først i D1.08 som surrogate keys. Scenarier kan prøves igen, og feedback forklarer reglerne uden pointstraf eller låste scenarier.

### Implementeringsafgrænsninger

- Diagrammet bruger Chen-notation med zoom og panorering. SVG-eksport er fjernet.
- Min-Max-værdierne er gemt i hovedmodellen; visningen kan skiftes mellem klassisk deltagelses-/kardinalitetsnotation og Min-Max-notation.
- Der foretages ingen SQL-forespørgsler og ingen databaseoprettelse.
