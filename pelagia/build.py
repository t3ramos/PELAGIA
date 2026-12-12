from pathlib import Path
from base64 import b64encode
read=lambda name:Path(name).read_text()
css=read('style.css').replace('ocean.jpg','data:image/jpeg;base64,'+b64encode(Path('ocean.jpg').read_bytes()).decode())
code='\n'.join(read(x+'.js') for x in ['engine','art','audio','evolution','game','lab','render'])
Path('../PELAGIA.html').write_text(read('page.html').replace('/*STYLE*/',css).replace('/*CODE*/',code))
