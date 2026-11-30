#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 || $# -gt 2 ]]; then
  echo "Usage : $0 <dossier_source> [dossier_destination]" >&2
  exit 1
fi

SOURCE_DIR="${1%/}"
DEST_DIR="${2:-.}"

if [[ ! -d "$SOURCE_DIR" ]]; then
  echo "Erreur : '$SOURCE_DIR' n'est pas un dossier valide." >&2
  exit 1
fi

mkdir -p "$DEST_DIR"

TIMESTAMP="$(date +"%Y%m%d_%H%M%S")"
BASE_NAME="$(basename "$SOURCE_DIR")"
ARCHIVE_PATH="${DEST_DIR%/}/${BASE_NAME}_${TIMESTAMP}.tar.gz"

tar -czf "$ARCHIVE_PATH" -C "$(dirname "$SOURCE_DIR")" "$BASE_NAME"

echo "Sauvegarde créée : $ARCHIVE_PATH"
