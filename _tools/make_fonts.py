#!/usr/bin/env python3
"""把網站用到的字型「瘦身」：只留下網站真的用到的字，放在 assets/fonts/。

為什麼：中文字型一套有上萬字，原本從 Google Fonts 載入，每頁要下載 2～4 MB。
改成自己放精簡版後，整個網站只要下載一次、約 1.5 MB，之後每頁都直接用快取。

什麼時候要跑：新增案件、文章後（新文章裡如果有之前沒用過的字，網站會自動
暫時改用 Google Fonts 補上那幾個字，所以不跑也不會壞，只是那一頁會慢一點）。

用法（需要 Python 的 fonttools、brotli，和 Node 的 playwright）：
    LANG=C.UTF-8 jekyll build
    python3 -I _tools/make_fonts.py
原始字型會下載到 _tools/.fontcache/（不放進 Git）。
"""
import glob, re, time, http.server, json, os, subprocess, sys, tempfile, threading, functools, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE, OUT, CACHE = os.path.join(ROOT, '_site'), os.path.join(ROOT, 'assets/fonts'), os.path.join(ROOT, '_tools/.fontcache')
GF = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
SRC = {
    'noto': 'notoseriftc/NotoSerifTC%5Bwght%5D.ttf',
    'cactus': 'cactusclassicalserif/CactusClassicalSerif-Regular.ttf',
    'iansui': 'iansui/Iansui-Regular.ttf',
    'playfair': 'playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf',
    'playfair-i': 'playfairdisplay/PlayfairDisplay-Italic%5Bwght%5D.ttf',
    'fraktur': 'unifrakturmaguntia/UnifrakturMaguntia-Book.ttf',
}
# 輸出檔名：(原始字型, 可變字型粗細, 對應的「字族|粗細|斜體」)
FACES = {
    'noto-serif-tc-400': ('noto', 400, ['Noto Serif TC Sub|400', 'Noto Serif TC Sub|500']),
    'noto-serif-tc-600': ('noto', 600, ['Noto Serif TC Sub|600']),
    'noto-serif-tc-900': ('noto', 900, ['Noto Serif TC Sub|700', 'Noto Serif TC Sub|800', 'Noto Serif TC Sub|900']),
    'cactus-classical-serif': ('cactus', None, ['Cactus Classical Serif Sub|']),
    'iansui': ('iansui', None, ['Iansui Sub|']),
    'playfair-display-700i': ('playfair-i', 700, ['Playfair Display|']),
    'playfair-display-400i': ('playfair-i', 400, []),
    'playfair-display-700': ('playfair', 700, []),
    'playfair-display-900': ('playfair', 900, []),
    'unifraktur-maguntia': ('fraktur', None, ['UnifrakturMaguntia|']),
}
CJK_FACES = ['noto-serif-tc-400', 'noto-serif-tc-600', 'noto-serif-tc-900', 'cactus-classical-serif']


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def fetch(key):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, SRC[key].split('/')[-1].replace('%5B', '[').replace('%5D', ']'))
    if not os.path.exists(p):
        print('下載', p); urllib.request.urlretrieve(GF + SRC[key], p + '.part'); os.replace(p + '.part', p)
    return p


