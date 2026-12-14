"""Package an offline release with a fixed, explicit manifest and no network access."""
import argparse
from hashlib import sha256
import os
from pathlib import Path
import shutil
import stat
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED

from build import GAME, IMAGES, MODULES, SOURCE, assemble

ROOT = SOURCE.parent
STAGE = Path(os.environ.get('PELAGIA_MEDIA', SOURCE / '.render'))
ARCHIVE = ROOT / 'PELAGIA-Paket.zip'
SCREENS = ('Riffwissen', 'Spirale', 'Medaille', 'Sammlung')
MEDIA = {
    'Bewegungsoekologie.pdf': 'Bewegungsoekologie.pdf',
    'Titelbild.jpg': 'poster.jpg',
    'PELAGIA.mp4': 'PELAGIA.mp4',
    **{f'vorschau/{name}.jpg': f'screens/{name}.jpg' for name in SCREENS},
}
TESTS = (
    'simulation', 'support', 'content', 'mechanics', 'tolerance', 'evolve-test',
    'browser', 'touch', 'features', 'layout', 'gallery', 'campaign-layout',
    'offline', 'performance', 'compatibility',
)
FILES = (
    'PELAGIA.html', *MEDIA, 'README.md', 'AGENTS.md', 'AUFGABEN.md',
    '.gitattributes', '.gitignore',
    *(f'pelagia/{name}' for name in (
        'README.md', 'package.json', 'package-lock.json', 'requirements-media.txt',
        'page.html', 'style.css', 'reefs.json', *IMAGES,
        'build.py', 'pages.py', 'release.py', 'verify-media.py', 'ocean.py',
        'booklet.py', 'score.py', 'encode.py', 'film.cjs', 'check.cjs', 'test.cjs',
        'media/book-assets.cjs', 'media/camera.js', 'media/screens.cjs',
    )),
    *(f'pelagia/{m}.js' for m in MODULES),
    *(f'pelagia/tests/{name}.cjs' for name in TESTS),
)


def check_assets():
    if len(set(FILES)) != len(FILES):
        raise SystemExit('Duplicate manifest entry')
    for name in FILES:
        path = ROOT / name
        if not path.is_file() or path.resolve() != path or not path.stat().st_size:
            raise SystemExit(f'Missing, empty or linked file: {name}')
    if GAME.read_bytes() != assemble():
        raise SystemExit('Run python3 build.py before packaging.')


def stage_media():
    for src in MEDIA.values():
        path = STAGE / src
        if not path.is_file() or not path.stat().st_size:
            raise SystemExit(f'Missing media asset: {path}')
    for name, src in MEDIA.items():
        dest = ROOT / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        if dest.parent.resolve() != dest.parent:
            raise SystemExit('Cannot stage media through a linked folder')
        part = dest.with_suffix(dest.suffix + '.part')
        if part.is_symlink() or part.exists():
            raise SystemExit(f'Temporary file already exists: {part}')
        shutil.copyfile(STAGE / src, part)
        part.replace(dest)


def verify(path):
    with ZipFile(path) as archive:
        if tuple(archive.namelist()) != FILES:
            raise SystemExit('Unexpected contents in ZIP archive')
        for name in FILES:
            item = archive.getinfo(name)
            if item.file_size != (ROOT / name).stat().st_size:
                raise SystemExit(f'Different file size: {name}')
            # Reading checks the ZIP CRC. Compare bytes to the workspace as well.
            if archive.read(item) != (ROOT / name).read_bytes():
                raise SystemExit(f'Packaged content differs: {name}')


def write_archive():
    # Keep identical inputs reproducible regardless of local mtime and permissions.
    part = ARCHIVE.with_suffix('.zip.part')
    if part.exists() or part.is_symlink():
        raise SystemExit(f'Temporary file already exists: {part}')
    try:
        with ZipFile(part, 'x') as out:
            for name in FILES:
                path = ROOT / name
                item = ZipInfo(name, date_time=(2026, 12, 13, 0, 0, 0))
                item.create_system = 3
                item.external_attr = (stat.S_IFREG | 0o644) << 16
                compressed = path.suffix in {'.jpg', '.webp', '.mp4', '.pdf'}
                item.compress_type = ZIP_STORED if compressed else ZIP_DEFLATED
                out.writestr(item, path.read_bytes())
        verify(part)
        part.replace(ARCHIVE)
    finally:
        if part.is_file():
            part.unlink()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true', help='Verify every entry without writing.')
    mode.add_argument('--media', action='store_true', help='First install freshly staged media.')
    args = parser.parse_args()
    if args.media:
        stage_media()
    check_assets()
    if args.check:
        verify(ARCHIVE)
    else:
        write_archive()
    print(f'{len(FILES)} verified files, {ARCHIVE.stat().st_size:,} bytes')
    for path in (GAME, ROOT / 'PELAGIA.mp4', ROOT / 'Bewegungsoekologie.pdf', ARCHIVE):
        print(f'{sha256(path.read_bytes()).hexdigest()}  {path.name}')
