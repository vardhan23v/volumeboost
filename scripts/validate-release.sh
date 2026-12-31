#!/bin/zsh
# Validate a built VolumeBoost.app release bundle. Usage: scripts/validate-release.sh [path/to/VolumeBoost.app]
# Exits non-zero on the first failed check. Used locally and in CI (release workflow).
set -eu
APP="${1:-VolumeBoost.app}"
BIN="$APP/Contents/MacOS/VolumeBoost"
PLIST="$APP/Contents/Info.plist"
fail() { echo "FAIL: $1" >&2; exit 1; }

[[ -d "$APP" ]] || fail "bundle not found: $APP"
[[ -x "$BIN" ]] || fail "executable missing or not executable: $BIN"

ARCHS=$(lipo -archs "$BIN")
echo "architectures: $ARCHS"
[[ "$ARCHS" == *"arm64"* ]] || fail "arm64 slice missing"
[[ "$ARCHS" == *"x86_64"* ]] || fail "x86_64 slice missing"

BID=$(plutil -extract CFBundleIdentifier raw "$PLIST")
[[ "$BID" == "local.volumeboost" ]] || fail "unexpected bundle id: $BID"
MINOS=$(plutil -extract LSMinimumSystemVersion raw "$PLIST")
[[ "$MINOS" == "14.2" ]] || fail "unexpected LSMinimumSystemVersion: $MINOS"
VER=$(plutil -extract CFBundleShortVersionString raw "$PLIST")
[[ -n "$VER" ]] || fail "CFBundleShortVersionString empty"
echo "bundle id: $BID  version: $VER  min macOS: $MINOS"

grep -q "NSAudioCaptureUsageDescription" "$PLIST" || fail "NSAudioCaptureUsageDescription missing"

codesign --verify --deep --strict "$APP" || fail "codesign verification failed"
echo "signature: $(codesign -dv "$APP" 2>&1 | grep -E '^(Identifier|Signature|Signed)' | tr '\n' ' ')"
echo "OK: $APP is a valid universal release bundle"
