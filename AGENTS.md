# CertiPrep : consignes pour l'agent de code

Plateforme d'entraînement aux certifications IT. Réponds en français.

## Structure
- `frontend/src/` : React 19 (JavaScript, JSX), Vite, Tailwind CSS 4, React Router 7, i18next.
- `backend/` : Spring Boot 3.5, Java 17, Spring Data JPA, MySQL, JWT. Package `ma.emsi.certiprep`.

## Règles front
- Appels API uniquement via `frontend/src/services/` (fonction `http` de `api.js`), jamais `fetch` dans un composant.
- Aucun texte visible en dur : ajouter la clé dans `fr.json`, `en.json` ET `ar.json` (`frontend/src/i18n/locales/`).
- L'arabe est en RTL : utiliser les classes logiques (`ms-`, `me-`, `ps-`, `pe-`, `text-start`).
- Pages d'administration : réutiliser `frontend/src/components/admin/CrudPage.jsx` quand c'est possible.
- Nouvelle page : déclarer la route dans `frontend/src/App.jsx`.

## Règles back
- Découpage : controller -> service -> repository. Les échanges JSON passent par les records de `dto/`.
- Valider les requêtes avec `@Valid`. Erreurs métier avec `ApiException`.
- Un nouveau message d'erreur serveur (en français) doit aussi être ajouté sous `errors.server.*` dans les trois fichiers de langue.
- Routes `/api/admin/**` réservées au rôle ADMIN (`security/SecurityConfig.java`).
- Règles de notation dans `service/ScoringRules.java` : ne pas les changer sans demande explicite.

## Vérifier avant de terminer
- Front modifié : `cd frontend && npm run build`
- Back modifié : `cd backend && mvn -q compile`

## Interdits
- Ne pas lire ni écrire de fichier `.env`, ne jamais mettre de clé API dans le code.
- Ne pas faire de `git commit` ni `git push` sans demande.
