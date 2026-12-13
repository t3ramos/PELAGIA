"""Verify the downloadable files, or use --staged before copying them into the repo."""
import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess

from PIL import Image
import pymupdf

from release import ROOT, STAGE, MEDIA, SOURCE, SCREENS


def require(cond, label):
    if not cond:
        raise SystemExit(f'Media check failed: {label}')


def verify_movie(movie):
    info = subprocess.check_output(
        ['ffprobe', '-v', 'error', '-of', 'json', '-show_streams', str(movie)],
        text=True,
    )
    streams = {s['codec_type']: s for s in json.loads(info)['streams']}
    require('audio' in streams and 'video' in streams, 'video or soundtrack missing')
    video, audio = streams['video'], streams['audio']
    require((video['width'], video['height']) == (1920, 1080), 'video dimensions')
    require(video['codec_name'] == 'h264' and video['pix_fmt'] == 'yuv420p', 'video format')
    require(int(video['nb_frames']) == 1560 and video['r_frame_rate'] == '30/1', 'frame count or rate')
    require(audio['codec_name'] == 'aac' and int(audio['sample_rate']) == 48000, 'audio format')
    require(audio['channels'] == 2, 'stereo')
    for s in (video, audio):
        require(abs(float(s['duration']) - 52) < 0.001, 'trailer duration')
    with movie.open('rb') as stream:
        header = stream.read(1024)
        require(0 < header.find(b'moov'), 'fast start')
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-nostdin', '-i', str(movie),
                    '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], check=True)
    print('Trailer verified: 52 s, 1,560 decoded frames, H.264 and stereo AAC.')


def verify_page(page, number):
    lines = []
    for block in page.get_text('dict', flags=0)['blocks']:
        for line in block.get('lines', []):
            value = ''.join(s['text'] for s in line['spans']).strip()
            if not value:
                continue
            box = pymupdf.Rect(line['bbox'])
            require(page.rect.contains(box), f'page {number} clipped text: {value[:36]}')
            for other in lines:
                overlap = other & box
                require(overlap.height <= 4 or overlap.width <= 2,
                        f'page {number} overlapping lines: {value[:36]}')
            lines.append(box)
    # Force rasterisation as well as text extraction to catch corrupt image streams.
    page.get_pixmap(matrix=pymupdf.Matrix(0.55, 0.55))
    require(len(lines) > 10, f'page {number} lacks text')


def verify_book(book, staged):
    reefs = json.loads((SOURCE / 'reefs.json').read_text(encoding='utf-8'))
    sources = [url for reef in reefs for _, url in reef['sources']]
    with pymupdf.open(book) as doc:
        require(len(doc) == len(doc.get_toc()) == 12, 'page count and PDF outline')
        pages = [page.get_text() for page in doc]
        for number, page in enumerate(doc, 1):
            verify_page(page, number)
        links = [link for page in doc for link in page.get_links()]
        require(Counter(link['uri'] for link in links if 'uri' in link) == Counter(sources),
                'external references differ from the in-game sources')
        # PyMuPDF exposes a 1-based string for a named Fit destination, and
        # a 0-based integer for a conventional internal link.
        def destinations(page):
            for link in page.get_links():
                n = link.get('page')
                if n is not None:
                    yield int(n) if isinstance(n, str) else n + 1
        require(list(destinations(doc[0])) == list(range(2, 13)), 'chapter links')
        for page in range(1, 11):
            require(list(destinations(doc[page])) == [1], f'contents link on page {page+1}')
        require(list(destinations(doc[-1])) == [1, 4, 4, 4, 5, 5, 5, 6, 6, 6], 'quiz links')
        for i, reef in enumerate(reefs):
            require(reef['name'] in pages[3 + i // 3], f'missing habitat {i+1}')
            require(reef['question'] in pages[11], f'missing question {i+1}')
        require('PEL2-' in pages[9], 'missing bonus reef')
        if staged:
            data = json.loads((STAGE / 'book/book.json').read_text(encoding='utf-8'))
            require(data['code'] in re.sub(r'\s', '', pages[9]), 'altered bonus reef')
            require(len(data['levels']) == 36 and len(data['rewards']) == 12, 'staged game data')
            for item in data['levels']:
                values = [item['name']] + [
                    f'{item[k]/100:.2f} s'.replace('.', ',') for k in ('gold', 'silver')
                ]
                require('\n'.join(values) in pages[6], 'medal targets for ' + item['name'])
            for name, _, reward, _ in data['rewards']:
                require(name in pages[7] and reward in pages[7], 'reward ' + name)
        print(f'Field guide verified: {len(doc)} pages, {len(links)-len(sources)} internal links, '
              f'{len(sources)} references and the bonus code.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--staged', action='store_true',
                        help='Use rendered outputs and check targets against the game data.')
    staged = parser.parse_args().staged

    def asset(name):
        return STAGE / MEDIA[name] if staged else ROOT / name

    verify_book(asset('Bewegungsoekologie.pdf'), staged)
    for name in ['Titelbild.jpg'] + [f'vorschau/{s}.jpg' for s in SCREENS]:
        with Image.open(asset(name)) as pic:
            expected = (1920, 1080) if name == 'Titelbild.jpg' else (780, 1608)
            require(pic.size == expected, 'image dimensions ' + name)
            pic.load()
    print('Title image and four game screenshots verified.')
    verify_movie(asset('PELAGIA.mp4'))
