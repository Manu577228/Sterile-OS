import io
import json
import sys
import time
import hmac
import os
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer

import torch
import soundfile as sf
import numpy as np

BASE = Path(__file__).resolve().parent
MODEL = BASE / "model"

sys.path.insert(0, str(MODEL))
os.chdir(MODEL)

from run import Mithi

HOST = "127.0.0.1"
PORT = 8765
VOICE = "malini"
LANGUAGE = "en"
SAMPLE_RATE = 24000
MAX_TEXT = 1000
MAX_BODY = 8192

TOKEN = os.environ.get("NOVA_LOCAL_TOKEN", "")

if len(TOKEN) < 32:
    raise SystemExit("NOVA_LOCAL_TOKEN_REQUIRED")

torch.set_num_threads(4)

print("Loading Nova neural voice...", flush=True)

started = time.perf_counter()

tts = Mithi(device="cpu")

print(
    f"Model loaded in {time.perf_counter() - started:.2f}s",
    flush=True
)

class Handler(BaseHTTPRequestHandler):

    def log_message(self, *args):
        pass

    def send_json(self, status, data):
        body = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def authorized(self):
        supplied = self.headers.get("Authorization", "")
        return hmac.compare_digest(
            supplied.encode("utf-8"),
            f"Bearer {TOKEN}".encode("utf-8")
        )

    def do_GET(self):
        if not self.authorized():
            return self.send_json(401, {
                "error": "UNAUTHORIZED"
            })

        if self.path != "/health":
            return self.send_json(404, {
                "error": "NOT_FOUND"
            })

        self.send_json(200, {
            "status": "ready",
            "assistant": "Nova",
            "provider": "mithi",
            "voice": VOICE,
            "language": LANGUAGE,
            "sampleRate": SAMPLE_RATE,
            "device": "cpu"
        })

    def do_POST(self):
        if not self.authorized():
            return self.send_json(401, {
                "error": "UNAUTHORIZED"
            })

        if self.path != "/synthesize":
            return self.send_json(404, {
                "error": "NOT_FOUND"
            })

        try:
            length = int(
                self.headers.get("Content-Length", "0")
            )

            if not 0 < length <= MAX_BODY:
                return self.send_json(400, {
                    "error": "INVALID_BODY"
                })

            self.connection.settimeout(10)

            payload = json.loads(
                self.rfile.read(length)
            )

            text = payload.get("text")

            if (
                not isinstance(text, str)
                or not text.strip()
                or len(text) > MAX_TEXT
            ):
                return self.send_json(400, {
                    "error": "INVALID_TEXT"
                })

        except Exception:
            return self.send_json(400, {
                "error": "INVALID_REQUEST"
            })

        started = time.perf_counter()

        try:
            with torch.inference_mode():
                audio = tts.synthesize(
                    text.strip(),
                    lang=LANGUAGE,
                    voice=VOICE
                )

            if hasattr(audio, "detach"):
                audio = audio.detach().cpu().numpy()

            audio = np.asarray(
                audio, dtype=np.float32
            ).reshape(-1)

            if not audio.size or not np.isfinite(audio).all():
                raise ValueError("Invalid audio")

            buffer = io.BytesIO()

            sf.write(
                buffer,
                audio,
                SAMPLE_RATE,
                format="WAV",
                subtype="PCM_16"
            )

            result = buffer.getvalue()

            latency = round(
                (time.perf_counter() - started) * 1000
            )

        except Exception as error:
            print(
                f"Synthesis failure: {type(error).__name__}",
                flush=True
            )

            return self.send_json(500, {
                "error": "SYNTHESIS_FAILED"
            })

        try:
            self.send_response(200)
            self.send_header("Content-Type", "audio/wav")
            self.send_header(
                "Content-Length", str(len(result))
            )
            self.send_header(
                "X-Generation-Ms", str(latency)
            )
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(result)
        except (BrokenPipeError, ConnectionResetError):
            return

        print(
            f"Nova | {latency} ms | "
            f"{len(audio) / SAMPLE_RATE:.2f}s audio",
            flush=True
        )

print("\nNOVA — MANU'S ASSISTANT", flush=True)
print("Provider: Mithi Edge", flush=True)
print("Voice: Malini", flush=True)
print(f"Server: http://{HOST}:{PORT}", flush=True)
print("Status: READY", flush=True)

server = HTTPServer((HOST, PORT), Handler)

try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nNova voice server stopped.")
finally:
    server.server_close()
