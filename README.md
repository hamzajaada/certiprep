# CertiPrep — Plateforme d'entraînement aux certifications IT

Projet PFA (Hamza et Youssef) : front **React 19 + Vite + Tailwind CSS 4**, back-end **Spring Boot 3.5 + MySQL** (XAMPP / phpMyAdmin), sécurité **JWT**, interface d'administration.
Design inspiré d'ExamCollection : barre « Examens » par fournisseur, fil d'Ariane, tuiles de certifications, tableau Examen / Titre groupé par famille.

```
certiprep/
├── backend/   API REST Spring Boot (port 8080)
└── src/       Front React (port 5173)
```

## Structure du projet

```
certiprep/
├── backend/        API Spring Boot (Java 17, Maven)
├── frontend/       Application React (Vite) : package.json, src/, public/
├── devops/         Pipelines Azure DevOps : ci.yml (intégration) et cd.yml (déploiement)
│   └── scripts/    Scripts de déploiement et de vérification
├── docs/           Documentation (agent, diagrammes)
└── .env            Variables locales (non versionné)
```

Installation du frontend : `cd frontend && npm install && npm run dev`.
Backend : `cd backend && mvn spring-boot:run`.

## Lancer le projet en local

### 1. Base de données (XAMPP)

1. Ouvrez le panneau XAMPP et démarrez **MySQL** (et **Apache** pour phpMyAdmin).
2. Rien d'autre à faire : la base `certiprep_db` et ses tables sont créées au premier démarrage du backend. Vous les verrez dans **http://localhost/phpmyadmin**.

Si votre MySQL a un mot de passe ou un autre port, modifiez `backend/src/main/resources/application.properties` (`spring.datasource.url`, `username`, `password`).

### 2. Backend Spring Boot (Java 17+)

**Avec IntelliJ IDEA** : File → Open → choisissez le dossier `backend` → attendez que Maven télécharge les dépendances → lancez `CertiprepApplication`.

**En ligne de commande** (Maven installé) :

```bash
cd backend
mvn spring-boot:run
```

Au premier démarrage, le catalogue (6 fournisseurs, 21 certifications, 22 examens, 77 questions) et deux comptes sont créés :

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@certiprep.ma | admin123 |
| Utilisateur | demo@certiprep.ma | demo123 |

### 3. Front React

```bash
npm install
npm run dev        # http://localhost:5173
```

L'adresse de l'API se règle dans `.env` (copie de `.env.example`) : `VITE_API_URL=http://localhost:8080/api`.

## Agent de code (gratuit)

`npm run agent` lance OpenCode, qui implémente les tâches demandées dans le code. Configuration et limites : [docs/AGENT.md](docs/AGENT.md).

## Fonctionnalités

**Utilisateur**
- Inscription, connexion (JWT), profil
- Catalogue par fournisseur, certifications, recherche
- **Mode Entraînement** : correction et explication immédiates
- **Mode Examen** : questions mélangées, minuteur (90 s / question), marquage, envoi automatique à 0
- **Plein écran** pendant le passage (bouton ou touche F), quitté automatiquement en sortant de la session
- Résultat corrigé **par le serveur**, correction détaillée filtrable
- Tableau de bord : statistiques, historique, favoris

**Administrateur** (`/admin`, rôle ADMIN)
- Tableau de bord : utilisateurs, examens, questions, tentatives, dernières tentatives
- CRUD fournisseurs, certifications (avec examens requis), examens
- Banque de questions par examen : choix A à F, une ou plusieurs bonnes réponses, explication
- Utilisateurs : changer le rôle, supprimer un compte

## Langues (français, anglais, arabe)

