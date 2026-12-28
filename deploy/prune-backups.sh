#!/bin/sh
# Keep the last three database backups of every project on this server.
# A single copy cannot undo damage that nobody noticed before the next nightly dump.
# Pre-release dumps leave once they are older than the three kept ones.
# Runs every night from the ivme-deploy crontab. Release preparation refreshes the
# installed copy in ~/bin. DRY_RUN=1 only lists what would be removed.
set -eu
keep=3

remove() {
    if [ -n "${DRY_RUN:-}" ]; then
        printf 'would remove %s %s\n' "$(stat -c %s -- "$1")" "$1"
    else
        rm -f -- "$1"
    fi
}

for backup in ${BACKUP_ROOTS:-/srv/ivme/backup /srv/wrestling/backup /srv/arapca/backup /srv/prepexpert/backup \
        "$HOME/kuranarapcasi/backup"}; do
    daily=$backup/daily
    [ -d "$daily" ] || continue
    # Interrupted dumps are never restorable; a day is long enough to notice the failure.
    find "$backup" -maxdepth 2 -type f -name '*.dump.partial' -mmin +1440 | while read -r partial; do
        remove "$partial"
    done
    newest=$(ls -t -- "$daily"/*.dump 2>/dev/null | head -n 1)
    oldest_kept=$(ls -t -- "$daily"/*.dump 2>/dev/null | sed -n "${keep}p")
    [ -n "$oldest_kept" ] || continue
    # A damaged or half-replaced dump must never cost us the older copies.
    if ! (cd "$daily" && sha256sum --status -c "${newest##*/}.sha256"); then
        echo "$backup: ${newest##*/} failed its checksum; nothing removed" >&2
        continue
    fi
    # A much smaller dump can mean lost data. Keep everything until a person has looked.
    largest=$(stat -c %s -- "$daily"/*.dump | sort -n | tail -n 1)
    if [ $(($(stat -c %s -- "$newest") * 2)) -lt "$largest" ]; then
        echo "$backup: ${newest##*/} is less than half of an earlier dump; nothing removed" >&2
        continue
    fi
    for dump in "$daily"/*.dump "$backup"/*.dump; do
        [ -f "$dump" ] && [ "$oldest_kept" -nt "$dump" ] || continue
        remove "$dump"
        [ ! -f "$dump.sha256" ] || remove "$dump.sha256"
    done
done
