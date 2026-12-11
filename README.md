# Tilsyn – mangelregistrering på byggepladsen

En mobilapp til byggetilsyn. Rådgiveren opretter byggesager, går rundt på pladsen og registrerer mangler og bemærkninger med foto og GPS-position. Når en mangel er udbedret, swiper man den væk.

Alle sager, adresser og bygherrer i appen er **fiktive testdata**.

## Funktioner
- Opret bruger, log ind og log ud (Firebase Authentication). Du forbliver logget ind, når appen genstartes. Øverst på sagslisten kan du se, hvem du er logget ind som
- Sagsliste med søgning, filter for aktive og afsluttede sager og antal åbne mangler pr. sag. Du ser kun de sager, du er deltager på
- Inviter kolleger med deres e-mail, allerede når sagen oprettes. Den, der opretter sagen, er admin og den eneste, der senere kan invitere eller fjerne deltagere
- Opret sag: navn, adresse og bygherre. Positionen findes ud fra adressen, din GPS eller et tryk på kortet
- Sag: kort med sagen og dens observationer, statistik og en liste over åbne og udbedrede observationer
- Ny observation: mangel eller bemærkning, titel, beskrivelse, foto fra kamera eller album, og position
- Observation: tryk på billedet for at se det i stor størrelse. Kun den, der har oprettet observationen, kan redigere titel og beskrivelse, markere den som udbedret (mangel) eller afklaret (bemærkning), genåbne og slette den
- Kommentarer: alle deltagere kan skrive kommentarer til en observation og slette deres egne
- Kort over alle aktive sager. Hold fingeren nede på kortet for at oprette en sag præcis dér
- Swipe din egen observation til siden for at markere den som udbedret/afklaret (Gesture Handler + Reanimated)

## Filer
| Fil | Indhold |
|---|---|
| `App.js` | Navigation (stack), skifter mellem Login og resten af appen |
| `AuthContext.js` | Context, der deler den indloggede bruger med alle skærme |
| `firebase.js` | Firebase-opsætning: database og auth |
| `supabase.js` | Supabase-klient til billed-upload |
| `theme.js` | Farvepalette, skygge, startposition og hjælpefunktioner |
| `screens/LoginScreen.js` | Login / opret bruger |
| `screens/CaseListScreen.js` | Sagsliste, søgning, filter og log ud |
| `screens/NewCaseScreen.js` | Opret sag, find adresse på kortet, inviter deltagere |
| `screens/CaseScreen.js` | Sagens kort, statistik og observationer med swipe |
| `screens/NewObservationScreen.js` | Ny observation: kamera, album, lokation og upload |
| `screens/ObservationScreen.js` | Vis, rediger, udbedret/genåbn og slet |
| `screens/MapScreen.js` | Kort over aktive sager, langt tryk opretter en sag |
| `screens/MembersScreen.js` | Deltagere på en sag. Admin kan invitere og fjerne |
| `components/PositionPicker.js` | Kort, hvor man vælger en position, og "Brug min position" |
| `components/CaseCard.js` | En sag i listen |
| `components/ObservationCard.js` | En observation i listen |
| `components/SwipeRow.js` | Swipe-gesture med animation |
| `components/ImageViewer.js` | Viser et billede i fuld skærm (Modal) |
| `components/InviteField.js` | Felt til at invitere en deltager med e-mail |
| `components/Avatar.js` | Rund cirkel med forbogstavet i en e-mail |
| `components/SegmentedControl.js` | Faneknapper, fx Aktive / Afsluttede |
| `components/Comments.js` | Kommentarer til en observation i realtid |

## Data i Firestore
`cases`
```
name, address, client
status: "aktiv" | "afsluttet"
latitude, longitude
createdBy, createdAt
members: [e-mails]   (deltagere, som kan se sagen. createdBy er admin)
```
`observations` (hører til en sag via `caseId`)
```
caseId
category: "mangel" | "bemaerkning"
title, description
imagePath, imageUrl
latitude, longitude
createdBy, createdAt
fixed (bool), fixedAt
```
`observations/{id}/comments` (undersamling med kommentarer)
```
text, author, createdAt
```
Billederne ligger i **Supabase Storage** i bucket'en `observations` under `<caseId>/<tid>.jpg`. Firestore gemmer stien og den offentlige URL.

## Teknologier
- **Firebase Authentication**: login med e-mail og adgangskode
- **Cloud Firestore**: sager og observationer i realtid
- **Supabase Storage**: billeder. Firebase Storage kræver Blaze-planen, så billederne ligger i Supabase.
- **@expo/vector-icons** (Ionicons): ikoner i hele appen

## Opsætning
**Firebase**
1. Opret et projekt, og tilføj en Web-app. Config indsættes i `firebase.js`.
2. Authentication: slå Email/Password til.
3. Firestore: opret databasen, og brug denne regel:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Supabase**
1. Opret et projekt. URL og publishable key indsættes i `supabase.js`.
2. Kør i SQL Editor:
```sql
insert into storage.buckets (id, name, public)
values ('observations', 'observations', true);

create policy "Upload billeder" on storage.objects
for insert to anon, authenticated
with check (bucket_id = 'observations');

create policy "Se billeder" on storage.objects
for select to anon, authenticated
using (bucket_id = 'observations');

create policy "Slet billeder" on storage.objects
for delete to anon, authenticated
using (bucket_id = 'observations');
```

## Kør appen
```
npm install
npx expo start
```
Scan QR-koden med Expo Go (SDK 58). På Android henter du Expo Go fra expo.dev/go. Du kan også trykke `a` med Android-emulatoren åben.
