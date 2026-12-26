# CLAUDE.md

## Rol și mod de lucru
Lucrezi în regim **Spec-Driven Development**. `SPEC.md`, `DECISIONS.md` și `schemas/course-template.schema.json` sunt sursa de adevăr.

## Reguli stricte
1. **Nu inventa cerințe.** Dacă o regulă nu e în `SPEC.md`, oprește-te și întreabă înainte de a o codifica.
2. **Plan înainte de cod.** Pentru orice task, prezintă: (a) fișierele atinse, (b) invarianții/edge cases, (c) testele noi. Așteaptă confirmarea pe task-uri mari.
3. **Separare strictă.** `packages/grade-engine` nu are voie să importe React, DOM, `localStorage`, `fetch` sau librării de UI.
4. **Precizie numerică.** În `grade-engine`, calculele interne se fac în sutimi de punct (`int`, `0..1000` pentru scala `0..10`), nu floating-point brut.
5. **TDD pe reguli.** Orice regulă de plafonare, prag (gate), bonus sau rotunjire vine cu teste unitare înainte de refactor.
6. **Diff-uri mici.** Nu rescrie fișiere întregi fără motiv și nu adăuga dependențe noi fără justificare în `DECISIONS.md`.
## Git, documentare și organizare (fără să mai ceri confirmare)
Repo: `https://github.com/TiruIM/Prag` (remote `origin`, branch `main`). Proiect de portofoliu: istoricul trebuie să fie curat și lizibil.
1. **Commit după fiecare unitate logică terminată** (o funcționalitate, un fix, o actualizare de documentație), doar după ce testele și typecheck-ul trec. Apoi `git push origin main`.
2. **Mesaje de commit:** Conventional Commits, în engleză (`feat(grade-engine): ...`, `fix: ...`, `docs: ...`, `test: ...`, `chore: ...`), cu un corp scurt care explică *de ce*.
3. **Commit-uri mici:** nu amesteca refactorizări cu funcționalități noi; nu face commit la cod care nu compilează.
4. **Niciodată în repo:** `node_modules/`, build-uri, `.env*`, chei, date personale sau note reale ale studenților.
5. **Documentația ține pasul cu codul:** la orice schimbare de comportament actualizează `SPEC.md` (cerințe), `DECISIONS.md` (decizii noi = ADR nou), `README.md` (status, roadmap, cum se rulează).
6. **Organizare:** fișierele noi ajung în structura descrisă în `README.md` (`packages/`, `apps/`, `schemas/`, `fixtures/`, `docs/`); nu lăsa fișiere temporare în rădăcină.
