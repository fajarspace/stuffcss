#!/usr/bin/env bash
# Publish the stuffcss CLI (packages/cli) to npm.
#
# It bumps the version if you ask, checks the code, packs the package once, tries that tarball on its own
# (no repo around it: init in an HTML, a React and a vanilla JS project, create), then publishes that same tarball.
# With --git (what ./publish passes) it then commits every change in the repo, tags the release and pushes;
# without it, the git commands are printed at the end. If a run fails or you stop it,
# the version in packages/cli/package.json goes back to what it was.

set -euo pipefail

usage() {
  cat <<'EOF'
Usage: scripts/publish.sh [version] [options]

  version            patch | minor | major | prepatch | preminor | premajor | prerelease | <x.y.z>
                     Leave it out to publish the version already in packages/cli/package.json.

Options
  --tag <tag>        npm dist-tag (default: latest, or next for a prerelease)
  --otp <code>       one-time password, if your npm account has 2FA
  --git              after publishing: commit every change in the repo, tag the release and push
  --dry-run          go through every step, publish nothing, change nothing
  -y, --yes          ask nothing (for CI). Moving latest to a new major still needs --tag latest
  -h, --help         this help

Examples
  scripts/publish.sh --dry-run
  scripts/publish.sh patch --tag next
  scripts/publish.sh 2.1.0
  npm run release:cli -- minor --dry-run

Env: PUBLISH_REGISTRY (default https://registry.npmjs.org/), NO_COLOR
EOF
}

# ---------------------------------------------------------------------------------------------- output

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  B=$'\033[1m' D=$'\033[2m' RED=$'\033[31m' GRN=$'\033[32m' YEL=$'\033[33m' CYN=$'\033[36m' N=$'\033[0m'
else
  B="" D="" RED="" GRN="" YEL="" CYN="" N=""
fi

step() { printf '\n%s%s%s\n' "$B" "$*" "$N"; }
ok()   { printf '  %s✔%s %s\n' "$GRN" "$N" "$*"; }
info() { printf '  %s›%s %s\n' "$D" "$N" "$*"; }
warn() { printf '  %s!%s %s\n' "$YEL" "$N" "$*" >&2; }
die()  { printf '\n%s✖ %s%s\n' "$RED" "$*" "$N" >&2; exit 1; }
cmd()  { printf '    %s%s%s\n' "$CYN" "$*" "$N"; }

twofa_help() {
  {
    printf '\n  %snpm only publishes from an account with two-factor authentication (2FA).%s\n' "$B" "$N"
    printf '    1. Turn it on: npmjs.com → your avatar → Account → Two-Factor Authentication\n'
    printf '    2. Log in again: %snpm login%s\n' "$CYN" "$N"
    printf '    3. Run this again. npm asks for the second factor, or pass --otp <code>.\n\n'
  } >&2
}

# Show the log of a step that failed, then stop.
fail() { # <message> <log file>
  [ -s "$2" ] && sed 's/^/    /' "$2" >&2
  die "$1"
}

# confirm "<question>" [y|n]: yes with --yes; needs a terminal otherwise.
confirm() {
  local question="$1" default="${2:-n}" hint="y/N" answer=""
  [ "$default" = y ] && hint="Y/n"
  [ "$YES" = 1 ] && return 0
  [ -t 0 ] || die "$question Run this in a terminal to answer, or pass --yes."
  read -r -p "  ? $question ($hint) " answer || true
  answer="$(printf '%s' "$answer" | tr '[:upper:]' '[:lower:]')"
  case "${answer:-$default}" in y | yes) return 0 ;; *) return 1 ;; esac
}

# ---------------------------------------------------------------------------------------------- arguments

BUMP="" TAG="" OTP="" DRY_RUN=0 YES=0 GIT=0

# `npm run release:cli --dry-run` (no `--`) gives the flag to npm, which hands it on as npm_config_*.
# Take those as this script's flags, then clear them so the npm commands below do what this script says
# (an inherited dry_run would stop `npm pack` from writing the tarball).
[ "${npm_config_dry_run:-}" = true ] && DRY_RUN=1
[ "${npm_config_yes:-}" = true ] && YES=1
TAG="${npm_config_tag:-}"
OTP="${npm_config_otp:-}"
unset npm_config_dry_run npm_config_yes npm_config_tag npm_config_otp

