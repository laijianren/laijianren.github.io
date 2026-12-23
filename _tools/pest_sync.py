#!/usr/bin/env python3
"""把 Lai 的「植物病害文獻圖書館」artifact 同步成網站「病蟲害知識」的圖解文章。

用法：先把圖書館的 index.html 和所有圖片存到同一個資料夾（例如 /tmp/library/），再執行
    python3 -I _tools/pest_sync.py /tmp/library [圖書館版本]
會更新：_pests/<網址名>.html、assets/pests/<網址名>/、assets/pest-visual.css 上半部、
_data/pest_library.yml 的 version。圖書館刪掉的文章，網站上對應的頁面也會刪掉。
規則：台→臺（論文原標題不改）、拿掉 claude.ai 連結、加署名「植物診療師 Lai 整理・文獻圖解」。
"""
import os, re, shutil, sys, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1]; VERSION = sys.argv[2] if len(sys.argv) > 2 else None
# Lai 2026-12-23：學名用大家熟悉的舊名在前，新名放括號
# Lai 2026-12-23：用語統一
WORD_FIX = {'轉層性': '穿層滲透性', '孢子囊': '孢囊', '<h2>它花了多久傳到臺灣': '<h2>花了多久傳到臺灣', '<h2>它花了多久傳到台灣': '<h2>花了多久傳到台灣'}
# Lai 2026-12-23：番茄晚疫病「國外的情形」刪掉引用馬鈴薯數字（Haverkort 2008）的列與文獻
DROP_DOI = {'tomato-late-blight': ['10.1007/s11540-008-9089-y']}
# Lai 2026-12-23：出處年份對不上（Ristaino 2000 寫不到 2009），先拿掉
DROP_ROW_TEXT = {'tomato-late-blight': ['2009 年東部番茄大流行']}
# Lai 2026-12-23：補上孟氏隱唇瓢蟲（文獻已核對：Rostami 2024, J Econ Entomol 117(4):1406–1417）
ROSTAMI = '<a href="https://doi.org/10.1093/jee/toae110" target="_blank" rel="noopener">Rostami 2024</a>'
ADD_TEXT = {'papaya-mealybug': [
    ('捕食性天敵可用基徵草蛉和瓢蟲（', None,
     '捕食性天敵可用基徵草蛉和瓢蟲，例如專吃粉介殼蟲的孟氏隱唇瓢蟲（<i>Cryptolaemus montrouzieri</i>），實驗室試驗中幼蟲和成蟲在 22 至 35°C 都會捕食木瓜秀粉介殼蟲，35°C 吃得最多，田間效果還需要驗證（' + ROSTAMI + '）（'),
    ('<li>Sugawara Y', None,
     '<li>Rostami E, Huang DL, Shi MZ, Zheng LZ, Li JY, Madadi H, Fu JW（2024）。Functional response and predation rate of <i>Cryptolaemus montrouzieri</i> to <i>Paracoccus marginatus</i> at different temperatures。Journal of Economic Entomology 117(4): 1406–1417。<a href="https://doi.org/10.1093/jee/toae110" target="_blank" rel="noopener">連結</a></li><li>Sugawara Y'),
]}
# Lai 2026-12-23：木瓜秀粉介殼蟲的用藥表不放（網站用藥圖表已有木瓜害蟲核准藥劑），改放連結；只被這兩格引用的文獻一起拿掉
DROP_FIG = {'papaya-mealybug': [
    ('木瓜上的粉介殼蟲用藥', '<figure class="w"><h2>用藥請看用藥圖表</h2><p>木瓜害蟲的核准藥劑整理在本站的<a href="{{ \'/charts/#3\' | relative_url }}">用藥圖表・木瓜</a>。用藥前請再到<a href="https://pesticide.aphia.gov.tw/" target="_blank" rel="noopener">農藥資訊服務網</a>確認現行登記與安全採收期。</p></figure>'),
    ('舊資料的用藥不要照抄', ''),
]}
# Lai 2026-12-23：木瓜秀粉介殼蟲文中不用「它」
PRONOUN_FIX = {'papaya-mealybug': [
    ('<h2>多少度最適合它，各家說法不同', '<h2>最適溫度多少，各家說法不同'),
    ('。它寄生 2 齡若蟲到雌成蟲', '。這種蜂寄生 2 齡若蟲到雌成蟲'),
    ('三種寄生蜂競爭時，它單獨或共同存在', '三種寄生蜂競爭時，木瓜抑蝨跳小蜂單獨或共同存在'),
    ('手冊仍把它列為木瓜主要害蟲', '手冊仍把木瓜秀粉介殼蟲列為木瓜主要害蟲'),
    ('138 個樣本全部是它', '138 個樣本全部是木瓜秀粉介殼蟲'),
    ('<p>它可能原產於墨西哥', '<p>木瓜秀粉介殼蟲可能原產於墨西哥'),
    ('才正式命名。它在當地並不嚴重', '才正式命名。在原產地並不嚴重'),
]}
# Lai 2026-12-23：根瘤線蟲講的是整個屬，學名寫 Meloidogyne spp.
SRC_FIX = [
    ('<h1>根瘤線蟲</h1><p><i>Meloidogyne incognita</i> 等六種（台灣紀錄）', '<h1>根瘤線蟲</h1><p><i>Meloidogyne</i> spp. 等六種（台灣紀錄）'),
    ('<p><i>Meloidogyne incognita</i></p><b>根瘤線蟲</b>', '<p><i>Meloidogyne</i> spp.</p><b>根瘤線蟲</b>'),
    ('<h2>根瘤線蟲</h2><i>Meloidogyne incognita</i>', '<h2>根瘤線蟲</h2><i>Meloidogyne spp.</i>'),
]
# 還在等 Lai 看草稿的文章：產生頁面但不公開（Lai 說可以上線後從這裡移除）
HOLD = {'root-knot-nematode'}
OLD_NAME_FIRST = {'Mycosarcoma maydis': 'Ustilago maydis'}
KEEP_TAI = ['台灣檬果病害之發生現況', '台灣作物線蟲病害之發生及其綜合防治', '台灣作物病蟲害綜合管理研討會專刊']   # 論文原標題，保留原字

