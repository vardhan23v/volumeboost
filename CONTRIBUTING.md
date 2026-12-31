# Contributing to VolumeBoost

Thanks for your interest. VolumeBoost is a tiny native Swift + Core Audio app;
keep changes small, dependency-free, and macOS-native.

## Build

```bash
./build.sh            # host-arch VolumeBoost.app (ad-hoc signed)
UNIVERSAL=1 ./build.sh  # universal arm64 + x86_64 via lipo
open VolumeBoost.app
```

Requires macOS 14.2+ and Swift (Xcode or Command Line Tools).

## Guidelines

- Preserve the existing architecture: `Sources/VolumeBoost/AudioTap.swift`
  (Core Audio tap + DSP) and `main.swift` (AppKit window/menu-bar UI).
- Nothing runs on the real-time audio queue except allocation-free DSP code.
- Test aurally on the speakers/headphones available to you, and say in your
  PR what you tested (device, macOS version, gain range).
- Keep the GPL-3.0-or-later headers on any new file; don't add dependencies
  without discussing them in an issue first.

## Reporting bugs

Open a GitHub issue with your macOS version, output device (built-in,
Bluetooth, USB…), boost percentage, and what you heard vs. expected.

Note: by submitting a contribution you agree it is licensed under
GPL-3.0-or-later, the same terms as the rest of the project.
