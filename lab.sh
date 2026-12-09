#!/usr/bin/env bash
# Laboratorio local para probar las Pull Requests en Kali Linux.
set -euo pipefail
cd "$(dirname "$0")"

uso() {
  cat <<'FIN'
Uso:
  bash lab.sh instalar     Instala lo necesario (pide la contraseña de sudo)
  bash lab.sh probar 3     Descarga la PR #3 y arranca la tienda con ese cambio
  bash lab.sh base         Arranca la rama principal (con lo que ya hayas fusionado)
FIN
  exit 1
}

comprobar_node() {
  if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
    echo "Falta Node.js. Ejecuta primero: bash lab.sh instalar"
    exit 1
  fi
  if ! node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)'; then
    echo "Tu Node.js ($(node -v)) es antiguo. Ejecuta: bash lab.sh instalar"
    exit 1
  fi
}

arrancar() {
  npm ci --no-audit --no-fund
  npm test
  local clave
  clave="${DEMO_PASSWORD:-$(node -p 'require("node:crypto").randomBytes(9).toString("base64url")')}"
  echo
  echo "Tienda en http://127.0.0.1:${PORT:-3000}  (solo accesible desde esta máquina)"
  echo "Usuarios:   ana@example.test · luis@example.test · admin@mercanube.test"
  echo "Contraseña: $clave"
  echo "Para pararla: Ctrl+C"
  echo
  DEMO_PASSWORD="$clave" npm start
}

principal() {
  case "${1:-}" in
    instalar)
      sudo apt update
      sudo apt install -y git nodejs npm curl
      comprobar_node
      echo "Listo: Node $(node -v)"
      ;;
    probar)
      [[ "${2:-}" =~ ^[0-9]+$ ]] || uso
      comprobar_node
      git fetch -q origin "pull/$2/head"
      git switch -q --detach FETCH_HEAD
      echo "Probando la PR #$2"
      arrancar
      ;;
    base)
      comprobar_node
      git switch -q main
      git pull -q --ff-only
      # main incluye las PR que ya hayas fusionado
      arrancar
      ;;
    *) uso ;;
  esac
}

principal "$@"
exit
