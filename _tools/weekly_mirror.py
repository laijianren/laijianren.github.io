#!/usr/bin/env python3
"""把「植物病蟲害雙週報」Artifact 整頁照搬到網站 /weekly/。

用法：python3 -I _tools/weekly_mirror.py <下載好的 Artifact 資料夾> [版本號]
資料夾內要有 index.html、issues/*.js、an/<日期>/*。
- index.html 原樣複製，只加：網站圖示、網站報頭與選單（_includes/masthead-shadow.html）、台灣/台東等→臺、舊名稱→「全球病蟲害疫情」。
  檔案開頭加 Jekyll front matter，Artifact 內容包在 {% raw %} 裡不被 Liquid 改動。
- issues/、an/、live/ 原樣複製（issues 的 JS 內同樣改臺灣與縣市名）。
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
    '<meta property="og:title" content="全球病蟲害疫情｜植物診療師">\n'
    '<meta property="og:url" content="https://laijianren.github.io/weekly/">\n'
)
# 網站報頭＋選單（Jekyll include，放在 shadow DOM，樣式互不干擾）
BAR = "{% endraw %}{% include masthead-shadow.html %}{% raw %}\n"
FRONT = "---\nlayout: null\ntitle: 全球病蟲害疫情\nsitemap: true\n---\n{% raw %}"
VERTAG = f'<meta name="pd-weekly-version" content="{VER}">\n' if VER else ""

TAI = re.compile(r"台(?=[灣東南中北立])")

def tai(s):
    # 只改臺灣與縣市名，日文「台湾」、國台辦、品種名「台農」等保留原樣
    return TAI.sub("臺", s)

# 網站統一名稱（Lai 2026-12-26）：雙週報自己的標題同步過來時一律改成這個
NAME = "全球病蟲害疫情"
OLD_NAMES = ("全球植物病蟲害雙週報", "植物病蟲害雙週報", "全球植物病蟲害週報", "全球疫情週報")

def rename(s):
    for o in OLD_NAMES:
        s = s.replace(o, NAME)
    return s

# 子資料夾：issues/ 各期內容、an/ 插圖、live/ 第 11 期起的程式動畫
SUBS = ("issues", "an", "live")

def main():
    html = open(os.path.join(SRC, "index.html"), encoding="utf-8").read()
    if "{% raw %}" in html or "{% endraw %}" in html:
        sys.exit("Artifact 內含 Liquid raw 標記，請人工處理")
    html = rename(tai(html))
    html = html.replace("</head>", HEAD + VERTAG + "</head>", 1)
    html = re.sub(r"<body([^>]*)>", lambda m: m.group(0) + "\n" + BAR, html, count=1)
    html = FRONT + html + "{% endraw %}\n"
    os.makedirs(DST, exist_ok=True)
    keep = {"index.html", "atlas"}
    for name in os.listdir(DST):
        if name not in keep and name not in SUBS:
            p = os.path.join(DST, name)
            shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    open(os.path.join(DST, "index.html"), "w", encoding="utf-8").write(html)
    for sub in SUBS:
        s, d = os.path.join(SRC, sub), os.path.join(DST, sub)
        if os.path.isdir(d):
            shutil.rmtree(d)
        if not os.path.isdir(s):
            continue
        for dp, _, fs in os.walk(s):
            for f in fs:
                rel = os.path.relpath(os.path.join(dp, f), s)
                out = os.path.join(d, rel)
                os.makedirs(os.path.dirname(out), exist_ok=True)
                if f.endswith(".js") and sub == "issues":
                    open(out, "w", encoding="utf-8").write(tai(open(os.path.join(dp, f), encoding="utf-8").read()))
                else:
                    shutil.copy(os.path.join(dp, f), out)
    print("weekly/ 已更新", VER)

main()