need_value() { [ $# -ge 2 ] && [ -n "$2" ] || die "$1 needs a value. See --help."; }

while [ $# -gt 0 ]; do
  case "$1" in
    --tag) need_value "$@"; TAG="$2"; shift 2 ;;
    --tag=*) TAG="${1#*=}"; shift ;;
    --otp) need_value "$@"; OTP="$2"; shift 2 ;;
    --otp=*) OTP="${1#*=}"; shift ;;
    --dry-run | -n) DRY_RUN=1; shift ;;
    --yes | -y) YES=1; shift ;;
    --git) GIT=1; shift ;;
    -h | --help) usage; exit 0 ;;
    -*) die "Unknown option $1. See --help." ;;
    *)
      [ -z "$BUMP" ] || die "One version at a time: got \"$BUMP\" and \"$1\"."
      BUMP="${1#v}"
      shift
      ;;
  esac
done

SEMVER='^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$'
case "$BUMP" in
  "" | patch | minor | major | prepatch | preminor | premajor | prerelease) ;;
  *) [[ "$BUMP" =~ $SEMVER ]] || die "\"$BUMP\" isn't a version. Use patch, minor, major or x.y.z." ;;
esac
if [ -n "$TAG" ]; then
  # npm refuses a tag that reads as a version range (v2, x), so catch it before the run, not after.
  if ! [[ "$TAG" =~ ^[A-Za-z][A-Za-z0-9._-]*$ ]] || [[ "$TAG" =~ ^[vV][0-9]|^[xX]$ ]]; then
    die "\"$TAG\" can't be a dist-tag: npm needs a name, like next, beta or legacy."
  fi
fi

# ---------------------------------------------------------------------------------------------- setup

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PKG="$ROOT/packages/cli"
REGISTRY="${PUBLISH_REGISTRY:-https://registry.npmjs.org/}"

for tool in node npm tar; do
  command -v "$tool" >/dev/null 2>&1 || die "This needs $tool, and it isn't on your PATH."
done
[ -f "$PKG/package.json" ] || die "No package at $PKG."

# json <file> <key>: one field of a JSON file.
json() { node -e 'const v = require(process.argv[1])[process.argv[2]]; process.stdout.write(v == null ? "" : String(v));' "$1" "$2"; }

NAME="$(json "$PKG/package.json" name)"
OLD_VERSION="$(json "$PKG/package.json" version)"
VERSION="$OLD_VERSION"

TMP_BASE="${TMPDIR:-/tmp}"
WORK="$(mktemp -d "${TMP_BASE%/}/stuffcss-publish.XXXXXX")"
cp "$PKG/package.json" "$WORK/package.json.orig"
RESTORE=0

