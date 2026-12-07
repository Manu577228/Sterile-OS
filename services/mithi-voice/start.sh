#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/../.."

export NOVA_LOCAL_TOKEN="$(
  sed -n 's/^NOVA_LOCAL_TOKEN=//p' .env
)"

export HF_HUB_OFFLINE=1
export TRANSFORMERS_OFFLINE=1

exec services/mithi-voice/.venv/bin/python \
  services/mithi-voice/server.py
