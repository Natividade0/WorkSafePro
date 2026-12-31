"""Same-run wall-clock comparison. Never ship the baseline or fixture in the APK."""
import functools,gzip,http.server,pathlib,queue,shutil,subprocess,tempfile,threading
baseline='336f52d76d2762cc45938b7bcd06a5d60baa6907'
assets='app/src/main/assets'
answers=queue.Queue()
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_POST(self):
        answer=self.rfile.read(int(self.headers['Content-Length'])).decode()
        self.send_response(204)
        self.end_headers()
        answers.put(answer)
def measure(source,version):
    with tempfile.TemporaryDirectory() as tmp:
        out=pathlib.Path(tmp)/'assets'
        shutil.copytree(source,out)
        (out/'vendor.js').write_bytes(gzip.decompress((out/'vendor.js.gz').read_bytes()))
        shutil.copy('tests/load.js',out)
        index=out/'index.html'
        index.write_text(index.read_text().replace('</body>','<script src="load.js"></script></body>').replace("default-src 'none';","default-src 'none'; connect-src 'self';"))
        handler=functools.partial(Handler,directory=str(out))
        with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            chrome=shutil.which('google-chrome') or shutil.which('chromium')
            p=subprocess.Popen([chrome,'--headless','--no-sandbox','--disable-gpu','--no-first-run',f'--user-data-dir={tmp}/profile','--window-size=390,844',f'http://127.0.0.1:{server.server_port}/'],stderr=subprocess.DEVNULL)
            try:
                result=answers.get(timeout=120)
                print('METRICS',version,result,flush=True)
                assert not result.startswith('FAIL')
            finally:
                p.terminate()
                p.wait(timeout=15)
                server.shutdown()
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['git','fetch','--depth=1','origin',baseline],check=True)
        archive=subprocess.check_output(['git','archive',baseline,assets])
        subprocess.run(['tar','-xf','-','-C',tmp],input=archive,check=True)
        measure(pathlib.Path(tmp)/assets,'baseline')
        measure(assets,'current')
