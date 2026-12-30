// 모든 화면을 열고 17단계 시나리오를 끝까지 돌려 오류와 가로 넘침을 확인한다
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const url = 'file://' + path.join(__dirname, '../index.html'), b = await chromium.launch(), err = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => err.push(`${w} ${e.message}`)); p.on('console', m => m.type() === 'error' && err.push(`${w} ${m.text()}`));
    await p.goto(url); const ids = await p.evaluate(() => { S.user = 'E01'; return Object.keys(VIEWS); });
    for (const id of ids) { const n = err.length; await p.evaluate(r => go(r), id); await p.waitForTimeout(40); const o = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector('#main').scrollWidth - document.querySelector('#main').clientWidth, document.querySelector('#main').textContent.length, /undefined|NaN|\[object/.test(document.querySelector('#main').textContent)]); if (o[0] > 1 || o[1] > 1 && !['vault', 'chat'].includes(id)) err.push(`${w} ${id} 가로 넘침 ${o}`); if (o[2] < 80) err.push(`${w} ${id} 내용 없음`); if (o[3]) err.push(`${w} ${id} 잘못된 값`); if (err.length > n) err.push(`  화면 ${id}`); }
    await p.evaluate(() => ACT.flowstart()); const N = await p.evaluate(() => FLOW.length);
    for (let i = 1; i < N; i++) { await p.waitForTimeout(60); await p.evaluate(() => ACT.fnext()); }
    const end = await p.evaluate(id => ({ step: S.flow.step, cert: S.certs.find(c => c.lot === id)?.st, lot: S.lots.find(l => l.id === id).stage, tasks: S.tasks.filter(t => t.ref === id || t.ref === 'AN-1118-01').map(t => t.st), wait: hoursBetween(by('records', 'AN-1118-01').measuredAt, by('records', 'AN-1118-01').repliedAt).toFixed(1), note: !!by('notes', 'CASE-09') }), 'L-1118-01');
    if (end.step !== N - 1 || end.cert !== '승인' || end.tasks.some(t => t !== '종료') || !end.note) err.push('시나리오 결과 이상 ' + JSON.stringify(end)); console.log(w, ids.length, '화면', JSON.stringify(end)); await p.close();
  }
  await b.close(); if (err.length) { console.log(err.join('\n')); process.exit(1); } console.log('통과');
})();
