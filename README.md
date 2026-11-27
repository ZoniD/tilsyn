# Tilsyn – mangelregistrering på byggepladsen

En mobilapp til byggetilsyn. Rådgiveren opretter byggesager, går rundt på pladsen og registrerer mangler og bemærkninger med foto og GPS-position. Når en mangel er udbedret, swiper man den væk.

Alle sager, adresser og bygherrer i appen er **fiktive testdata**.

## Funktioner
- Opret bruger, log ind og log ud (Firebase Authentication). Du forbliver logget ind, når appen genstartes.
- Sagsliste med søgning, filter for aktive og afsluttede sager og antal åbne mangler pr. sag
- Opret sag: navn, adresse og bygherre. Positionen findes ud fra adressen, din GPS eller et tryk på kortet
- Sag: kort med sagen og dens observationer, statistik og en liste over åbne og udbedrede observationer
- Ny observation: mangel eller bemærkning, titel, beskrivelse, foto fra kamera eller album, og position
- Observation: rediger, markér som udbedret eller genåbn, og slet
- Kort over alle aktive sager. Hold fingeren nede på kortet for at oprette en sag præcis dér
- Swipe en observation til siden for at markere den som udbedret (Gesture Handler + Reanimated)

## Filer
| Fil | Indhold |
|---|---|
| `App.js` | Navigation (stack), skifter mellem Login og resten af appen |
| `AuthContext.js` | Context, der deler den indloggede bruger med alle skærme |
| `firebase.js` | Firebase-opsætning: database, storage og auth |
| `theme.js` | Farver, startposition og hjælpefunktioner |
| `screens/LoginScreen.js` | Login / opret bruger |
| `screens/CaseListScreen.js` | Sagsliste, søgning, filter og log ud |
| `screens/NewCaseScreen.js` | Opret sag, find adresse på kortet |
| `screens/CaseScreen.js` | Sagens kort, statistik og observationer med swipe |
| `screens/NewObservationScreen.js` | Ny observation: kamera, album, lokation og upload |
| `screens/ObservationScreen.js` | Vis, rediger, udbedret/genåbn og slet |
| `screens/MapScreen.js` | Kort over aktive sager, langt tryk opretter en sag |
| `components/PositionPicker.js` | Kort, hvor man vælger en position, og "Brug min position" |
| `components/CaseCard.js` | En sag i listen |
| `components/ObservationCard.js` | En observation i listen |
| `components/SwipeRow.js` | Swipe-gesture med animation |

## Data i Firestore
`cases`
```
name, address, client
status: "aktiv" | "afsluttet"
latitude, longitude
createdBy, createdAt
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
Billederne ligger i Storage under `observations/<caseId>/<tid>.jpg`.

## Opsætning af Firebase
1. Opret et projekt på https://console.firebase.google.com, og tilføj en **Web-app**. Kopiér config-objektet ind i `firebase.js`.
2. **Authentication** → Get started → slå **Email/Password** til.
3. **Firestore Database** → Create database. Indsæt reglerne nedenfor under *Rules*.
4. **Storage** → Get started. Indsæt reglerne nedenfor under *Rules*.

Firestore-regler (alle indloggede medarbejdere deler sagerne):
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

Storage-regler:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /observations/{caseId}/{fileName} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Kør appen
```
npm install
npx expo start
```
Scan QR-koden med Expo Go (SDK 58). På Android henter du Expo Go fra expo.dev/go. Du kan også trykke `a` med Android-emulatoren åben.