def main():
    from fontTools.ttLib import TTFont
    if not os.path.isdir(SITE):
        sys.exit('請先執行 jekyll build 產生 _site/')
    # 1. 網站所有文字（含 JS、JSON 裡之後才會顯示的字）
    allc = set()
    for f in glob.glob(SITE + '/**/*', recursive=True):
        if f.endswith(('.html', '.json', '.js', '.xml')) and '/assets/fonts/' not in f:
            allc |= set(open(f, encoding='utf-8', errors='ignore').read())
    # 2. 用瀏覽器量每種字型實際顯示的字
    pages = ['/' + os.path.relpath(f, SITE)[:-len('index.html')] for f in glob.glob(SITE + '/**/index.html', recursive=True)]
    pages = ['/' + p.lstrip('/') for p in pages] + ['/404.html']
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=SITE))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory() as t:
        open(t + '/pages.txt', 'w').write('\n'.join(pages))
        subprocess.run(['node', os.path.join(ROOT, '_tools/font_usage.js'), f'http://127.0.0.1:{srv.server_port}', t + '/pages.txt', t + '/u.json'], check=True)
        use = json.load(open(t + '/u.json'))
    srv.shutdown()
    shown = set(''.join(use.values()))
    later = {c for c in allc - shown if ord(c) >= 0x2E80}       # 之後才會顯示的中文（小測驗、圖鑑等）
    basic = {chr(i) for i in range(0x20, 0x7F)} | set('　、。，．：；！？「」『』（）《》〈〉…—–‘’“”・×÷°±→←↑↓▶❚©')

    def chars(prefixes):
        return {c for k, v in use.items() for p in prefixes if k.startswith(p) for c in v}

    sets = {k: chars(v[2]) | basic for k, v in FACES.items()}
    # 斜體／粗體細分：Playfair 各樣式共用一份字集即可（都是英數字）
    pf = chars(['Playfair Display|']) | basic
    for k in FACES:
        if k.startswith('playfair'):
            sets[k] = pf
    for k in CJK_FACES:
        sets[k] |= later
    fonts = {}
    for k, (src, wght, _) in FACES.items():
        tt = os.path.join(CACHE, f'{k}.ttf')
        if not os.path.exists(tt):
            if wght:
                subprocess.run([sys.executable, '-m', 'fontTools.varLib.instancer', '-q', fetch(src), f'wght={wght}', '-o', tt], check=True)
            else:
                tt = fetch(src)
        fonts[k] = tt
    cmaps = {k: {chr(c) for c in TTFont(p).getBestCmap()} for k, p in fonts.items()}
    # 甲字型缺的字會改用思源宋體（Noto）常規體顯示，把這些字補進 Noto 400
    for k in ['cactus-classical-serif', 'iansui']:
        sets['noto-serif-tc-400'] |= sets[k] - cmaps[k]
    os.makedirs(OUT, exist_ok=True)
    covered = set()
    for k, p in fonts.items():
        s = sets[k] & cmaps[k]
        covered |= {c for c in s if ord(c) >= 0x2E80}
        with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False, encoding='utf-8') as f:
            f.write(''.join(sorted(s)))
        subprocess.run([sys.executable, '-m', 'fontTools.subset', p, f'--text-file={f.name}', '--flavor=woff2',
                        '--layout-features=*', '--no-hinting', '--desubroutinize', f'--output-file={OUT}/{k}.woff2'],
                       check=True, stderr=subprocess.DEVNULL)
        os.unlink(f.name)
        print(f'{k}.woff2', len(s), '字', os.path.getsize(f'{OUT}/{k}.woff2') // 1024, 'KB')
    # 3. 精簡字型涵蓋的中文字清單：頁面上若出現清單外的字，fonts.js 會自動請 Google Fonts 補字
    with open(f'{OUT}/fonts.js', 'w', encoding='utf-8') as f:
        f.write('// 由 _tools/make_fonts.py 產生，請勿手動修改。頁面上若有精簡字型沒有的中文字，就改向 Google Fonts 補字。\n')
        f.write('(function(){var s=' + json.dumps(''.join(sorted(covered)), ensure_ascii=False) + ';'
                "var t=document.body.innerText,i,c;for(i=0;i<t.length;i++){c=t.charCodeAt(i);if(c>=0x2E80&&s.indexOf(t[i])<0){"
                "var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;600;900&family=Cactus+Classical+Serif&family=Iansui&display=swap';"
                "document.head.appendChild(l);break;}}})();\n")
    print('fonts.js 涵蓋', len(covered), '個中文字')
    # 4. 字型網址加上版本號（?v=時間），讓瀏覽器不會繼續用快取裡的舊字型（舊字型少字，會變成別的字體）
    v = time.strftime('%Y%m%d%H%M')
    for path in (os.path.join(ROOT, 'assets/style.css'), os.path.join(ROOT, '_layouts/default.html'), os.path.join(ROOT, '_layouts/pest-visual.html')):
        if not os.path.exists(path): continue
        t = open(path, encoding='utf-8').read()
        t = re.sub(r'(\.woff2|fonts\.js)(\?v=\d+)?', lambda m: m.group(1) + '?v=' + v, t)
        open(path, 'w', encoding='utf-8').write(t)
    print('字型版本號', v)


if __name__ == '__main__':
    main()
