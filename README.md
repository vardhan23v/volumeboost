<p align="center"><img src="icon.png" width="160" alt="VolumeBoost logo"></p>

# VolumeBoost

A small, free macOS app that makes your Mac **louder than its normal 100% maximum**: up to 400%.

macOS has no volume setting above 100%. VolumeBoost captures all of the Mac's sound, turns it up, and plays it on your speakers or headphones. A soft limiter rounds off the loudest peaks, so boosted sound stays clear instead of cracking.

## Requirements
- macOS 14.2 or newer
- Swift tools (Xcode or the Command Line Tools) to build it

## Install
On a Mac with Swift installed (Xcode or the Command Line Tools):

```bash
curl -fsSL https://raw.githubusercontent.com/vardhan23v/volumeboost/main/install.sh | bash
```

That downloads the source, builds `VolumeBoost.app`, and puts it in `/Applications`.

## Build and run
```bash
./build.sh
open VolumeBoost.app
```

The first time it runs, macOS asks for permission to record system audio. Click **Allow**. If you missed the prompt, open System Settings → Privacy & Security → Screen & System Audio Recording and turn on VolumeBoost.

## Using it
- The window has a slider (100–400%) and an on/off switch for the boost.
- The menu-bar menu has a Sound slider (0–100%) for the Mac's normal output volume, and the boost slider under it.
- If you close the window, the app keeps running and a speaker icon stays in the menu bar. Click the Dock icon or the menu-bar icon to bring the window back.
- Quit with ⌘Q, or choose "Quit VolumeBoost" from the menu-bar icon. Your sound goes back to normal.
- On small laptop speakers, about 200–250% usually sounds best. Higher settings can rattle.

## How it works
1. A Core Audio **process tap** (`CATapDescription`, a global tap that excludes this app) captures all system audio and mutes the original sound.
2. A private **aggregate device** combines that tap with your current output device.
3. An IO callback multiplies each sample by the gain (ramped smoothly over ~25 ms so slider moves don't click), then applies a `tanh` soft-knee limiter above about −1 dBFS. The callback allocates no memory.
4. When you switch output devices, for example by plugging in headphones, the app rebuilds the chain for the new device.

The code is in `Sources/VolumeBoost/`: `AudioTap.swift` handles the audio and `main.swift` builds the window and menu-bar UI.

## Releases
Push a version tag to build and publish a release automatically:

```bash
git tag v1.1.0 && git push origin v1.1.0
```

`.github/workflows/release.yml` builds a universal (Apple silicon + Intel) app on a macOS runner, zips it, generates a SHA-256 checksum file, and attaches both to a GitHub Release. The app is **ad-hoc signed only** (`codesign --sign -`) and is **not** Developer-ID signed or notarized, so Gatekeeper may warn on first launch (System Settings → Privacy & Security → Open Anyway).

### Signing and notarization (future step — not yet done)

Requires a paid Apple Developer Program membership ($99/yr). Nothing below has been performed or verified for VolumeBoost yet:

1. In Xcode (or the Apple Developer portal), create a **Developer ID Application** certificate; export it (.p12) and import it into the CI runner keychain (store the .p12 + password as GitHub Actions secrets — never in the repo).
2. Sign with the hardened runtime (required for notarization) and timestamp:
   `codesign --force --options runtime --timestamp --sign "Developer ID Application: …" VolumeBoost.app`
   (build.sh currently signs ad-hoc without `--options runtime`; update it when real signing lands.)
3. Zip for submission: `ditto -c -k --keepParent VolumeBoost.app VolumeBoost.zip`
4. Submit: `xcrun notarytool submit VolumeBoost.zip --apple-id … --team-id … --password … --wait` (use an app-specific password or an App Store Connect API key stored as CI secrets).
5. If accepted, staple: `xcrun stapler staple VolumeBoost.app`, then re-zip, re-sign checksums, and verify with `spctl -a -vv VolumeBoost.app` and `codesign -dv`.
6. Only then may the site/README claim the app is signed/notarized. Never instruct users to disable Gatekeeper.

Until then, keep the honest "ad-hoc signed, not notarized" wording on the website.

Your boost percentage **and on/off state** are remembered between launches.

## Website
The product site lives in [`website/`](website/) (Next.js + TypeScript + Tailwind, Vercel-ready). See [`website/README.md`](website/README.md) to run or deploy it. Its download section reads the latest GitHub Release at runtime and links to the real asset when one exists.

## Uninstall
Quit VolumeBoost (⌘Q or the menu-bar icon), delete `VolumeBoost.app` from `/Applications`, and optionally run `defaults delete local.volumeboost` to remove saved settings.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Licensing background and options are summarized in [LICENSING.md](LICENSING.md) (the license itself is unchanged).

## License
Copyright © 2026 Vallur Sree Vardhan. Released under the [GNU General Public License v3.0](LICENSE) or later.
