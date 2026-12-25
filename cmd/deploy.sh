#!/bin/bash
#
# Production deploy, run by hand on the server as the user who runs pm2 (not root):
#   cmd/deploy.sh
#
# Stops at the first failing step.
#
# Everything runs inside main(), called on the last line: bash has then read the whole file
# before `git pull` rewrites it.

set -euo pipefail

app=react-dolibarr
started=0

main() {
	local repo
	repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

	if [ "$(id -u)" -eq 0 ]; then
		echo "STOP: run as the user who runs pm2, not root, nothing done" >&2
		return 1
	fi
	cd "$repo"
	if [ ! -f .env.local ]; then
		echo "STOP: no .env.local in $repo, nothing done" >&2
		return 1
	fi
	if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
		echo "STOP: local changes in the repo, nothing done" >&2
		return 1
	fi
	if ! pm2 describe "$app" >/dev/null 2>&1; then
		echo "STOP: pm2 has no $app process, nothing done" >&2
		return 1
	fi
	started=1

	step "Update code"
	git checkout main
	git pull --ff-only

	step "Install dependencies"
	# npm ci installs the committed lockfile as is, where npm install would rewrite it
	npm ci --no-fund --no-update-notifier

	step "Build"
	npm run build

	step "Restart"
	pm2 restart "$app"

	step "Check"
	wait_for_build "$(site_url)"

	echo
	echo "DEPLOY OK"
}

step() {
	echo
	echo "==> $1"
}

# Same files and precedence as vite.config.js
site_url() {
	node -e "require('dotenv').config({ path: ['.env.local', '.env'], quiet: true }); console.log(process.env.SITE_URL)"
}

# The public URL, because vite preview takes the next free port when its default is busy.
# index.html names the hashed assets, so an identical page means the new build is served.
wait_for_build() {
	local url=$1
	for _ in $(seq 1 30); do
		if curl -fsS --max-time 10 "$url" 2>/dev/null | cmp -s - dist/index.html; then
			echo "$url serves the new build"
			return 0
		fi
		sleep 1
	done
	echo "$url does not serve the new build, last answer:" >&2
	curl -sS -o /dev/null -w "HTTP %{http_code}\n" --max-time 10 "$url" >&2 || true
	return 1
}

# shellcheck disable=SC2329 # invoked by the EXIT trap
on_exit() {
	local rc=$?
	if [ "$rc" -ne 0 ] && [ "$started" -eq 1 ]; then
		echo "DEPLOY FAILED (exit $rc): see the first error above" >&2
	fi
}

trap on_exit EXIT

main "$@"
exit
