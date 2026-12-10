#!/usr/bin/env python3
"""把「病蟲害互動圖鑑」頁面整理成網站資料。

用法：python3 -I _tools/atlas_sync.py <圖鑑 index.html> [<圖鑑 img 資料夾>]
產生：_data/atlas.json（每張插圖的標示、找找看、小測驗）。
插圖沿用週報的 assets/weekly/<日期>/NN.mp4（動畫）或 NN.webp；週報沒有的，若給了圖鑑 img 資料夾，
就從圖鑑的連續格圖（sprite sheet）轉成 mp4 小影片與靜態圖。
"""
import json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from anim import save_mp4  # noqa: E402

SRC = sys.argv[1]
IMG = sys.argv[2] if len(sys.argv) > 2 else None
OUT = 'assets/weekly'


def tw(x):
    if isinstance(x, str):
        return x.replace('台', '臺')
    if isinstance(x, list):
        return [tw(v) for v in x]
    if isinstance(x, dict):
        return {k: tw(v) for k, v in x.items()}
    return x


def from_sheet(src, S, dst, still):
    im = Image.open(src).convert('RGB')
    fw, fh, cols, n = S['fw'], S['fh'], S['cols'], S['n']
    fr = [im.crop(((i % cols) * fw, (i // cols) * fh, (i % cols + 1) * fw, (i // cols + 1) * fh)).resize((640, 320), Image.LANCZOS) for i in range(n)]
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    save_mp4(fr, [round(1000 / S['fps'])] * n, dst)
    fr[n // 2].save(still, quality=80)


s = open(SRC, encoding='utf-8').read()
spec = json.loads(re.search(r'const SPEC = (\{.*?\});\n', s).group(1))
issues = json.loads(re.search(r'const ISSUES = (\[.*?\]);\n', s).group(1))
items, out_issues = {}, []
for iss in issues:
    keys = []
    for k in iss['keys']:
        S = spec[k]
        date, no = k[:10], k[11:]
        dst, still = f'{OUT}/{date}/{no}.mp4', f'{OUT}/{date}/{no}.jpg'
        if not os.path.exists(dst) and os.path.exists(dst[:-4] + '.webp'):  # 週報的靜態插圖
            dst = dst[:-4] + '.webp'
        if not os.path.exists(dst) and IMG and os.path.exists(os.path.join(IMG, date, f'{no}.webp')):
            from_sheet(os.path.join(IMG, date, f'{no}.webp'), S, dst, still)
        if not os.path.exists(dst):
            print('沒有插圖，略過', k); continue
        it = {f: S.get(f, '') for f in ('name', 'sci', 'intro', 'title', 'spots', 'find', 'quiz')}
        it['img'] = '/' + dst
        if os.path.exists(still):
            it['still'] = '/' + still
        items[k] = tw(it); keys.append(k)
    if keys:
        num, rng = [x.strip() for x in iss['label'].split('｜')]
        out_issues.append({'id': 'i' + iss['date'], 'issue': num, 'range': rng, 'keys': keys})
json.dump({'issues': out_issues, 'items': items}, open('_data/atlas.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out_issues), '期', len(items), '張')
