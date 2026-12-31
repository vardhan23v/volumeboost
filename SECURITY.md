# Security policy

## Supported versions

Only the latest release on `main` is supported with security fixes
(currently the v1.0.x line, macOS 14.2+). Older versions: upgrade.

## Reporting a vulnerability

Please report suspected security issues privately via GitHub's
**Report a vulnerability** button (Security tab → Advisories) on this
repository, rather than a public issue. You'll get an acknowledgement;
there is no bounty program — this is a small open-source project.

## Posture (as of v1.0.0)

- **No telemetry, no network in the app.** The macOS app makes no network
  connections; audio never leaves your Mac. It uses only AppKit/CoreAudio.
- **No secrets in the repo.** Signing/notarization credentials live solely
  in GitHub Actions secrets (see README → Releases).
- **Distribution integrity:** release zips ship with `SHA256SUMS.txt`;
  verify with `shasum -a 256 -c SHA256SUMS.txt`.
- **Signing:** v1.0.0 is ad-hoc signed and not notarized (no Apple
  credentials configured). Gatekeeper confirmation ("Open Anyway") is the
  intended first-launch path; never disable Gatekeeper.
- **Installer:** `install.sh` clones this repo, builds locally, and copies
  the app to `/Applications` (falling back to `~/Applications`). Review it
  before running any `curl | bash` variant; the release zip needs no script.
