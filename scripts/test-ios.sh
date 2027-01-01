#!/usr/bin/env bash
# Runs the SwiftPM XCTest suite on the first available iPhone simulator (device names differ per Xcode image).
set -euo pipefail
udid="${IOS_SIMULATOR_UDID:-}"
if [ -z "$udid" ]; then
  udid=$(xcrun simctl list devices available -j | node -e '
    const d = JSON.parse(require("fs").readFileSync(0, "utf8")).devices;
    const ios = Object.keys(d).filter((k) => k.includes("iOS")).sort().reverse();
    for (const k of ios) { const p = d[k].find((x) => x.name.startsWith("iPhone")); if (p) { console.log(p.udid); process.exit(0); } }
    process.exit(1);')
fi
echo "Using iOS Simulator $udid"
xcodebuild test -scheme CapgoNativePurchases -sdk iphonesimulator -destination "id=$udid"
