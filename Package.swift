// swift-tools-version:5.9
import PackageDescription
let package = Package(
    name: "VolumeBoost",
    platforms: [.macOS("14.2")],
    products: [.executable(name: "VolumeBoost", targets: ["VolumeBoost"])],
    targets: [
        .target(name: "VolumeBoostCore", path: "Sources/VolumeBoostCore"),
        .executableTarget(name: "VolumeBoost", dependencies: ["VolumeBoostCore"], path: "Sources/VolumeBoost"),
        .testTarget(name: "VolumeBoostCoreTests", dependencies: ["VolumeBoostCore"], path: "Tests/VolumeBoostCoreTests"),
    ]
)
