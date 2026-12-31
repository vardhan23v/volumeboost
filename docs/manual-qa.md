# Manual hardware QA checklist

Automated tests (`swift test`, CI) cover the DSP math, bundle metadata, and
release packaging. They **cannot** cover real audio devices: CI runners have
no output hardware and cannot grant the Screen & System Audio Recording
permission a process tap needs. Everything below therefore requires a human
with a Mac and ears. **Nothing here is marked passed unless someone actually
ran it** — record device, macOS version, and date next to each result.

## Setup

- Install the release build (not a dev build) on a Mac running macOS 14.2+.
- Grant system-audio recording on first launch.
- Have test content ready: music with quiet/loud passages, a spoken-word
  video, and a system alert sound.

## Checklist

| # | Scenario | Steps | Pass condition |
|---|---|---|---|
| 1 | Built-in speakers | Play test content at 100/200/400% | Boost audible, slider drags click-free, no distortion beyond expected speaker limits at sensible levels |
| 2 | Wired headphones | Plug in while boost on | Audio continues on headphones, boosted, no echo/double-play |
| 3 | Bluetooth headphones | Connect/disconnect while playing | Boost follows; reconnect recovers without relaunch |
| 4 | USB audio interface | Select as output, play | Boost follows the USB device |
| 5 | Output switching | Cycle built-in → wired → Bluetooth → USB → built-in, boost on | Each switch audible within ~1s, never totally silent afterwards |
| 6 | Disconnect/reconnect | Pull USB / power off Bluetooth mid-playback | Error shown or automatic recovery on new default device; after quit, normal audio is **not** left muted |
| 7 | Sleep/wake | Close lid / sleep 1 min, wake, play | Boost still active (app rebuilds chain on wake) or clean error; no stuck silence |
| 8 | Maximum gain stability | 400% on the loudest content, 2 min | Limiter keeps peaks clean (some small-speaker rattle at 400% is hardware, not a bug; note it) |
| 9 | Long-duration operation | Leave running 30+ min, mixed apps | No crackle/dropouts; CPU near-idle in Activity Monitor when nothing plays |
| 10 | Quit & restart | ⌘Q, relaunch | Saved boost % and on/off state restored; window + menu-bar icon appear |
| 11 | Normal-audio restoration | Toggle off, then quit | Level returns to plain 100% system sound both times |

## Recording results

Copy this block per run into the PR/issue that triggered it:

```
Date:            Mac / macOS:
Devices tested:  built-in speakers / wired / Bluetooth (model) / USB (model)
Results:         1. 2. 3. 4. 5. 6. 7. 8. 9. 10. 11.   (pass/fail + notes)
Issues found:
```
