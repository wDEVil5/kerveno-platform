#!/bin/sh
# Solo local: fija la contraseña de admin@kerveno.test en tu Supabase local.
# Uso: supabase/set-admin-password.sh '<contraseña>'   (Supabase local debe estar corriendo)
set -eu
[ $# -eq 1 ] || { echo "Uso: $0 '<contraseña>'" >&2; exit 1; }
cd "$(dirname "$0")/.."
eval "$(npx supabase status -o env 2>/dev/null | grep -E '^(API_URL|SECRET_KEY|SERVICE_ROLE_KEY)=')"
KEY="${SECRET_KEY:-$SERVICE_ROLE_KEY}"
BODY=$(python3 -c 'import json,sys; print(json.dumps({"password": sys.argv[1]}))' "$1")
curl -fsS -X PUT "$API_URL/auth/v1/admin/users/00000000-0000-0000-0000-00000000ad01" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d "$BODY" >/dev/null
echo "Contraseña actualizada para admin@kerveno.test"
