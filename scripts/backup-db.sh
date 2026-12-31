#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="/home/backups/"
FILE="$BACKUP_DIR/blog-$(date +%F_%H_%M).dump"

cd /home/personal-blog
DC="docker compose -f docker-compose.yml -f docker-compose.prod.yml"
$DC exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$FILE.tmp"

$DC exec -T db pg_restore --list < "$FILE.tmp" | grep "TABLE DATA" 

mv "$FILE.tmp" "$FILE"

find $BACKUP_DIR -name "blog-*.dump" -mtime +6 -delete

echo "$(date '+%F %T') tamam: $FILE"

