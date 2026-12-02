#!/bin/sh
# Starts the local Bagaj worker once per container, then runs the container command.
if [ ! -f /var/lib/bagaj/started ]; then
  mkdir -p /var/lib/bagaj && touch /var/lib/bagaj/started
  (cd /opt/bagaj && nohup node server.mjs >/var/lib/bagaj/server.log 2>&1 &)
fi
exec "$@"
