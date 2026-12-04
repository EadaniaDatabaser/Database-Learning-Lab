# Dag 2, del 2 - Normalisering til 3NF

## Placering og afgrænsning

Sektionen gennemføres efter D2.01 og normaliseringsdelen af Databaser2-præsentationen. Den arbejder videre med FestivalManager-tabellerne og dækker 1NF, 2NF, 3NF samt funktionelle afhængigheder. BCNF, 4NF og 5NF indgår ikke.

Formålet er at undersøge afhængigheder og redundans. Nogle dele af modellen er allerede normaliseret, mens postnummer-casen viser en målrettet ændring under en enkel, afgrænset regel.

## Forløb

| Trin | Fokus |
|---|---|
| 1 | 1NF: atomare værdier og separate rækker for ArtistGenre og VolunteerPhoneNumber. Address er opdelt i dele, og Duration opbevares ikke. |
| 2 | 2NF: Fee i ArtistConcert afhænger af kombinationen ArtistID + ConcertID. |
| 3 | 2NF: WorkFunction i VolunteerStage afhænger af VolunteerID + StageID. |
| 4 | 2NF: ArtistGenre og VolunteerPhoneNumber har ingen ikke-nøgleattributter, som kan være delvist afhængige. |
| 5 | 3NF: kontrollér Concert/Stage. Der kræves ingen ændring, fordi Concert kun har StageID, og sceneoplysningerne allerede ligger i Stage. |
| 6 | 3NF: undersøg gentagelsen af postdistriktsnavnet. I denne danske case kræves en målrettet ændring. |
| 7 | Samlet kontrol: skeln mellem eksisterende opdelinger, der allerede er gode, og den adresseafhængighed, der kræver en ændring under casens regel. |

Trinene bruger én tabel, når afhængigheden kan vurderes dér, og flere tabeller, når afhængigheden går på tværs, som ved Concert/Stage og Volunteer/PostalArea. Normaliseringsøvelsen ændrer ikke D2.01-skemaet automatisk; besvarelser gemmes separat fra skemadata.

## Forventede afhængigheder

- `(ArtistID, ConcertID) → Fee`
- `(VolunteerID, StageID) → WorkFunction`
- `ConcertID → StageID`
- `StageID → Name, Capacity, ManagerVolunteerID`
- `PostalCode → PostalDistrict` i denne forenklede danske case.

Hvis `Stage.Name` eller `Stage.Capacity` kopieres ind i Concert, opstår en transitiv afhængighed gennem StageID, og sceneoplysninger gentages for flere koncerter. Den normaliserede opdeling placerer StageID i Concert og sceneoplysningerne i Stage.

## Postnummer og postdistriktsnavn

Postnummer-casen er bevidst enkel: den handler om postdistriktets navn, fx `8000 → Aarhus C`, og ikke om et vilkårligt lokalt stednavn for en adresse. Med den fastlagte afhængighed `PostalCode → PostalDistrict` gentages navnet i Volunteer, når flere frivillige har samme postnummer.

Den foreslåede struktur er:

- `Volunteer(VolunteerID, ..., PostalCode)` med `PostalCode` som Foreign Key.
- `PostalArea(PostalCode, PostalDistrict)` med `PostalCode` som Primary Key.

Så står postdistriktsnavnet ét sted. Postnummeret bevares som tekst, så eventuelle formater kan bevares. International postnummerunderstøttelse og adressefelter for faktiske lokaliteter er uden for denne lille case; ved flere lande skal nøgle og afhængigheder undersøges igen.

## Forventet resultat

ArtistGenre og VolunteerPhoneNumber bruger sammensatte nøgler, hvor alle attributter er nøgleattributter. ArtistConcert og VolunteerStage har hver en ikke-nøgleattribut, der afhænger af hele den sammensatte nøgle. Concert/Stage kræver ingen ny ændring, fordi sceneoplysningerne allerede er adskilt. I postnummer-casen flyttes det gentagne postdistriktsnavn fra Volunteer til PostalArea. De to cases viser, at normalisering nogle gange bekræfter et eksisterende design, og andre gange kræver en målrettet ændring.
