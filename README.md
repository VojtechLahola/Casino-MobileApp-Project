# Casino Mobile App

Mobilní aplikace kasina, ve které se hraje jen o virtuální kredity. Hráč se přihlásí
e-mailem a heslem, hraje čtyři hry (Coin Flip, Kolo štěstí, Kostky, Miny), vidí historii
svých her a soutěží s ostatními hráči v online žebříčku.

**Git repozitář:** https://github.com/VojtechLahola/Casino-MobileApp-Project

## Funkce

- Registrace, přihlášení a obnovení zapomenutého hesla e-mailem (Firebase Authentication)
- Hry: Coin Flip, Kolo štěstí, Kostky, Miny
- Peněženka s kredity, doplnění kreditů jednou za 24 hodin, denní limit sázek
- Historie odehraných her
- Online žebříček hráčů s nejvyšší výhrou (Firestore, aktualizuje se živě)
- Profil s fotkou z fotoaparátu nebo galerie, vibrace při výsledku hry
- Nastavení: světlý / tmavý režim, čeština / angličtina
- Role uživatelů: admin (správa zůstatku a historie), tester, hráč

## Použité technologie

| Technologie | Použití |
| --- | --- |
| Ionic 9 + Angular 22 | Uživatelské rozhraní a logika aplikace |
| Capacitor 9 | Běh na Androidu, fotoaparát, vibrace, ukládání dat (Preferences) |
| Firebase Authentication | Účty uživatelů a obnova hesla |
| Cloud Firestore | Online žebříček hráčů |
| TypeScript, SCSS | Jazyk a styly |
| Vitest, Playwright | Unit testy a end-to-end testy |
| ESLint, Prettier | Kontrola a formátování kódu |

## Sestavení a spuštění

Potřeba: Node.js a npm. Pro Android navíc Android Studio.

```bash
npm ci          # instalace závislostí
npm start       # spuštění v prohlížeči na http://localhost:4200
```

Spuštění na Androidu:

```bash
npm run build           # sestaví web do složky www/
npx cap sync android    # zkopíruje build do Android projektu
npx cap open android    # otevře projekt v Android Studiu, odtud Run ▶
```

Testy a kontroly:

```bash
npm run test:unit    # unit testy (Vitest)
npm run test:e2e     # end-to-end test (Playwright)
npm run check        # lint, formátování a produkční build
```

### Nastavení Firebase

Konfigurace projektu je v `src/environments/firebase.config.ts`. Ve Firebase Console musí být:

1. **Authentication → Sign-in method:** zapnutý **Email/Password**.
2. **Firestore Database:** vytvořená databáze a v záložce **Rules** vložená pravidla ze souboru
   `firestore.rules` (tlačítko **Publish**).

## Rozdělení práce v týmu

| Člen týmu | Co udělal |
| --- | --- |
| Vojtěch Lahola | Přihlašovací obrazovka s Firebase, obnova hesla, žebříček hráčů, nastavení (tmavý režim, účet, denní limit sázek), doplnění kreditů 1× za 24 h, ikona aplikace, opravy hry Miny |
| Mofrus | Založení projektu, navigace a vzhled, logika her, Coin Flip a Kolo štěstí, role uživatelů a administrace, fotka z fotoaparátu, testy |
| ayeitzfire | Kostky, Miny, historie her, profil s fotkou a vibrace |
| Ondřej Šubert | Peněženka a ukládání dat, profil hráče, čeština a angličtina, vylepšená zpětná vazba výsledků her |