cleanup() {
  local status=$?
  if [ "$RESTORE" = 1 ]; then
    cp "$WORK/package.json.orig" "$PKG/package.json"
    info "packages/cli/package.json is back to $OLD_VERSION"
  fi
  # prepack copies skills/ into the package and postpack removes it; a stopped pack can leave it behind,
  # and the CLI would then read that copy instead of the repo's skills/.
  rm -rf "$PKG/skills" "$WORK"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

rm -rf "$PKG/skills"

printf '%sPublish %s%s%s\n' "$B" "$NAME" "$N" "$([ "$DRY_RUN" = 1 ] && printf ' %s(dry run: nothing is published or changed)%s' "$D" "$N")"

# ---------------------------------------------------------------------------------------------- 1. repo

step "1. Repo"
IN_GIT=0 CHANGES=0
if git -C "$ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  IN_GIT=1
  info "Branch $(git -C "$ROOT" rev-parse --abbrev-ref HEAD) at $(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo 'no commits yet')"
  CHANGES="$(git -C "$ROOT" status --porcelain -- packages/cli skills | wc -l | tr -d ' ')"
  if [ "$GIT" = 1 ]; then
    # Find what would stop the commit or the push now: after npm publish it is too late.
    BRANCH="$(git -C "$ROOT" symbolic-ref -q --short HEAD)" || die "You aren't on a branch, so there is nowhere to push. Check one out first."
    REMOTE="$(git -C "$ROOT" remote | grep -x origin || git -C "$ROOT" remote | head -n 1)"
    [ -n "$REMOTE" ] || die "This repo has no remote to push to."
    git -C "$ROOT" var GIT_AUTHOR_IDENT >/dev/null 2>&1 || die "Git doesn't know who you are. Set user.name and user.email first."
    git -C "$ROOT" fetch -q "$REMOTE" 2>"$WORK/fetch.log" || fail "Couldn't reach $REMOTE." "$WORK/fetch.log"
    if git -C "$ROOT" rev-parse -q --verify "refs/remotes/$REMOTE/$BRANCH" >/dev/null; then
      BEHIND="$(git -C "$ROOT" rev-list --count "HEAD..$REMOTE/$BRANCH")"
      [ "$BEHIND" = 0 ] || die "$REMOTE/$BRANCH has $BEHIND commit(s) you don't have. Run git pull, then this again."
    fi
    ok "Up to date with $REMOTE, ready to push"
    git -C "$ROOT" status --porcelain >"$WORK/changes"
    if [ -s "$WORK/changes" ]; then
      info "$(wc -l <"$WORK/changes" | tr -d ' ') change(s) go into the release commit:"
      sed 's/^/    /' "$WORK/changes"
    fi
  elif [ "$CHANGES" = 0 ]; then
    ok "packages/cli and skills/ are committed"
  else
    warn "$CHANGES uncommitted file(s) in packages/cli or skills/. They go into the package but not into git,"
    warn "so the release can't be traced back to a commit."
    if [ "$DRY_RUN" = 0 ]; then
      confirm "Publish them anyway?" n || die "Stopped. Commit them, then run this again."
    fi
  fi
else
  [ "$GIT" = 0 ] || die "Not a git repo, so --git can't commit or push."
  info "Not a git repo: skipping the git checks"
fi

# ---------------------------------------------------------------------------------------------- 2. version

step "2. Version"
if [ -n "$BUMP" ] && [ "$BUMP" != "$OLD_VERSION" ]; then
  RESTORE=1
  (cd "$PKG" && npm version "$BUMP" --no-git-tag-version >"$WORK/version.log" 2>&1) || fail "npm version $BUMP failed." "$WORK/version.log"
  VERSION="$(json "$PKG/package.json" version)"
  ok "$OLD_VERSION → $B$VERSION$N"
else
  ok "$VERSION (as in packages/cli/package.json)"
fi

if [ "$GIT" = 1 ] && git -C "$ROOT" rev-parse -q --verify "refs/tags/$NAME@$VERSION" >/dev/null; then
  die "The git tag $NAME@$VERSION exists already. Pick another version."
fi

TAG_GIVEN=1
if [ -z "$TAG" ]; then
  TAG_GIVEN=0
  case "$VERSION" in *-*) TAG=next ;; *) TAG=latest ;; esac
fi
info "dist-tag: $TAG$([ "$TAG_GIVEN" = 0 ] && printf ' %s(default)%s' "$D" "$N")"

# ---------------------------------------------------------------------------------------------- 3. npm

