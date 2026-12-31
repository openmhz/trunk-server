#!/usr/bin/env bash
# Email maintenance for OpenMHz. Run from anywhere on the Docker host.
#
#   ./ops/mail.sh resend-confirmations --since YYYY-MM-DD [--limit 25] [--apply]
#         email accounts created since then that were never sent a confirmation
#   ./ops/mail.sh clean-contacts [--days 7] [--apply]
#         delete Mailjet contacts older than that which aren't on a contact list
#
# Both are dry runs unless --apply is given, and safe to repeat. They run inside
# the account container, so deploy account after changing account/server/scripts.
# Set ACCOUNT_CONTAINER to override which container is used.
set -euo pipefail

usage() {
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
  exit 1
}

cmd="${1:-}"
case "$cmd" in
  resend-confirmations|clean-contacts) shift ;;
  *) usage ;;
esac

container="${ACCOUNT_CONTAINER:-$(docker ps -q --filter "label=com.docker.compose.service=account" | head -n1)}"
if [[ -z "$container" ]]; then
  echo "No running account container found; set ACCOUNT_CONTAINER" >&2
  exit 1
fi
exec docker exec "$container" node "scripts/$cmd.js" "$@"
