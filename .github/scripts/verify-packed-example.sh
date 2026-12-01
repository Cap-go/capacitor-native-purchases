#!/usr/bin/env bash
set -euo pipefail

platform="${1:-}"
case "$platform" in
  android | ios | web) ;;
  *)
    echo "Usage: $0 <android|ios|web>"
    exit 1
    ;;
esac

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
tmp_root="${RUNNER_TEMP:-$(mktemp -d)}"
pack_dir="$tmp_root/plugin-package"
test_app="$tmp_root/plugin-example-app"

cd "$repo_root"

bun run build

rm -rf "$pack_dir" "$test_app"
mkdir -p "$pack_dir" "$test_app"
bun pm pack --destination "$pack_dir" --quiet

shopt -s nullglob
packed_packages=("$pack_dir"/*.tgz)
shopt -u nullglob
if [ "${#packed_packages[@]}" -ne 1 ]; then
  echo "Expected exactly one package tarball, found ${#packed_packages[@]}"
  exit 1
fi

plugin_name="$(bun -e 'console.log(require("./package.json").name)')"
cp -R example-app/. "$test_app/"
cd "$test_app"
bun remove "$plugin_name"
bun add "${packed_packages[0]}"
bun run build

case "$platform" in
  android)
    if [ ! -d android ]; then
      bunx cap add android
    fi
    bunx cap sync android
    # Capacitor 9 / AGP 9: the throwaway app must not share the plugin's Android namespace (android.uniquePackageNames),
    # and the Capacitor 9 app template (release minifyEnabled true, no shrinkResources) makes AGP 9.4 lint crash
    # in its SARIF reporter on NotShrinkingResources. Fix both in the generated app before building it.
    app_gradle=android/app/build.gradle
    plugin_ns="$(grep -oE 'namespace[[:space:]]*=?[[:space:]]*"[^"]+"' "$repo_root/android/build.gradle" | head -1 | sed -E 's/.*"([^"]+)"/\1/' || true)"
    app_ns="$(grep -oE 'namespace[[:space:]]*=?[[:space:]]*"[^"]+"' "$app_gradle" | head -1 | sed -E 's/.*"([^"]+)"/\1/' || true)"
    if [ -n "$plugin_ns" ] && [ "$plugin_ns" = "$app_ns" ]; then
      sed -i -E "s/namespace[[:space:]]*=?[[:space:]]*\"$app_ns\"/namespace = \"$app_ns.example\"/" "$app_gradle"
      sed -i "s/android:name=\"\.MainActivity\"/android:name=\"$app_ns.MainActivity\"/" android/app/src/main/AndroidManifest.xml
    fi
    if grep -q 'minifyEnabled true' "$app_gradle" && ! grep -q 'shrinkResources' "$app_gradle"; then
      sed -i -E 's/^([[:space:]]*)minifyEnabled true$/&\n\1shrinkResources true/' "$app_gradle"
    fi
    cd android
    ./gradlew build test
    ;;
  ios)
    if [ ! -d ios ]; then
      bunx cap add ios
    fi
    bunx cap sync ios
    xcodebuild -project ios/App/App.xcodeproj -scheme App -destination generic/platform=iOS CODE_SIGNING_ALLOWED=NO
    ;;
  web)
    ;;
esac
