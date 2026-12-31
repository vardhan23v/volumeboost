#!/bin/zsh
set -e
cd "$(dirname "$0")"
VERSION="${VERSION:-1.0}"
APP=VolumeBoost.app
rm -rf $APP && mkdir -p $APP/Contents/MacOS
if [[ "$UNIVERSAL" == "1" ]]; then
  TMPBIN=$(mktemp -d)
  swift build -c release --arch arm64 && cp "$(swift build -c release --arch arm64 --show-bin-path)/VolumeBoost" $TMPBIN/arm64
  swift build -c release --arch x86_64 && cp "$(swift build -c release --arch x86_64 --show-bin-path)/VolumeBoost" $TMPBIN/x86_64
  lipo -create $TMPBIN/arm64 $TMPBIN/x86_64 -output $APP/Contents/MacOS/VolumeBoost
  rm -rf $TMPBIN
else
  swift build -c release
  cp .build/release/VolumeBoost $APP/Contents/MacOS/
fi
mkdir -p $APP/Contents/Resources
TMP=$(mktemp -d); swift scripts/make-icon.swift $TMP/icon.png
mkdir $TMP/AppIcon.iconset
for z in 16 32 128 256 512; do
  sips -z $z $z $TMP/icon.png --out $TMP/AppIcon.iconset/icon_${z}x${z}.png >/dev/null
  sips -z $((z*2)) $((z*2)) $TMP/icon.png --out $TMP/AppIcon.iconset/icon_${z}x${z}@2x.png >/dev/null
done
iconutil -c icns $TMP/AppIcon.iconset -o $APP/Contents/Resources/AppIcon.icns
cp $TMP/icon.png icon.png
cat > $APP/Contents/Info.plist <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>VolumeBoost</string>
<key>CFBundleIdentifier</key><string>local.volumeboost</string>
<key>CFBundleName</key><string>VolumeBoost</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$VERSION</string>
<key>CFBundleVersion</key><string>$VERSION</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>LSMinimumSystemVersion</key><string>14.2</string>
<key>NSAudioCaptureUsageDescription</key><string>VolumeBoost needs to hear your Mac's sound so it can make it louder.</string>
</dict></plist>
PL
if [[ -n "$SIGN_IDENTITY" ]]; then
  # Developer ID signing with hardened runtime (required for notarization).
  codesign --force --options runtime --timestamp --sign "$SIGN_IDENTITY" $APP
else
  codesign --force --sign - $APP
fi
echo "Built $PWD/$APP"