def load_cfg():
    txt = open(f'{ROOT}/_data/pest_library.yml', encoding='utf-8').read()
    arts = {}
    for k, slug, crops, cat, summ in re.findall(r'^\s+([\w-]+): \{ slug: ([\w-]+), crops: \[([^\]]*)\](?:, category: ([^,}]+?))?(?:, summary: ([^}]*?))? \}', txt, re.M):
        arts[k] = (slug, [c.strip() for c in crops.split(',') if c.strip()], cat.strip() or '病害', summ.strip())
    return txt, arts

def scope_sel(s):
    s = s.strip()
    if s in (':root', 'body'): return '.pv'
    s = s.replace('.cards', '.pv-grid').replace('.tag', '.pv-tag')
    if s.startswith(('#home', '.card ', '.card.', '.card:', '.book', '*', '[hidden]')) or s == '.card': return None
    return '.pv ' + s

def scope(block):
    out, i = [], 0
    while i < len(block):
        j = block.find('{', i)
        if j < 0: break
        sel = block[i:j].strip()
        if sel.startswith('@'):
            depth, k = 0, j
            while True:
                if block[k] == '{': depth += 1
                elif block[k] == '}':
                    depth -= 1
                    if depth == 0: break
                k += 1
            if sel.startswith('@keyframes'): out.append(block[i:k+1].strip())
            else:
                inner = scope(block[j+1:k])
                if inner: out.append(sel + '{' + inner + '}')
            i = k + 1; continue
        k = block.find('}', j)
        sels = [x for x in (scope_sel(s) for s in sel.split(',')) if x]
        if sels: out.append(','.join(sels) + '{' + block[j+1:k] + '}')
        i = k + 1
    return '\n'.join(out)

