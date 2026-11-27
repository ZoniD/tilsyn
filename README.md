# Hittegods på campus

En app, hvor studerende kan melde ting, de har tabt eller fundet på campus, med billede og position på et kort.

## Funktioner
- Opret bruger, log ind og log ud (Firebase Authentication). Du forbliver logget ind, når appen genstartes.
- Liste over alle åbne meldinger med filter: Alle / Tabt / Fundet (Firestore + `onSnapshot`)
- Ny melding: titel, beskrivelse, billede fra kamera eller album, position fra GPS eller tryk på kortet
- Billeder bliver gemt i Firebase Storage, og deres URL bliver gemt i Firestore
- Detaljeside: ejeren kan redigere, markere som løst og slette. Andre kan kontakte ejeren på e-mail
- Kort over campus med farvede markører. Hold fingeren nede på kortet for at lave en ny melding præcis dér
- Swipe dine egne meldinger til siden for at markere dem som løst (Gesture Handler + Reanimated)

## Filer
| Fil | Indhold |
|---|---|
| `App.js` | Navigation (stack), skifter mellem Login og resten af appen |
| `AuthContext.js` | Context, der deler den indloggede bruger med alle skærme |
| `firebase.js` | Firebase-opsætning: database, storage og auth |
| `theme.js` | Farver, campus-position og hjælpefunktioner |
| `screens/LoginScreen.js` | Login / opret bruger |
| `screens/ListScreen.js` | Liste, filter, swipe og log ud |
| `screens/NewItemScreen.js` | Opret melding: kamera, album, lokation, upload |
| `screens/DetailScreen.js` | Vis, rediger, markér løst og slet |
| `screens/MapScreen.js` | Kort med markører, langt tryk opretter en melding |
| `components/ItemCard.js` | Et kort i listen |
| `components/SwipeRow.js` | Swipe-gesture med animation |

## Firestore-dokument (`items`)
```
type: "tabt" | "fundet"
title, description
imagePath, imageUrl
latitude, longitude
userId, userEmail
createdAt (ms), resolved (bool)
```

## Opsætning af Firebase
1. Opret et projekt på https://console.firebase.google.com, og tilføj en **Web-app**. Kopiér config-objektet ind i `firebase.js`.
2. **Authentication** → Get started → slå **Email/Password** til.
3. **Firestore Database** → Create database. Indsæt reglerne nedenfor under *Rules*.
4. **Storage** → Get started. Indsæt reglerne nedenfor under *Rules*.

Firestore-regler:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /items/{itemId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

Storage-regler:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /images/{fileName} {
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
