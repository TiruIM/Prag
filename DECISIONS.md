# DECISIONS.md

## ADR-001: Sutimi de punct ca unitate internă în `grade-engine`
- **Context:** JS/TS floating-point introduce erori la fracții și adunări zecimale.
- **Decizie:** Stocăm și calculăm intern în sutimi (`1.00p = 100`), convertim la afișare.
- **Consecință:** Teste deterministe; UI trebuie să facă parse/format la frontieră.

## ADR-002: Fără ponderi procentuale ca model primar
- **Context:** Majoritatea baremelor locale folosesc scala `0..10` (sau se convertesc ușor).
- **Decizie:** Modelul canonic este `0..10` (sutimi).
- **Consecință:** Importul din alte sisteme trebuie să normalizeze în `0..10`.

## ADR-003: Fără scraping automat Moodle
- **Context:** SSO/MFA, fragilitate DOM, risc TOS.
- **Decizie:** Notele se introduc manual; structura materiilor se partajează prin template-uri JSON.
- **Actualizare 2026-12-26:** `Paste-to-Parse` a fost eliminat din V1 (complexitate mare, beneficiu mic pentru numărul de utilizatori vizat).
## ADR-004: Tooling `grade-engine` — TypeScript + Vitest (+ Ajv doar în teste)
- **Context:** Regula TDD cere un test runner; schema JSON trebuie verificată automat contra fixture-urilor.
- **Decizie:** `typescript` (typecheck strict, `lib: ES2022` fără DOM, ca să impunem separarea de UI la compilare), `vitest` ca test runner, `ajv` (draft 2020-12) doar ca devDependency pentru `schema.test.ts`.
- **Consecință:** Zero dependențe de runtime în `grade-engine`. Validarea schemei la import în UI (M2) va decide separat dacă Ajv devine dependență de runtime.

## ADR-005: Rotunjirea pool-urilor (fracții care nu încap în sutimi)
- **Context:** `0.5p / 12` = `4.1666…` sutimi; ADR-001 cere întregi.
- **Decizie:** Valoarea unui item pool = `round_half_up(total × completed / units)`, calculată cu întregi o singură dată per item (ex. `45.83 -> 46`, `45.30 -> 45`). Unitățile peste `units` se iau ca `units`.
- **Consecință:** Erorile de rotunjire nu se acumulează între unități; `12/12` dă mereu exact totalul.

## ADR-006: Semantica regulilor de calcul (confirmată 2026-12-26)
- **Clamp și cap:** orice scor peste `maxHundredths` se ia ca maxim (sub 0 se ia 0), apoi se aplică `capHundredths`; mai departe se folosește doar valoarea după cap.
- **Ordine:** item (clamp → cap) → grup (sumă, inclusiv bonusuri → cap grup) → total (sumă → `totalCapHundredths`, implicit și maxim `1000`).
- **Bonus:** se adună în grupul lui înainte de cap-ul grupului (PL); bonus independent = grup separat fără cap (Psih. Ed.); bonusul contează la gate-uri; bonusul ne-notat nu intră în potențialul maxim de la `remainingToTarget`.
- **Gate:** `coursework` = suma (după cap-uri) grupurilor/itemilor care nu apar în `blocks` ai gate-ului; `group` = totalul plafonat al grupului. Gate picat → itemii/grupurile din `blocks` contează 0.
- **Promovare:** `passed = capped >= passThresholdHundredths && toate gate-urile trecute`. Rotunjirea `half_up_if_passed` se aplică doar după promovare.
- **Binary:** admis dacă toate itemii `required` au `binaryPassed === true`; materiile binary nu intră în medie (`includeInAverage: false`, impus de schemă).
- **Validare:** id-urile (grupuri, itemi, gate-uri) sunt unice în template; fiecare item are exact unul dintre `maxHundredths` / `pool`; `scope: "group"` cere `groupId`.

## ADR-007: Site static local-first, fără backend și fără conturi
- **Context:** Utilizatori puțini (colegi), fără buget pentru bază de date; cerința principală e ca notele fiecărui student să fie private și ușor accesibile de pe telefon.
- **Decizie:** PWA statică (hosting gratuit, ex. GitHub Pages), date în IndexedDB în browserul utilizatorului. Fără server, fără conturi. Partajarea listelor de materii se face prin `SemesterPackage` (fișier sau link cu datele în fragmentul URL), care nu conține note.
- **Consecință:** Confidențialitatea e garantată de arhitectură (notele nu părăsesc dispozitivul). Fără sincronizare automată între dispozitive: transferul se face prin backup `UserSnapshot`. Riscul de pierdere a datelor la ștergerea storage-ului e redus prin reamintiri de backup în UI.