step "3. npm"
info "Registry $REGISTRY"
LATEST="" MAJOR_JUMP=0
if META="$(npm view "$NAME" dist-tags versions --json --registry "$REGISTRY" 2>"$WORK/view.log")"; then
  # Prints: <1 if this version is out already> <latest or -> <-1|0|1: this version against latest>
  read -r PUBLISHED LATEST AGAINST_LATEST < <(printf '%s' "$META" | node -e '
    let raw = "";
    process.stdin.on("data", (d) => (raw += d)).on("end", () => {
      const meta = raw.trim() ? JSON.parse(raw) : {};
      const versions = [].concat(meta.versions ?? []);
      const latest = meta["dist-tags"]?.latest;
      const version = process.argv[1];
      const parts = (v) => { const [core, pre] = v.split("+")[0].split("-"); return [...core.split(".").map(Number), pre === undefined ? 1 : 0]; };
      let cmp = 0;
      if (latest) for (const [a, b] of parts(version).map((n, i) => [n, parts(latest)[i]])) if (a !== b) { cmp = a > b ? 1 : -1; break; }
      console.log([versions.includes(version) ? 1 : 0, latest ?? "-", cmp].join(" "));
    });' "$VERSION")
  [ "$LATEST" = "-" ] && LATEST=""
  [ "$PUBLISHED" = 1 ] && die "$NAME@$VERSION is on npm already, and npm never takes a version twice. Bump it: scripts/publish.sh patch"
  ok "$NAME@$VERSION isn't on npm yet${LATEST:+ (latest is $LATEST)}"
elif grep -q "E404" "$WORK/view.log"; then
  ok "$NAME isn't on npm yet: this is its first release"
elif [ "$DRY_RUN" = 1 ]; then
  warn "Couldn't reach $REGISTRY, so the registry checks are skipped in this dry run."
else
  fail "Couldn't reach $REGISTRY to check $NAME." "$WORK/view.log"
fi

if [ -n "$LATEST" ] && [ "$TAG" = latest ]; then
  if [ "${VERSION%%.*}" -gt "${LATEST%%.*}" ]; then
    MAJOR_JUMP=1
    warn "latest is $LATEST. With --tag latest, $VERSION becomes what \`npm i $NAME\`, \`npx $NAME\` and CDN links"
    warn "to $NAME@latest serve. Pages that load v${LATEST%%.*} from a CDN without a version break."
    warn "--tag next ships $VERSION and leaves latest alone; move it later with npm dist-tag."
    if [ "$DRY_RUN" = 1 ]; then
      [ "$TAG_GIVEN" = 1 ] || info "A real run asks before it moves latest, or stops if you pass --yes without --tag latest."
    elif [ "$TAG_GIVEN" = 0 ]; then
      [ "$YES" = 0 ] || die "Not moving latest to v${VERSION%%.*} without being told. Pass --tag latest, or --tag next."
      confirm "Make $VERSION latest anyway?" n || die "Stopped. To ship it without moving latest: scripts/publish.sh ${BUMP:+$BUMP }--tag next"
    fi
  elif [ "$AGAINST_LATEST" = -1 ]; then
    warn "$VERSION is older than latest ($LATEST): with --tag latest, installs would go back to it. Give older lines their own tag, e.g. --tag legacy."
    [ "$DRY_RUN" = 1 ] || [ "$TAG_GIVEN" = 1 ] || die "Stopped. Pass --tag latest if you mean it."
  fi
fi

# A dry run checks these too, so it can say what a real run would stop on; only a real run stops.
if NPM_USER="$(npm whoami --registry "$REGISTRY" 2>/dev/null)"; then
  ok "Logged in as $NPM_USER"
  # npm refuses (403) to publish from an account without 2FA: say so now, not after packing.
  # A granular token can't read the profile, so "unknown" leaves the check to npm.
  TFA="$(npm profile get --json --registry "$REGISTRY" 2>/dev/null | node -e '
    let raw = "";
    process.stdin.on("data", (d) => (raw += d)).on("end", () => {
      let profile = {};
      try { profile = JSON.parse(raw); } catch {}
      if (!profile || !("tfa" in profile)) return console.log("unknown");
      const tfa = profile.tfa;
      console.log(tfa && !tfa.pending ? tfa.mode || "on" : "off");
    });')" || TFA=unknown
  case "$TFA" in
    off)
      if [ "$DRY_RUN" = 1 ]; then
        warn "Your npm account has no two-factor authentication, so a real run would fail with 403."
        twofa_help
      else
        twofa_help
        die "Your npm account has no two-factor authentication, and npm won't publish without it."
      fi
      ;;
    unknown) info "Couldn't read your 2FA setting; npm checks it when you publish" ;;
    *) ok "Two-factor authentication is on ($TFA)" ;;
  esac
elif [ "$DRY_RUN" = 1 ]; then
  warn "You aren't logged in to $REGISTRY: a real run stops here. Run: npm login"
else
  die "You aren't logged in to $REGISTRY. Run: npm login"
fi

# ---------------------------------------------------------------------------------------------- 4. checks

step "4. Code"
for file in "$PKG"/bin/*.js "$PKG"/src/*.js "$PKG"/scripts/*.js; do
  node --check "$file" 2>"$WORK/check.log" || fail "${file#"$ROOT"/} doesn't parse." "$WORK/check.log"
done
ok "Every file in bin/, src/ and scripts/ parses"

THEMES=()
for dir in "$ROOT"/skills/*/; do
  if [ -f "$dir/SKILL.md" ]; then THEMES+=("$(basename "$dir")"); fi
done
[ "${#THEMES[@]}" -gt 0 ] || die "There are no themes in skills/."
FIRST="${THEMES[0]}"
LAST="${THEMES[${#THEMES[@]} - 1]}"
ok "${#THEMES[@]} theme(s) in skills/: ${THEMES[*]}"

# ---------------------------------------------------------------------------------------------- 5. pack

