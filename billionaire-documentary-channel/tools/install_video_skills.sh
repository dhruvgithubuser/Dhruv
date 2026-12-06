#!/bin/bash
# Reinstall the free Claude video skills (MoneyMasteryHub) at session start.
SK="${SKILLS_DIR:-$HOME/.claude/skills}"
mkdir -p "$SK"
if [ ! -d "$SK/finance-documentary-studio" ]; then
  T="$(mktemp -d)"
  if git clone -q --depth 1 https://github.com/MoneyMasteryHub/free-claude-video-skills.git "$T/r"; then
    for z in "$T"/r/downloads/*.zip; do
      case "$z" in *All-5*) continue;; esac
      unzip -q -o "$z" -d "$T/x" || true
    done
    for d in clipper complete-history-studio entire-history-studio finance-documentary-studio \
             claude-footage-editor heist-dark-history-studio orbit-space-videos; do
      [ -d "$T/x/$d" ] && cp -r "$T/x/$d" "$SK/$d"
    done
    E="$T/x/Engineering Failures Studio/.claude/skills/engineering-failures-video"
    [ -d "$E" ] && cp -r "$E" "$SK/engineering-failures-video"
  fi
fi
apt-get install -y -qq libegl1 libgl1 >/dev/null 2>&1 || true
[ -d "$SK/finance-documentary-studio" ] && (cd "$SK/finance-documentary-studio" && bash setup.sh >/dev/null 2>&1) || true
[ -d "$SK/complete-history-studio" ] && (cd "$SK/complete-history-studio" && bash setup.sh >/dev/null 2>&1) || true
exit 0
