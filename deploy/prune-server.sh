#!/bin/sh
# Remove superseded release artifacts of one project as the deploy account.
# Keeps the running release, the newest image and waiting candidates. Images are
# rebuildable. Database backups follow keep-one-backup.sh: one per project.
set -eu
project=$1
case "$project" in
    ivme) images=ivme-app ;;
    wrestling) images='wrestling-app wrestling-backend' ;;
    arapca) images=arapca-app ;;
    prepexpert) images=prepexpert-app ;;
    *) exit 2 ;;
esac
keep_images=1
root=/srv/$project
[ -d "$root/tested" ] || exit 0
exec 9>"$root/release.lock"
# A running release or backup owns the folder; the next push prunes instead.
flock -n 9 || { echo "$project: release or backup running, pruning skipped"; exit 0; }

# DRY_RUN=1 lists the removals without performing them.
act() {
    if [ -n "${DRY_RUN:-}" ]; then echo "would run: $*" >&2; else "$@"; fi
}

full_sha() {
    case "$1" in ''|*[!0-9a-f]*) return 1 ;; esac
    [ "${#1}" -eq 40 ]
}

# A candidate is pushed seconds after it is prepared. Failed ones stay for inspection.
for marker in "$root"/tested/*; do
    name=${marker##*/}
    full_sha "$name" && [ ! -e "$marker.failed" ] || continue
    [ -z "$(find "$marker" -mmin +1440)" ] || act rm -f -- "$marker"
done

first=${images%% *}
keep=$(
    cat "$root/current.sha" 2>/dev/null || :
    ls "$root/tested" | sed 's/\.failed$//'
    for tag in $(docker image ls --format '{{.Tag}}' "$first"); do
        full_sha "$tag" && docker image inspect --format "{{.Created}} $tag" "$first:$tag"
    done | sort -r | head -n "$keep_images" | cut -d' ' -f2
)
kept() { printf '%s\n' "$keep" | grep -qx "$1"; }

removed=0
for image in $images; do
    for tag in $(docker image ls --format '{{.Tag}}' "$image"); do
        full_sha "$tag" && ! kept "$tag" || continue
        act docker image rm "$image:$tag" >/dev/null && removed=$((removed + 1)) || :
    done
done

for release in "$root"/releases/*; do
    name=${release##*/}
    [ -d "$release" ] && full_sha "$name" && ! kept "$name" || continue
    if [ "$project" = ivme ]; then
        act git --git-dir="$root/repo.git" worktree remove --force "$release" || echo "$project: kept $release"
    else
        act rm -rf -- "$release"
    fi
done
[ "$project" != ivme ] || act git --git-dir="$root/repo.git" worktree prune

[ ! -f "$HOME/bin/keep-one-backup.sh" ] || sh "$HOME/bin/keep-one-backup.sh"
printf '%s: kept %s, removed %s image tags\n' "$project" "$(printf '%s\n' "$keep" | sort -u | grep -c .)" "$removed"