EXTRA = '''
/* 網站整合：蓋掉網站共用樣式 */
.pv{background:var(--bg);margin-inline:calc(50% - 50vw);margin-block:-8px -40px;font-size:16.5px}
.pv h1,.pv h2{color:var(--ink);border:0;padding:0}
.pv table{border:0}.pv th{white-space:normal;letter-spacing:0;border-bottom:1px solid var(--line);font-weight:700}.pv td{border-bottom:1px solid var(--line)}.pv tr:last-child td{border-bottom:0}.pv h2::after{content:none!important;display:none!important}
.pv a,.pv main a,.pv a:hover{background:none!important}
.pv main img{max-width:100%;border:0;box-shadow:none}
.pv table{margin:0;font-family:var(--sans)}.pv th,.pv td{background:none;font-family:var(--sans)}
.pv article header{margin:0}
.pv .pv-by{font:16px/1.5 var(--sans);margin-top:10px;opacity:.85}
/* 粗體一律用思源宋體（仙人掌古典宋只有一種粗細，瀏覽器硬加粗會粗細不一） */
.pv b,.pv strong,.pv th,.pv td:first-child,.pv .bar b{font-family:var(--serif)}
/* 字放大（Lai 2026-12-22：字體可以再大一點） */
.pv{font-size:24px}.pv p{line-height:1.8}
.pv figure h2+p,.pv .pair p,.pv .tiles span,.pv .bar span,.pv .bar b,.pv .span,.pv .stage,.pv .steps p,.pv .tw2 p,.pv table,.pv .cyc .n2{font-size:22px}
.pv .tiles b{font-size:44px}.pv .pair b,.pv .steps b,.pv .nit b{font-size:25px}.pv figure h2,.pv .refs h2{font-size:33px}.pv .sec{font-size:29px}.pv .nit p{font-size:22px}.pv .nit strong{font-size:30px}.pv .big{font-size:27px}
.pv .pv-tag,.pv figcaption,.pv .tiles small,.pv .sec em,.pv .hd em,.pv .ax em,.pv td:not(:first-child)::before{font-size:19px}
.pv .refs ul{font-size:19px}.pv .cyc .n2{font-size:22px}.pv .cyc .n3{font-size:24px}.pv header p{font-size:24px}
/* 標題區文字不壓到右邊的插圖 */
@media(min-width:960px){.pv article header>p,.pv article header h1{max-width:calc(100% + max(20px,50vw - 470px) - 540px)}}
@media(min-width:621px) and (max-width:959px){.pv article header{background:linear-gradient(var(--h) 40%,#0000 58%),var(--im) 50% 100%/440px auto no-repeat var(--h);padding-bottom:300px}}.pv .pv-by{font-size:19px}.pv .bar{grid-template-columns:12em 1fr}
/* 字變大後改成一欄，數字卡片放寬，避免擠成好幾行 */
.pv .pv-grid{grid-template-columns:minmax(0,1fr)}.pv .tiles{grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}.pv .tiles b{font-size:38px;white-space:nowrap}
@container(max-width:480px){.pv .tiles{grid-template-columns:1fr}}
'''
MARK = '\n/* 病蟲害知識首頁：書封卡片 */'

def strip(h): return re.sub(r'<[^>]+>', '', h).strip()

def old_name_first(h):
    for new, old in OLD_NAME_FIRST.items():
        both = f'<i>{old}</i>（新名 <i>{new}</i>）'
        h = h.replace(f'<i>{new}</i>（舊名 <i>{old}</i>）', '\x01')
        h = re.sub(rf'(</h1><p>)<i>{new}</i>', '\\1\x01', h)   # 文章標題下的學名列出兩個
        h = h.replace(f'<i>{new}</i>', f'<i>{old}</i>')       # 書封、卡片只放舊名
        h = h.replace('\x01', both)
    return h

