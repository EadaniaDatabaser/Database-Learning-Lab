# Dag 2, del 1 - Fra ER-model til logisk datamodel

## Placering og afgrænsning

Denne sektion gennemføres efter undervisningen i relationsmodellen og mapping fra Chen-modellen til relationsmodellen. Den følger stoffet frem til normalisering og stopper før normaliseringsdelen. Den bruger FestivalManager-kravene og det færdige ER-diagram fra dag 1.

Der arbejdes med relationer (tabeller), attributter (kolonner), datatyper, Primary Keys, Foreign Keys, referentiel integritet, kardinalitet, Participation og relevante constraints. Der introduceres ikke SQL, fysisk databaseoprettelse, SQLite, DBML eller normalformer. RealmQuest bliver en separat opgave senere.

## Pædagogisk forløb

Dag 2, del 1 er én samlet øvelse med flere scenarier. Det samme logiske skema bygges videre gennem alle scenarier, fordi hvert trin forstærker den samme model. Ved relationstrinene vises eksempeldata efter kontrollen, så man kan se, hvordan valget virker på konkrete rækker.

| Scenarier | Fokus |
|---|---|
| 1-4 | Arbejd med én entitetstabel ad gangen: Artist, Stage, Concert og Volunteer. Vælg datatyper, viderefør Primary Key og omsæt Genre, Address, Duration og PhoneNumber efter deres attributtype. |
| 5 | Omsæt Stage hosts Concert. Concert får StageID som Foreign Key, fordi én Stage kan være vært for flere Concerts. |
| 6 | Omsæt Volunteer responsible for Stage. Stage får ManagerVolunteerID, der refererer til den ansvarlige Volunteer. |
| 7 | Omsæt Artist performs at Concert med ArtistConcert og en sammensat Primary Key. |
| 8 | Placér Fee separat. Fee hører til den enkelte optræden og kan være Integer for hele beløb eller Decimal for beløb med øre. Decimal er et præcist decimaltal, ikke floating point. |
| 9 | Omsæt Volunteer works at Stage med VolunteerStage og en sammensat Primary Key. |
| 10 | Placér WorkFunction separat. Den beskriver opgaven på den konkrete kombination af Volunteer og Stage. |
| 11-13 | Undersøg constraints ét krav og én tabel ad gangen ud fra ordlyden i K06, K07 og K12. NN og UQ starter uden markeringer og låses, når trinnet godkendes. Godkendte PK- og FK-kolonner låses efter deres respektive kontrol. |
| 14 | Kontrollér den samlede model. Undersøg hvad Foreign Keys ikke kan sikre, og om modellen indeholder svage entiteter. |

Forkerte designvalg bliver synlige i det fælles skema, så de studerende kan undersøge konsekvensen og rette deres model. Et trin bliver låst efter kontrol, naar det danner grundlag for det næste.

## Diagrammer og notation

Chen-diagrammet viser den konceptuelle model. Det logiske skema viser tabeller, kolonner, nøgler og Foreign Key-forbindelser. Crow's foot bruges i det logiske diagram, fordi den viser hver relations maksimum og valgfrihed ved tabellernes ender. Den ene ende knyttes til tabellen, der indeholder Foreign Key; crow's foot viser den ende, hvor flere rækker kan være forbundet.

Ved hver relationscase forklares det konkrete valg: 1:N for Stage og Concert, 1:1 for ansvarlig og Stage samt N:M via koblingstabeller for Performs at og Works at. Fee og WorkFunction ligger på deres respektive koblingstabeller, fordi de beskriver relationen. I constraint-trinnene er Chen-diagrammet skjult, og den relevante formulering fra kravspecifikationen vises direkte; eksempeldata og resultat vises først efter et valgt forsøg.

## Forventet skema

- `Artist(ArtistID, Name, Country, FormationYear)`
- `ArtistGenre(ArtistID, Genre)`
- `Stage(StageID, Name, Capacity, ManagerVolunteerID)`
- `Concert(ConcertID, Date, StartTime, EndTime, StageID)`
- `ArtistConcert(ArtistID, ConcertID, Fee)`
- `Volunteer(VolunteerID, Name, Email, StreetName, HouseNumber, PostalCode, City)`
- `VolunteerPhoneNumber(VolunteerID, PhoneNumber)`
- `VolunteerStage(VolunteerID, StageID, WorkFunction)`

`ArtistID` og `Genre` er sammen Primary Key i `ArtistGenre`. `VolunteerID` og `PhoneNumber` er sammen Primary Key i `VolunteerPhoneNumber`. Begge kolonner i `ArtistConcert` og `VolunteerStage` er både Foreign Keys og en sammensat Primary Key.

`Address` opdeles i de fire simple kolonner. `Duration` beregnes ud fra `StartTime` og `EndTime` og opbevares ikke som en selvstændig kolonne. `Fee` og `WorkFunction` er attributter på deres respektive relationer og bliver kolonner i koblingstabellerne. `HouseNumber` og `PostalCode` gemmes som String, så værdier som 28B, foranstillede nuller og udenlandske postnumre kan bevares.

## Relationer og constraints

- `Concert.StageID` refererer til `Stage.StageID`. K07 gør forbindelsen obligatorisk for hver koncert; `StageID` må ikke være UNIQUE, fordi en scene kan rumme flere koncerter.
- `Stage.ManagerVolunteerID` refererer til `Volunteer.VolunteerID`. K12 kræver `UNIQUE` og `NOT NULL`.
- `Volunteer.Email` er `UNIQUE` og `NOT NULL` ifoelge K06.
- Foreign Keys sikrer, at en reference peger på en eksisterende række. De sikrer ikke, at alle artister har mindst én genre (K02), eller at alle koncerter har mindst én artist (K08). De minimumskrav skal dokumenteres som yderligere forretningsregler.
- FestivalManager-entiteterne har selvstændige ID-nøgler; der er derfor ingen svage entitetstyper i dette domæne, som skal omsættes med Owner Key og Partial Key.

## Afgrænsning fremadrettet

Normalisering tilføjes i en separat sektion efter den tilhørende præsentation. Den senere RealmQuest-opgave starter fra en ny kravspecifikation, hvor de studerende selv udleder både ER-diagram og logisk databaseskema.