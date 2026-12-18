"""Check the game embedded in both Android distributions, including deferred chunks."""
from pathlib import Path
from zipfile import ZipFile
from json import loads

for path, root in [('REDLINE-96.apk', ''), ('REDLINE-96-unsigned.aab', 'base/')]:
    with ZipFile(path) as archive:
        assert archive.testzip() is None
        config = loads(archive.read(root + 'assets/capacitor.config.json'))
        assert config['appId'] == 'com.urdibai.redline96'
        assert config['server']['hostname'] == 'redline96.localhost'
        assert 'url' not in config['server']
        public = root + 'assets/public/'
        assert public + 'sw.js' not in archive.namelist()
        for asset in Path('dist').rglob('*'):
            rel = asset.relative_to('dist')
            if asset.is_file() and not any(part.startswith('.') for part in rel.parts):
                assert archive.read(public + rel.as_posix()) == asset.read_bytes(), rel
        print(path, 'includes a complete local copy of the game')
