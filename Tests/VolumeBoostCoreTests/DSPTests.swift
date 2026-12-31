// VolumeBoost — Copyright (C) 2026 Vallur Sree Vardhan
// Licensed under GPL-3.0-or-later. See the LICENSE file.

import XCTest
@testable import VolumeBoostCore

final class DSPTests: XCTestCase {
    typealias DSP = VolumeBoostDSP

    // MARK: Limiter boundaries

    func testLimitPassesBelowThresholdUnchanged() {
        for x: Float in [-0.89, -0.5, -0.1, 0, 0.1, 0.5, 0.89] {
            XCTAssertEqual(DSP.limit(x), x, accuracy: 1e-7, "input \(x)")
        }
    }

    func testLimitBoundsExtremePeaksBelowFullScale() {
        for x: Float in [-100, -4, -1, 1, 4, 100] {
            let y = DSP.limit(x)
            XCTAssertLessThan(abs(y), 1.0, "input \(x) -> \(y)")
            XCTAssertEqual(sign(y), sign(x))
        }
    }

    func testLimitIsMonotonicAndNeverExceedsInputMagnitude() {
        var prev: Float = -1
        for i in 0...200 {
            let x = Float(i) / 20 - 5  // -5 ... +5
            let y = DSP.limit(x)
            XCTAssertGreaterThanOrEqual(y, prev, "non-monotonic at \(x)")
            XCTAssertLessThanOrEqual(abs(y), max(abs(x), 0.89) + 1e-6)
            prev = y
        }
    }

    func testLimitSilencesNonFinite() {
        XCTAssertEqual(DSP.limit(.nan), 0)
        XCTAssertEqual(DSP.limit(.infinity), 0)
        XCTAssertEqual(DSP.limit(-.infinity), 0)
    }

    func testLimitSymmetric() {
        for x: Float in [0.95, 1.5, 3, 40] {
            XCTAssertEqual(DSP.limit(-x), -DSP.limit(x), accuracy: 1e-7)
        }
    }

    // MARK: Processor — gain behavior

    func testUnityGainPassesSamplesUnchanged() {
        var p = DSP.Processor(gain: 1.0)
        for x: Float in [-0.8, -0.25, 0, 0.33, 0.89] {
            XCTAssertEqual(p.process(x), x, accuracy: 1e-7)
        }
    }

    func testBoostAt400PercentScalesThenLimits() {
        var p = DSP.Processor(gain: 4.0)  // ramp starts at target: no warm-up drift
        XCTAssertEqual(p.process(0.2), 0.8, accuracy: 1e-6)      // 0.2*4 below knee
        let peak = p.process(0.9)                                  // 0.9*4=3.6 -> limited
        XCTAssertLessThan(peak, 1.0)
        XCTAssertGreaterThan(peak, 0.89)
        XCTAssertEqual(p.process(0), 0)
    }

    func testNegativePeaksPreserved() {
        var p = DSP.Processor(gain: 2.0)
        XCTAssertEqual(p.process(-0.4), -0.8, accuracy: 1e-6)
        XCTAssertLessThan(p.process(-0.9), -0.89)
    }

    func testNonFiniteSamplesBecomeSilence() {
        var p = DSP.Processor(gain: 4.0)
        XCTAssertEqual(p.process(.nan), 0)
        XCTAssertEqual(p.process(.infinity), 0)
        // and the processor recovers for the next finite sample
        XCTAssertEqual(p.process(0.1), 0.4, accuracy: 1e-5)
    }

    func testSilenceStaysSilentAtAnyGain() {
        for g: Float in [1, 2, 4] {
            var p = DSP.Processor(gain: g)
            for _ in 0..<100 { XCTAssertEqual(p.process(0), 0) }
        }
    }

    // MARK: Gain ramp

    func testRampIsMonotonicAndNeverOvershoots() {
        var p = DSP.Processor(gain: 1.0)
        p.target = 4.0
        var prev = p.current
        for _ in 0..<5000 {
            let g = p.advance()
            XCTAssertGreaterThanOrEqual(g, prev)
            XCTAssertLessThanOrEqual(g, 4.0)
            prev = g
        }
        XCTAssertEqual(p.current, 4.0, accuracy: 0.001)
    }

    func testRampDownAlsoConvergesWithoutOvershoot() {
        var p = DSP.Processor(gain: 4.0)
        p.target = 1.0
        for _ in 0..<5000 { _ = p.advance() }
        XCTAssertLessThanOrEqual(p.current, 4.0)
        XCTAssertGreaterThanOrEqual(p.current, 1.0)
        XCTAssertEqual(p.current, 1.0, accuracy: 0.001)
    }

    func testRampStartsSmoothlyNoInstantJump() {
        var p = DSP.Processor(gain: 1.0)
        p.target = 4.0
        let first = p.advance()
        XCTAssertLessThan(first, 1.01, "first step should be tiny (click-free), got \(first)")
    }

    func testResetSnapsToGain() {
        var p = DSP.Processor(gain: 1.0)
        p.target = 4.0
        _ = p.advance()
        p.reset(gain: 2.5)
        XCTAssertEqual(p.current, 2.5)
        XCTAssertEqual(p.target, 2.5)
        XCTAssertEqual(p.process(0.1), 0.25, accuracy: 1e-6)
    }

    // MARK: Determinism / stereo consistency

    func testTwoProcessorsProduceIdenticalOutput() {
        // Left/right channels run through identical processors in the app's
        // shared-ramp design must not diverge for identical input.
        var l = DSP.Processor(gain: 1.0)
        var r = DSP.Processor(gain: 1.0)
        l.target = 3.0; r.target = 3.0
        let signal: [Float] = (0..<1000).map { sin(Float($0) * 0.05) * 0.7 }
        for x in signal {
            XCTAssertEqual(l.process(x), r.process(x), accuracy: 0)
        }
    }

    func testDeterministicSineBoostStaysBounded() {
        var p = DSP.Processor(gain: 4.0)
        for i in 0..<48000 {  // 1s at 48kHz, full-scale sine
            let y = p.process(sin(Float(i) * 0.1))
            XCTAssertLessThan(abs(y), 1.0)
            XCTAssertTrue(y.isFinite)
        }
    }
}
