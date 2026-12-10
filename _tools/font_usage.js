// 由 make_fonts.py 呼叫：用瀏覽器打開每一頁，記下每種字型（字族＋粗細）實際顯示了哪些字。
// 用法：node _tools/font_usage.js http://localhost:8001 頁面清單.txt 輸出.json
const { chromium } = require('playwright'); const fs = require('fs');
const [base, list, out] = process.argv.slice(2);
const pages = fs.readFileSync(list, 'utf8').trim().split('\n');
(async () => {
  const b = await chromium.launch(); const use = {};
  for (const w of [1280, 390]) {
    const pg = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const p of pages) {
      await pg.goto(base + p + (p === '/' ? '?cover' : ''), { waitUntil: 'load' });
      await pg.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
      await pg.waitForTimeout(300);
      const r = await pg.evaluate(() => {
        const o = {};
        const add = (el, t, ps) => { const cs = getComputedStyle(el, ps); const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(); const k = fam + '|' + cs.fontWeight + '|' + (cs.fontStyle === 'italic' ? 'i' : 'n'); o[k] = (o[k] || '') + t; };
        const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { const el = n.parentElement; if (!n.textContent.trim() || !el || ['SCRIPT', 'STYLE'].includes(el.tagName)) continue; add(el, n.textContent); }
        for (const el of document.querySelectorAll('*')) for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps).content; if (c && c !== 'none' && c !== 'normal') add(el, c, ps); }
        for (const el of document.querySelectorAll('input,button,textarea,option')) add(el, (el.value || '') + (el.placeholder || ''));
        return o;
      });
      for (const k in r) { use[k] = use[k] || new Set(); for (const c of r[k]) use[k].add(c); }
    }
    await pg.close();
  }
  const o = {}; for (const k in use) o[k] = [...use[k]].sort().join('');
  fs.writeFileSync(out, JSON.stringify(o)); await b.close();
})();
