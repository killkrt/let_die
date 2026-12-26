#!/usr/bin/env bash
# Rebuilds vendor/jolt from source, inside a pinned Emscripten container.
# See docs/jolt-build.md. Needs only Docker; every input is pinned below.
set -euo pipefail

# emscripten/emsdk:6.0.13, the version JoltPhysics.js 1.1.2 itself builds with.
EMSDK_IMAGE="emscripten/emsdk@sha256:fb7864e398acfda863dfcea78b8bc8adad359fa60c6a0bbeb845931de64aa68a"
# JoltPhysics.js 1.1.2. Its CMakeLists.txt pins the matching JoltPhysics commit.
JOLT_JS_COMMIT="4a180925b90660a19b75ae576bd8abca6673bf71"

repo_root="$(cd "$(dirname "$0")/../.." && pwd)"
out_dir="${1:-$repo_root/vendor/jolt}"
mkdir -p "$out_dir"
out_dir="$(cd "$out_dir" && pwd)"

docker run --rm -i \
	-e JOLT_JS_COMMIT="$JOLT_JS_COMMIT" \
	-e HOST_OWNER="$(id -u):$(id -g)" \
	-v "$out_dir":/out \
	"$EMSDK_IMAGE" bash -s <<'CONTAINER'
set -euo pipefail
git init -q /src && cd /src
git fetch -q --depth 1 https://github.com/jrouwe/JoltPhysics.js.git "$JOLT_JS_COMMIT"
git checkout -q FETCH_HEAD
npm ci --silent
mkdir dist

cmake -B build \
	-DCMAKE_BUILD_TYPE=Distribution \
	-DCROSS_PLATFORM_DETERMINISTIC=ON \
	-DBUILD_WASM_COMPAT_ONLY=ON
cmake --build build -j"$(nproc)"

# Refuse to hand over a build in which the flag silently failed to reach Jolt itself.
grep -rq -- '-DJPH_CROSS_PLATFORM_DETERMINISTIC' build --include=flags.make

cp dist/jolt-physics.wasm-compat.js /out/jolt-physics.js
cp dist/types.d.ts /out/types.d.ts
cp LICENSE /out/LICENSE
printf 'import Jolt from "./types";\n\nexport default Jolt;\nexport * from "./types";\n' > /out/jolt-physics.d.ts
cd /out
sha256sum jolt-physics.js types.d.ts > SHA256SUMS
chown "$HOST_OWNER" jolt-physics.js jolt-physics.d.ts types.d.ts LICENSE SHA256SUMS
CONTAINER

echo "Jolt written to $out_dir:"
cat "$out_dir/SHA256SUMS"
