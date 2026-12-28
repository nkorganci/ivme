#!/bin/sh
# Keep one database backup per project: the newest daily dump whose checksum passes.
# Older dumps go; a pre-release dump stays only until a newer daily dump exists.
# Runs every night from the ivme-deploy crontab. Release preparation refreshes the
# installed copy in ~/bin. DRY_RUN=1 only lists what would be removed.
set -eu

remove() {
    if [ -n "${DRY_RUN:-}" ]; then
        printf 'would remove %s %s\n' "$(stat -c %s -- "$1")" "$1"
    else
        rm -f -- "$1"
    fi
}

for backup in /srv/ivme/backup /srv/wrestling/backup /srv/arapca/backup /srv/prepexpert/backup \
        "$HOME/kuranarapcasi/backup"; do
    daily=$backup/daily
    [ -d "$daily" ] || continue
    newest=$(ls -t -- "$daily"/*.dump 2>/dev/null | head -n 1)
    [ -n "$newest" ] || continue
    # A damaged or half-replaced dump must never cost us the older copies.
    if ! (cd "$daily" && sha256sum --status -c "${newest##*/}.sha256"); then
        echo "$backup: ${newest##*/} failed its checksum; nothing removed" >&2
        continue
    fi
    previous=$(ls -t -- "$daily"/*.dump "$backup"/*.dump 2>/dev/null |
        while read -r dump; do [ "$newest" -nt "$dump" ] && echo "$dump"; done | head -n 1)
    # A much smaller dump can mean lost data. Keep both until a person has looked.
    if [ -n "$previous" ] && [ $(($(stat -c %s -- "$newest") * 2)) -lt "$(stat -c %s -- "$previous")" ]; then
        echo "$backup: ${newest##*/} is less than half of ${previous##*/}; nothing removed" >&2
        continue
    fi
    for dump in "$daily"/*.dump "$backup"/*.dump; do
        [ -f "$dump" ] && [ "$newest" -nt "$dump" ] || continue
        remove "$dump"
        [ ! -f "$dump.sha256" ] || remove "$dump.sha256"
    done
    # Interrupted dumps are never restorable; a day is long enough to notice the failure.
    find "$backup" -maxdepth 2 -type f -name '*.dump.partial' -mmin +1440 | while read -r partial; do
        remove "$partial"
        [ ! -f "${partial%.partial}.sha256" ] || [ -f "${partial%.partial}" ] || remove "${partial%.partial}.sha256"
    done
done
