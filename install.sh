#!/bin/zsh
set -euo pipefail

if [[ "$(uname)" != "Darwin" ]]; then
  echo "VolumeBoost only runs on macOS."
  exit 1
fi

if ! command -v swift >/dev/null 2>&1; then
  echo "Swift is required. Install the Command Line Tools with: xcode-select --install"
  exit 1
fi

if ! command -v git >/dev/null 2>&1; then
  echo "git is required. Install the Command Line Tools with: xcode-select --install"
  exit 1
fi

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
git clone --depth 1 https://github.com/vardhan23v/volumeboost.git "$TMP/volumeboost"
(cd "$TMP/volumeboost" && ./build.sh)
rm -rf /Applications/VolumeBoost.app
ditto "$TMP/volumeboost/VolumeBoost.app" /Applications/VolumeBoost.app
open /Applications/VolumeBoost.app
echo "Installed /Applications/VolumeBoost.app"
