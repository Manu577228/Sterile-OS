#!/usr/bin/env python3
"""Generate fixed synthetic-demo Nova speech assets using the local Mithi service."""
import json
import base64
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "apps/web/public/nova/malini"
token = next((line.split("=", 1)[1].strip().strip('"').strip("'")
              for line in (ROOT / ".env").read_text().splitlines()
              if line.startswith("NOVA_LOCAL_TOKEN=")), "")
if len(token) < 32:
    raise SystemExit("Missing NOVA_LOCAL_TOKEN in local .env")

phrases = {
    "capture": "I have prepared an implant capture proposal. Please review and approve the details.",
    "correct": "I have prepared an implant correction proposal. Please review and approve the details.",
    "verify": "Your verification request is ready. Please approve it before I proceed.",
    "confirm": "Your documentation confirmation is ready. Please review and approve it.",
    "dispatch": "I have prepared a staff assistance proposal. Please approve it before dispatch.",
    "acknowledge": "Your acknowledgment proposal is ready. Please review and approve it.",
    "query": "I understand your status request. You can review the current implant information in your workspace.",
    "clarification": "Please clarify your instruction. For implant documentation, provide both the size and lot number.",
    "catalog": "The implant details do not match our synthetic demonstration catalog. Please check the size and lot number.",
    "forbidden": "Your assigned role does not permit this operation. No changes have been made.",
    "rejected": "I cannot process that instruction within the supported documentation workflow. No changes have been made.",
}
assets = {}
for key, phrase in phrases.items():
    req = urllib.request.Request("http://127.0.0.1:8765/synthesize",
        data=json.dumps({"text": phrase}).encode(),
        headers={"Authorization": "Bearer " + token, "Content-Type": "application/json",
                 "Accept": "audio/wav"}, method="POST")
    with urllib.request.urlopen(req, timeout=120) as response:
        audio = response.read(5000001)
        if (response.headers.get_content_type() != "audio/wav" or
            not 44 <= len(audio) <= 5000000 or audio[:4] != b"RIFF" or audio[8:12] != b"WAVE"):
            raise SystemExit("Invalid audio for " + key)
    assets[key] = {"provider": "mithi", "voice": "Malini", "contentType": "audio/wav",
                   "latencyMs": 0, "recorded": True, "audioBase64": base64.b64encode(audio).decode()}
    print("Generated:", key, len(audio), "bytes", flush=True)
OUT.mkdir(parents=True, exist_ok=True)
for key, asset in assets.items():
    (OUT / (key + ".json")).write_text(json.dumps(asset, separators=(",", ":")))
print("Generated all", len(assets), "portable speech assets in", OUT)
