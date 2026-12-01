# Dag 1, del 1 · Data og datalagring

## Formål og målgruppe

Dette forløb er en ca. 45 minutters introduktion efter den grundlæggende teori om data, RAM, persistent storage, serialisering, filer, redundans, inkonsistens, identifikation, referencer, tabeller, forespørgsler, DBMS og transaktioner. Studerende kender C#, OOP, UML, konsolprogrammering og MonoGame, men endnu ikke ER-modellering, relationel databasepraksis eller SQL.

Platformen er formativ. Den skal give plads til forsøg, fejl, gentagelser og forklarende feedback. Der gives ingen karakterer, pointstraf eller ranglister.

## Faglige grænser

Første sektion må gerne vise de problemer, som senere modellerings- og databasebegreber løser, men introducerer ikke formelt ER/Chen, Crow's Foot, PK/FK, candidate/super keys, kardinalitet, normalisering, SQL/JOIN, constraints, CASCADE/RESTRICT/SET NULL, fuld ACID, ADO.NET eller ORM.

## Øvelser

| ID | Fokus | Vejledende tid | Indhold |
|---|---|---:|---|
| D1.01 | Persistence og serialisering | 10 min | RAM kontra disk, save/load, crash, gammel gemt tilstand, JSON uden fil, snapshot og fri sandbox. |
| D1.02 | Redundans og inkonsistens | 10 min | Markér konflikter, klassificér gentagne værdier/oplysninger og sammenlign aktuelle værdier med historiske hændelser. |
| D1.03 | Identifikation og referencer | 15 min | Test egenskabskombinationer, opret biblioteksudlån, synkronisér visuel/JSON/tabelvisning, ændr ID og afprøv sletningsstrategier. |
| D1.04 | Forespørgsler | 5 min | Følg referencer gennem Members, Authors, Books og Loans; find både tilstedeværende og manglende sammenhænge. |
| D1.05 | Transaktioner | 5 min | Flyt Sword mellem inventory og stash, fremprovokér tab/duplikering og sammenlign med samlet operation og rollback. |

Kun et repræsentativt udvalg er obligatorisk; ekstra variationer og sandbox er frivillige. Scenarier kan åbnes direkte og frit navigeres.

## Centrale regler og facit

### D1.01 · Persistence

Player starter med Level 1 og 100 Gold. Serialisering giver en JSON-string i RAM; Write File opretter diskdata. Stop/crash tømmer RAM uden autogem. Start indlæser eksisterende savegame, ellers oprettes ny Player. Save/Load kræver en kørende app. Load erstatter ikke-gemte RAM-data. En serialiseret string er et øjebliksbillede.

Scenarier: unsaved progress (efter genstart Level 1/100); save and restore (Level 4/250); crash fra RAM 8/500 med disk 5/200 (gendan 5/200); indlæs gammel data (5/200); serialisér uden Write File og stop (ingen fil); ekstra snapshot-udfordring (serialisér på Level 8, ændr til 9, skriv snapshot); afsluttende mål Level 9/600 efter genstart; sandbox.

### D1.02 · Redundans

Vurder altid den beskrevne information og systemregel, ikke kun om tal er ens. Gentagne værdier for forskellige personer er ikke automatisk redundans. Producentens land kan være redundant, hvis det gentages på produkter; modstridende kopier er inkonsistente, men datasættet afslører ikke hvilken værdi der er korrekt. PurchasePrice beskriver en handel; CurrentPrice beskriver én aktuel pris pr. produkt. Samme princip gælder CurrentAddress/AddressAtDelivery og CurrentLevel/LevelAtMatchStart.

Omfang: tre konfliktdatasæt (inklusive ét uden konflikt), 6–8 klassificeringskort og tre par med betydningsforskelle. Platformen indeholder Logitech/Corsair-konflikt, developer- og filialvariationer samt otte klassificeringskort og tre par.

### D1.03 · Identifikation og referencer

Biblioteket modellerer fysiske eksemplarer; hvert eksemplar har ét aktivt udlån. MemberID er garanteret unikt; aktuelle kombinationer af navn/fødselsdato/postnummer er ikke fremtidige garantier. En ny identisk person skal kunne oprettes for at vise forskellen.

Members, Books og Loans vises som forbindelser, JSON og tabeller fra samme tilstand. Det er muligt at oprette/fjerne forbindelser, indtaste ID'er og opdage ugyldige referencer. Ændring af navn bør ikke bryde udlån; ændring af ID kan. Sletningsstrategi afhænger af krav: biblioteket afviser sletning af et medlem med aktive udlån, mens en indkøbskurvs varelinjer slettes sammen med kurven, men produktdata bevares.

### D1.04 · Forespørgsler

Find Peters bøger (The Hobbit, Dune), medlemmer med Tolkien-bøger (Peter Jensen, Thomas Larsen; The Silmarillion er ikke udlånt), og medlemmer uden aktive udlån (Maria Nielsen). Ingen SQL-syntaks eller generel query builder.

### D1.05 · Transaktioner

Sword (501) skal findes ét sted. Fjern først og fejl giver tab; tilføj først og fejl giver dublet. En samlet operation giver enten Sword kun i Stash eller bevarer Sword kun i Inventory. Dette illustrerer atomicitet, ikke hele ACID.

## Brugerflade og lagring

Brugerfladen er dansk, responsiv og tastaturbetjenelig. RAM/objekter er blå, disk amber, referencer turkis, ID'er lilla, fejl røde og gyldige/gennemførte tilstande grønne; farver står aldrig alene. Progression gemmes lokalt uden login/persondata. Scenarie-reset må ikke slette progression, og nulstilling af progression kræver bekræftelse.

## Implementeringsstatus og kendte afvigelser

Den første version implementerer øvelserne som konkrete interaktive simulationer og hash-routing. D1.03's referencevisning, JSON og tabeller deler React-tilstand. Drag-and-drop er ikke påkrævet, fordi biblioteksreferencer kan oprettes med almindelige valgknapper og formularfelter. Nogle scenarier er komprimeret til ét interaktivt flow; feedback og gennemførelseskrav kan derfor justeres efter underviserens gennemgang. Se denne liste som en eksplicit implementeringsnote, der skal holdes ajour.
