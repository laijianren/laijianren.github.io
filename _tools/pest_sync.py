#!/usr/bin/env python3
"""把 Lai 的「植物病害文獻圖書館」artifact 同步成網站「病蟲害知識」的圖解文章。

用法：先把圖書館的 index.html 和所有圖片存到同一個資料夾（例如 /tmp/library/），再執行
    python3 -I _tools/pest_sync.py /tmp/library [圖書館版本]
會更新：_pests/<網址名>.html、assets/pests/<網址名>/、assets/pest-visual.css 上半部、
_data/pest_library.yml 的 version。
來源可以只交部分文章（2026-12-23 起改由「文獻交稿區」交稿）：只更新交來的文章，
沒交來的已上線文章完全不動、不會刪除；樣式只補上新出現的規則，不覆蓋原有的。
要刪除文章請直接刪 _pests/<網址名>.html 和 assets/pests/<網址名>/。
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
DROP_ROW_TEXT = {'tomato-late-blight': ['2009 年東部番茄大流行'],
                 'root-knot-nematode': ['根腐線蟲（<i>Pratylenchus</i>）']}   # Lai：根本不像，改比胞囊線蟲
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
PRONOUN_FIX['me'] = [   # 象耳豆根瘤線蟲：同樣不用「它」
    ('這也是它在新地區擴散很快的原因之一', '這也是這種線蟲在新地區擴散很快的原因之一'),
    ('會縮短它的世代時間', '會縮短世代時間'),
    ('番茄的 Mi-1 對它無效。', '番茄的 Mi-1 擋不住象耳豆根瘤線蟲。'),
    ('</p><p>它還能在其他多種抗性來源上繁殖', '</p><p>象耳豆根瘤線蟲還能在其他多種抗性來源上繁殖'),
    ('當時它一度被當成南方根瘤線蟲', '當時這種線蟲一度被當成南方根瘤線蟲'),
    ('同一篇也指出它能在帶抗性基因的品種上繁殖', '同一篇也指出這個族群能在帶抗性基因的品種上繁殖'),
    ('<p>它的英文俗名成了 guava root-knot', '<p>英文俗名成了 guava root-knot'),
]
# Lai 2026-12-23：根瘤線蟲講的是整個屬，學名寫 Meloidogyne spp.
SRC_FIX = [
    # 芒果畸形病：Britz 2002 的 fabinet PDF 已失效，改用 DOI（Crossref 核對為 Britz et al. 2002, Mycologia 94(4)）
    ('https://www.fabinet.up.ac.za/publication/pdfs/372-2002_britz_steenkamp_coutinho_wingfield_marasas_wingfield_mycologia.pdf', 'https://doi.org/10.1080/15572536.2003.11833199'),
    # 交稿區寫給外部讀者的連結，放到網站上改回站內連結
    ('整理在植物診療師網站的<a href="https://laijianren.github.io/charts/#3" target="_blank" rel="noopener">', '整理在本站的<a href="{{ \'/charts/#3\' | relative_url }}">'),
    ('請查<a href="https://laijianren.github.io/charts/">植物診療師網站的用藥圖表</a>', '請查<a href="{{ \'/charts/\' | relative_url }}">本站的用藥圖表</a>'),
    ('（媒介：柑橘木蝨 Diaphorina citri）', '（媒介：柑橘木蝨 <i>Diaphorina citri</i>）'),
    ('<h1>根瘤線蟲</h1><p><i>Meloidogyne incognita</i> 等六種（台灣紀錄）', '<h1>根瘤線蟲</h1><p><i>Meloidogyne</i> spp. 等六種（台灣紀錄）'),
    ('<p><i>Meloidogyne incognita</i></p><b>根瘤線蟲</b>', '<p><i>Meloidogyne</i> spp.</p><b>根瘤線蟲</b>'),
    ('<h2>根瘤線蟲</h2><i>Meloidogyne incognita</i>', '<h2>根瘤線蟲</h2><i>Meloidogyne spp.</i>'),
]
# 還在等 Lai 看草稿的文章：產生頁面但不公開（Lai 說可以上線後從這裡移除）
HOLD = set()
# Lai 2026-12-23：「根瘤線蟲」總論不再上線，改由象耳豆根瘤線蟲、南方根瘤線蟲兩篇取代；來源裡就算還有也跳過
# （先前畫的陰門膜紋、蟲體圖留在 assets/pests-extra/root-knot-nematode/，新稿可再取用）
SKIP = {'root-knot-nematode'}
# 有滿版卡片版的文章（Lai 2026-12-25）：卡片版放在 /pests/<slug>/（pests/<slug>/index.html，由 _tools/card_page.py 產生），
# 交稿區匯入的完整文章改放 /pests/<slug>/full/，兩者互不覆蓋。
CARD = {'meloidogyne-incognita', 'meloidogyne-enterolobii', 'tomato-late-blight', 'potato-late-blight', 'mango-malformation', 'citrus-hlb', 'citrus-melanose', 'papaya-mealybug'}
# Lai 2026-12-23：原書封的木瓜樹不像真的，改用重畫的版本（_tools/draw_papaya_cover.py）
COVER_OVERRIDE = {'papaya-mealybug': ('assets/pests-extra/papaya-mealybug/cover.jpg', 'cover-v2.jpg'),
                  # 七個字的書名會壓到葉片：原圖縮成 80% 貼在下方，上面留空給書名
                  'meloidogyne-enterolobii': ('assets/pests-extra/meloidogyne-enterolobii/cover.jpg', 'cover-v2.jpg'),
                  # 書名會壓到最上面的葉尖：原圖縮成 86% 貼在下方
                  'citrus-hlb': ('assets/pests-extra/citrus-hlb/cover.jpg', 'cover-v2.jpg')}
# Lai 2026-12-23：根瘤線蟲「怎麼認」後面加陰門膜紋（會陰花紋）辨識；文獻已讀全文核對
def _a(u, t): return f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
_KAUR = _a('https://journals.flvc.org/nematropica/en/article/download/90798/87037', 'Kaur 2016')
_GARCIA = _a('https://journals.flvc.org/jon/article/download/79890/77155', 'García 2012')
_EISEN = _a('https://journals.flvc.org/jon/article/download/65230/62898', 'Eisenback 1980')
PERINEAL_FIG = ('<figure><h2>陰門膜紋怎麼看</h2><p>成熟雌蟲尾端、圍著陰門和肛門的那片角質層紋路，叫陰門膜紋（會陰花紋），是用形態鑑定到種最主要的依據（' + _EISEN + '）。切下雌蟲尾端、清乾淨後在顯微鏡下看。</p>'
    + '<div class="pv-peri">' + '<div><img src="{{ \'/assets/pests-extra/root-knot-nematode/perineal-inc.svg\' | relative_url }}" alt="南方陰門膜紋示意圖" width="260" height="260" loading="lazy"><p>南方</p></div>' + '<div><img src="{{ \'/assets/pests-extra/root-knot-nematode/perineal-jav.svg\' | relative_url }}" alt="爪哇陰門膜紋示意圖" width="260" height="260" loading="lazy"><p>爪哇</p></div>' + '<div><img src="{{ \'/assets/pests-extra/root-knot-nematode/perineal-are.svg\' | relative_url }}" alt="花生陰門膜紋示意圖" width="260" height="260" loading="lazy"><p>花生</p></div>' + '<div><img src="{{ \'/assets/pests-extra/root-knot-nematode/perineal-hap.svg\' | relative_url }}" alt="北方陰門膜紋示意圖" width="260" height="260" loading="lazy"><p>北方</p></div>' + '</div><p class="pv-peri-note">手繪示意圖，依下表文獻描述繪製，不是實物照片。中央的橫線是陰門，上方小圈是肛門；爪哇的紅線是側線，北方的紅點是刻點。</p>' +
    '<div class="tw"><table><tr><th>種類</th><th>膜紋特徵</th></tr>'
    '<tr><td data-h="種類">南方根瘤線蟲（<i>M. incognita</i>）</td><td data-h="膜紋特徵">背弓高、近方形，條紋呈波浪狀、會分叉，看不到側線（' + _KAUR + '）</td></tr>'
    '<tr><td data-h="種類">爪哇根瘤線蟲（<i>M. javanica</i>）</td><td data-h="膜紋特徵">兩側有明顯的側線，把背面和腹面的條紋分開，側線一直延伸到尾端兩側（' + _KAUR + '）</td></tr>'
    '<tr><td data-h="種類">花生根瘤線蟲（<i>M. arenaria</i>）</td><td data-h="膜紋特徵">背弓多半偏低、外形圓，條紋平滑或波浪狀，有時在側邊形成「肩膀」；側線通常不明顯（' + _GARCIA + '）</td></tr>'
    '<tr><td data-h="種類">北方根瘤線蟲（<i>M. hapla</i>）</td><td data-h="膜紋特徵">尾端附近有表皮下的小刻點；背弓有方形和圓形兩種，同一族群裡兩種都會出現（' + _EISEN + '）</td></tr>'
    '</table></div><figcaption>同一種的膜紋變異很大，也常有中間型，只看膜紋不一定能確定種類，要搭配酵素電泳或分子鑑定（' + _EISEN + '；見第六節）。象耳豆根瘤線蟲的膜紋這次沒有找到可核對的文獻〔檢索〕。來源：列在表內。</figcaption></figure>')
PERINEAL_REFS = ('<li>Eisenback JD, Hirschmann H, Triantaphyllou AC（1980）。Morphological comparison of <i>Meloidogyne</i> female head structures, perineal patterns, and stylets。Journal of Nematology 12(4): 300–313。' + _a('https://journals.flvc.org/jon/article/download/65230/62898', '連結') + '</li>'
    '<li>García LE, Sánchez-Puerta MV（2012）。Characterization of a root-knot nematode population of <i>Meloidogyne arenaria</i> from Tupungato (Mendoza, Argentina)。Journal of Nematology 44(3): 291–301。' + _a('https://journals.flvc.org/jon/article/download/79890/77155', '連結') + '</li>'
    '<li>Kaur S, Kang SS, Dhillon NK, Sharma A（2016）。Detection and characterization of <i>Meloidogyne</i> species associated with pepper in Indian Punjab。Nematropica 46(2): 209–220。' + _a('https://journals.flvc.org/nematropica/en/article/download/90798/87037', '連結') + '</li>')
_LAURITIS = _a('https://journals.flvc.org/jon/article/download/65468/63136', 'Lauritis 1983')
CYST_ROW = ('<tr><td data-h="要分辨的對象">胞囊線蟲（<i>Heterodera</i>、<i>Globodera</i>）</td><td data-h="分辨方式">'
    '膨大的雌蟲會撐破根的表皮、露在根的外面，從白色轉成黃色，最後變成裝滿卵的褐色胞囊（以大豆胞囊線蟲為例，' + _LAURITIS + '）。'
    '胞囊可能附著在馬鈴薯薯塊上或混在土裡（<a href="https://www.aphia.gov.tw/userfiles/65.pdf" target="_blank" rel="noopener">蔡東纂</a>）。'
    '根瘤線蟲的雌蟲則埋在瘤裡，要把瘤切開才看得到〔建議〕</td></tr>')
CYST_REF = '<li>Lauritis JA, Rebois RV, Graney LS（1983）。Development of <i>Heterodera glycines</i> Ichinohe on soybean, <i>Glycine max</i> (L.) Merr., under gnotobiotic conditions。Journal of Nematology 15(2): 272–281。' + _a('https://journals.flvc.org/jon/article/download/65468/63136', '連結') + '</li>'
# Lai 2026-12-23：「蟲體長什麼樣」加手繪圖，編號只標表格裡有寫的特徵
def _bimg(k, t, legend):
    return ('<div><img src="{{ \'/assets/pests-extra/root-knot-nematode/body-' + k + '.svg\' | relative_url }}" alt="' + t + '示意圖" loading="lazy">'
            '<p>' + t + '</p><ol>' + ''.join(f'<li>{x}</li>' for x in legend) + '</ol></div>')
BODY_STRIP = ('<div class="pv-body">'
    + _bimg('j2', '二齡幼蟲', ['口針短，不到 20 µm', '細長蠕蟲形，長通常不超過 500 µm、寬約 15 µm'])
    + _bimg('female', '雌成蟲', ['頭部尖，口針節球不發達', '腹部膨大成洋梨形，乳白色，0.61 至 0.75 公釐', '會陰部，陰門膜紋就在這裡'])
    + _bimg('male', '雄成蟲', ['口針節球發達', '線形，0.83 至 0.92 公釐'])
    + '</div><p class="pv-peri-note">手繪示意圖，依下表描述繪製，三隻不是同一比例，也不是實物照片。</p>')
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
.pv .pv-peri{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0 4px}.pv .pv-peri img{width:100%;height:auto;display:block}.pv .pv-peri p{text-align:center;margin:6px 0 0;font-weight:700;font-family:var(--serif)}.pv .pv-body{display:grid;grid-template-columns:1.2fr 1fr 1.2fr;gap:12px;margin:16px 0 4px;align-items:start}.pv .pv-body img{width:100%;height:auto;display:block}.pv .pv-body>div>p{text-align:center;margin:6px 0 2px;font-weight:700;font-family:var(--serif)}.pv .pv-body ol{margin:0;padding-left:1.4em;font-size:19px;line-height:1.5}.pv .pv-body ol li::marker{color:#a23b2a;font-weight:700}
@container(max-width:700px){.pv .pv-body{grid-template-columns:minmax(0,1fr)}.pv .pv-body img{max-width:420px;margin:auto}}
.pv .pv-peri-note{font-size:19px;color:#6b6257;margin-bottom:12px}
@container(max-width:560px){.pv .pv-peri{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* 標題區文字不壓到右邊的插圖 */
@media(min-width:960px){.pv article header>p,.pv article header h1{max-width:calc(100% + max(20px,50vw - 470px) - 540px)}}
@media(min-width:621px) and (max-width:959px){.pv article header{background:linear-gradient(var(--h) 40%,#0000 58%),var(--im) 50% 100%/440px auto no-repeat var(--h);padding-bottom:300px}}.pv .pv-by{font-size:19px}.pv .bar{grid-template-columns:12em 1fr}
/* 長條旁的數字要留在格子內（Lai 2026-12-24） */
.pv .bar i{width:min(calc(var(--w)*.74),calc(100% - 7.5em))}.pv .bar b{margin-left:calc(min(calc(var(--w)*.74),calc(100% - 7.5em)) + 8px)}
/* 字變大後改成一欄，數字卡片放寬，避免擠成好幾行 */
.pv .pv-grid{grid-template-columns:minmax(0,1fr)}.pv .tiles{grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}.pv .tiles b{font-size:38px;white-space:nowrap}
@container(max-width:480px){.pv .tiles{grid-template-columns:1fr}}
'''
MARK = '\n/* 病蟲害知識首頁：書封卡片 */'

def cfg_slugs(cfg): return {v[0] for k, v in cfg.items() if k not in SKIP}

def css_blocks(css):
    """把 CSS 切成最外層的規則區塊（含 @media 整塊）。"""
    out, depth, start = [], 0, 0
    for i, ch in enumerate(css):
        if ch == '{': depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0: out.append(css[start:i + 1].strip()); start = i + 1
    return [b for b in out if b]

def front(slug):
    """讀已上線頁面的 front matter（來源沒給卡片資料時沿用）。"""
    f = f'{ROOT}/_pests/{slug}.html'
    if not os.path.exists(f): return {}
    t = open(f, encoding='utf-8').read().split('---', 2)[1]
    return dict(re.findall(r'^(\w+): ?(.*)$', t, re.M))

def strip(h): return re.sub(r'<[^>]+>', '', h).strip()

def old_name_first(h):
    for new, old in OLD_NAME_FIRST.items():
        both = f'<i>{old}</i>（新名 <i>{new}</i>）'
        h = re.sub(rf'<i lang="la">({re.escape(new)}|{re.escape(old)})</i>', r'<i>\1</i>', h)
        h = h.replace(both, '\x01')   # 來源已經是「舊名（新名 …）」就保留，不要把新名也換掉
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
    head, tail = open(cpath, encoding='utf-8').read().split(MARK, 1)
    old = head.split('\n', 1)[1].split('\n/* 網站整合：蓋掉網站共用樣式 */', 1)[0] if head.startswith('/*') else ''
    if old.strip():   # 只交部分文章時，原有樣式保留，只補上新出現的規則
        have = set(css_blocks(old))
        scoped = old + ''.join(b for b in css_blocks(scoped) if b not in have)
    open(cpath, 'w', encoding='utf-8').write('/* 病蟲害知識圖解文章的樣式（來自 Lai 的文獻圖書館／交稿區，由 _tools/pest_sync.py 產生），只作用在 .pv 裡面 */\n' + scoped + EXTRA + MARK + tail)
    # 首頁卡片的說明文字
    cards = {m.group(1): m.group(2) for m in re.finditer(r'<a class="card [^"]*" href="#([\w-]+)">(.*?)</a>', html, re.S)}
    done = set()
    orders = [int(front(os.path.basename(f)[:-5]).get('order', 0) or 0) for f in glob.glob(f'{ROOT}/_pests/*.html')]
    next_order = max(orders + [0])
    for m in re.finditer(r'<article id="p-([\w-]+)" hidden>(.*?)</article>', html, re.S):
        aid, art = m.group(1), m.group(2)
        if aid in SKIP: print('跳過', aid); continue
        for a_, b_ in PRONOUN_FIX.get(aid, []): art = art.replace(a_, b_)
        if aid == 'root-knot-nematode' and 'pv-body' not in art:
            i = art.find('<h2>蟲體長什麼樣</h2>')
            if i > 0:
                j = art.find('<div class="tw">', i); art = art[:j] + BODY_STRIP + art[j:]
        if aid == 'root-knot-nematode' and '胞囊線蟲（' not in art:
            k = art.find('<tr><td data-h="要分辨的對象">豆科的根瘤菌根瘤')
            if k > 0: art = art[:k] + CYST_ROW + art[k:]
            k = art.find('<li>Liang')
            if k < 0: k = art.find('<li>Meloidogyne') 
            m3 = re.search(r'<li>(?=[M-Z])', art[art.find('<h2>參考文獻'):])
            if m3:
                k = art.find('<h2>參考文獻') + m3.start(); art = art[:k] + CYST_REF + art[k:]
        if aid == 'root-knot-nematode' and '陰門膜紋怎麼看' not in art:
            i = art.find('<h2>怎麼和別的瘤分辨')
            if i > 0:
                a = art.rfind('<figure', 0, i); art = art[:a] + PERINEAL_FIG + art[a:]
            m2 = re.search(r'(<h2>參考文獻</h2>.*?<ul[^>]*>)', art, re.S)
            if m2:
                e_g, kaur = PERINEAL_REFS.rsplit('<li>Kaur', 1)
                rest = art[m2.end():]; j = rest.find('</li>') + 5   # Kaur 排在 Jones 後面
                art = art[:m2.end()] + e_g + rest[:j] + '<li>Kaur' + kaur + rest[j:]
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
        slug, crops, cat, summ = cfg.get(aid, (aid, None, '病害', ''))
        old_fm = front(slug)
        if old_fm.get('order'): order = int(old_fm['order'])   # 已上線的文章維持原本順序
        else: next_order += 1; order = next_order
        title = strip(re.search(r'<h1>(.*?)</h1>', art, re.S).group(1))
        if crops is None: crops = [title[:2]]
        card = cards.get(aid, '')
        summary = strip(re.search(r'<div class="txt">.*?<p>(.*?)</p>', card, re.S).group(1)) if card else ''
        if summ: summary = summ
        if summary and not summary.endswith('。'): summary += '。'
        cover_sub = re.search(r'<div aria-hidden="true"><p>(.*?)</p>', card, re.S)
        cover_sub = cover_sub.group(1) if cover_sub else old_fm.get('cover_sub', '').strip('"')
        pathogens = [strip(x) for x in re.findall(r'<i>(.*?)</i>', re.search(r'<div class="txt">(.*?)</div>', card, re.S).group(1))] if card else [x for x in old_fm.get('pathogen', '').split('、') if x]
        if not summary and old_fm.get('summary'): summary = old_fm['summary']
        imgs = sorted(set(re.findall(r'(?:src|href)="([\w.-]+\.(?:jpg|jpeg|png|webp|svg))"', art) + re.findall(r'url\(([\w.-]+\.(?:jpg|jpeg|png|webp))\)', art)))
        cover = re.search(r'--im:url\(([\w.-]+)\)', art)
        cover = cover.group(1) if cover else (imgs[0] if imgs else '')
        base = f'/assets/pests/{slug}/'
        if os.path.isdir(ROOT + base): shutil.rmtree(ROOT + base)
        os.makedirs(ROOT + base)
        for f in imgs:
            shutil.copy(f'{SRC}/{f}', ROOT + base + f)
            art = art.replace(f'"{f}"', f'"{{{{ \'{base}{f}\' | relative_url }}}}"').replace(f'url({f})', f'url({{{{ \'{base}{f}\' | relative_url }}}})')
        if slug in COVER_OVERRIDE and cover:
            src, newname = COVER_OVERRIDE[slug]
            shutil.copy(f'{ROOT}/{src}', ROOT + base + newname)
            art = art.replace(base + cover, base + newname); cover = newname
        art = art.replace('<a href="#home">回首頁</a>', '<a href="{{ \'/pests/\' | relative_url }}">← 病蟲害知識</a>')
        art = art.replace('class="cards"', 'class="pv-grid"').replace('class="tag"', 'class="pv-tag"')
        art = re.sub(r'<p class="full">.*?</p>', '', art, flags=re.S)
        art = re.sub(r'<a[^>]*href="https://claude\.ai/[^"]*"[^>]*>(.*?)</a>', r'\1', art, flags=re.S)
        art = art.replace('</p></header>', '</p><p class="pv-by">植物診療師 Lai 整理・文獻圖解</p></header>', 1)
        if slug in CARD:
            art = art.replace('<p class="pv-by">', f'<p class="pv-by"><a href="{{{{ \'/pests/{slug}/\' | relative_url }}}}">改看滑動卡片版 →</a></p><p class="pv-by">', 1)
        for i, k in enumerate(KEEP_TAI): art = art.replace(k, f'\x00{i}\x00')
        art = art.replace('台', '臺')
        for i, k in enumerate(KEEP_TAI): art = art.replace(f'\x00{i}\x00', k)
        fm = ('---\nlayout: pest-visual\nsource: library\n'
              + ('published: false\n' if aid in HOLD else '')
              + (f'permalink: /pests/{slug}/full/\ncard_url: /pests/{slug}/\n' if slug in CARD else '') +
              f'order: {order}\n'
              f'title: {title}\ncategory: {cat}\npathogen: {"、".join(pathogens)}\ncrops: [{", ".join(crops)}]\n'
              f'summary: {summary.replace("台", "臺")}\ncover: {base}{cover}\ncover_sub: "{cover_sub}"\n'
              f'description: {title}圖解：{summary.replace("台", "臺")}\n---\n')
        open(f'{ROOT}/_pests/{slug}.html', 'w', encoding='utf-8').write(fm + '<div class="pv">\n<article>' + art + '</article>\n</div>\n')
        done.add(slug); print('更新', slug, title)
    for slug in sorted(cfg_slugs(cfg) - done):
        if os.path.exists(f'{ROOT}/_pests/{slug}.html'): print('這次沒交，維持不動', slug)
    if VERSION:
        open(f'{ROOT}/_data/pest_library.yml', 'w', encoding='utf-8').write(re.sub(r'^version: \S+', f'version: {VERSION}', cfg_txt, count=1, flags=re.M))

if __name__ == '__main__':
    main()
