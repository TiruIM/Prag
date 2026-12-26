# Prag

Prag ajută studenții să-și urmărească punctajele pe materii: praguri de promovare, plafonări, bonusuri, condiții de intrare în examen și simulări „ce-ar fi dacă” (What-If).

Fiecare student își configurează singur materiile, printr-un formular. Lista de materii (fără note) se poate trimite colegilor, ca să nu o configureze fiecare de la zero.

> **Status:** în dezvoltare. Motorul de calcul (`grade-engine`) e gata și testat; interfața web urmează.

## Funcționalități

| Funcționalitate | Status |
|---|---|
| Motor de calcul: plafonări, bonusuri, gate-uri, rotunjire, What-If, „cât îmi mai trebuie” | ✅ M1 |
| Organizare Facultate → An → Semestru → Materii, semestru implicit | ⏳ M2–M3 |
| Formular de configurare a materiilor, cu previzualizare live | ⏳ M3 |
| Media semestrului ponderată pe credite | ⏳ M2 |
| Partajarea listei de materii (fișier sau link), import selectiv | ⏳ M2–M4 |
| Backup / restaurare cu note | ⏳ M2 |
| Site instalabil pe telefon (PWA), funcționează offline | ⏳ M3–M4 |

## Confidențialitate

Nu există server și nici conturi. Notele stau doar în browserul tău (IndexedDB) și nu pleacă de pe dispozitiv. Când partajezi o listă de materii, se exportă doar structura de punctare, niciodată notele. Pentru alt dispozitiv folosești backup-ul (export/import fișier).

## Cum funcționează calculul

Toate valorile sunt numere întregi în **sutimi de punct** (`5.00p = 500`), pe scala `0..10`, ca să nu apară erori de rotunjire floating-point.

1. **Probă:** scorul peste maxim se ia ca maxim, apoi se aplică plafonul probei (ex. teme `1.2 → 1.0`).
2. **Componentă (grup):** suma probelor, inclusiv bonusurile, apoi plafonul grupului (ex. parcurs `4.90 + 0.25 → 5.00`).
3. **Condiții de intrare (gate):** dacă parcursul e sub minim, examenele blocate contează 0.
4. **Total:** suma componentelor, plafonată la maxim `10.00`.
5. **Promovare:** total `>= 5.00` și toate condițiile îndeplinite. `4.99` nu promovează și nu se rotunjește.
6. **Rotunjire:** doar după promovare, half-up la întreg (`5.49 → 5`, `5.50 → 6`).

Detalii: [`SPEC.md`](SPEC.md) și [`DECISIONS.md`](DECISIONS.md).

## Structura proiectului

```
Prag/
├── packages/
│   └── grade-engine/     # motorul de calcul, TypeScript pur (fără UI/DOM), cu teste
│       ├── src/
│       └── test/
├── apps/                 # (urmează) site-ul web PWA
├── schemas/              # JSON Schema pentru template-ul de materie
├── fixtures/             # materii-exemplu folosite în teste și ca modele de pornire
├── docs/exemple/         # barem-uri reale folosite ca sursă pentru exemple
├── SPEC.md               # cerințe (sursa de adevăr)
├── DECISIONS.md          # decizii de arhitectură (ADR)
└── CLAUDE.md             # reguli de lucru pentru asistentul de cod
```

## Rulare locală

Necesită [Node.js](https://nodejs.org/) 20+.

```bash
cd packages/grade-engine
npm install
npm test           # testele unitare (Vitest)
npm run typecheck  # verificare TypeScript strictă
```

## Roadmap

- **M1:** `grade-engine`: calcul, validare, What-If, fezabilitate. ✅
- **M2:** modelul de date (ierarhie, setări), media ponderată, formatele de partajare și backup, salvare în IndexedDB.
- **M3:** site-ul web: navigare, dashboard, formularul de materii, What-If.
- **M4:** partajare prin link și fișier, ecranul de import selectiv, publicare pe hosting gratuit.

## Metodologie

Proiectul folosește Spec-Driven Development și TDD: cerințele sunt scrise în `SPEC.md` înainte de cod, iar fiecare regulă de calcul vine cu teste unitare.
