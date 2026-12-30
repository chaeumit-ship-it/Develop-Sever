// 옵시디언형 지식 볼트. 모든 업무 데이터를 노트로 바꾸고 양방향 링크, 그래프, 편집, 질문을 제공한다
let VC = { key: null };
function entries() { // 권한에 맞는 노트와 업무 데이터 전체
  const u = me(), key = `${S.rev}|${u.id}`; if (VC.key === key) return VC;
  const E = [], add = (id, title, kind, at, mdText, props = {}, extra = {}) => E.push({ id, title, kind, at, md: mdText, props, ...extra });
  S.notes.filter(n => noteVisible(n, u) && n.st !== 'rejected').forEach(n => add(n.id, n.title, n.kind, n.at, n.md, { 종류: KN[n.kind], 부서: n.dept, 고객사: n.cust, 버전: `v${n.ver}`, 유효기간: n.valid, 승인: n.okBy || '대기' }, { st: n.st, dept: n.dept, note: n, draft: n.st === 'draft' }));
  const lots = S.lots.filter(l => !u.custs || u.custs.includes(l.cust)).slice(-24), ls = new Set(lots.map(l => l.id)), cl = c => seesCust(u, c) ? `[[${c}]]` : '고객사 비공개';
  lots.forEach(l => { const R = S.records.filter(r => r.lot === l.id); add(l.id, l.id, 'lot', l.inAt.slice(0, 10), `## 입고\n${cl(l.cust)}의 ${l.item} ${l.kg} kg. ${l.sec ? `보안품, 등급 ${l.grade}, 봉인 ${l.seal}` : '일반 원료'}.\n## 사용 이력\n${S.usage.filter(x => x.lot === l.id).map(x => `- ${x.at} ${x.qty} kg, [[${x.who}]], ${x.to}`).join('\n') || '아직 투입하지 않았다.'}\n## 분석 기록\n${R.map(r => `- [[${r.id}]] ${r.status}`).join('\n') || '의뢰된 분석이 없다.'}${seesCust(u, l.cust) ? `\n## 처리조건\n[[${S.conds.find(c => c.cust === l.cust && c.item === l.item).id}]]` : ''}`, { 종류: '입고 LOT', 단계: l.done ? '완료' : STAGES[l.stage], 원장: 'MES (읽기 전용)' }, { to: ['lot', l.id] }); });
  S.records.filter(r => ls.has(r.lot)).forEach(r => { const f = verify(r); add(r.id, r.id, 'rec', r.measuredAt.slice(0, 10), `## 분석값\n| 원소 | 대장 값 g/kg | 희석 배수 |\n|---|---|---|\n${r.rows.map(x => `| ${x.el} | ${x.led ?? '-'} | ${x.dil} |`).join('\n')}\n## 연결\n입고 [[${r.lot}]], 분석 [[${r.by}]]${r.parent ? `, 앞 차수 [[${r.parent}]]` : ''}\n## 검증\n${f.length ? f.map(x => `- ${x.type}, ${x.el}. ${x.msg}. [[${x.basis}]]`).join('\n') : '기록 오류, 규격 위반, 통계 편차가 없다.'}`, { 종류: '분석 기록', 상태: r.status, 차수: `${r.rev}차`, 원장: 'MES (읽기 전용)' }, { to: ['verify', r.id] }); });
  S.certs.filter(c => ls.has(c.lot)).forEach(c => add(c.id, c.id, 'cert', c.at.slice(0, 10), `## 성적서\n[[${c.rec}]] 값으로 작성. 입고 [[${c.lot}]].\n## 검토\n${c.memo}\n작성 [[SOP-LAB-06]] 기준${c.okBy ? `, 승인 [[${c.okBy}]]` : ''}`, { 종류: '분석 성적서', 상태: c.st }, { to: ['certs', c.id], draft: c.st === '승인 대기' }));
  S.tasks.forEach(t => add(t.id, t.id, 'task', t.at.slice(0, 10), `## 할 일\n${t.title}\n## 담당과 기한\n[[${t.who}]], ${t.due}\n## 대상\n[[${t.ref}]]\n## 이력\n${t.log.map(l => `- ${l.at} ${l.t}`).join('\n')}`, { 종류: `${t.type} 업무`, 상태: t.st, 등록: t.from }, { to: ['tasks', t.id] }));
  if (seesCust(u, CUSTS[0]) || u.custs) CUSTS.filter(c => seesCust(u, c)).forEach(c => add(c, c, 'cust', '2027-06-01', `## 처리조건\n${S.conds.filter(x => x.cust === c).map(x => `- [[${x.id}]]`).join('\n')}\n## 최근 입고\n${lots.filter(l => l.cust === c).slice(-5).map(l => `- [[${l.id}]] ${l.item} ${l.kg} kg`).join('\n') || '최근 입고가 없다.'}`, { 종류: '고객사' }));
  S.emps.forEach(e => { const a = isAbsent(e.name); add(e.name, e.name, 'person', '2027-06-01', `## 담당\n${e.dept} ${e.job}. ${e.duty}.\n## 부서 Agent\n[[${deptAgent(e.dept).id}]]${a ? `\n## 부재\n${a.type}, ${a.to}까지. 대리 담당자 [[${a.deputy}]]` : ''}`, { 종류: '직원', 부서: e.dept }); });
  S.agents.forEach(a => add(a.id, a.name, 'agent', '2027-07-01', `## 하는 일\n${a.duty}\n## 허용 도구\n${a.tools.map(t => `- \`${t}\` ${TOOLS[t].d}`).join('\n')}${a.kind === 'skill' ? `\n## 따르는 표준\n${({ 'AG-01': ['SOP-SEC-01', 'SOP-SEC-02'], 'AG-02': ['SOP-LAB-03', 'SOP-LAB-04'], 'AG-03': ['SOP-LAB-05'], 'AG-04': ['SOP-PRD-02'], 'AG-05': ['SOP-OPS-01'], 'AG-06': ['SOP-LAB-06', 'SOP-SEC-03'] }[a.id] || []).map(x => `- [[${x}]]`).join('\n')}` : ''}${a.kind === 'dept' ? `\n## 부서 지식\n${S.notes.filter(n => n.kind === 'sop' && n.dept === a.dept).map(n => `- [[${n.id}]]`).join('\n')}` : ''}`, { 종류: a.kind === 'dept' ? '부서 Agent' : 'Skill Agent', 자율성: `${a.lv}단계까지` }, { to: ['agents', a.id] }));
  const map = new Map(E.map(e => [e.id, e])); E.forEach(e => e.out = [...new Set([...e.md.matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]).filter(i => map.has(i) && i !== e.id))]);
  E.forEach(e => e.back = []); E.forEach(e => e.out.forEach(i => map.get(i).back.push(e.id)));
  return VC = { key, E, map };
}
const KN = { sop: '표준서', card: '지식카드', case: '조치 사례', meeting: '회의 결정', cond: '처리조건', memo: '내 메모' };
const resolveNote = id => entries().map.get(id);
const noteName = e => e.id === e.title || !KN[e.kind] ? (e.kind === 'agent' ? e.title : e.id) : e.title;
function graphData(local, depth = 1) {
  const { E, map } = entries(); let keep = null;
  if (local) { keep = new Set([local]); for (let d = 0; d < depth; d++) [...keep].forEach(i => { const e = map.get(i); e && [...e.out, ...e.back].slice(0, 22).forEach(x => keep.add(x)); }); }
  const N = E.filter(e => !keep || keep.has(e.id)), ids = new Set(N.map(n => n.id)), seen = new Set(), edges = [];
  N.forEach(n => n.out.forEach(o => { const k = [n.id, o].sort().join('~'); if (ids.has(o) && !seen.has(k)) { seen.add(k); edges.push([n.id, o]); } }));
  return { nodes: N.map(n => ({ id: n.id, label: noteName(n), kind: n.kind, at: n.at, draft: n.draft })), edges };
}
function openNote(id) { if (!resolveNote(id)) return toast('권한이 없거나 볼트에 없는 노트입니다.'); if (!U.vtabs.includes(id)) U.vtabs.push(id); if (U.vtabs.length > 9) U.vtabs.splice(1, 1); U.vcur = id; U.vmode = 'read'; U.recent = [id, ...U.recent.filter(x => x !== id)].slice(0, 8); U.vside = null; go('vault'); }
ACT.open = d => { U.drawer = null; paintDrawer(); $('#pop')?.remove(); openNote(d.id); };
let G = null;

VIEWS.vault = () => {
  const { E, map } = entries(), q = (U.q.vault || '').trim(), cur = U.vcur !== '@graph' && map.get(U.vcur);
  if (U.vcur !== '@graph' && !cur) U.vcur = '@graph';
  const hit = e => !q || (e.id + noteName(e) + (KN[e.kind] ? e.md : '')).toLowerCase().includes(q.toLowerCase());
  const folder = (name, list, open) => { const l = list.filter(hit); return l.length ? H`<details ${raw(open || q ? 'open' : '')} data-keep="v-${name}"><summary>${name} <span>${l.length}</span></summary>${l.map(e => H`<button type="button" class="n ${U.vcur === e.id ? 'on' : ''}" data-a="open" data-id="${e.id}"><i class="dot ${e.draft ? 'hot' : ''}" style="background:${KIND[kindGroup(e.kind)].c}"></i><span>${noteName(e)}</span></button>`)}</details>` : ''; };
  const K = k => E.filter(e => e.kind === k), tags = {}; S.notes.forEach(n => resolveNote(n.id) && n.tags.forEach(t => tags[t] = (tags[t] || 0) + 1));
  return H`<div class="vault ${U.vside || ''}">
  <nav class="vtree" aria-label="노트 목록"><div class="in"><input id="q-vault" data-i="vq" value="${q}" placeholder="제목과 본문에서 찾기" aria-label="노트 찾기"><div class="row">${btn('새 메모', 'newnote', { k: 'memo' }, 'sm')}${btn('새 지식카드', 'newnote', { k: 'card' }, 'sm')}</div></div>
  <div class="sc" data-scroll="vtree">${folder('내 메모', K('memo'), 1)}${folder('지식카드', K('card'), 1)}${folder('표준서', K('sop'))}${folder('처리조건', K('cond'))}${folder('조치 사례', K('case'))}${folder('회의 결정', K('meeting'))}${folder('입고 LOT', K('lot').reverse())}${folder('분석 기록', K('rec').reverse())}${folder('성적서', K('cert').reverse())}${folder('업무', K('task'))}${folder('고객사', K('cust'))}${folder('사람', K('person'))}${folder('Agent', K('agent'))}
  ${!q && H`<div style="padding:12px 8px"><h3 style="margin-bottom:6px">태그</h3><div class="chips lite">${Object.entries(tags).map(([t, n]) => H`<button type="button" data-a="vtag" data-t="${t}">#${t} ${n}</button>`)}</div></div>`}</div></nav>
  <section class="vmid"><div class="vtabs" role="tablist"><button class="ic h-tree" data-a="vside" data-v="l" aria-label="노트 목록 열기">${icon('menu')}</button>${U.vtabs.filter(i => i === '@graph' || map.has(i)).map(i => H`<div class="${i === U.vcur ? 'on' : ''}"><button role="tab" aria-selected="${i === U.vcur ? 'true' : 'false'}" data-a="vtab" data-id="${i}">${i === '@graph' ? '전체 그래프' : noteName(map.get(i))}</button>${i !== '@graph' && H`<button class="x" data-a="vclose" data-id="${i}" aria-label="탭 닫기">×</button>`}</div>`)}</div>
  <div class="vbody" data-scroll="vb-${U.vcur}">${!cur ? graphStage() : U.vmode === 'edit' && cur.note ? editor(cur) : reader(cur)}</div></section>
  <aside class="vright" data-scroll="vr">${sidePane(cur)}</aside></div>`;
};
const graphStage = () => { const d = U.gt ?? 100; return H`<div class="stage"><canvas id="gmain" aria-label="지식 그래프. 노트를 누르면 열립니다"></canvas><div class="tl">${Object.entries(KIND).map(([k, v]) => H`<button type="button" aria-pressed="${G?.hide.has(k) ? 'false' : 'true'}" data-a="ghide" data-k="${k}"><i style="background:${v.c}"></i>${v.n}</button>`)}<button type="button" data-a="gfit">화면에 맞춤</button></div><div class="bt"><div class="time"><button class="btn sm dark" data-a="gplay">${U.gplay ? '멈춤' : '쌓이는 과정 보기'}</button><input id="gtime" type="range" min="0" max="100" value="${d}" data-i="gtime" aria-label="날짜"><span id="gdate" class="nw">${gdate(d)}</span></div>${askBar('vault')}</div></div>`; };
const gdate = p => { const a = toDate('2027-01-20'), b = toDate(S.now); return fmtDate(new Date(+a + (b - a) * p / 100)).slice(0, 10); };
const askBar = (k, ph) => H`<form class="ask" data-s="ask" data-k="${k}"><input id="ask-${k}" name="q" autocomplete="off" placeholder="${ph || '회사 지식에 물어보기. 예) 검출한계 미만 값은 어떻게 적나요?'}" aria-label="질문"><button class="btn">묻기</button></form>`;
function reader(e) {
  const n = e.note, ap = n && S.approvals.find(a => a.ref === e.id && a.st === '대기');
  return H`<article class="vnote"><div class="row sb" style="margin-bottom:8px"><span class="row">${KN[e.kind] && H`<span class="mono mute">${e.id}</span>`}${n && n.kind !== 'memo' && tag(n.st)}${n?.pend && tag('수정안 승인 대기', 'melt')}</span><span class="row">${e.to && btn('업무 화면으로', 'go', { to: e.to[0], id: e.to[1] }, 'sm')}${n && btn('편집', 'vedit', {}, 'sm')}<button class="btn sm h-right" data-a="vside" data-v="r">연결 보기</button></span></div><h1>${e.kind === 'agent' ? e.title : e.title}</h1>
  <dl class="props">${Object.entries(e.props).filter(([, v]) => v).map(([k, v]) => H`<dt>${k}</dt><dd>${k === '승인' && resolveNote(v) ? wl(v) : k === '고객사' ? wl(v) : v}</dd>`)}</dl>
  ${n?.pend && aiBox('승인 전 수정안. 검색에는 지금 버전이 쓰입니다', md(n.pend.md))}
  ${n?.st === 'draft' ? aiBox(`AI 초안. 승인 전이라 답변 근거로 쓰지 않습니다`, H`<div class="md">${md(e.md)}</div>${ap && H`<div class="row" style="margin-top:14px">${btn('승인', 'decide', { id: ap.id, ok: 1 }, 'p sm')}${btn('반려', 'decide', { id: ap.id, ok: '' }, 'sm bad')}</div>`}`) : H`<div class="md">${md(e.md)}</div>`}
  </article>`;
}
function editor(e) { const t = U.draft ?? e.note.md; return H`<div class="edit"><div style="position:relative;height:100%"><textarea id="ved" data-i="ved" aria-label="노트 본문" spellcheck="false">${t}</textarea><div id="acbox"></div><div style="position:absolute;right:14px;bottom:14px" class="row">${btn('취소', 'vcancel', {}, 'sm')}${btn(e.kind === 'memo' ? '저장' : '저장하고 승인 요청', 'vsave', {}, 'sm p')}</div></div><div class="md" id="vprev">${md(t)}</div></div>`; }
function sidePane(cur) {
  const A = U.answer?.vault; if (!cur) return H`${A ? answerBox(A) : H`<div class="col sm"><h2>그래프 읽는 법</h2><p class="mute s">점 하나가 노트 하나입니다. 표준서와 지식카드뿐 아니라 입고 LOT, 분석 기록, 성적서, 업무, 사람도 노트로 연결됩니다. 아래에서 질문하면 Qwen이 근거로 쓴 노트에 불이 들어옵니다.</p>
    <p class="mute s"><i class="dot hot" style="display:inline-block;margin-right:6px"></i>쇳물색 테두리는 아직 승인되지 않은 AI 초안입니다.</p></div>`}
    <div><h2 style="margin-bottom:6px">많이 연결된 노트</h2><ul class="list">${[...entries().E].filter(e => KN[e.kind]).sort((a, b) => b.back.length - a.back.length).slice(0, 7).map(e => H`<li><span class="gx">${wl(e.id)}</span><span class="note nw">${e.back.length}개 연결</span></li>`)}</ul></div>
    <div><h2 style="margin-bottom:6px">확인할 지식</h2><ul class="list">${S.notes.filter(n => resolveNote(n.id) && (n.st !== 'approved' || n.valid < '2027-12-20')).map(n => H`<li><span class="gx">${wl(n.id)}</span>${tag(n.st === 'approved' ? '만료 임박' : n.st, n.st === 'approved' ? 'warn' : '')}</li>`)}</ul></div>`;
  const back = cur.back.map(i => resolveNote(i)), nm = noteName(cur), un = nm.length > 2 ? entries().E.filter(e => e.id !== cur.id && !e.out.includes(cur.id) && (e.md.includes(nm))).slice(0, 5) : [];
  return H`${A && answerBox(A)}<div><h2 style="margin-bottom:6px">주변 연결</h2><div class="mini stage" style="position:relative"><canvas id="gmini" aria-label="이 노트 주변 그래프"></canvas></div></div>
  <div><h2>이 노트를 가리키는 노트 ${back.length}</h2><ul class="list">${back.slice(0, 14).map(b => { const l = b.md.split('\n').find(x => x.includes(`[[${cur.id}]]`)) || ''; return H`<li><i class="dot" style="background:${KIND[kindGroup(b.kind)].c};margin-top:8px"></i><span class="gx">${wl(b.id)}<br><span class="note">${l.replace(/[#*|]|\[\[|\]\]|^- (\[.\])?/g, '').slice(0, 58)}</span></span></li>`; })}${!back.length && H`<li class="note">아직 없습니다. 다른 노트에서 [[${cur.id}]]로 연결하세요.</li>`}</ul></div>
  <div><h2>나가는 연결 ${cur.out.length}</h2><div class="row" style="margin-top:6px;gap:4px 12px">${cur.out.slice(0, 16).map(i => wl(i))}</div></div>${un.length > 0 && H`<div><h2>연결되지 않은 언급</h2><div class="row" style="margin-top:6px;gap:4px 12px">${un.map(e => wl(e.id))}</div></div>`}
  <div>${askBar('vault', '이 볼트에 물어보기')}</div>`;
}
const answerBox = A => H`<div class="ai"><div class="lab">AI 회신 <span class="mute" style="font-weight:500">${A.by}</span></div><p style="font-weight:640;margin-bottom:8px">${A.q}</p><div class="md" id="ans">${A.done ? md(A.text) : ''}</div>${A.done && H`<div class="note" style="margin-top:10px">근거 ${A.src.length}건, ${(A.run.ms / 1000).toFixed(1)}초. <a href="#studio" data-a="go" data-to="studio" data-id="${A.run.id}">실행 과정 보기</a></div>`}</div>`;
MOUNT.vault = () => {
  G = null; const c = $('#gmain'), A = U.answer?.vault;
  if (c) { G = new Graph(c, { pad: { l: 20, r: 20, t: 56, b: 120 } }); if (U.ghide) U.ghide.forEach(k => G.hide.add(k)); if ((U.gt ?? 100) < 100) G.until = gdate(U.gt); if (A) G.light(A.src); }
  const m = $('#gmini'); if (m) new Graph(m, { local: U.vcur, depth: 1, cur: U.vcur, noWheel: true });
  if (A && !A.done) reveal($('#ans'), A.text, cut => { A.done = true; if (!cut && U.route === 'vault') paintSide(); });
};
const paintSide = () => { const s = $('.vright'); if (!s) return; s.innerHTML = sidePane(U.vcur !== '@graph' && resolveNote(U.vcur)).s; const m = $('#gmini'); if (m) new Graph(m, { local: U.vcur, depth: 1, cur: U.vcur, noWheel: true }); };
function askVault(q) { const t = deptAgent(me().dept).id, r = runAgent(q, me(), t); touch(false); U.answer = { ...U.answer, vault: { q, text: r.answer, src: r.src, run: r.run, by: `${agName(t)}, Qwen4 로컬`, done: false } }; if (innerWidth < 1181) U.vside = 'r'; render(); }

Object.assign(ACT, {
  vtab: d => { U.vcur = d.id; U.vmode = 'read'; U.draft = null; render(); }, vclose: d => { U.vtabs = U.vtabs.filter(x => x !== d.id); if (U.vcur === d.id) U.vcur = U.vtabs.at(-1); render(); },
  vside: d => { U.vside = U.vside === d.v ? null : d.v; render(); }, vedit: () => { U.vmode = 'edit'; U.draft = null; render(); $('#ved').focus(); }, vcancel: () => { U.vmode = 'read'; U.draft = null; render(); },
  vtag: d => { U.q.vault = d.t; render(); },
  vsave: () => { const n = by('notes', U.vcur), t = $('#ved').value; if (n.kind === 'memo' || n.st === 'draft') n.md = t; else { n.pend = { md: t, by: me().name, at: S.now }; requestApproval({ kind: 'card', ref: n.id, title: `수정안 ${n.title}`, to: S.depts.find(d => d.id === n.dept).lead, from: me().name }); } n.tags = [...new Set([...n.tags, ...[...t.matchAll(/(?:^|\s)#([가-힣\w]+)/g)].map(m => m[1])])]; U.vmode = 'read'; U.draft = null; touch(); toast(n.pend ? '수정안을 승인 요청으로 보냈습니다.' : '저장했습니다.'); },
  newnote: d => { const m = d.k === 'memo', n = S.seq++, id = m ? `MEMO-${pad(S.notes.filter(x => x.kind === 'memo').length + 1)}` : `KC-${String(S.notes.filter(x => x.kind === 'card').length + 1).padStart(3, '0')}`; S.notes.push({ id, title: m ? `새 메모 ${n}` : `새 지식카드 ${n}`, kind: d.k, dept: me().dept, owner: m ? me().id : undefined, ver: '1', at: S.now.slice(0, 10), valid: '2028-12-31', st: m ? 'approved' : 'draft', by: me().name, tags: [m ? '메모' : '지식카드'], md: m ? '여기에 적으세요. [[ 를 입력하면 연결할 노트를 고를 수 있습니다.' : '## 적용 조건\n\n## 확인 항목\n- \n## 후속 업무\n\n## 근거\n' }); if (!m) requestApproval({ kind: 'card', ref: id, title: `지식카드 새 지식카드 ${n}`, to: S.depts.find(x => x.id === me().dept).lead, from: me().name }); S.rev++; U.vtabs.push(id); U.vcur = id; U.vmode = 'edit'; U.draft = null; touch(); $('#ved')?.focus(); },
  ghide: (d, el) => { U.ghide ||= new Set(); U.ghide.has(d.k) ? U.ghide.delete(d.k) : U.ghide.add(d.k); G.hide = new Set(U.ghide); el.setAttribute('aria-pressed', !U.ghide.has(d.k)); G.kick(); }, gfit: () => { G.fit(); G.kick(); },
  gplay: () => { if (U.gplay) { clearInterval(U.gplay); U.gplay = null; } else { U.gt = 0; U.gplay = setInterval(() => { U.gt = Math.min(100, U.gt + 1); if (!$('#gtime') || U.gt >= 100) { clearInterval(U.gplay); U.gplay = null; } if (!$('#gtime')) return; $('#gtime').value = U.gt; $('#gdate').textContent = gdate(U.gt); G.until = U.gt >= 100 ? null : gdate(U.gt); G.kick(); if (!U.gplay) $('[data-a=gplay]').textContent = '쌓이는 과정 보기'; }, 90); } $('[data-a=gplay]').textContent = U.gplay ? '멈춤' : '쌓이는 과정 보기'; },
  acpick: d => { const t = $('#ved'), p = t.selectionStart, a = t.value.slice(0, p).lastIndexOf('[['); t.setRangeText(`[[${d.id}]]`, a, p, 'end'); $('#acbox').innerHTML = ''; INP.ved(t); t.focus(); }
});
Object.assign(INP, {
  vq: el => { U.q.vault = el.value; render(); }, gtime: el => { U.gt = +el.value; $('#gdate').textContent = gdate(U.gt); G.until = U.gt >= 100 ? null : gdate(U.gt); G.kick(); },
  ved: el => { U.draft = el.value; $('#vprev').innerHTML = md(el.value).s; const b = el.value.slice(0, el.selectionStart), i = b.lastIndexOf('[['), f = i >= 0 && !b.slice(i).includes(']]') && !b.slice(i).includes('\n') ? b.slice(i + 2) : null; $('#acbox').innerHTML = f == null ? '' : H`<div class="ac">${entries().E.filter(e => (e.id + noteName(e)).includes(f)).slice(0, 7).map(e => H`<button type="button" data-a="acpick" data-id="${e.id}">${noteName(e)} <span class="note">${KN[e.kind] || e.props.종류}</span></button>`)}</div>`.s; }
});
