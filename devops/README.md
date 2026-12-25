# Pipelines Azure DevOps

## Principe

| Pipeline | Fichier | Rôle | Déclenchement |
|---|---|---|---|
| **certiprep-ci** | `devops/ci.yml` | Compile le backend, lance les tests, produit le jar et les deux builds frontend. **Ne déploie rien.** | Push sur `main` |
| **certiprep-cd** | `devops/cd.yml` | Déploie les artefacts de la CI : **Stage** (test + vérification) puis **Deploy** (production + vérification) | Automatiquement, dès que `certiprep-ci` réussit sur `main` |

Si le stage échoue, la production n'est pas touchée.

## 1. Créer les pipelines (une seule fois)

1. **Pipelines > New pipeline > Azure Repos Git > pfa project > Existing Azure Pipelines YAML file**.
   Chemin : `/devops/ci.yml`. Cliquez sur **Run**, puis renommez le pipeline en **certiprep-ci** (menu `...` > Rename/move).
2. Refaites la même opération avec `/devops/cd.yml`, puis renommez-le **certiprep-cd**. Cliquez sur **Save** (le CD se lancera tout seul après la CI).
3. Au premier lancement, autorisez l'accès aux artefacts et aux variables quand Azure DevOps le demande (**Permit**).

Le nom `certiprep-ci` dans `cd.yml` (`source: certiprep-ci`) doit correspondre exactement au nom du pipeline CI.

## 2. Variables secrètes du pipeline CD

Dans **certiprep-cd > Edit > Variables** :

| Nom | Valeur | Secret |
|---|---|---|
| `API_PUBLISH_USER` | `certideploy` | non |
| `API_PUBLISH_PWD` | mot de passe de publication | **oui** |
| `WEB_PUBLISH_USER` | `certideploy` | non |
| `WEB_PUBLISH_PWD` | mot de passe de publication | **oui** |

Cliquez sur **Save**. Les mots de passe ne doivent jamais figurer dans le YAML ni dans un message.

## 3. Ressources Azure (Cloud Shell, Bash)

Tout reste dans le groupe `rg-certiprep-pfa`. Les applications de test utilisent le même plan et le même serveur MySQL que la production.

```bash
RG=rg-certiprep-pfa
PLAN=plan-certiprep
MYSQL=mysql-certiprep
DBUSER=certiadmin

# Vérifier que tout est dans le groupe, et le marquer
az resource list -g $RG -o table
az group update -n $RG --tags projet=certiprep

# Applications de test
az webapp create -n api-certiprep-stage -g $RG -p $PLAN --runtime "JAVA:17-java17"
az webapp create -n web-certiprep-stage -g $RG -p $PLAN --runtime "NODE:22-lts"
az webapp config set -n web-certiprep-stage -g $RG \
  --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa --port 8080"

# Base de test
az mysql flexible-server db create -g $RG -s $MYSQL -d certiprep_staging

# Configuration de l'API de test (saisir le mot de passe MySQL à la place de VOTRE_MOT_DE_PASSE)
az webapp config appsettings set -n api-certiprep-stage -g $RG --settings \
  SPRING_DATASOURCE_URL="jdbc:mysql://$MYSQL.mysql.database.azure.com:3306/certiprep_staging?sslMode=REQUIRED&serverTimezone=UTC&characterEncoding=UTF-8" \
  SPRING_DATASOURCE_USERNAME="$DBUSER" \
  SPRING_DATASOURCE_PASSWORD="VOTRE_MOT_DE_PASSE" \
  APP_JWT_SECRET="$(openssl rand -base64 48)" \
  APP_CORS_ALLOWED_ORIGINS="https://web-certiprep-stage.azurewebsites.net" \
  APP_SEED_ENABLED=true
```

## 4. Vérifier le fonctionnement

1. Faites un commit sur `main` puis un push.
2. **certiprep-ci** s'exécute (environ 5 minutes).
3. **certiprep-cd** démarre seul : le stage est déployé et vérifié, puis la production.
4. Les URL : `https://api-certiprep-stage.azurewebsites.net/api` et `https://web-certiprep-stage.azurewebsites.net`
   pour le stage, `https://api-certiprep.azurewebsites.net/api` et `https://web-certiprep.azurewebsites.net` pour la production.

## 5. En cas d'échec

| Symptôme | Cause | Solution |
|---|---|---|
| « Pipeline resource not found » | Nom de la CI différent | Vérifier `source: certiprep-ci` |
| Étape de déploiement : `HTTP 401` | Variable `*_PWD` absente ou fausse | Revoir les variables de certiprep-cd |
| Étape de déploiement : `HTTP 404` | Nom d'application incorrect | Vérifier `az webapp list -g $RG -o table` |
| Vérification : `Tentative N : API=503` | Démarrage Spring en cours ou erreur de base | `az webapp log tail -n api-certiprep-stage -g $RG` |
