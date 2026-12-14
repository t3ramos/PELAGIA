"""Prepare the GitHub Pages branch locally. No credentials or network access."""
import argparse
from hashlib import sha256
from html import escape
from pathlib import Path
import re
from urllib.parse import quote

from build import GAME, SOURCE, assemble

ORIGIN = 'https://t3ramos.github.io/PELAGIA/'
POSTER = 'Titelbild.jpg'


def files():
    html = assemble()
    if html != GAME.read_bytes():
        raise SystemExit('Run python3 build.py before preparing Pages.')
    source = html.decode('utf-8')
    title = re.search(r'<title>([^<]+)</title>', source).group(1)
    description = ('Zeichne eine Bewegung und wecke einen Schwarm. '
                   'Entdecke 36 Tauchgänge in neun Lebensräumen, vom Korallenriff bis in die Tiefsee.')
    # Keep the header icon and the browser tab in sync without fetching an asset.
    path = re.search(r'<button id="home"[^>]*>\s*<svg[^>]*>\s*<path\s+d="([^"]+)"', source)
    if not path:
        raise SystemExit('Missing game logo.')
    icon = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -8 62 62">'
            '<rect x="-5" y="-8" width="62" height="62" rx="14" fill="#041324"/>'
            f'<path d="{path[1]}" stroke="#ffb182" fill="none" stroke-width="3.3" '
            'stroke-linecap="round"/></svg>')
    head = f'''  <meta name="description" content="{escape(description)}" />
  <meta name="referrer" content="no-referrer" />
  <link rel="canonical" href="{ORIGIN}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="de_DE" />
  <meta property="og:url" content="{ORIGIN}" />
  <meta property="og:title" content="{escape(title)}" />
  <meta property="og:description" content="{escape(description)}" />
  <meta property="og:image" content="{ORIGIN}{POSTER}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1920" />
  <meta property="og:image:height" content="1080" />
  <meta property="og:image:alt" content="Eine goldene Qualle zieht leuchtende Fäden durchs Wasser." />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="data:image/svg+xml,{quote(icon, safe='')}" />
'''
    if source.count('  <style>') != 1:
        raise SystemExit('Missing or ambiguous style tag.')
    homepage = source.replace('  <style>', head + '  <style>', 1).encode('utf-8')
    return {'index.html': homepage, POSTER: (GAME.parent / POSTER).read_bytes(), '.nojekyll': b''}


def prepare(directory, check):
    assets = files()
    if not check:
        directory.mkdir(parents=True, exist_ok=True)
    if not directory.is_dir() or directory.is_symlink():
        raise SystemExit(f'Expected a real directory: {directory}')
    # Nothing from the source checkout or a user profile belongs on the site.
    extra = {item.name for item in directory.iterdir()} - set(assets) - {'.git'}
    if extra:
        raise SystemExit(f'Unexpected files in the release directory: {sorted(extra)}')
    for name in assets:
        dest = directory / name
        if dest.is_symlink() or (dest.exists() and not dest.is_file()):
            raise SystemExit(f'Invalid target: {dest}')
    for name, data in assets.items():
        dest = directory / name
        if not check:
            dest.write_bytes(data)
        if not dest.is_file() or dest.read_bytes() != data:
            raise SystemExit(f'Pages output is missing or stale: {dest}')
        print(sha256(data).hexdigest(), name)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', nargs='?', type=Path, default=SOURCE / '.render' / 'pages')
    parser.add_argument('--check', action='store_true', help='Verify the site without writing files.')
    args = parser.parse_args()
    prepare(args.directory, args.check)
