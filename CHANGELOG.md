# Changelog

All notable changes to VolumeBoost are recorded here. Version numbers follow
the git tag (`vX.Y.Z`) that produced each GitHub Release.

## Unreleased (v1.0.1 in progress)

- DSP extracted into testable `VolumeBoostCore` with unit tests (limiter
  bounds/symmetry, NaN/∞ sanitization, gain ramp convergence, 400% behaviour);
  `swift test` now gates CI and releases.
- Limiter/processor sanitize non-finite samples to silence instead of
  propagating NaN/∞ to the output device.
- Audio chain rebuilds after system wake.
- Installer checks minimum macOS 14.2 before downloading/building.
- CI workflow (tests + universal build + bundle validation) on push/PR.
- Release workflow accepts `APPLE_CERTIFICATE_*` secret names as well as
  the original `DEVELOPER_ID_*` names.
- Fix: input buffers with nil data no longer skew channel mapping.

Not yet released: no v1.0.1 tag exists until this branch is reviewed and
merged. v1.0.0 remains the current stable release.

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
