# SPEC.md — Prag (Grade Engine & Local-First PWA)

## 1. Scop V1
Site web static, instalabil pe telefon (PWA), local-first, pentru urmărirea punctajelor, pragurilor,
plafonărilor și simulării What-If. Utilizatorul își configurează singur materiile printr-un formular
(fără cunoștințe de cod) și poate partaja lista de materii cu colegii (fără note).

## 2. Non-Goals (explicit excluse din V1)
- Restanțe, reexaminări, comisii, refaceri de an.
- Sincronizare automată / scraping din Moodle (SSO/MFA/TOS).
- `Paste-to-Parse` (lipire text din Moodle/Excel): eliminat; notele se introduc manual.
- Ponderi procentuale ca model intern (totul se normalizează pe scala `0..10`).
- Backend, bază de date, conturi și sincronizare între dispozitive. Transferul între dispozitive se face prin backup (export/import fișier).

## 3. Modelul de scală și rotunjire
- Scala internă: `0..10` (stocată/calculată în sutimi: `0..1000`).
- Prag promovare: `>= 5.00` (`500` sutimi). `4.99` (`499`) NU promovează și NU se rotunjește la `5`.
- Rotunjire finală (`finalRounding`):
  - `half_up_if_passed`: doar dacă `passed === true`, rotunjire clasică la întreg (`.50` -> sus); altfel rămâne valoarea ne-rotunjită la întreg (afișată cu 2 zecimale).
  - `none`: păstrează zecimalele (afișare 2 zecimale).
- `includeInAverage`: boolean, implicit `true`. Controlează dacă materia intră în media generală.

## 4. Tipuri de materii
- `points`: evaluare pe puncte (cu grupuri, itemi, fracții, plafoane, bonusuri, gates).
- `binary`: admis/respins (ex. Educație fizică — criterii prezență/probe).

## 5. Exemple de referință (din setul inițial)
Materiile de mai jos sunt **exemple**, nu sunt hardcodate în aplicație. Ele servesc ca teste pentru engine
(`fixtures/unipol-semester-1.json`) și ca modele de pornire („Pornește de la un model”) în editorul de materii.
- **USO**: prezență lab = `0.5p` împărțit egal la `12` unități (fracție exactă internă); `hw` `max 1.2p`, `cap 1.0p`; `mid_practical` `cap 4.0p`; `totalCap: 10`; gate `coursework >= 2.5p` pentru acces la examenele finale[cite: 4, 5].
- **PCLP**: parcurs `5p` + examen final `5p`; gate parcurs `>= 2.5p`[cite: 4, 5].
- **PL**: bonus `0.25p` se adaugă la parcurs și apoi parcursul se plafonează la `5.0p` (ex. `4.9 + 0.25 -> 5.0`)[cite: 5].
- **ALGAED / AMat**: fără gate de intrare în examen; activitate seminar `cap 1.0p` (max 1 ieșire/seminar)[cite: 4, 5].
- **Psih. Ed.**: `totalCap: 10` (din `12.6p` brut); bonus prezență curs separat[cite: 4, 5].
- **TC / Engl.**: prag `5.0p`[cite: 4, 5].
- **Sport**: `binary` (`pass/fail`)[cite: 4, 5].

## 6. Mod What-If și Import/Export
- What-If rulează peste o copie a stării curente; nu suprascrie notele reale.
- `CourseTemplate`: structura materiei + reguli + probe (fără scorurile studentului).
- `SemesterPackage` (partajare): numele facultății/anului/semestrului + lista de `CourseTemplate`. **Nu conține niciodată note.**
  - Se trimite ca fișier `.json` sau ca link cu datele comprimate în fragmentul URL (`#...`), fără server.
  - Import selectiv: previzualizare cu bife per materie; destinația e un semestru nou sau existent;
    la conflict (același `code` în semestrul destinație) utilizatorul alege `Înlocuiește` / `Păstrează ambele` / `Sari`.
  - După import, utilizatorul poate șterge materii (ex. opționalul colegului) și adăuga altele.
- `UserSnapshot` (backup personal): toată ierarhia + template-uri + note + statusuri + scenarii What-If + setări.

## 7. Criterii de acceptanță V1
- Toate testele din `packages/grade-engine` trec (inclusiv gate-uri, caps, `4.99` vs `5.50`, `PL` bonus, `USO` fracție 12).
- CRUD complet pe facultăți, ani, semestre, materii și probe din UI (fără editare JSON).
- Semestrul implicit se deschide direct din Dashboard.
- Export/import `SemesterPackage` (fișier + link) cu import selectiv; export/import `UserSnapshot`.
- Media ponderată pe semestru conform §9.
- PWA instalabilă, funcțională offline, publicată pe hosting static gratuit.

## 8. Organizare: Facultate → An → Semestru → Materii
- Exact trei niveluri fixe: `Faculty` → `Year` → `Semester`; materiile aparțin unui semestru.
- Fiecare materie din semestru are un `id` intern unic (independent de `code`), ca două materii cu același cod să nu se confunde.
- Setări: `defaultSemesterId` (opțional). Dashboard-ul deschide direct semestrul implicit; navigarea se face cu breadcrumb (`Facultate › An › Semestru`).
- Ștergerea unui nivel cere confirmare și șterge tot conținutul lui; dacă se șterge semestrul implicit, `defaultSemesterId` devine gol.

## 9. Media pe semestru
- Media = `Σ(credite × notă finală rotunjită) / Σ credite`, peste materiile cu `includeInAverage === true`.
- Nota folosită este `finalHundredths` din engine (după `finalRounding`); calculul se face în sutimi, cu rotunjire half-up la sutimi la împărțire.
- Materiile `binary` nu intră în medie.
- **De confirmat:** materiile încă nepromovate sau fără note intră în medie, sau media se afișează doar din materiile promovate (marcată „parțială” până la promovarea tuturor)?

## 10. Editorul de materii
- Asistent pas cu pas: date generale → componente (grupuri, cu cap opțional) → probe
  (`punctaj fix` / `pe unități` = pool / `bonus`, fiecare cu cap opțional) → condiții de intrare (gate-uri) → previzualizare live
  calculată de `grade-engine` cu note de probă.
- Template-ul rezultat trebuie să treacă `validateTemplate` și schema înainte de salvare.

## 11. Confidențialitate
- Notele stau doar în browserul utilizatorului (IndexedDB). Nu există server care să le primească.
- Partajarea exportă doar structura (`SemesterPackage`), niciodată notele; backup-ul cu note (`UserSnapshot`) este un export separat, explicit.
- UI-ul recomandă periodic un backup, fiindcă ștergerea datelor browserului (sau evicțiunea storage-ului pe iOS pentru site-uri neinstalate) pierde notele.