- Sélecteur **FR / EN / ع** dans le bandeau du haut et dans la barre latérale de l'administration. Le choix est gardé dans le navigateur ; à la première visite, la langue du navigateur est utilisée.
- L'arabe s'affiche **de droite à gauche** (`<html dir="rtl">`, classes Tailwind logiques `ms-`, `pe-`, `text-start`…) avec la police Cairo.
- Traductions : `src/i18n/locales/fr.json`, `en.json`, `ar.json` (bibliothèque i18next). Les trois fichiers ont les mêmes clés.
- Les messages d'erreur du serveur (en français) sont traduits côté front grâce aux clés `errors.server.*`.
- Le contenu de la base (titres d'examens, questions, explications) reste dans la langue où l'administrateur l'a saisi.

Ajouter un texte : créez la clé dans les trois fichiers JSON, puis utilisez `const { t } = useTranslation()` et `{t('ma.cle')}` dans le composant.

## API REST (résumé)

| Méthode | Route | Accès |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me` | Connecté |
| GET | `/api/vendors`, `/api/vendors/{id}` | Public |
| GET | `/api/certifications`, `/api/certifications/{id}` | Public |
| GET | `/api/exams`, `/api/exams/popular`, `/api/exams/{code}`, `/api/exams/{code}/questions` | Public |
| GET | `/api/stats`, `/api/search?q=` | Public |
| PUT | `/api/users/me` | Connecté |
| GET / POST / DELETE | `/api/users/me/favorites[/{code}]` | Connecté |
| POST / GET | `/api/attempts`, `/api/attempts/stats`, `/api/attempts/{id}` | Connecté |
| GET | `/api/admin/stats`, `/api/admin/users`, `/api/admin/questions?exam=` | Admin |
| POST / PUT / DELETE | `/api/admin/vendors`, `/certifications`, `/exams`, `/questions`, `/users/{id}/role` | Admin |

Toutes les erreurs ont la forme `{ "message": "..." }`.

## Architecture du backend

```
backend/src/main/java/ma/emsi/certiprep/
├── entity/        User, Vendor, Certification, Exam, Question, Choice, Attempt, UserAnswer + enums
├── repository/    Spring Data JPA
├── dto/           Objets JSON échangés avec le front (records)
├── service/       Logique métier : CatalogService, AttemptService, ScoringRules (RG1–RG4), AdminService…
├── controller/    Routes REST (+ admin/)
├── security/      JWT (JwtService, JwtAuthFilter), SecurityConfig (CORS, rôles)
├── exception/     ApiException + gestion globale des erreurs
└── config/        DataSeeder : données initiales depuis resources/seed/catalog.json
```

## Architecture du front

```
src/
├── i18n/          configuration i18next + locales/fr.json, en.json, ar.json
├── services/      api.js (fetch + JWT), catalogService, authService, attemptService, favoriteService, adminService
├── context/       AuthContext (utilisateur, rôle, favoris)
├── components/    layout, ui, admin (AdminLayout, CrudPage), ProtectedRoute, AdminRoute
├── pages/         pages publiques et utilisateur
└── pages/admin/   AdminDashboard, AdminVendors, AdminCertifications, AdminExams, AdminQuestions, AdminUsers
```

## Déploiement sur LWS

```bash
npm run build
```

Avant le build, mettez dans `.env` l'adresse publique de l'API (ex. `VITE_API_URL=https://api.mondomaine.com/api`) et ajoutez l'adresse du site dans `app.cors.allowed-origins` du backend. Le backend Spring Boot doit tourner sur un VPS (un hébergement mutualisé ne peut pas exécuter Java).

Le dossier `dist/` contient tout le site (avec `.htaccess`, copié depuis `public/`).

**Hébergement mutualisé LWS (Apache)** : envoyez le **contenu** de `dist/` (pas le dossier lui-même) dans `htdocs/` via le gestionnaire de fichiers LWS ou FTP (FileZilla). Activez l'affichage des fichiers cachés pour vérifier que `.htaccess` est bien envoyé : sans lui, recharger une page comme `/exams/AZ-900` donne une erreur 404.

**Sous-dossier** (ex. `mondomaine.com/certiprep/`) : construisez avec `npx vite build --base=/certiprep/`, ajoutez `basename="/certiprep"` au `<BrowserRouter>` de `src/main.jsx`, et mettez `RewriteBase /certiprep/` et `RewriteRule ^ /certiprep/index.html [L]` dans `.htaccess`.

**VPS LWS avec Nginx** : copiez `dist/` dans `/var/www/certiprep`, puis :

```nginx
server {
    listen 80;
    server_name certiprep.mondomaine.com;
    root /var/www/certiprep;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }
    location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; }
}
```
