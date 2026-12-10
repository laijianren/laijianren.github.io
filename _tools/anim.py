#!/usr/bin/env python3
"""週報插圖動畫：把動態 WebP 轉成 MP4 小影片（同樣畫質，檔案約只有 1/4）。

網站上用 <video autoplay muted loop> 播放，看起來和動圖一模一樣；
沒有開動畫（或系統設定「減少動態效果」）時顯示同名的 .jpg 靜態圖。

一次性轉換（已做過）：python3 -I _tools/anim.py
weekly_sync.py、atlas_sync.py 會 import 這裡的 save_mp4()。
需要 ffmpeg（含 libx264）。
"""
import glob, json, os, re, subprocess, sys
from PIL import Image, ImageSequence


def save_mp4(frames, durs, dst):
    """frames：同尺寸的 PIL 影像串列；durs：每格毫秒數。"""
    w, h = frames[0].size
    fps = 1000 * len(frames) / max(1, sum(durs[:len(frames)]))
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}',
                          '-r', f'{fps:.4f}', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '26',
                          '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
    for f in frames:
        p.stdin.write(f.convert('RGB').tobytes())
    p.stdin.close()
    if p.wait():
        raise RuntimeError('ffmpeg 轉檔失敗：' + dst)


def webp_to_mp4(src, dst):
    im = Image.open(src); fr, durs = [], []
    for f in ImageSequence.Iterator(im):
        fr.append(f.convert('RGB')); durs.append(f.info.get('duration') or 80)
    save_mp4(fr, durs, dst)


def main():
    done = {}
    for src in sorted(glob.glob('assets/weekly/*/*.webp')):
        if getattr(Image.open(src), 'n_frames', 1) < 2:
            continue
        dst = src[:-5] + '.mp4'
        if not os.path.exists(dst):
            webp_to_mp4(src, dst)
        print(src, os.path.getsize(src) // 1024, '→', os.path.getsize(dst) // 1024, 'KB')
        done['/' + src] = '/' + dst
        os.remove(src)
    for data in ['_data/weekly_issues.yml', '_data/atlas.json']:
        s = open(data, encoding='utf-8').read()
        s = re.sub(r'/assets/weekly/[\w-]+/\w+\.webp', lambda m: done.get(m.group(0), m.group(0)), s)
        open(data, 'w', encoding='utf-8').write(s)


if __name__ == '__main__':
    main()
