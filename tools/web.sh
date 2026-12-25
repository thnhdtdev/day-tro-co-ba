#!/bin/bash
# Dựng thư mục dist/ để Cloudflare Pages đưa lên daytro.io.vn (build command: bash tools/web.sh, output: dist).
# Chỉ chép file game cần: bỏ kịch bản *.md, docs/, tools/, firestore.rules… để người chơi không mở được.
# Lấy theo git ls-files nên file chưa commit (ván thử, ảnh tạm) cũng không lọt lên. Thử trên máy: bash tools/web.sh
set -e
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
git ls-files -z \
  | grep -zvE '\.md$|^(docs|tools|\.github)/|^(firestore\.rules|\.gitignore|\.nojekyll|CNAME)$' \
  | tar --null -T - -cf - | tar -xf - -C dist
echo "dist/: $(find dist -type f | wc -l | tr -d ' ') file"
