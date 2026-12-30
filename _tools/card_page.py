"""把「滿版卡片版」樣張（單一 index.html＋圖檔）搬成網站頁面。

用法：python3 -I _tools/card_page.py <樣張資料夾> <slug> <樣張版本>
  例：python3 -I _tools/card_page.py /tmp/card meloidogyne-incognita 1798213189-a30a

產生：
  pests/<slug>/index.html          卡片版頁面（網址 /pests/<slug>/）
  assets/pests-cards/<slug>/*      樣張的全部圖檔
卡片版是獨立頁面（不套網站版型），樣張的 html、body、.c 等短選擇器只作用在這一頁；
網站報頭放在 shadow DOM（_includes/masthead-shadow.html），兩邊樣式互不干擾。
交稿區的完整文章由 pest_sync.py 放到 /pests/<slug>/full/（見 pest_sync.py 的 CARD），兩者互不覆蓋。
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    src, slug, version = sys.argv[1], sys.argv[2], sys.argv[3]
    html = open(os.path.join(src, 'index.html'), encoding='utf-8').read()
    imgdir = f'/assets/pests-cards/{slug}/'  # 不放 assets/pests/<slug>/：pest_sync.py 匯入時會清空那個資料夾
    os.makedirs(ROOT + imgdir, exist_ok=True)
    names = sorted(n for n in os.listdir(src) if re.search(r'\.(jpe?g|png|webp|svg|gif)$', n, re.I))
    for n in names:
        shutil.copy(os.path.join(src, n), ROOT + imgdir + n)
        html = re.sub(r'(["\'(])' + re.escape(n) + r'(["\')])', lambda m: m.group(1) + imgdir + n + m.group(2), html)

    # 「台」改「臺」，參考文獻裡的原始篇名保留
    i = html.find('class="refs"')
    head, refs = (html[:i], html[i:]) if i > 0 else (html, '')
    html = head.replace('台', '臺') + refs

    # 圖裡（SVG <text>）的學名縮寫如「F. mangiferae」改斜體（學名一律斜體）
    html = re.sub(r'(<text\b[^>]*>)([^<]*)(</text>)',
                  lambda m: m.group(1) + re.sub(r'\b([A-Z]\. [a-z]{3,})\b', r'<tspan font-style="italic">\1</tspan>', m.group(2)) + m.group(3),
                  html)

    title = re.search(r'<title>(.*?)</title>', html).group(1)
    name = re.sub(r'（.*?）', '', title).strip()
    html = html.replace(f'<title>{title}</title>', f'<title>{name}｜植物診療師</title>', 1)
    html = re.sub(r'<meta name="claude:[^>]*>\s*', '', html)
    meta = ('<meta name="color-scheme" content="light only">\n'
            '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">\n'
            '<link rel="icon" href="/favicon.ico" sizes="32x32">\n'
            '<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">\n'
            '<meta property="og:site_name" content="植物診療師">\n'
            f'<meta property="og:title" content="{name}｜植物診療師">\n'
            f'<meta property="og:url" content="https://laijianren.github.io/pests/{slug}/">\n'
            f'<meta name="pd-card-version" content="{version}">\n'
            # 網站報頭：米色底、可以捲回去看
            '<style>#pd-masthead{background:#f1ede2;scroll-snap-align:start;padding:8px 112px 0 0}'
            # 電腦版頂端有固定的大標題列（46px），報頭往下讓開
            '@media(min-width:901px) and (min-height:480px){#pd-masthead{padding:46px 0 0}}'
            '.pd-by{font:14px/1.6 var(--sans);opacity:.8;margin-top:10px}'
            '.pd-full{margin:0 auto 28px;max-width:920px;font-size:17px}.pd-full a{font-weight:700}</style>\n')
    html = html.replace('</head>', meta + '</head>', 1)

    # 署名放在封面標題下
    html = re.sub(r'(<div class="cover"><header><h1>.*?</h1><p>.*?</p>)',
                  r'\1<p class="pd-by">植物診療師 Lai 整理・文獻圖解</p>', html, count=1, flags=re.S)
    # 文末連到完整文章
    html = html.replace('<div class="end">', f'<div class="end"><p class="pd-full"><a href="/pests/{slug}/full/">'
                        '改看一頁讀完的完整文章 →</a></p>', 1)
    # 方向鍵和滾輪往上時，可以回到網站報頭
    html = html.replace("document.querySelectorAll('.cover,.c,.end')", "document.querySelectorAll('#pd-masthead,.cover,.c,.end')", 1)

    body_at = re.search(r'<body[^>]*>', html).end()
    fm = f'---\nlayout: null\ntitle: {name}\nsitemap: true\n---\n'
    page = (fm + '{% raw %}' + html[:body_at] + '\n{% endraw %}{% include masthead-shadow.html %}{% raw %}\n'
            + html[body_at:] + '{% endraw %}\n')
    out = f'{ROOT}/pests/{slug}/index.html'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(page)
    print('寫入', out, len(names), '張圖')


if __name__ == '__main__':
    main()
