# Mirrorlight

Een logische puzzelgame: draai spiegels zodat de lichtstraal alle doelen raakt. Gebouwd met Expo (React Native), JavaScript.

## Wat zit erin (v1.0)

- 4 werelden × 25 levels, automatisch gegenereerd met vaste seeds (iedereen speelt dezelfde levels)
- Dagpuzzel op basis van de datum
- Sterren op basis van par (minimaal aantal zetten, berekend door de solver)
- Hint, ongedaan maken, opnieuw
- Geluid en haptics (aan/uit in instellingen)
- Voortgang lokaal opgeslagen, geen account, geen tracking

## Projectstructuur

```
App.js                    navigatie (simpele stack)
src/engine/board.js       straal volgen, win-check
src/engine/generator.js   levelgenerator
src/engine/solver.js      minimale oplossing + hints
src/engine/levels.js      werelden, moeilijkheidscurve, dagpuzzel
src/screens/              Home, Werelden, Levels, Game, Instellingen
src/components/           Board, Logo, knoppen/sterren
scripts/                  verificatie, geluid, iconen, screenshots
store/                    App Store-teksten en screenshots
docs/privacy.html         privacybeleid (via GitHub Pages)
```

## Lokaal draaien

```bash
npm install
npx expo start          # scan de QR-code met Expo Go op je iPhone
npm run verify          # controleert dat alle levels oplosbaar zijn en de par klopt
```

## Naar de App Store

1. **Apple Developer-account** (99 USD/jaar) op developer.apple.com.
2. **Privacybeleid online zetten**: GitHub → Settings → Pages → Source: "Deploy from a branch", branch `main`, map `/docs`. De URL wordt `https://collinvbeek-ship-it.github.io/spiegelpad/privacy.html`. Pages werkt gratis op een publieke repo.
3. **App aanmaken in App Store Connect**: Apps → + → Nieuwe app. Bundle ID: `nl.collinvbeek.mirrorlight`, naam: Mirrorlight.
4. **Bouwen en insturen**:
   ```bash
   npm install -g eas-cli
   eas login                       # gratis Expo-account
   eas build --platform ios --profile production
   eas submit --platform ios --latest
   ```
   EAS vraagt bij de eerste build om in te loggen met je Apple ID en regelt certificaten zelf.
5. **Gegevens invullen** in App Store Connect met `store/app-store-teksten.md` en de screenshots uit `store/screenshots/en/` (Engels) en `store/screenshots/nl/` (Nederlands).
6. **Insturen voor review.**

## Levels aanpassen

De moeilijkheid per wereld staat in `paramsFor()` in `src/engine/levels.js`. Na een wijziging veranderen de levels. Verhoog dan `LEVEL_VERSION` als er al spelers zijn, en draai `npm run verify`.

## Talen

Alle teksten staan in `src/i18n.js`. Engels is de standaard; staat de iPhone op Nederlands, dan krijgt de speler Nederlands. Een taal toevoegen: kopieer het `en`-blok, vertaal het en voeg de taal toe aan `supportedLocales` in `app.json`.
