# Changelog

All notable changes to VolumeBoost are recorded here. Version numbers follow
the git tag (`vX.Y.Z`) that produced each GitHub Release.

## 1.0.0

First stable release.

- Menu-bar volume booster: system sound (0–100%) and boost (100–400%) sliders,
  on/off switch, persistent boost percentage and on/off state.
- Core Audio process tap + private aggregate device; follows the default
  output device (speakers, headphones, Bluetooth, USB).
- Soft-knee `tanh` limiter above about −1 dBFS; gain ramps smoothly (~25 ms)
  so slider moves don't click. Audio callback allocates no memory.
- Universal build (Apple silicon + Intel) for macOS 14.2+.
- **Signing status: ad-hoc signed, not Apple-notarized.** The release
  workflow supports optional Developer-ID signing/notarization via GitHub
  Actions secrets (see README → Releases); no credentials were configured
  for this release, and the release body says so explicitly.

Known limitations are listed in the README ("Known limitations").