step "5. Pack"
mkdir -p "$WORK/out"
(cd "$PKG" && npm pack --pack-destination "$WORK/out" >"$WORK/pack.log" 2>&1) || fail "npm pack failed." "$WORK/pack.log"
TARBALL="$(find "$WORK/out" -name '*.tgz' | head -n 1)"
[ -n "$TARBALL" ] || fail "npm pack wrote no tarball." "$WORK/pack.log"
[ ! -d "$PKG/skills" ] || die "postpack didn't remove packages/cli/skills/."

tar -tzf "$TARBALL" | sed 's#^package/##' >"$WORK/files"
for slug in "${THEMES[@]}"; do
  grep -qx "skills/$slug/SKILL.md" "$WORK/files" && grep -qx "skills/$slug/$slug.css" "$WORK/files" ||
    die "The tarball is missing skills/$slug/SKILL.md or $slug.css."
done
grep -qx "bin/stuffcss.js" "$WORK/files" || die "The tarball has no bin/stuffcss.js."
SIZE_KB="$(wc -c <"$TARBALL" | awk '{ printf "%.1f", $1 / 1000 }')" # kB as npm counts them
ok "$(basename "$TARBALL") · $(wc -l <"$WORK/files" | tr -d ' ') files · ${SIZE_KB} kB"
awk -F/ '{ key = NF == 1 ? $0 : ($1 == "skills" && NF > 2 ? $1 "/" $2 "/" : $1 "/"); n[key]++ }
  END { for (k in n) printf "%s %d\n", k, n[k] }' "$WORK/files" | sort | while read -r path count; do
  printf '    %s%-28s%s %s\n' "$D" "$path" "$N" "$count"
done

# ---------------------------------------------------------------------------------------------- 6. try it

step "6. Try the tarball on its own"
mkdir -p "$WORK/unpacked" "$WORK/try"
tar -xzf "$TARBALL" -C "$WORK/unpacked"
CLI="$WORK/unpacked/package/bin/stuffcss.js"

# stuffcss <log name> <args...>: run the packed CLI with no terminal and no colors.
stuffcss() {
  local name="$1"
  shift
  NO_COLOR=1 node "$CLI" "$@" </dev/null >"$WORK/$name.log" 2>&1
}

stuffcss version --version || fail "stuffcss --version failed." "$WORK/version.log"
[ "$(cat "$WORK/version.log")" = "$VERSION" ] || fail "stuffcss --version says $(cat "$WORK/version.log"), not $VERSION." "$WORK/version.log"
ok "--version prints $VERSION"

stuffcss list list || fail "stuffcss list failed." "$WORK/list.log"
for slug in "${THEMES[@]}"; do
  grep -qw "$slug" "$WORK/list.log" || fail "stuffcss list doesn't show $slug." "$WORK/list.log"
done
ok "list shows every theme, from the bundled skills/"

HTML_APP="$WORK/try/html-app"
mkdir -p "$HTML_APP"
printf '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Try</title>\n</head>\n<body></body>\n</html>\n' >"$HTML_APP/index.html"
stuffcss init-html init --cwd "$HTML_APP" --theme "$FIRST" --yes || fail "init in an HTML project failed." "$WORK/init-html.log"
[ -s "$HTML_APP/css/stuff.css" ] && grep -q 'href="css/stuff.css"' "$HTML_APP/index.html" &&
  [ -f "$HTML_APP/.claude/skills/$FIRST/SKILL.md" ] && [ -f "$HTML_APP/.agents/skills/$FIRST/SKILL.md" ] || fail "init in an HTML project didn't write what it says." "$WORK/init-html.log"
ok "init in an HTML project: css/stuff.css, linked, skill added ($FIRST)"

REACT_APP="$WORK/try/react-app"
mkdir -p "$REACT_APP/src"
printf '{ "name": "try", "private": true, "type": "module", "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" }, "devDependencies": { "vite": "^7.0.0", "@vitejs/plugin-react": "^5.0.0" } }\n' >"$REACT_APP/package.json"
printf '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Try</title></head>\n<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>\n</html>\n' >"$REACT_APP/index.html"
printf 'import { StrictMode } from "react";\nimport "./index.css";\n' >"$REACT_APP/src/main.tsx"
: >"$REACT_APP/src/index.css"
stuffcss init-react init --cwd "$REACT_APP" --theme "$LAST" --yes || fail "init in a React project failed." "$WORK/init-react.log"
[ -s "$REACT_APP/src/stuff.css" ] && grep -q 'import "./stuff.css";' "$REACT_APP/src/main.tsx" &&
  [ -f "$REACT_APP/.claude/skills/$LAST/SKILL.md" ] && [ -f "$REACT_APP/.agents/skills/$LAST/SKILL.md" ] || fail "init in a React project didn't write what it says." "$WORK/init-react.log"
