#!/usr/bin/env python3
"""Đổi số phiên bản game trước khi đưa lên web.

    python3 tools/version.py 0.2.1                  đổi số phiên bản
    python3 tools/version.py 0.3.0 "Chương 1–3"     đổi số phiên bản và ghi chú (hiện ở màn hình đầu)

Làm 2 việc:
  1. js/core/config.js: version (và versionNote nếu có ghi chú).
  2. index.html: gắn ?v=<phiên bản> vào mọi file .js / .css của game, để trình duyệt người chơi tải file mới
     thay vì dùng file cũ còn giữ (GitHub Pages cho giữ 10 phút, lẫn file cũ với file mới là lỗi).
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    if len(sys.argv) < 2 or not re.fullmatch(r"\d+\.\d+\.\d+", sys.argv[1]):
        print(__doc__)
        sys.exit(1)
    ver = sys.argv[1]
    note = sys.argv[2] if len(sys.argv) > 2 else None

    cfg = ROOT / "js/core/config.js"
    text = cfg.read_text(encoding="utf-8")
    text, n = re.subn(r"version: '[^']*'", f"version: '{ver}'", text, count=1)
    if note:
        text = re.sub(r"versionNote: '[^']*'", f"versionNote: '{note}'", text, count=1)
    cfg.write_text(text, encoding="utf-8")

    html = ROOT / "index.html"
    page = html.read_text(encoding="utf-8")
    # src="js/....js" / href="style.css" (bỏ qua link ngoài http) → thêm hoặc thay ?v=
    page, m = re.subn(r'((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"', rf'\1?v={ver}"', page)
    html.write_text(page, encoding="utf-8")
    print(f"Phiên bản {ver}" + (f" · {note}" if note else "") + f": config.js {'đã đổi' if n else 'KHÔNG thấy dòng version'}, index.html gắn ?v= cho {m} file.")


if __name__ == "__main__":
    main()
