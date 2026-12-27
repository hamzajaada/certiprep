#!/usr/bin/env bash
# Déploie un artefact sur une App Service Linux via Kudu (zipdeploy).
# Usage : deploy.sh <api|web> <nom-app-service> <dossier-artefact>
set -euo pipefail

KIND="$1"
APP="$2"
DIR="$3"

if [[ -z "${PUBLISH_USER:-}" || -z "${PUBLISH_PWD:-}" || "${PUBLISH_PWD}" == \$\(* ]]; then
  echo "ERREUR : identifiants de publication absents (variables secrètes du pipeline CD)."
  exit 1
fi

rm -f /tmp/app.zip
if [[ "$KIND" == "api" ]]; then
  (cd "$DIR" && zip -j /tmp/app.zip certiprep-backend-1.0.0.jar)
else
  (cd "$DIR" && zip -r /tmp/app.zip .)
fi

code=$(curl -sS --retry 3 --retry-all-errors --retry-delay 15 -o /tmp/resp.txt -w "%{http_code}" -X POST \
  -u "$PUBLISH_USER:$PUBLISH_PWD" \
  -H "Content-Type: application/zip" \
  --data-binary @/tmp/app.zip \
  "https://$APP.scm.azurewebsites.net/api/zipdeploy")
echo "Déploiement de $APP : HTTP $code"
head -c 500 /tmp/resp.txt || true
echo
[[ "$code" == "200" || "$code" == "202" ]]
