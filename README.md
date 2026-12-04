# CertiPrep — Plateforme d'entraînement aux certifications IT

Projet PFA — React 19 + Vite + Tailwind CSS 4 + React Router 7, avec données mock (sans back-end).
Design inspiré d'ExamCollection : barre « Examens » par fournisseur, fil d'Ariane, tuiles de certifications, tableau Examen / Titre groupé par famille.

## Lancer le projet

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # version de production dans dist/
```

Compte de démonstration : **demo@certiprep.ma / demo123** (ou créez un compte).

## Fonctionnalités (acteur unique : Utilisateur)

- Inscription, connexion, déconnexion (simulées, `localStorage`)
- Catalogue : 6 fournisseurs, 21 certifications, 22 examens, 77 questions
- Recherche par code ou titre
- Détail d'un examen + aperçu des questions + favoris
- **Mode Entraînement** : bouton « Vérifier », correction et explication immédiates
- **Mode Examen** : questions mélangées, minuteur (90 s / question), marquage « à revoir », soumission auto à 0
- Résultat : score, Réussi/Échoué, correction détaillée filtrable (toutes / erreurs / marquées)
- Tableau de bord : statistiques, historique, favoris, suggestions
- Profil : nom, email, mot de passe

## Arborescence

```
src/
├── data/           # Données mock : vendors, certifications, exams, questions
├── services/       # Accès aux données (async) — à remplacer par des appels API
│   ├── api.js            # fakeRequest() : latence simulée
│   ├── catalogService.js # fournisseurs, certifications, examens, recherche
│   ├── authService.js    # inscription, connexion, profil
│   ├── attemptService.js # tentatives et statistiques
│   └── favoriteService.js
├── context/AuthContext.jsx   # utilisateur connecté + favoris
├── utils/          # scoring (RG1–RG5), format, storage, useFetch
├── components/
│   ├── layout/     # Header, VendorBar, Footer, Layout, Logo
│   ├── ui/         # ExamTable, SearchBar, Breadcrumb, Modal, Misc (badges, cartes…)
│   ├── ProtectedRoute.jsx
│   └── ScrollToTop.jsx
└── pages/          # Home, Login, Register, Vendors, VendorExams, CertificationDetail,
                    # ExamDetail, ExamSession, Result, Dashboard, Profile, Search, NotFound
docs/               # Diagrammes Mermaid (cas d'utilisation, classes)
```

## Routes

| Route | Page | Connexion |
|---|---|---|
| `/` | Accueil | Non |
| `/vendors`, `/vendors/:vendorId` | Fournisseurs / examens d'un fournisseur | Non |
| `/certifications/:certId` | Détail certification | Non |
| `/exams/:code` | Détail examen | Non |
| `/search?q=` | Recherche | Non |
| `/login`, `/register` | Authentification | Non |
| `/exams/:code/session?mode=practice\|exam` | Simulateur | Oui |
| `/results/:attemptId` | Résultat | Oui |
| `/dashboard`, `/profile` | Tableau de bord, profil | Oui |

## Ajouter des questions

Dans `src/data/questions.js`, ajoutez une entrée dans `questionBank` :

```js
'AZ-204': bank('AZ-204', [
  q('Texte de la question ?', ['Choix A', 'Choix B', 'Choix C', 'Choix D'], 'a', 'Explication.'),
  q('Question à choix multiple ?', ['A', 'B', 'C', 'D'], 'a,c', 'Explication.'),
]),
```

Écrivez toujours la ou les bonnes réponses en `'a'` / `'a,c'` : l'ordre affiché des choix est décalé automatiquement pour que la bonne réponse ne soit pas toujours A.

## Brancher un back-end plus tard

Seuls les fichiers de `src/services/` changent : remplacer `fakeRequest(...)` par `fetch('/api/...')`. Les pages n'appellent que les services.

> Authentification simulée : mots de passe en clair dans le `localStorage`, uniquement pour la démo.

## Déploiement sur LWS

```bash
npm run build
```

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
