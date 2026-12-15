#!/usr/bin/env python3
"""Đổi số phiên bản game và gộp script trước khi đưa lên web.

    python3 tools/version.py 0.2.1                  đổi số phiên bản (và gộp script)
    python3 tools/version.py 0.3.0 "Chương 1–3"     đổi số phiên bản, ghi chú (hiện ở màn hình đầu), gộp script
    python3 tools/version.py goi                    chỉ gộp lại js/game.js (thử trên máy: http://127.0.0.1:8731/?goi)
    python3 tools/version.py where 12345            dòng 12345 của js/game.js là file nào, dòng mấy (đọc lỗi người chơi gửi)

Làm 3 việc:
  1. js/core/config.js: version (và versionNote nếu có ghi chú).
  2. index.html: đoạn nạp script `var V = '…'` và ?v=<phiên bản> ở file .css, để trình duyệt người chơi tải file mới
     thay vì dùng file cũ còn giữ (GitHub Pages cho giữ 10 phút, lẫn file cũ với file mới là lỗi).
  3. Gộp mọi file trong danh sách FILES (đoạn nạp script cuối index.html) theo đúng thứ tự thành js/game.js + js/game.js.map.
     Trên daytro.io.vn game chỉ nạp file gộp này: xin ~150 file một lúc thì GitHub Pages từ chối bớt (503), vào game chậm cả chục giây.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def files_of(page):
    m = re.search(r"var FILES = \[(.*?)\n\s*\];", page, re.S)
    if not m:
        sys.exit("index.html: không thấy danh sách FILES trong đoạn nạp script")
    return re.findall(r"^\s*'([^']+\.js)',", m.group(1), re.M)


def vlq(n):
    n = (-n << 1) | 1 if n < 0 else n << 1
    out = ""
    while True:
        d = n & 31
        n >>= 5
        out += B64[d | (32 if n else 0)]
        if not n:
            return out


def bundle():
    """Gộp file → js/game.js + bản đồ dòng js/game.js.map (mỗi dòng gộp trỏ về file gốc, dòng gốc). Trả (số file, số dòng)."""
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    files = files_of(page)
    out = ["// File gộp, tools/version.py tạo lúc phát hành. ĐỪNG SỬA TAY: sửa file gốc rồi chạy lại tools/version.py."]
    maps = [""]
    last = [0, 0]                                   # chỉ số file, dòng gốc của đoạn trước (VLQ tính chênh lệch)
    for k, f in enumerate(files):
        src = (ROOT / f).read_text(encoding="utf-8").rstrip("\n").split("\n")
        out.append(";// ===== " + f)
        maps.append("")
        for j, line in enumerate(src):
            out.append(line)
            maps.append(vlq(0) + vlq(k - last[0]) + vlq(j - last[1]) + vlq(0))
            last = [k, j]
    out.append("//# sourceMappingURL=game.js.map")
    (ROOT / "js/game.js").write_text("\n".join(out) + "\n", encoding="utf-8")
    smap = {"version": 3, "file": "game.js", "sources": ["../" + f for f in files], "names": [], "mappings": ";".join(maps)}
    (ROOT / "js/game.js.map").write_text(json.dumps(smap, ensure_ascii=False), encoding="utf-8")
    return len(files), len(out)


def where(line):
    """Dòng (đếm từ 1) của js/game.js → file gốc, dòng gốc."""
    lines = (ROOT / "js/game.js").read_text(encoding="utf-8").split("\n")
    if not 1 <= line <= len(lines):
        sys.exit(f"js/game.js chỉ có {len(lines)} dòng")
    for i in range(line - 1, -1, -1):
        m = re.match(r";// ===== (\S+)$", lines[i])
        if m:
            return m.group(1), line - 1 - i
    return "(đầu file gộp)", line


def main():
    arg = sys.argv[1] if len(sys.argv) > 1 else ""
    if arg == "goi":
        n, lines = bundle()
        print(f"Gộp {n} file → js/game.js ({lines} dòng).")
        return
    if arg == "where" and len(sys.argv) > 2:
        f, ln = where(int(sys.argv[2].split(":")[-1]))
        print(f"{f}:{ln}")
        return
    if not re.fullmatch(r"\d+\.\d+\.\d+", arg):
        print(__doc__)
        sys.exit(1)
    ver = arg
    note = sys.argv[2] if len(sys.argv) > 2 else None

    cfg = ROOT / "js/core/config.js"
    text = cfg.read_text(encoding="utf-8")
    text, n = re.subn(r"version: '[^']*'", f"version: '{ver}'", text, count=1)
    if note:
        text = re.sub(r"versionNote: '[^']*'", f"versionNote: '{note}'", text, count=1)
    cfg.write_text(text, encoding="utf-8")

    html = ROOT / "index.html"
    page = html.read_text(encoding="utf-8")
    page, v = re.subn(r"(var V = ')[^']*(')", rf"\g<1>{ver}\g<2>", page, count=1)
    # href="style.css" / src="…js" còn lẻ (bỏ qua link ngoài http) → thêm hoặc thay ?v=
    page, m = re.subn(r'((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"', rf'\1?v={ver}"', page)
    html.write_text(page, encoding="utf-8")
    files, lines = bundle()
    print(f"Phiên bản {ver}" + (f" · {note}" if note else "") + f": config.js {'đã đổi' if n else 'KHÔNG thấy dòng version'}, "
          f"index.html {'đổi V' if v else 'KHÔNG thấy var V'} + ?v= cho {m} file css, gộp {files} file → js/game.js ({lines} dòng).")


if __name__ == "__main__":
    main()
