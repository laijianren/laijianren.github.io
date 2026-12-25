#!/usr/bin/env python3
"""把「植物病蟲害雙週報」Artifact 整頁照搬到網站 /weekly/。

用法：python3 -I _tools/weekly_mirror.py <下載好的 Artifact 資料夾> [版本號]
資料夾內要有 index.html、issues/*.js、an/<日期>/*。
- index.html 原樣複製，只加：網站圖示、回網站的小橫條、台灣/台東等→臺。
- issues/ 與 an/ 原樣複製（JS 內同樣改臺灣與縣市名）。
- 舊的、Artifact 已經沒有的檔案會刪掉。
"""
import os, re, shutil, sys

SRC = sys.argv[1]
VER = sys.argv[2] if len(sys.argv) > 2 else ""
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(ROOT, "weekly")

HEAD = (
    '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">\n'
    '<link rel="icon" href="/favicon.ico" sizes="32x32">\n'
    '<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">\n'
    '<meta property="og:site_name" content="植物診療師">\n'
    '<meta property="og:title" content="植物病蟲害雙週報｜植物診療師">\n'
    '<meta property="og:url" content="https://laijianren.github.io/weekly/">\n'
)
BAR = '''<!-- 網站橫條（weekly_mirror.py 加的） -->
<style>
.pd-back{display:flex;justify-content:space-between;align-items:center;gap:12px;
  max-width:980px;margin:0 auto;padding:10px 18px 0;font:15px/1.4 "Iansui","Cactus Classical Serif",serif;color:#5a4632}
.pd-back a{color:#5a4632;text-decoration:none;border-bottom:1px dashed #a08868}
.pd-back a:hover{color:#8a3b1f;border-color:#8a3b1f}
.pd-back small{font-family:"IM Fell English",serif;font-style:italic;opacity:.75}
@media print{.pd-back{display:none}}
</style>
<nav class="pd-back" aria-label="回植物診療師網站"><a href="/">← 回植物診療師網站</a><small>The Plant Doctor's Journal</small></nav>
'''
VERTAG = f'<meta name="pd-weekly-version" content="{VER}">\n' if VER else ""

TAI = re.compile(r"台(?=[灣東南中北立])")

def tai(s):
    # 只改臺灣與縣市名，日文「台湾」、國台辦、品種名「台農」等保留原樣
    return TAI.sub("臺", s)

def main():
    html = open(os.path.join(SRC, "index.html"), encoding="utf-8").read()
    if "weekly_mirror.py" not in html:
        html = html.replace("</head>", HEAD + VERTAG + "</head>", 1)
        html = re.sub(r"<body([^>]*)>", lambda m: m.group(0) + "\n" + BAR, html, count=1)
    html = tai(html)
    os.makedirs(DST, exist_ok=True)
    keep = {"index.html", "atlas"}
    for name in os.listdir(DST):
        if name not in keep and name not in ("issues", "an"):
            p = os.path.join(DST, name)
            shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    open(os.path.join(DST, "index.html"), "w", encoding="utf-8").write(html)
    for sub in ("issues", "an"):
        s, d = os.path.join(SRC, sub), os.path.join(DST, sub)
        if os.path.isdir(d):
            shutil.rmtree(d)
        for dp, _, fs in os.walk(s):
            for f in fs:
                rel = os.path.relpath(os.path.join(dp, f), s)
                out = os.path.join(d, rel)
                os.makedirs(os.path.dirname(out), exist_ok=True)
                if f.endswith(".js"):
                    open(out, "w", encoding="utf-8").write(tai(open(os.path.join(dp, f), encoding="utf-8").read()))
                else:
                    shutil.copy(os.path.join(dp, f), out)
    print("weekly/ 已更新", VER)

main()