ok "init in a React (Vite) project: src/stuff.css, imported in main.tsx, skill added ($LAST)"

VITE_APP="$WORK/try/vite-app"
mkdir -p "$VITE_APP/src"
printf '{ "name": "try", "private": true, "type": "module", "devDependencies": { "vite": "^7.0.0" } }\n' >"$VITE_APP/package.json"
printf '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Try</title></head>\n<body><div id="app"></div><script type="module" src="/src/main.js"></script></body>\n</html>\n' >"$VITE_APP/index.html"
printf 'import "./style.css";\n' >"$VITE_APP/src/main.js"
: >"$VITE_APP/src/style.css"
stuffcss init-vite init --cwd "$VITE_APP" --theme "$FIRST" --yes || fail "init in a vanilla JS project failed." "$WORK/init-vite.log"
[ -s "$VITE_APP/src/stuff.css" ] && grep -q 'import "./stuff.css";' "$VITE_APP/src/main.js" || fail "init in a vanilla JS project didn't write what it says." "$WORK/init-vite.log"
ok "init in a vanilla JS (Vite) project: src/stuff.css, imported in main.js ($FIRST)"

for kind in react vanilla; do
  if stuffcss "create-$kind" create web --cwd "$WORK/try" --framework "$kind" --theme "$FIRST" --yes --dry-run; then
    [ ! -e "$WORK/try/web" ] || fail "create --dry-run wrote files." "$WORK/create-$kind.log"
    ok "create --framework $kind --dry-run plans create-vite, the starter, the theme and npm install"
  elif grep -q "Vite requires Node" "$WORK/create-$kind.log"; then
    warn "Skipped create ($kind): this Node ($(node --version)) is too old for Vite. The package itself is fine."
  else
    fail "create --framework $kind --dry-run failed." "$WORK/create-$kind.log"
  fi
done

# ---------------------------------------------------------------------------------------------- 7. publish

step "7. Publish"
PUBLISH=(npm publish "$TARBALL" --tag "$TAG" --access public --registry "$REGISTRY")
[ -n "$OTP" ] && PUBLISH+=(--otp "$OTP")

if [ "$DRY_RUN" = 1 ]; then
  PUBLISH+=(--dry-run)
  info "npm publish --dry-run: npm shows what it would upload, and uploads nothing"
else
  info "$B$NAME@$VERSION$N → $REGISTRY with the tag $B$TAG$N"
  QUESTION="Publish it?"
  if [ "$GIT" = 1 ]; then
    info "Then commit every change above, tag $NAME@$VERSION and push to $REMOTE/$BRANCH"
    QUESTION="Publish, commit and push?"
  fi
  confirm "$QUESTION" n || die "Stopped. Nothing was published."
fi

# Keep a copy of npm's stderr to explain a failure. stdout stays on the terminal, so npm can still ask
# for a one-time code or open the browser to confirm.
if ! { (cd "$PKG" && "${PUBLISH[@]}") 2>&1 1>&3 3>&- | tee "$WORK/publish.log" >&2; } 3>&1; then
  if grep -qi 'two-factor\|bypass 2fa' "$WORK/publish.log"; then
    twofa_help
  elif grep -q 'EOTP\|one-time pass' "$WORK/publish.log"; then
    warn "npm wants a one-time code. Run this again with --otp <the code from your authenticator>."
  elif grep -q 'E401\|ENEEDAUTH' "$WORK/publish.log"; then
    warn "npm doesn't know who you are. Run npm login, then this again."
  elif grep -q 'E403' "$WORK/publish.log"; then
    warn "npm won't let this account publish $NAME. See who can: npm owner ls $NAME"
  fi
  die "npm publish failed. Nothing was published."
fi

# ---------------------------------------------------------------------------------------------- done

