// VolumeBoost — Copyright (C) 2026 Vallur Sree Vardhan
// Licensed under the GNU General Public License v3.0 or later. See the LICENSE file.

import CoreAudio
import AudioToolbox
import Foundation

/// Captures all system audio with a muted process tap, boosts it, and plays it on the real speakers.
final class Booster {
    var gain: Float = 1.0          // 1.0 = 100%
    private(set) var running = false
    private var smoothedGain: Float = 1.0   // ramped toward `gain` per sample; written only on the IO queue
    private var tapID = AudioObjectID(kAudioObjectUnknown)
    private var aggID = AudioObjectID(kAudioObjectUnknown)
    private var procID: AudioDeviceIOProcID?
    private let queue = DispatchQueue(label: "VolumeBoost.io", qos: .userInteractive)
    private var listenerInstalled = false
    var onError: ((String) -> Void)?

    // MARK: helpers
    /// System output volume, 0–100. Same control as the keyboard volume keys.
    static func outputVolumePercent() -> Double {
        var vol: Float32 = 0
        var size = UInt32(MemoryLayout<Float32>.size)
        var addr = AudioObjectPropertyAddress(mSelector: kAudioHardwareServiceDeviceProperty_VirtualMainVolume,
                                              mScope: kAudioDevicePropertyScopeOutput, mElement: kAudioObjectPropertyElementMain)
        let dev = defaultOutputDevice()
        guard dev != kAudioObjectUnknown,
              AudioObjectGetPropertyData(dev, &addr, 0, nil, &size, &vol) == noErr else { return 0 }
        return Double(vol) * 100
    }

    static func setOutputVolumePercent(_ percent: Double) {
        var vol = Float32(min(max(percent, 0), 100) / 100)
        let size = UInt32(MemoryLayout<Float32>.size)
        var addr = AudioObjectPropertyAddress(mSelector: kAudioHardwareServiceDeviceProperty_VirtualMainVolume,
                                              mScope: kAudioDevicePropertyScopeOutput, mElement: kAudioObjectPropertyElementMain)
        let dev = defaultOutputDevice()
        guard dev != kAudioObjectUnknown else { return }
        AudioObjectSetPropertyData(dev, &addr, 0, nil, size, &vol)
    }

