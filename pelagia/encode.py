"""Produce a fast-start 1080p trailer with two-pass H.264 and the original score."""
import json
import os
from pathlib import Path
import subprocess
import tempfile

out = Path(os.environ.get("PELAGIA_MEDIA", ".render"))
data = json.loads((out / 'music.json').read_text())
count = data['duration'] * data['fps']
for i in range(count):
    if not (out / 'frames' / f'{i:05}.jpg').is_file():
        raise SystemExit(f'Frame {i} missing. Render with node film.cjs first.')
if data['stats']['ocean']['generation'] < 10:
    raise SystemExit('Check the recorded Urmeer sequence')
ffmpeg = [
    'ffmpeg', '-y', '-hide_banner', '-nostdin', '-loglevel', 'error', '-stats',
    '-framerate', str(data['fps']), '-i', str(out / 'frames/%05d.jpg'),
    '-i', str(out / 'score.wav'), '-t', str(data['duration']),
    '-vf', 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-threads', '4', '-b:v', '3520k', '-preset', 'slow',
    '-profile:v', 'high', '-level:v', '4.1', '-maxrate', '9000k', '-bufsize', '16000k',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-force_key_frames', ','.join(map(str, data['cuts'])), '-g', '90',
]
soundtrack = [
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
    '-metadata', 'title=PELAGIA – Ein Ozean lernt',
    '-metadata', 'comment=Drei Akte, neun Lebensräume und 36 Tauchgänge. Originalmusik und Spielszenen aus PELAGIA.',
]
# Allocate more bits to the moving tentacles than to static captions and reefs.
with tempfile.TemporaryDirectory(dir=out) as job:
    ffmpeg.extend(['-passlogfile', str(Path(job) / 'pelagia')])
    subprocess.run(ffmpeg + ['-pass', '1', '-an', '-f', 'null', os.devnull], check=True)
    target = Path(job) / 'trailer.mp4'
    subprocess.run(ffmpeg + ['-pass', '2'] + soundtrack + [str(target)], check=True)
    target.replace(out / 'PELAGIA.mp4')