if [ "$DRY_RUN" = 1 ]; then
  step "Dry run done. Nothing was published or changed."
  AGAIN="scripts/publish.sh${BUMP:+ $BUMP}"
  if [ "$GIT" = 1 ]; then
    info "A real run also commits, tags $NAME@$VERSION and pushes to $REMOTE/$BRANCH. Run the same command without --dry-run."
    exit 0
  fi
  if [ "$TAG_GIVEN" = 1 ]; then
    info "Publish for real: $AGAIN --tag $TAG"
  elif [ "$MAJOR_JUMP" = 1 ]; then
    info "Publish for real: $AGAIN --tag next   (or --tag latest, to make it what everyone gets)"
  else
    info "Publish for real: $AGAIN"
  fi
  exit 0
fi

RESTORE=0
step "${GRN}✔${N}${B} Published $NAME@$VERSION with the tag $TAG"

# The block of commands is safe to paste whole; everything else is a sentence, so a paste can't run it
# (it would have moved latest by accident).
if [ "$GIT" = 1 ]; then
  # The package is out: from here on a failure must not look like a failed publish.
  GIT_TAG="$NAME@$VERSION"
  git_failed() {
    [ -s "$WORK/git.log" ] && sed 's/^/    /' "$WORK/git.log" >&2
    printf '\n' >&2
    warn "$GIT_TAG is on npm, but git stopped at: $1. Don't publish again; fix that, then run:"
    shift
    for line in "$@"; do cmd "$line" >&2; done
    exit 1
  }
  DO_COMMIT="git add -A && git commit -m \"$NAME $VERSION\""
  DO_TAG="git tag -a $GIT_TAG -m \"$NAME $VERSION\""
  DO_PUSH="git push -u $REMOTE $BRANCH $GIT_TAG"
  if [ -n "$(git -C "$ROOT" status --porcelain)" ]; then
    { git -C "$ROOT" add -A && git -C "$ROOT" commit -m "$NAME $VERSION"; } >"$WORK/git.log" 2>&1 ||
      git_failed "commit" "$DO_COMMIT" "$DO_TAG" "$DO_PUSH"
    ok "Committed as $(git -C "$ROOT" rev-parse --short HEAD)"
  fi
  git -C "$ROOT" tag -a "$GIT_TAG" -m "$NAME $VERSION" >"$WORK/git.log" 2>&1 || git_failed "tag" "$DO_TAG" "$DO_PUSH"
  ok "Tagged $GIT_TAG"
  git -C "$ROOT" push -u "$REMOTE" "$BRANCH" "$GIT_TAG" >"$WORK/git.log" 2>&1 || git_failed "push" "$DO_PUSH"
  ok "Pushed to $REMOTE/$BRANCH"
elif [ "$IN_GIT" = 1 ]; then
  GIT_TAG="$NAME@$VERSION"
  BRANCH="$(git -C "$ROOT" rev-parse --abbrev-ref HEAD)"
  REMOTE="$(git -C "$ROOT" remote | grep -x origin || git -C "$ROOT" remote | head -n 1)"
  printf '\n  Tag this release in git (paste these together):\n'
  if [ "$CHANGES" != 0 ] || [ "$VERSION" != "$OLD_VERSION" ]; then
    # The tag has to point at a commit that holds what was published.
    cmd "git add packages/cli skills"
    cmd "git commit -m \"$NAME $VERSION\""
  fi
  OLD_TAG="$(git -C "$ROOT" rev-parse -q --verify "refs/tags/$GIT_TAG^{commit}" 2>/dev/null || true)"
  if [ -n "$OLD_TAG" ]; then
    cmd "git tag -fa $GIT_TAG -m \"$NAME $VERSION\""
  else
    cmd "git tag -a $GIT_TAG -m \"$NAME $VERSION\""
  fi
  if [ -z "$REMOTE" ]; then
    :
  elif git -C "$ROOT" rev-parse --abbrev-ref '@{u}' >/dev/null 2>&1; then
    cmd "git push --follow-tags"
  else
    cmd "git push -u $REMOTE $BRANCH --follow-tags"
  fi
  if [ -n "$OLD_TAG" ]; then
    info "The tag $GIT_TAG was already at ${OLD_TAG:0:7}; -f moves it to the commit above."
  fi
fi
printf '\n'
info "Try it: npx --prefer-online $NAME@$VERSION --version"
info "Without --prefer-online, npm's cache can say the version doesn't exist (ETARGET) for a few minutes."
if [ "$TAG" != latest ]; then
  info "It's on $TAG, so \`npx $NAME@latest\` still gets ${LATEST:-the old version}. When it's ready for everyone, run"
  info "npm dist-tag add $NAME@$VERSION latest"
fi
