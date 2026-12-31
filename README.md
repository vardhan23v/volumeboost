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

`.github/workflows/release.yml` builds a universal (Apple silicon + Intel) app on a macOS runner, validates the bundle with `scripts/validate-release.sh` (architectures, bundle id, version, minimum macOS, `codesign --verify`), packages `VolumeBoost-<tag>-macos-universal.zip` plus `SHA256SUMS.txt`, and publishes a GitHub Release. Verify a download with `shasum -a 256 -c SHA256SUMS.txt`. See [CHANGELOG.md](CHANGELOG.md).

### Signing and notarization (optional, secret-gated)

The release workflow supports real Apple signing/notarization **only** when these GitHub Actions secrets are configured (never commit certificates or passwords):

| Secret | Purpose |
|---|---|
| `DEVELOPER_ID_CERT_P12` | Base64-encoded Developer ID Application certificate (.p12 export) |
| `DEVELOPER_ID_CERT_PASSWORD` | Password for that .p12 |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | Apple ID + app-specific password + Team ID for `notarytool` |

With only the certificate secrets set, builds are Developer-ID signed (hardened runtime + timestamp, via `SIGN_IDENTITY` in build.sh) but not notarized. With all secrets set, the workflow additionally notarizes, staples, and verifies with `spctl`. The release body states the actual signing status, and the website reads that marker — **do not claim notarization unless a release body says so**. Requires a paid Apple Developer Program membership ($99/yr).

**Current status: v1.0.0 was released ad-hoc signed, not notarized** (no secrets configured), so Gatekeeper may warn on first launch (System Settings → Privacy & Security → Open Anyway). Never instruct users to disable Gatekeeper.

## Manual QA checklist (hardware-dependent — not automated)

Automated gates cover compilation and bundle validation only. Audio behaviour needs ears; run through this on each macOS version/device class you support:

1. Fresh install → launch → allow system-audio recording → play music/video at 100%, 200%, 400%: boosted, no clicks when dragging the slider.
2. Toggle boost off (window switch and menu-bar item): sound returns to normal level immediately; quit (⌘Q): same.
3. Switch output built-in speakers → wired headphones → USB device → Bluetooth: boost follows within a second, no silence hangover, no duplicate/echoed audio.
4. Disconnect the active device mid-playback (pull USB, turn off Bluetooth): app reports an error or recovers on the new default device; sound is never left muted after quit.
5. Loud, dynamic content at 400% on laptop speakers: limiter keeps peaks clean; expect rattling at extreme gain on small speakers (use 200–250%).
6. Relaunch: saved boost % and on/off state restored. Close window: menu-bar icon remains; ⌘Q quits.
7. Leave running 30+ minutes with mixed apps: no crackle/dropouts (watch CPU in Activity Monitor — should be near-idle when idle).

## Known limitations

- Requires macOS 14.2+ (process-tap APIs); older macOS cannot be supported.
- Captures **all** system audio (by design); some apps/devices enforce their own volume limits (notably some Bluetooth devices), capping audible boost.
- Not notarized (see Releases) — first launch needs Gatekeeper's "Open Anyway".
- No per-app volume control; one global boost for the whole Mac.

Your boost percentage **and on/off state** are remembered between launches.

## Website
The product site lives in [`website/`](website/) (Next.js + TypeScript + Tailwind, Vercel-ready). See [`website/README.md`](website/README.md) to run or deploy it. Its download section reads the latest GitHub Release at runtime and links to the real asset when one exists.

## Uninstall
Quit VolumeBoost (⌘Q or the menu-bar icon), delete `VolumeBoost.app` from `/Applications`, and optionally run `defaults delete local.volumeboost` to remove saved settings.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Licensing background and options are summarized in [LICENSING.md](LICENSING.md) (the license itself is unchanged).

## License
Copyright © 2026 Vallur Sree Vardhan. Released under the [GNU General Public License v3.0](LICENSE) or later.
