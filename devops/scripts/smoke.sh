#!/usr/bin/env bash
# Vérifie qu'une API et un frontend répondent après déploiement (le démarrage Spring prend 1 à 2 minutes).
# Usage : smoke.sh <url-api> <url-frontend>
set -uo pipefail

API="$1"
WEB="$2"
ok=0
for i in $(seq 1 12); do
  sleep 30
  a=$(curl -s -o /dev/null -w "%{http_code}" "$API/api" || true)
  w=$(curl -s -o /dev/null -w "%{http_code}" "$WEB/vendors/microsoft" || true)
  echo "Tentative $i : API=$a  Frontend=$w"
  # 200/401/403/404 : l'application tourne (401 normal sans jeton) ; 503 ou 5xx : pas encore prête
  if [[ "$a" =~ ^(200|401|403|404)$ && "$w" == "200" ]]; then
    ok=1
    break
  fi
done
[[ "$ok" == "1" ]]
