#!/usr/bin/env python3
# Máy chủ chạy thử Dãy Trọ Cô Ba: giống `python3 -m http.server` nhưng dặn trình duyệt KHÔNG lưu tạm file,
# để sửa code xong tải lại là thấy bản mới (không bị lẫn file cũ / file mới).
# Chạy: python3 tools/serve.py   (mặc định cổng 8731; đổi cổng: python3 tools/serve.py 8732)
import http.server, os, sys, functools

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8731
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, *args):
        pass  # yên lặng

handler = functools.partial(NoCache, directory=ROOT)
with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler) as httpd:
    print('Dãy Trọ Cô Ba: http://127.0.0.1:%d  (Ctrl+C để tắt)' % PORT)
    httpd.serve_forever()
