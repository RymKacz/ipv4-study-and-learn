# IPv4 Trainer

Kompletna aplikacja webowa do nauki adresowania IPv4 dla ucznia technikum informatycznego przygotowującego się do egzaminu zawodowego.

## Co zawiera aplikacja

- teoria IPv4 w 8 lekcjach z przykładami, grafikami ASCII, podsumowaniem i mini quizami,
- generator ćwiczeń z adresem sieci, broadcastem, pierwszym i ostatnim hostem,
- quiz z pulą 520 losowo generowanych pytań,
- egzamin próbny: 40 pytań, 60 minut, wynik procentowy, ocena i lista błędów,
- kalkulator IPv4 z obliczeniami krok po kroku,
- moduł nauki binarnej,
- XP, poziomy, odznaki, streak dni nauki i statystyki,
- zapis danych w `localStorage`, bez backendu.

## Uruchomienie krok po kroku

1. Otwórz terminal w folderze projektu.
2. Zainstaluj zależności:

   ```bash
   npm install
   ```

3. Uruchom aplikację:

   ```bash
   npm run dev
   ```

4. Otwórz adres pokazany w terminalu, zwykle:

   ```text
   http://localhost:5173
   ```

5. Sprawdź wersję produkcyjną:

   ```bash
   npm run build
   npm run preview
   ```

## Struktura projektu

```text
ipv4-trainer/
├── index.html
├── .gitignore
├── package-lock.json
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── types.ts
    ├── vite-env.d.ts
    ├── components/
    │   ├── BinaryModule.tsx
    │   ├── CalculatorModule.tsx
    │   ├── Dashboard.tsx
    │   ├── ExamModule.tsx
    │   ├── ExercisesModule.tsx
    │   ├── Layout.tsx
    │   ├── ProgressRing.tsx
    │   ├── QuestionCard.tsx
    │   ├── QuizModule.tsx
    │   ├── StatisticsModule.tsx
    │   └── TheoryModule.tsx
    ├── data/
    │   ├── badges.ts
    │   └── lessons.ts
    └── lib/
        ├── ipv4.ts
        ├── questionBank.ts
        └── storage.ts
```

## Najważniejsze pliki

- `src/lib/ipv4.ts` - obliczenia IPv4, CIDR, maski, hosty, broadcast i zadania binarne.
- `src/lib/questionBank.ts` - generator pytań quizu i egzaminu.
- `src/lib/storage.ts` - zapis postępów w `localStorage`.
- `src/data/lessons.ts` - treści 8 lekcji.
- `src/components/*` - osobne moduły aplikacji.

## Dane lokalne

Postępy zapisują się w przeglądarce pod kluczem:

```text
ipv4-trainer-progress-v1
```

Aby wyzerować postęp, usuń dane strony w przeglądarce albo wykonaj w konsoli DevTools:

```js
localStorage.removeItem("ipv4-trainer-progress-v1");
```
