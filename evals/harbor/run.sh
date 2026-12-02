#!/bin/bash
# Runs Bagaj tasks in one harness.
#   ./run.sh <agent> <job-name> [task ...]      agent: claude-code | codex | copilot-cli | gemini-cli
# Builds nothing: run ./build-image.sh first (it bakes the current worker/ into bagaj-eval:latest).
# Credentials come from this host's logins and are only passed as environment to the trial:
#   claude-code  ~/.claude/.credentials.json (subscription OAuth token)
#   codex        ~/.codex/auth.json (ChatGPT login)
#   copilot-cli  gh auth token (GitHub account with Copilot)
#   gemini-cli   ~/.gemini/oauth_creds.json or GEMINI_API_KEY
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
agent=$1 job=$2
shift 2
tasks=("$@")
[ ${#tasks[@]} -eq 0 ] && tasks=(create-voice write-post feedback-new-version channel-feedback excerpts-off)
export BAGAJ_EVAL_TOKEN=evaltoken-evaltoken-evaltoken-evaltoken-123
extra=()
case "$agent" in
  claude-code)
    CLAUDE_CODE_OAUTH_TOKEN=$(python3 -I -c 'import json,os;print(json.load(open(os.path.expanduser("~/.claude/.credentials.json")))["claudeAiOauth"]["accessToken"])')
    export CLAUDE_CODE_OAUTH_TOKEN CLAUDE_FORCE_OAUTH=1
    extra=(-m "${MODEL:-anthropic/claude-sonnet-5-5}")
    ;;
  codex)
    export CODEX_FORCE_AUTH_JSON=1
    extra=(-m "${MODEL:-openai/gpt-6.1-terra}")
    ;;
  copilot-cli)
    COPILOT_GITHUB_TOKEN=$(gh auth token)
    export COPILOT_GITHUB_TOKEN
    [ -n "${MODEL:-}" ] && extra=(-m "$MODEL")
    ;;
  gemini-cli)
    [ -n "${MODEL:-}" ] && extra=(-m "$MODEL")
    ;;
esac
paths=(-p "$here/tasks")
for t in "${tasks[@]}"; do paths+=(-i "$t"); done
cd "$here"
exec sg docker -c "$(printf '%q ' harbor run "${paths[@]}" -a "$agent" "${extra[@]}" -o "$here/jobs" --job-name "$job" -n "${N:-1}" --force-build -y)"