def main():
    html = open(f'{SRC}/index.html', encoding='utf-8').read()
    for a_, b_ in SRC_FIX: html = html.replace(a_, b_)
    html = old_name_first(html)
    for a, b in WORD_FIX.items(): html = html.replace(a, b)
    cfg_txt, cfg = load_cfg()
    # CSS
    css = re.search(r'<style>(.*?)</style>', html, re.S).group(1)
    scoped = scope(css)
    scoped = re.sub(r'--serif:[^;]*;--sans:[^;}]*', '--serif:"Noto Serif TC Sub","Noto Serif TC","Songti TC",serif;--sans:"Cactus Classical Serif Sub","Cactus Classical Serif","Noto Serif TC Sub",serif', scoped, count=1)
    cpath = f'{ROOT}/assets/pest-visual.css'
    tail = open(cpath, encoding='utf-8').read().split(MARK, 1)[1]
    open(cpath, 'w', encoding='utf-8').write('/* 病蟲害知識圖解文章的樣式（來自 Lai 的「植物病害文獻圖書館」，由 _tools/pest_sync.py 產生），只作用在 .pv 裡面 */\n' + scoped + EXTRA + MARK + tail)
    # 首頁卡片的說明文字
    cards = {m.group(1): m.group(2) for m in re.finditer(r'<a class="card [^"]*" href="#([\w-]+)">(.*?)</a>', html, re.S)}
    done = set()
    order = 0
    for m in re.finditer(r'<article id="p-([\w-]+)" hidden>(.*?)</article>', html, re.S):
        aid, art = m.group(1), m.group(2)
        for a_, b_ in PRONOUN_FIX.get(aid, []): art = art.replace(a_, b_)
        for old, _, new in ADD_TEXT.get(aid, []):
            if old in art and new not in art: art = art.replace(old, new, 1)
        for head, repl in DROP_FIG.get(aid, []):
            i = art.find('<h2>' + head)
            if i < 0: continue
            a = art.rfind('<figure', 0, i); b = art.find('</figure>', i) + 9
            gone = art[a:b]; art = art[:a] + repl + art[b:]
            for h in set(re.findall(r'href="([^"]+)"', gone)):   # 只剩參考文獻在引用的就拿掉
                if art.count(f'href="{h}"') == 1:
                    art = re.sub(r'<li>(?:(?!</li>).)*href="' + re.escape(h) + r'".*?</li>', '', art, flags=re.S)
        for t in DROP_ROW_TEXT.get(aid, []):
            art = re.sub(r'<tr>(?:(?!</tr>).)*' + re.escape(t) + r'.*?</tr>', '', art, flags=re.S)
        for doi in DROP_DOI.get(aid, []):
            art = re.sub(r'<tr>(?:(?!</tr>).)*' + re.escape(doi) + r'.*?</tr>', '', art, flags=re.S)
            art = re.sub(r'<li>(?:(?!</li>).)*' + re.escape(doi) + r'.*?</li>', '', art, flags=re.S)
        order += 1
        slug, crops, cat, summ = cfg.get(aid, (aid, None, '病害', ''))
        title = strip(re.search(r'<h1>(.*?)</h1>', art, re.S).group(1))
        if crops is None: crops = [title[:2]]
        card = cards.get(aid, '')
        summary = strip(re.search(r'<div class="txt">.*?<p>(.*?)</p>', card, re.S).group(1)) if card else ''
        if summ: summary = summ
        if summary and not summary.endswith('。'): summary += '。'
        cover_sub = re.search(r'<div aria-hidden="true"><p>(.*?)</p>', card, re.S)
        cover_sub = cover_sub.group(1) if cover_sub else ''
        pathogens = [strip(x) for x in re.findall(r'<i>(.*?)</i>', re.search(r'<div class="txt">(.*?)</div>', card, re.S).group(1))] if card else []
        imgs = sorted(set(re.findall(r'(?:src|href)="([\w.-]+\.(?:jpg|jpeg|png|webp|svg))"', art) + re.findall(r'url\(([\w.-]+\.(?:jpg|jpeg|png|webp))\)', art)))
        cover = re.search(r'--im:url\(([\w.-]+)\)', art)
        cover = cover.group(1) if cover else (imgs[0] if imgs else '')
        base = f'/assets/pests/{slug}/'
        if os.path.isdir(ROOT + base): shutil.rmtree(ROOT + base)
        os.makedirs(ROOT + base)
        for f in imgs:
            shutil.copy(f'{SRC}/{f}', ROOT + base + f)
            art = art.replace(f'"{f}"', f'"{{{{ \'{base}{f}\' | relative_url }}}}"').replace(f'url({f})', f'url({{{{ \'{base}{f}\' | relative_url }}}})')
        art = art.replace('<a href="#home">回首頁</a>', '<a href="{{ \'/pests/\' | relative_url }}">← 病蟲害知識</a>')
        art = art.replace('class="cards"', 'class="pv-grid"').replace('class="tag"', 'class="pv-tag"')
        art = re.sub(r'<p class="full">.*?</p>', '', art, flags=re.S)
        art = re.sub(r'<a[^>]*href="https://claude\.ai/[^"]*"[^>]*>(.*?)</a>', r'\1', art, flags=re.S)
        art = art.replace('</p></header>', '</p><p class="pv-by">植物診療師 Lai 整理・文獻圖解</p></header>', 1)
        for i, k in enumerate(KEEP_TAI): art = art.replace(k, f'\x00{i}\x00')
        art = art.replace('台', '臺')
        for i, k in enumerate(KEEP_TAI): art = art.replace(f'\x00{i}\x00', k)
        fm = ('---\nlayout: pest-visual\nsource: library\n'
              + ('published: false\n' if aid in HOLD else '') +
              f'order: {order}\n'
              f'title: {title}\ncategory: {cat}\npathogen: {"、".join(pathogens)}\ncrops: [{", ".join(crops)}]\n'
              f'summary: {summary.replace("台", "臺")}\ncover: {base}{cover}\ncover_sub: "{cover_sub}"\n'
              f'description: {title}圖解：{summary.replace("台", "臺")}\n---\n')
        open(f'{ROOT}/_pests/{slug}.html', 'w', encoding='utf-8').write(fm + '<div class="pv">\n<article>' + art + '</article>\n</div>\n')
        done.add(slug); print('更新', slug, title)
    for f in glob.glob(f'{ROOT}/_pests/*.html'):
        slug = os.path.basename(f)[:-5]
        if slug not in done and 'source: library' in open(f, encoding='utf-8').read():
            os.remove(f); shutil.rmtree(f'{ROOT}/assets/pests/{slug}', ignore_errors=True); print('刪除', slug)
    if VERSION:
        open(f'{ROOT}/_data/pest_library.yml', 'w', encoding='utf-8').write(re.sub(r'^version: \S+', f'version: {VERSION}', cfg_txt, count=1, flags=re.M))

if __name__ == '__main__':
    main()
