/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

export function analyzeWav(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let rate = 0;
  let channels = 0;
  let start = 0;
  let length = 0;
  let bits = 0;
  let format = 0;

  for (let i = 12; i + 8 <= bytes.length;) {
    const tag = String.fromCharCode(...bytes.subarray(i, i + 4));

    const size = view.getUint32(i + 4, true);
    const offset = i + 8;

    if (offset + size > bytes.length) break;

    if (tag === 'fmt ' && size >= 16) {
      format = view.getUint16(offset, true);
      channels = view.getUint16(offset + 2, true);
      rate = view.getUint32(offset + 4, true);
      bits = view.getUint16(offset + 14, true);
    }

    if (tag === 'data') {
      start = offset;
      length = size;
    }

    i = offset + size + (size % 2);
  }

  if (format !== 1 || bits !== 16 || !rate || !channels || !length) {
    return () => 0;
  }

  const stride = channels * 2;
  const frames = Math.floor(length / stride);

  return (time: number) => {
    const first = Math.max(0, Math.floor(time * rate));
    const last = Math.min(frames, first + Math.floor(rate * 0.035));

    let sum = 0;
    let count = 0;

    for (let i = first; i < last; i += 4) {
      const sample = view.getInt16(start + i * stride, true) / 32768;

      sum += sample * sample;
      count++;
    }

    const rms = count ? Math.sqrt(sum / count) : 0;

    return Math.min(1, Math.max(0, (rms - 0.008) * 8));
  };
}
