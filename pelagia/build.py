"""Bundle the game into one offline HTML file. Python standard library only."""
import argparse
from base64 import b64encode
import json
from pathlib import Path
import re

SOURCE = Path(__file__).resolve().parent
GAME = SOURCE.parent / 'PELAGIA.html'
MODULES = (
    'engine', 'art', 'evolution', 'storage', 'audio', 'game', 'interface',
    'drawing', 'editor', 'records', 'journey', 'podium', 'collection',
    'help', 'settings', 'playback', 'ancestry', 'lab', 'effects', 'render',
)
IMAGES = {'ocean.jpg': 'jpeg', **{f'riff-{i}.webp': 'webp' for i in range(1, 4)}}


def read(name):
    return (SOURCE / name).read_text(encoding='utf-8')


def assemble():
    css = read('style.css')
    for name, mime in IMAGES.items():
        marker = f'url({name})'
        if marker not in css:
            raise ValueError(f'No CSS reference to {name}')
        data = b64encode((SOURCE / name).read_bytes()).decode('ascii')
        css = css.replace(marker, f'url(data:image/{mime};base64,{data})')
    if any(not url.startswith('data:image/') for url in re.findall(r'url\(([^)]+)\)', css)):
        raise ValueError('Unbundled CSS asset')
    reefs = json.loads(read('reefs.json'))
    code = 'const reefs=' + json.dumps(reefs, separators=(',', ':'), ensure_ascii=False) + ';\n'
    code += '\n'.join(read(name + '.js') for name in MODULES)
    if '</script' in code.lower() or '</style' in css.lower():
        raise ValueError('Unsafe closing tag in embedded content')
    page = read('page.html')
    if page.count('/*STYLE*/') != 1 or page.count('/*CODE*/') != 1:
        raise ValueError('One style and one script placeholder required')
    return page.replace('/*STYLE*/', css).replace('/*CODE*/', code).encode('utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify the published build without writing it.')
    args = parser.parse_args()
    html = assemble()
    if args.check:
        if not GAME.is_file() or GAME.read_bytes() != html:
            raise SystemExit('PELAGIA.html is out of date. Run python3 build.py')
    else:
        GAME.write_bytes(html)
    print(f'{GAME.name} · {len(MODULES)} Module · {len(html):,} Bytes')
