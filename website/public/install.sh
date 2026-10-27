#!/bin/sh

# Install an official Sneat.app CLI release without a language toolchain.
# SNEAT_INSTALL_DIR may override the default per-user destination.
# SNEAT_VERSION may pin a release tag such as v0.14.0.
set -eu

repo="https://github.com/sneat-co/sneat-cli"
install_dir=${SNEAT_INSTALL_DIR:-"$HOME/.local/bin"}
version=${SNEAT_VERSION:-}
destination_tmp=

# --- Terminal formatting & styles -------------------------------------------
if [ -t 1 ] && [ -z "${CI:-}" ]; then
  ESC=$(printf '\033')
  BOLD="${ESC}[1m"
  DIM="${ESC}[2m"
  GREEN="${ESC}[32m"
  CYAN="${ESC}[36m"
  YELLOW="${ESC}[33m"
  RED="${ESC}[31m"
  RESET="${ESC}[0m"
  CHECK="✓"
  ARROW="➜"
  CROSS="✗"
else
  BOLD=""
  DIM=""
  GREEN=""
  CYAN=""
  YELLOW=""
  RED=""
  RESET=""
  CHECK="ok"
  ARROW="->"
  CROSS="x"
fi

step() {
  printf "  %s  %s\n" "${CYAN}${ARROW}${RESET}" "$*"
}

success() {
  printf "  %s  %s\n" "${GREEN}${CHECK}${RESET}" "${BOLD}$*${RESET}"
}

fail() {
  printf "\n  %s  %ssneat install error:%s %s\n\n" "${RED}${CROSS}${RESET}" "${BOLD}${RED}" "${RESET}" "$1" >&2
  exit 1
}

command -v curl >/dev/null 2>&1 || fail "curl is required. Please install curl and try again."

# --- Detect OS & architecture -----------------------------------------------
case "$(uname -s)" in
  Darwin) os=darwin ;;
  Linux) os=linux ;;
  *) fail "unsupported operating system: $(uname -s). Sneat CLI supports macOS and Linux." ;;
esac

case "$(uname -m)" in
  x86_64|amd64) arch=amd64 ;;
  arm64|aarch64) arch=arm64 ;;
  *) fail "unsupported architecture: $(uname -m). Sneat CLI supports amd64 and arm64." ;;
esac

step "Detected platform: ${BOLD}${os}/${arch}${RESET}"

# --- Resolve release version ------------------------------------------------
if [ -z "$version" ]; then
  step "Resolving latest Sneat CLI release..."
  latest_url=$(curl -fsSIL -o /dev/null -w '%{url_effective}' "$repo/releases/latest") ||
    fail "could not resolve the latest release from $repo/releases/latest"
  version=${latest_url##*/}
fi

case "$version" in
  v[0-9]*) ;;
  *) fail "release version must be a tag such as v0.14.0 (got '$version')" ;;
esac

step "Selected version: ${BOLD}${version}${RESET}"

asset_version=${version#v}
archive="sneat_${asset_version}_${os}_${arch}.tar.gz"
release_url="$repo/releases/download/$version"
work_dir=$(mktemp -d "${TMPDIR:-/tmp}/sneat-install.XXXXXX") ||
  fail "could not create temporary working directory"

cleanup() {
  rm -rf "$work_dir"
  if [ -n "$destination_tmp" ]; then
    rm -f "$destination_tmp"
  fi
}
trap cleanup EXIT HUP INT TERM

# --- Download checksums & archive -------------------------------------------
curl -fsSLo "$work_dir/checksums.txt" "$release_url/checksums.txt" ||
  fail "could not download checksums.txt for $version from $release_url/checksums.txt"

step "Downloading ${BOLD}${archive}${RESET}..."
if [ -t 1 ] && [ -z "${CI:-}" ]; then
  curl -fL -# "$release_url/$archive" -o "$work_dir/$archive" ||
    fail "could not download $archive from $release_url/$archive"
else
  curl -fsSLo "$work_dir/$archive" "$release_url/$archive" ||
    fail "could not download $archive from $release_url/$archive"
fi

# --- Verify SHA-256 Checksum -----------------------------------------------
step "Verifying SHA-256 checksum against official release manifest..."
expected=$(awk -v file="$archive" '$2 == file || $2 == "*" file { print $1; exit }' "$work_dir/checksums.txt")
[ -n "$expected" ] || fail "$archive is missing from checksums.txt"

if command -v shasum >/dev/null 2>&1; then
  actual=$(shasum -a 256 "$work_dir/$archive" | awk '{ print $1 }')
elif command -v sha256sum >/dev/null 2>&1; then
  actual=$(sha256sum "$work_dir/$archive" | awk '{ print $1 }')
else
  fail "shasum or sha256sum is required for checksum verification"
fi

[ "$actual" = "$expected" ] || fail "SHA-256 checksum verification failed for $archive (expected $expected, computed $actual)"
step "Checksum verified (${GREEN}${actual}${RESET})"

# --- Extract and Install ----------------------------------------------------
tar -xzf "$work_dir/$archive" -C "$work_dir" || fail "could not extract archive $archive"
[ -f "$work_dir/sneat" ] || fail "release archive does not contain the sneat executable"

mkdir -p "$install_dir" || fail "could not create directory $install_dir"
destination_tmp="$install_dir/.sneat.install.$$"
cp "$work_dir/sneat" "$destination_tmp" || fail "could not copy sneat binary to $install_dir"
chmod 755 "$destination_tmp" || fail "could not make sneat binary executable"
mv "$destination_tmp" "$install_dir/sneat" || fail "could not install sneat in $install_dir"
destination_tmp=

printf "\n"
success "Installed sneat $version at $install_dir/sneat"

case ":$PATH:" in
  *":$install_dir:"*) ;;
  *)
    printf "\n  %s  %s\n" "${YELLOW}!${RESET}" "${DIM}Add $install_dir to PATH for this shell:${RESET}"
    printf "     %s\n" "${BOLD}export PATH=\"$install_dir:\$PATH\"${RESET}"
    ;;
esac

if [ -t 1 ] && [ -z "${CI:-}" ]; then
  printf "\n  %s\n" "${BOLD}To get started:${RESET}"
  printf "    %s\n" "${CYAN}sneat --help${RESET}"
  printf "    %s\n" "${CYAN}sneat chat${RESET}"
  printf "    %s\n" "${CYAN}sneat context --space <space-id>${RESET}"
  printf "    %s\n\n" "${CYAN}sneat action list${RESET}"
fi
