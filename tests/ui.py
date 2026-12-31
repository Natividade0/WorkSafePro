"""Exercise the offline WebView assets in a fresh Chrome profile at three viewport widths."""
import functools
import gzip
import http.server
import pathlib
import shutil
import subprocess
import tempfile
import threading

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

chrome=shutil.which('google-chrome') or shutil.which('chromium')
with tempfile.TemporaryDirectory() as tmp:
    out=pathlib.Path(tmp)/'app'
    shutil.copytree('app/src/main/assets',out)
    (out/'vendor.js').write_bytes(gzip.decompress((out/'vendor.js.gz').read_bytes()))
    shutil.copy('tests/ui.js',out)
    index=out/'index.html'
    index.write_text(index.read_text().replace('</body>','<script src="ui.js"></script></body>'))
    handler=functools.partial(Handler,directory=str(out))
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        for w,h in [(340,740),(390,844),(920,1200)]:
            proc=subprocess.run([chrome,'--headless','--no-sandbox','--disable-gpu','--no-first-run',
                f'--user-data-dir={tmp}/profile-{w}',f'--window-size={w},{h}',
                '--dump-dom','--virtual-time-budget=4000',f'http://127.0.0.1:{server.server_port}/'],
                text=True,capture_output=True,timeout=45)
            if 'UI_PASS' not in proc.stdout:
                raise RuntimeError(proc.stdout[-1000:]+' '+proc.stderr[-500:])
            print('UI_PASS',w,h)
        # Four separate 384px app viewports. No screenshot data goes into the APK.
        shutil.copy('tests/preview.js',out)
        index.write_text(index.read_text().replace('src="ui.js"','src="preview.js"').replace('<title>', '<style>*{animation:none!important;transition:none!important}</style><title>'))
        frames=''.join(f'<iframe width="384" height="768" src="/?{n}"></iframe>' for n in range(1,13))
        frames+='<iframe width="920" height="1200" src="/?9"></iframe><iframe width="624" height="1200" src="/?10"></iframe>'
        (out/'review.html').write_text('<style>body{margin:0;display:flex;flex-wrap:wrap;gap:4px;background:#cad5ec}iframe{border:0;flex:none}</style>'+frames)
        subprocess.run([chrome,'--headless','--no-sandbox','--disable-gpu','--no-first-run','--hide-scrollbars',
            f'--user-data-dir={tmp}/review','--window-size=1548,3516','--force-device-scale-factor=1',
            '--force-prefers-reduced-motion','--virtual-time-budget=3100','--screenshot=preview.png',
            f'http://127.0.0.1:{server.server_port}/review.html'],check=True,timeout=45)
        server.shutdown()

if __name__=="__main__" and pathlib.Path(".git").exists():
    subprocess.run(["python3","tests/load.py"],check=True)
