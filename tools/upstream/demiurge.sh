#!/usr/bin/env bash
# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
#
# Keeps what QOR OS still shares with demiurge-chain in step with upstream
# (docs/UPSTREAM.md): Demiurge's one look, copied, and the QOR core's pin.
# QQ, ARQADE and QOR Media, with ARQADE's shared rules and run fixtures, were
# set aside on 18 December 2026 (QOR-0030, tag parked/2026-12-18); this script
# as it was for them is there too.
#
#   tools/upstream/demiurge.sh status          the core's pin, and whether the look matches upstream main
#   tools/upstream/demiurge.sh pull [REF]      copy the look from demiurge-chain REF (default: main)
#   tools/upstream/demiurge.sh patch COMMIT    write COMMIT's change to the look as a patch for upstream
#
# Upstream is read from a separate clone of demiurge-chain (QOR_UPSTREAM_DIR,
# default ../_upstream/demiurge-chain beside this checkout), created on first
# use. Run pull from a clean working tree.

set -euo pipefail

repo=$(git -C "$(dirname "$0")/../.." rev-parse --show-toplevel)
upstream_url=${QOR_UPSTREAM_URL:-https://github.com/QOR-MATRIX/demiurge-chain.git}
upstream=${QOR_UPSTREAM_DIR:-$(dirname "$repo")/_upstream/demiurge-chain}

# Copied rather than carried: Demiurge's one look, which Lumen maps (QOR-0016).
copied=(docs/design/tokens.json)

usage() { sed -n '4,15p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }

clone() {
    if [ ! -d "$upstream/.git" ]; then
        mkdir -p "$(dirname "$upstream")"
        git clone --quiet "$upstream_url" "$upstream"
    fi
    git -C "$upstream" fetch --quiet origin
}

# Each copied file that is not the same here as at upstream COMMIT.
copies_differing() {
    local path
    for path in "${copied[@]}"; do
        [ "$(git -C "$repo" hash-object "$repo/$path")" = "$(git -C "$upstream" rev-parse --quiet --verify "$1:$path")" ] \
            || echo "$path"
    done
}

status() {
    local differing
    if [ -d "$upstream/.git" ]; then
        differing=$(copies_differing origin/main)
        if [ -z "$differing" ]; then
            printf '%-32s %s\n' "Demiurge's one look" "the same as upstream main (as last fetched)"
        else
            printf '%-32s %s\n' "Demiurge's one look" "differs from upstream main (as last fetched)"
        fi
    fi
    printf '%-32s %s\n' "QOR core pin" "$(sed -n 's/^set(QOR_CORE_COMMIT "\([0-9a-f]*\)".*/\1/p' "$repo/core/CMakeLists.txt")"
}

pull() {
    local ref=${1:-main}
    if [ -n "$(git -C "$repo" status --porcelain)" ]; then
        echo "The working tree is not clean; commit or stash first." >&2
        exit 1
    fi
    clone
    local commit
    commit=$(git -C "$upstream" rev-parse "origin/$ref^{commit}" 2>/dev/null || git -C "$upstream" rev-parse "$ref^{commit}")
    local short=${commit:0:7}
    for path in "${copied[@]}"; do
        git -C "$upstream" cat-file blob "$commit:$path" > "$repo/$path"
        git -C "$repo" add "$path"
    done
    if ! git -C "$repo" diff --cached --quiet; then
        git -C "$repo" commit --quiet -m "Copy ${copied[*]} from demiurge-chain $short"
    fi
    echo "Copied the look from demiurge-chain $short. Regenerate the tokens and run the suites before pushing."
}

patch() {
    local commit=${1:?a commit}
    local out="$repo/build/upstream-patches"
    mkdir -p "$out"
    # The same path upstream, so the patch applies there with `git am`.
    git -C "$repo" format-patch --quiet -1 "$commit" -o "$out" -- "${copied[@]}"
    echo "Patches in $out. Apply them on a branch of demiurge-chain with: git am $out/*.patch"
}

case ${1:-} in
    status) status ;;
    pull) shift; pull "$@" ;;
    patch) shift; patch "$@" ;;
    *) usage ;;
esac
