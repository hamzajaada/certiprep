# Agent dans l'interface admin

Page **Administration > Agent** : décrivez une modification, relisez les fichiers proposés, puis **Appliquer**
(ou **Annuler les changements**). Il est désactivé par défaut.

Le plus simple : mettez les variables dans le fichier `.env` à la racine (modèle : `.env.example`),
sans guillemets, puis redémarrez le backend. Sinon, dans PowerShell, dans le terminal qui lance le backend :

```powershell
$env:AGENT_ENABLED="true"
$env:OPENROUTER_API_KEY="votre_cle"
mvn spring-boot:run
```

Par défaut, l'agent utilise **Ollama** en local : gratuit, **sans quota ni clé API**. Installez Ollama (ollama.com), puis dans un terminal :

```powershell
ollama pull qwen3:8b
```

Aucune variable à définir. Pour utiliser OpenRouter à la place, définissez `AGENT_BASE_URL=https://openrouter.ai/api/v1`, `AGENT_MODEL=openrouter/free` et `OPENROUTER_API_KEY` (quotas gratuits limités).

- Les conversations sont enregistrées dans MySQL (`agent_conversations`, `agent_messages`), propres à chaque admin,
  avec le contenu des fichiers proposés. Vous pouvez les supprimer depuis la page.
- Avec Ollama, aucune limite. Avec OpenRouter, chaque demande consomme 2 requêtes du quota gratuit.
- Il lit et écrit seulement dans `frontend/src/` et `backend/src/main/java/`, hors `security/` et `agent/`.
- Il ne peut pas installer de dépendance ni lancer de commande.
- Relisez le code : une fois appliqué, il s'exécute sur votre PC. Faites un commit Git avant.
- Après un changement Java, redémarrez le backend (les propositions restent dans l'historique).
- **Ne l'activez jamais sur un serveur en ligne.**

## Depuis un autre PC du même réseau

Un seul PC (le « PC principal ») fait tourner le projet. L'agent modifie les fichiers de ce PC.
Les autres ouvrent simplement le navigateur et se connectent avec le compte admin.

1. Sur le PC principal, changez le mot de passe de `admin@certiprep.ma` (page Profil).
2. Trouvez son adresse avec `ipconfig` (ligne IPv4, par exemple `192.168.1.20`).
3. Dans `.env` à la racine : `VITE_API_URL=http://192.168.1.20:8080/api`
4. Backend :

```powershell
$env:AGENT_ENABLED="true"
$env:AGENT_ALLOW_REMOTE="true"
$env:OPENROUTER_API_KEY="votre_cle"
$env:APP_JWT_SECRET="une-longue-phrase-secrete-a-vous-de-40-caracteres"
$env:APP_CORS_ALLOWEDORIGINS="http://localhost:5173,http://192.168.1.20:5173"
mvn spring-boot:run
```

5. Frontend : `npm run dev -- --host`
6. Sur l'autre PC : ouvrez `http://192.168.1.20:5173`. Autorisez Java et Node dans le pare-feu Windows (réseau privé).

La connexion est en HTTP, non chiffrée : faites-le seulement sur un réseau de confiance, pas sur un Wi-Fi public.

---

# Agent en terminal (OpenCode)

Décrivez la tâche, l'agent modifie le code. Il lit `AGENTS.md` pour respecter les conventions du projet.

## Option 1 : OpenRouter (en ligne)
Gratuit mais limité : **50 requêtes par jour, 20 par minute** sans achat de crédits
(1 000 par jour après 10 $ d'achat). Les échecs comptent aussi. Une seule tâche peut consommer plusieurs requêtes.

1. Créez une clé sur https://openrouter.ai/keys
2. À la racine du projet : `npm run agent`
3. Tapez `/connect`, choisissez OpenRouter et collez la clé (elle reste hors du dépôt).

Le modèle `openrouter/free` choisit automatiquement un modèle gratuit : la qualité varie d'une requête à l'autre.
`/models` permet d'en choisir un précis.

## Option 2 : Ollama (local, sans quota)
1. Installez Ollama : https://ollama.com
2. `ollama pull qwen3:8b`
3. Augmentez le contexte avant de démarrer le serveur : `OLLAMA_CONTEXT_LENGTH=32768 ollama serve`
   (Windows : définir la variable d'environnement, puis relancer Ollama).
4. `npm run agent`, puis `/models` et choisissez **Qwen3 8B (local)**.

Il faut une machine assez puissante, et un petit modèle local se trompe plus souvent.

## Utilisation
Exemple : « Ajoute un filtre par niveau sur la page des examens, avec les traductions. »

- La touche Tab bascule entre le mode Plan (propose) et Build (modifie).
- L'agent modifie les fichiers directement et demande avant la plupart des commandes.
- Relisez avec `git diff` avant de valider.

## Confidentialité
Le code lu par l'agent est envoyé au fournisseur du modèle (option 1). Les modèles gratuits peuvent
conserver les requêtes. N'y mettez pas de vrais mots de passe ni de secrets de production.

## Générateur de questions (admin)

Page **Administration > Questions IA**. L'administrateur choisit seulement l'**examen** et le **nombre de questions**.
Le serveur choisit lui-même la page officielle du fournisseur (`backend/.../questionbot/OfficialSources.java`) :
chaque lien est **testé**, et le premier accessible et lisible est utilisé. Les questions sont créées comme
**brouillons** : rien n'est visible des candidats tant que l'administrateur n'a pas cliqué sur **Publier**.

- Sites utilisés : Microsoft Learn, AWS, Google Cloud, Cisco, CompTIA, Oracle (domaines listés dans `app.questionbot.allowed-hosts`).
- Activation sur votre PC : `QUESTIONBOT_ENABLED=true` dans `.env`, puis redémarrez le backend.
- Il utilise le même moteur que l'agent de code (`AGENT_BASE_URL`, `AGENT_MODEL`, `OPENROUTER_API_KEY`).
- Il ne recherche ni ne copie les questions des examens réels, interdit par les conditions d'utilisation des éditeurs.
  Les questions produites doivent être relues et vérifiées avant publication.
