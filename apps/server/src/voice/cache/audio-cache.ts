import { createHash } from 'node:crypto';

import type { NovaAudio } from '../providers/mithi-provider.js';

interface Entry {
  value: NovaAudio;
  expiresAt: number;
}

const MAX_ENTRIES = 100;
const MAX_BYTES = 20 * 1024 * 1024;
const TTL_MS = 24 * 60 * 60 * 1000;

class AudioCache {
  private entries = new Map<string, Entry>();
  private bytes = 0;

  private hits = 0;
  private misses = 0;

  key(text: string): string {
    return createHash('sha256')
      .update(
        JSON.stringify([
          process.env.NOVA_VOICE_ID,
          process.env.NOVA_VOICE_NAME,
          'mithi-v1-edge',
          'nova-malini-wav-v1',
          text,
        ]),
      )
      .digest('hex');
  }

  private remove(key: string) {
    const entry = this.entries.get(key);

    if (!entry) return;

    this.bytes -= entry.value.audio.length;
    this.entries.delete(key);
  }

  get(key: string): NovaAudio | undefined {
    const entry = this.entries.get(key);

    if (!entry || entry.expiresAt <= Date.now()) {
      this.remove(key);
      this.misses++;
      return undefined;
    }

    this.entries.delete(key);
    this.entries.set(key, entry);

    this.hits++;

    return {
      ...entry.value,
      latencyMs: 0,
      audio: Buffer.from(entry.value.audio),
    };
  }

  set(key: string, value: NovaAudio) {
    if (value.audio.length > MAX_BYTES) return;

    this.remove(key);

    for (const [id, entry] of this.entries) {
      if (entry.expiresAt <= Date.now()) {
        this.remove(id);
      }
    }

    while (this.entries.size >= MAX_ENTRIES || this.bytes + value.audio.length > MAX_BYTES) {
      const oldest = this.entries.keys().next();

      if (oldest.done) break;

      this.remove(oldest.value);
    }

    this.entries.set(key, {
      value: {
        ...value,
        audio: Buffer.from(value.audio),
      },
      expiresAt: Date.now() + TTL_MS,
    });

    this.bytes += value.audio.length;
  }

  stats() {
    return {
      entries: this.entries.size,
      bytes: this.bytes,
      hits: this.hits,
      misses: this.misses,
    };
  }
}

export const audioCache = new AudioCache();
