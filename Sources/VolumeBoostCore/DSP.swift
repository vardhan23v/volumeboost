// VolumeBoost — Copyright (C) 2026 Vallur Sree Vardhan
// Licensed under the GNU General Public License v3.0 or later. See the LICENSE file.

import Foundation

/// Pure, allocation-free DSP used by the real-time audio callback.
/// Kept free of CoreAudio/AppKit so it can be unit-tested directly.
public enum VolumeBoostDSP {

    /// Soft-knee limiter: above `threshold` (≈ −1 dBFS) peaks are rounded
    /// off with tanh instead of hard-clipping. Non-finite input → silence,
    /// so a NaN/∞ can never propagate to the output device.
    @inline(__always)
    public static func limit(_ x: Float, threshold: Float = 0.89) -> Float {
        guard x.isFinite else { return 0 }
        let t = threshold
        let a = abs(x)
        if a <= t { return x }
        let y = t + (1 - t) * tanh((a - t) / (1 - t))
        let capped = min(y, Float(1).nextDown)   // tanh saturates to exactly 1.0 in Float for huge inputs
        return x < 0 ? -capped : capped
    }

    /// Per-sample gain processor with a click-free ramp toward `target`.
    /// All state is touched only on the audio IO queue (see AudioTap).
    public struct Processor {
        public var target: Float
        public private(set) var current: Float
        /// Ramp coefficient per sample; 0.002 ≈ 25 ms at 48 kHz.
        public var smoothing: Float

        public init(gain: Float, smoothing: Float = 0.002) {
            self.target = gain
            self.current = gain
            self.smoothing = smoothing
        }

        public mutating func reset(gain: Float) {
            target = gain
            current = gain
        }

        /// Advance the ramp one sample and return the gain to apply.
        @inline(__always)
        public mutating func advance() -> Float {
            current += (target - current) * smoothing
            return current
        }

        /// Ramp, scale, sanitize, and limit one sample.
        @inline(__always)
        public mutating func process(_ sample: Float) -> Float {
            limit(advance() * sample)
        }
    }
}