    private static func defaultOutputDevice() -> AudioObjectID {
        var id = AudioObjectID(kAudioObjectUnknown)
        var size = UInt32(MemoryLayout<AudioObjectID>.size)
        var addr = AudioObjectPropertyAddress(mSelector: kAudioHardwarePropertyDefaultOutputDevice,
                                              mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
        AudioObjectGetPropertyData(AudioObjectID(kAudioObjectSystemObject), &addr, 0, nil, &size, &id)
        return id
    }
    private static func stringProp(_ obj: AudioObjectID, _ sel: AudioObjectPropertySelector) -> String? {
        var addr = AudioObjectPropertyAddress(mSelector: sel, mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
        var str: Unmanaged<CFString>?
        var size = UInt32(MemoryLayout<Unmanaged<CFString>?>.size)
        guard AudioObjectGetPropertyData(obj, &addr, 0, nil, &size, &str) == noErr, let s = str else { return nil }
        return s.takeRetainedValue() as String
    }
    private static func ownProcessObject() -> AudioObjectID {
        var pid = getpid()
        var obj = AudioObjectID(kAudioObjectUnknown)
        var size = UInt32(MemoryLayout<AudioObjectID>.size)
        var addr = AudioObjectPropertyAddress(mSelector: kAudioHardwarePropertyTranslatePIDToProcessObject,
                                              mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
        AudioObjectGetPropertyData(AudioObjectID(kAudioObjectSystemObject), &addr,
                                   UInt32(MemoryLayout<pid_t>.size), &pid, &size, &obj)
        return obj
    }

    // MARK: start / stop
    func start() {
        guard !running else { return }
        smoothedGain = gain
        installDeviceListener()
        let outDev = Booster.defaultOutputDevice()
        guard let outUID = Booster.stringProp(outDev, kAudioDevicePropertyDeviceUID) else { return fail("No output device found") }

        let me = Booster.ownProcessObject()
        let desc = CATapDescription(stereoGlobalTapButExcludeProcesses: me == kAudioObjectUnknown ? [] : [me])
        desc.name = "VolumeBoost tap"
        desc.isPrivate = true
        desc.muteBehavior = .muted
        var err = AudioHardwareCreateProcessTap(desc, &tapID)
        guard err == noErr else { return fail("Could not capture system audio (\(err)). Allow VolumeBoost under System Settings › Privacy & Security › Screen & System Audio Recording.") }
        let tapUID = desc.uuid.uuidString

        let aggDesc: [String: Any] = [
            kAudioAggregateDeviceNameKey: "VolumeBoost",
            kAudioAggregateDeviceUIDKey: "VolumeBoost-" + UUID().uuidString,
            kAudioAggregateDeviceMainSubDeviceKey: outUID,
            kAudioAggregateDeviceIsPrivateKey: true,
            kAudioAggregateDeviceIsStackedKey: false,
            kAudioAggregateDeviceTapAutoStartKey: true,
            kAudioAggregateDeviceSubDeviceListKey: [[kAudioSubDeviceUIDKey: outUID]],
            kAudioAggregateDeviceTapListKey: [[kAudioSubTapDriftCompensationKey: true, kAudioSubTapUIDKey: tapUID]],
        ]
        err = AudioHardwareCreateAggregateDevice(aggDesc as CFDictionary, &aggID)
        guard err == noErr else { return fail("Could not create audio device (\(err))") }

        err = AudioDeviceCreateIOProcIDWithBlock(&procID, aggID, queue) { [unowned self] _, inData, _, outData, _ in
            self.process(UnsafeMutableAudioBufferListPointer(UnsafeMutablePointer(mutating: inData)),
                         UnsafeMutableAudioBufferListPointer(outData))
        }
        guard err == noErr else { return fail("Could not start audio (\(err))") }
        err = AudioDeviceStart(aggID, procID)
        guard err == noErr else { return fail("Could not start audio (\(err))") }
        running = true
    }

    func stop() {
        if let p = procID { AudioDeviceStop(aggID, p); AudioDeviceDestroyIOProcID(aggID, p); procID = nil }
        if aggID != kAudioObjectUnknown { AudioHardwareDestroyAggregateDevice(aggID); aggID = AudioObjectID(kAudioObjectUnknown) }
        if tapID != kAudioObjectUnknown { AudioHardwareDestroyProcessTap(tapID); tapID = AudioObjectID(kAudioObjectUnknown) }
        running = false
    }

    private func fail(_ msg: String) { stop(); onError?(msg) }

    private func installDeviceListener() {
        guard !listenerInstalled else { return }
        listenerInstalled = true
        var addr = AudioObjectPropertyAddress(mSelector: kAudioHardwarePropertyDefaultOutputDevice,
                                              mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
        AudioObjectAddPropertyListenerBlock(AudioObjectID(kAudioObjectSystemObject), &addr, DispatchQueue.main) { [weak self] _, _ in
            guard let self, self.running else { return }
            self.stop(); self.start()   // follow the new speakers/headphones
        }
    }

    // MARK: DSP (runs on the real-time IO queue: no allocation here)
    @inline(__always) private func limit(_ x: Float) -> Float {
        let t: Float = 0.89            // about -1 dBFS: above this, round off smoothly instead of clipping
        let a = abs(x)
        if a <= t { return x }
        let y = t + (1 - t) * tanh((a - t) / (1 - t))
        return x < 0 ? -y : y
    }

    /// Flat channel `idx` of a buffer list, or nil. Walks buffers; lists are tiny (usually one stereo buffer).
    private func channel(_ list: UnsafeMutableAudioBufferListPointer, _ idx: Int)
        -> (ptr: UnsafeMutablePointer<Float>, stride: Int, frames: Int)? {
        var skip = idx
        for b in list {
            guard let d = b.mData else { continue }
            let n = max(Int(b.mNumberChannels), 1)
            if skip < n { return (d.assumingMemoryBound(to: Float.self) + skip, n, Int(b.mDataByteSize) / (4 * n)) }
            skip -= n
        }
        return nil
    }

    private func process(_ input: UnsafeMutableAudioBufferListPointer, _ output: UnsafeMutableAudioBufferListPointer) {
        let target = gain
        let inTotal = input.reduce(0) { $0 + ($1.mData == nil ? 0 : max(Int($1.mNumberChannels), 1)) }
        var outChan = 0
        for ob in output {
            guard let od = ob.mData else { continue }
            let on = max(Int(ob.mNumberChannels), 1)
            let oFrames = Int(ob.mDataByteSize) / (4 * on)
            let op = od.assumingMemoryBound(to: Float.self)
            for c in 0..<on {
                defer { outChan += 1 }
                guard inTotal > 0, let src = channel(input, min(outChan, inTotal - 1)) else {
                    for f in 0..<oFrames { op[c + f * on] = 0 }
                    continue
                }
                let n = min(oFrames, src.frames)
                for f in 0..<n {
                    smoothedGain += (target - smoothedGain) * 0.002   // ~25 ms ramp: no zipper noise/clicks on slider moves
                    op[c + f * on] = limit(src.ptr[f * src.stride] * smoothedGain)
                }
                for f in n..<oFrames { op[c + f * on] = 0 }
            }
        }
    }
}
