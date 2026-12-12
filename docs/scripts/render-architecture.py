#!/usr/bin/env python3
"""Render the checked-in vector diagrams as native UHD animated GIFs."""
from pathlib import Path
from io import BytesIO
import math
import subprocess
import re
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw
import cairosvg

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / "docs/assets/architecture"
NAMES = ("system-architecture", "voice-to-proposal", "sms-lifecycle", "interruption-handling", "nova-video-architecture", "nova-playback-lifecycle")
WIDTH, HEIGHT = 3840, 2160
RED = (215, 25, 32)
FRAMES = 12

def point_on_path(points, t):
    lengths = [math.dist(a,b) for a,b in zip(points, points[1:])]
    remaining = t * sum(lengths)
    for a,b,n in zip(points, points[1:], lengths):
        if n and remaining <= n:
            q = remaining/n
            return (a[0]+(b[0]-a[0])*q, a[1]+(b[1]-a[1])*q)
        remaining -= n
    return points[-1]

def render(name):
    source = DIR / (name + ".svg")
    root = ET.fromstring(source.read_text())
    paths = []
    for line in root.iter("{http://www.w3.org/2000/svg}polyline"):
        if line.get("data-signal") == "on":
            paths.append([tuple(map(float, item.split(","))) for item in line.get("points").split()])
    png = cairosvg.svg2png(url=str(source), output_width=WIDTH, output_height=HEIGHT)
    base = Image.open(BytesIO(png)).convert("RGB")
    palette = base.quantize(colors=128)
    frames = []
    for i in range(FRAMES):
        frame = base.copy()
        draw = ImageDraw.Draw(frame)
        for j,path in enumerate(paths):
            t = .13 + .74 * (((i + j*2) % FRAMES) / (FRAMES-1))
            x,y = point_on_path(path,t)
            x,y = round(x*2), round(y*2)
            draw.ellipse((x-15,y-15,x+15,y+15),fill="white",outline=RED,width=4)
            draw.ellipse((x-7,y-7,x+7,y+7),fill=RED)
        frames.append(frame.quantize(palette=palette,dither=Image.Dither.NONE))
    output = DIR / (name + ".gif")
    frames[0].save(output,save_all=True,append_images=frames[1:],duration=180,loop=0,optimize=True,disposal=1)
    with Image.open(output) as result:
        assert result.size == (WIDTH, HEIGHT) and result.n_frames == FRAMES, output
    print(f"{name}: {WIDTH}x{HEIGHT}, {FRAMES} frames, {output.stat().st_size} bytes")

def render_nova_previews():
    # Authentic frames from the committed MP4s; GIFs are silent visual previews.
    videos = ROOT / "apps/web/public/nova/videos"
    for name in ("idle", "capture", "forbidden", "query"):
        source = videos / (name + ".mp4")
        output = DIR / ("nova-preview-" + name + ".gif")
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", str(source), "-an", "-t", "6",
            "-filter_complex",
            "fps=12,scale=480:480:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer",
            "-loop", "0", str(output)
        ], check=True)
        with Image.open(output) as result:
            assert result.size == (480, 480) and result.n_frames > 1, output
        print(f"{output.name}: {output.stat().st_size} bytes")

if __name__ == "__main__":
    for name in NAMES:
        render(name)
    render_nova_previews()
    readme = ROOT / "README.md"
    content = readme.read_text()
    for name in NAMES:
        content = re.sub(r'(!\[[^\n]+\]\(docs/assets/architecture/' + re.escape(name) + r')\.svg\)',r'\1.gif)',content)
    preview_table = "<!-- NOVA_PREVIEWS -->\n<!-- NOVA_PREVIEWS_START -->\n" + (
        "| Idle | Capture | Role restriction | Status |\\n"
        "| --- | --- | --- | --- |\\n"
        "| ![Nova idle](docs/assets/architecture/nova-preview-idle.gif) | "
        "![Nova capture](docs/assets/architecture/nova-preview-capture.gif) | "
        "![Nova role restriction](docs/assets/architecture/nova-preview-forbidden.gif) | "
        "![Nova status](docs/assets/architecture/nova-preview-query.gif) |"
    ).replace("\\n", "\n") + "\n<!-- NOVA_PREVIEWS_END -->"
    content = re.sub(r"<!-- NOVA_PREVIEWS -->(?:\\n<!-- NOVA_PREVIEWS_START -->[\\s\\S]*?<!-- NOVA_PREVIEWS_END -->)?", lambda _: preview_table, content)
    readme.write_text(content)
