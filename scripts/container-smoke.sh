#!/usr/bin/env bash
# Builds the image and proves how it runs: non-root, no shell, serves
# /health from a locked-down container and stops cleanly on SIGTERM.
set -euo pipefail

IMAGE="${IMAGE:-hardened-node-server:smoke}"
PORT="${SMOKE_PORT:-3999}"
NAME="hns-smoke-$$"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

pass() {
  echo "ok - $*"
}

cleanup() {
  docker rm --force "$NAME" > /dev/null 2>&1 || true
}
trap cleanup EXIT

docker build --tag "$IMAGE" .

user="$(docker image inspect --format '{{.Config.User}}' "$IMAGE")"
[ "$user" = "65532:65532" ] || fail "image runs as '$user', expected 65532:65532"
pass "image runs as the unprivileged user $user"

if docker run --rm --entrypoint /bin/sh "$IMAGE" -c true > /dev/null 2>&1; then
  fail "the image contains a shell"
fi
pass "the image has no shell"

docker run --detach --name "$NAME" \
  --read-only --cap-drop ALL --security-opt no-new-privileges \
  --publish "127.0.0.1:$PORT:3000" "$IMAGE" > /dev/null

body=""
for _ in $(seq 1 50); do
  if body="$(curl --silent --fail "http://127.0.0.1:$PORT/health")"; then
    break
  fi
  sleep 0.2
done
[ "$body" = '{"status":"ok"}' ] || fail "/health did not answer as expected: '$body'"
pass "/health answers from a read-only container with no capabilities"

started=$(date +%s)
docker stop --time 10 "$NAME" > /dev/null
elapsed=$(( $(date +%s) - started ))
code="$(docker inspect --format '{{.State.ExitCode}}' "$NAME")"
[ "$code" = "0" ] || fail "exit code $code after docker stop (137 means it was killed)"
[ "$elapsed" -lt 5 ] || fail "docker stop took ${elapsed}s"
logs="$(docker logs "$NAME" 2>&1)"
grep -q '"msg":"shutdown_complete"' <<< "$logs" || fail "no shutdown_complete in the logs"
pass "docker stop ends gracefully with exit code 0 in ${elapsed}s"
