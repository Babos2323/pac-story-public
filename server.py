import json, webbrowser, re
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime
root = Path(__file__).resolve().parent
class Site(BaseHTTPRequestHandler):
    def do_GET(self):
        files = {'/victory-cake.webp': ('victory-cake.webp','image/webp'), '/arcade-sprites.png': ('arcade-sprites.png','image/png'), '/game.js': ('game.js','application/javascript'), '/': ('index.html','text/html'), '/style.css': ('style.css','text/css'), '/art.js': ('art.js','application/javascript')}
        for name in ('hammer.m4a', 'rude.mp3', 'world.mp3', 'petal.mp3'):
            files['/music/'+name] = ('music/'+name, 'audio/mp4' if name.endswith('.m4a') else 'audio/mpeg')
        if self.path not in files:
            return self.send_error(404)
        name, mime = files[self.path]
        data = (root/name).read_bytes()
        size = len(data)
        partial = self.headers.get('Range') if mime.startswith('audio/') else None
        if partial:
            match = re.fullmatch(r'bytes=(\d+)-(\d*)', partial)
            if not match:
                return self.send_error(416)
            start = int(match[1])
            end = min(size - 1, int(match[2] or size - 1))
            if start > end:
                return self.send_error(416)
            data = data[start:end+1]
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        else:
            self.send_response(200)
        if mime.startswith('audio/'):
            self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Content-Type', mime if mime.startswith(('audio/', 'image/')) else mime+'; charset=utf-8')
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass
    def do_POST(self):
        if self.path != '/feedback' or self.headers.get('Content-Type') != 'application/json':
            return self.send_error(400)
        try:
            length = int(self.headers.get('Content-Length',0))
            if not 0 < length <= 30000:
                raise ValueError()
            data = json.loads(self.rfile.read(length))
            record = {'date':datetime.now().isoformat()}
            for key, limit in [('nickname',60),('email',254),('message',2000)]:
                s = data[key]
                if not isinstance(s,str) or not 0 < len(s.strip()) <= limit:
                    raise ValueError()
                record[key]=s.strip()
            if not re.fullmatch(r'[^@\s]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?', record['email']):
                raise ValueError()
            with (root/'messages.jsonl').open('a', encoding='utf8') as file:
                file.write(json.dumps(record, ensure_ascii=False)+'\n')
        except (ValueError,TypeError,KeyError):
            return self.send_error(400)
        self.send_response(204)
        self.end_headers()
if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1',0),Site)
    url = 'http://127.0.0.1:%d/' % server.server_port
    print(url,flush=True)
    webbrowser.open(url)
    server.serve_forever()

