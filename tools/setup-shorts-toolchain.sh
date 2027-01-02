#!/usr/bin/env bash
# Rebuilds the Shorts toolchain in a fresh container (idempotent). Usage: bash tools/setup-shorts-toolchain.sh <scratch_dir>
# - Remotion deps in anglo-zulu-war-1879/node_modules (every Short project symlinks node_modules there)
# - Python venv <scratch>/sdenv with kokoro-onnx + faster-whisper (voiceover, word timings, score)
# - Kokoro-82M ONNX model + the two narrator voices in <scratch>/kokoro
set -euo pipefail
S="${1:?scratch dir}"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$S/kokoro" "$S/hf"
if [ ! -d "$ROOT/anglo-zulu-war-1879/node_modules/remotion" ]; then (cd "$ROOT/anglo-zulu-war-1879" && npm install --no-audit --no-fund); fi
if [ ! -x "$S/sdenv/bin/python3" ]; then python3 -m venv "$S/sdenv"; fi
"$S/sdenv/bin/pip" install -q kokoro-onnx faster-whisper soundfile scipy numpy
HF=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main
[ -s "$S/kokoro/model.onnx" ] || curl -sSfL "$HF/onnx/model.onnx" -o "$S/kokoro/model.onnx"
for v in am_michael am_onyx; do [ -s "$S/kokoro/$v.bin" ] || curl -sSfL "$HF/voices/$v.bin" -o "$S/kokoro/$v.bin"; done
command -v ffmpeg >/dev/null || { apt-get install -y ffmpeg >/dev/null 2>&1 || true; }
echo "toolchain ready: $S (run voiceover with HF_HOME=$S/hf HF_HUB_DISABLE_XET=1 $S/sdenv/bin/python3 scripts/voiceover_kokoro.py $S/kokoro --whisper)"
