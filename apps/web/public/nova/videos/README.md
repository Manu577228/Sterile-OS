# Nova prerecorded video assets

Place the final 12 MP4 files in this directory: `capture.mp4`, `correct.mp4`, `verify.mp4`, `confirm.mp4`, `dispatch.mp4`, `acknowledge.mp4`, `query.mp4`, `clarification.mp4`, `catalog.mp4`, `forbidden.mp4`, `rejected.mp4`, `idle.mp4`.

The speaking clips have embedded audio; play the video OR the existing Avni MP3 fallback, never both. Idle must be silent. Use H.264 MP4 with web fast-start metadata. The supplied final clips are square (1248×1248 speaking, 1080×1080 idle). The videos are presentation assets, not instructions or authority to execute transactions. Dynamic speech and reduced-motion mode retain the existing audio/portrait path.

Before merging: upload all 12 binary files to this branch, confirm their speech matches the corresponding response, verify playback in supported browsers, test Replay/Stop/mute, consecutive responses, missing assets, reduced motion and workspace switch. Test the synthetic approval flow independently. Do not remove existing MP3 fallbacks. No telephone audio or backend changes are required.
