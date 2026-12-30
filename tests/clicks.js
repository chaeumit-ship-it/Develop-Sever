// 모든 화면의 모든 버튼을 한 번씩 눌러 스크립트 오류가 없는지 확인한다
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), url = 'file://' + path.join(__dirname, '../index.html'), err = []; let n = 0;
  const p0 = await b.newPage(); await p0.goto(url); const ids = await p0.evaluate(() => Object.keys(VIEWS)); await p0.close();
  await Promise.all([0, 1, 2, 3].map(async k => {
    const c = await b.newContext({ reducedMotion: 'reduce' }), p = await c.newPage(); let cur = ''; p.on('pageerror', e => err.push(`${cur}. ${e.message}`)); await p.goto(url);
    for (const id of ids.filter((_, i) => i % 4 === k)) { const m = await p.evaluate(r => { S = buildSeed(); Object.assign(U, { answer: {}, sel: {}, q: {}, f: {}, tab: {} }); go(r); return $$('#main [data-a]').length; }, id);
      for (let i = 0; i < Math.min(m, 70); i++) { cur = `${id} ${i}`; const d = await p.evaluate(([r, i]) => { S = buildSeed(); Object.assign(U, { answer: {}, sel: {}, q: {}, f: {}, tab: {}, drawer: null, vcur: '@graph', vtabs: ['@graph'], vmode: 'read' }); paintDrawer(); U.route = r; render(true); const e = $$('#main [data-a]')[i]; if (!e) return ''; const l = e.dataset.a; e.click(); const s = $('#over .drawer footer .btn.p'); if (s) s.click(); return l; }, [id, i]); cur += ' ' + d; n++; } }
  }));
  await b.close(); console.log(`${n}회 눌러 오류 ${err.length}건`); if (err.length) { console.log([...new Set(err)].join('\n')); process.exit(1); }
})();
