# Dag 1, del 1 · Data og datalagring

## Formål og målgruppe

Dette forløb er en ca. 45 minutters introduktion efter den grundlæggende teori om data, RAM, persistent storage, serialisering, filer, redundans, inkonsistens, identifikation, referencer, tabeller, forespørgsler og DBMS. Studerende kender C#, OOP, UML, konsolprogrammering og MonoGame, men endnu ikke ER-modellering, relationel databasepraksis eller SQL.

Platformen er formativ. Den skal give plads til forsøg, fejl, gentagelser og forklarende feedback. Der gives ingen karakterer, pointstraf eller ranglister.

## Faglige grænser

Første sektion må gerne vise de problemer, som senere modellerings- og databasebegreber løser, men introducerer ikke formelt ER/Chen, Crow's Foot, PK/FK, candidate/super keys, kardinalitet, normalisering, SQL/JOIN, constraints, CASCADE/RESTRICT/SET NULL, fuld ACID, ADO.NET eller ORM.

## Øvelser

| ID | Fokus | Vejledende tid | Indhold |
|---|---|---:|---|
| D1.01 | Persistence og serialisering | 11 min | RAM kontra disk, save/load, crash, gammel gemt tilstand, JSON uden fil, snapshot og guidet save/restore. |
| D1.02 | Redundans og inkonsistens | 10 min | Markér konflikter, klassificér gentagne værdier/oplysninger og sammenlign aktuelle værdier med historiske hændelser. |
| D1.03 | Identifikation og referencer | 18 min | Test egenskabskombinationer, opret biblioteksudlån, indtast ID'er, genskab JSON-data, registrér aflevering, ændr ID og afprøv sletningsstrategier. |
| D1.04 | Forespørgsler | 5 min | Følg referencer gennem Members, Authors, Books og Loans; find både tilstedeværende og manglende sammenhænge. |

Alle scenarier og opgaver er en del af forløbet. Scenarier kan åbnes direkte og frit navigeres.

## Centrale regler og facit

### D1.01 · Persistence

Player starter med Level 1 og 100 Gold. Serialisering giver en JSON-string i RAM; Write File opretter diskdata. Stop/crash tømmer RAM uden autogem. Start indlæser eksisterende savegame, ellers oprettes ny Player. Save/Load kræver en kørende app. Load erstatter ikke-gemte RAM-data. En serialiseret string er et øjebliksbillede.

Scenarier: unsaved progress (efter genstart Level 1/100); save and restore (Level 4/250); crash fra RAM 8/500 med disk 5/200 (gendan 5/200); indlæs gammel data (5/200); serialisér uden Write File og stop (ingen fil); ekstra snapshot-udfordring (serialisér på Level 8, ændr til 9, skriv snapshot); afsluttende mål Level 9/600 efter genstart ved først at indlæse Level 5/200 og derefter gemme den nye tilstand; guidet save/restore.

### D1.02 · Redundans

Vurder altid den beskrevne information og systemregel, ikke kun om tal er ens. Gentagne værdier for forskellige personer er ikke automatisk redundans. Producentens land kan være redundant, hvis det gentages på produkter; modstridende kopier er inkonsistente, men datasættet afslører ikke hvilken værdi der er korrekt. PurchasePrice beskriver en handel; CurrentPrice beskriver én aktuel pris pr. produkt. Samme princip gælder CurrentAddress/AddressAtDelivery og CurrentLevel/LevelAtMatchStart.

Omfang: tre konfliktdatasæt (inklusive ét uden konflikt), otte klassificeringskort og tre par med betydningsforskelle. Alle otte kort skal klassificeres korrekt for at gennemføre scenariet.

### D1.03 · Identifikation og referencer

Biblioteket modellerer fysiske eksemplarer; hvert eksemplar har ét aktivt udlån. MemberID er garanteret unikt; aktuelle kombinationer af navn/fødselsdato/postnummer er ikke fremtidige garantier. En ny identisk person skal kunne oprettes for at vise forskellen.

Members, Books og Loans vises som forbindelser, JSON og tabeller fra samme tilstand. Scenarie 2 kræver både de tre hovedudlån, et gyldigt og et ugyldigt ID-forsøg, genskabelse af JSON-forbindelserne og registrering af en aflevering. Ændring af navn bør ikke bryde udlån; ændring af ID kan. Sletningsstrategi afhænger af krav: Anna beder om at få sin medlemsprofil slettet, mens hun stadig har bøger ude; en webshopkunde beder om at få en forladt kurv slettet, mens produktdata skal bevares.

### D1.04 · Forespørgsler

Find Peters bøger (The Hobbit, Dune), medlemmer med Tolkien-bøger (Peter Jensen, Thomas Larsen; The Silmarillion er ikke udlånt), og medlemmer uden aktive udlån (Maria Nielsen). Ingen SQL-syntaks eller generel query builder.

## Brugerflade og lagring

Brugerfladen er dansk, responsiv og tastaturbetjenelig. RAM/objekter er blå, disk amber, referencer turkis, ID'er lilla, fejl røde og gyldige/gennemførte tilstande grønne; farver står aldrig alene. Progression gemmes lokalt uden login/persondata. Scenarie-reset må ikke slette progression, og nulstilling af progression kræver bekræftelse.

## Implementeringsstatus og kendte afvigelser

Platformen implementerer de fire øvelser som interaktive simulationer med hash-routing. D1.03's referencevisning, JSON og tabeller deler React-tilstand. Scenarie 3 viser Members og Loans samtidig under ændringer. Webshopscenariet viser data før og efter sletning. Se denne liste som en eksplicit implementeringsnote, der skal holdes ajour.
