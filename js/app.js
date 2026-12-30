// 앱의 골격. 주소 이동, 메뉴, 명령 창, 사용자 전환, 이벤트 연결, 시작
const FEAT = MODULES.flatMap(m => m.f.map(f => ({ id: f[0], n: f[1], m: m.m, g: m.g })));
const EXTRA = { vault: '지식 볼트', studio: 'Agent 스튜디오', llm: '로컬 LLM', featuremap: '기능 지도' };
const FULL = new Set(['vault', 'chat']);
const canSee = r => { const f = FEAT.find(x => x.id === r); return !f || r === 'home' || !!S.menuPerms[me().role]?.[f.m]; };

function go(r, id) {
  if (id) { if (r === 'studio') U.tab.studio = 'trace'; U.sel[r] = id; if (r === 'chat' && !by('agents', id)) U.sel[r] = null; }
  const same = U.route === r; U.route = r; $('#app').classList.remove('open'); if (location.hash !== '#' + r) history.pushState(null, '', '#' + r); U.cool = null; render(!same);
}
function touch(paint = true) { S.rev++; save(); if (paint) render(); }
function paintNav() {
  const cnt = { approvals: myApprovals().length, tasks: openTasks().filter(t => t.who === me().name).length, verify: S.records.filter(r => r.status === '검토 필요').length };
  const link = (r, n) => H`<a href="#${r}" data-a="go" data-to="${r}" ${raw(U.route === r && r !== 'home' ? 'aria-current="page"' : '')}>${n}${cnt[r] > 0 && H`<span class="cnt">${cnt[r]}</span>`}</a>`;
  const grp = g => MODULES.filter(m => m.g === g && S.menuPerms[me().role][m.m]).map(m => H`<details ${raw(m.f.some(f => f[0] === U.route && f[0] !== 'home') || U.open?.has(m.m) ? 'open' : '')} data-m="${m.m}"><summary>${m.m}</summary>${m.f.map(f => link(f[0], f[1]))}</details>`);
  const top = $('#nav').scrollTop; $('#nav').innerHTML = H`<div class="main"><a href="#home" data-a="go" data-to="home" ${raw(U.route === 'home' ? 'aria-current="page"' : '')}>${icon('home')}업무포털</a><a href="#vault" data-a="go" data-to="vault" ${raw(U.route === 'vault' ? 'aria-current="page"' : '')}>${icon('vault')}지식 볼트</a><a href="#studio" data-a="go" data-to="studio" ${raw(U.route === 'studio' ? 'aria-current="page"' : '')}>${icon('agent')}Agent 스튜디오</a><a href="#llm" data-a="go" data-to="llm" ${raw(U.route === 'llm' ? 'aria-current="page"' : '')}>${icon('chip')}로컬 LLM</a></div><div class="grp">Agent Hub</div>${grp('Agent Hub')}<div class="grp">HRMS</div>${grp('HRMS')}<div class="grp">안내</div>${link('featuremap', '기능 지도 43')}<a href="#home" data-a="reset">처음 상태로 되돌리기</a>`.s; $('#nav').scrollTop = top;
}
function paintTop() {
  const f = FEAT.find(x => x.id === U.route), u = me(), n = myApprovals().length + openTasks().filter(t => t.who === u.name && late(t)).length;
  $('#top').innerHTML = H`<button class="ic" id="menu" data-a="menu" aria-label="메뉴">${icon('menu')}</button><div class="crumb">${f ? `${f.g === 'HRMS' ? 'HRMS' : 'Agent Hub'} / ${f.m} / ` : ''}<b>${f?.n || EXTRA[U.route]}</b></div><span class="sp"></span>${!S.flow.on && btn(H`${icon('play', 15)}<span class="h9">데이터 흘려보기</span>`, 'flowstart', {}, 'sm')}<button class="find" data-a="palette" aria-label="찾기와 이동">${icon('find', 16)}<span>노트, 화면, 질문 찾기</span><kbd>Ctrl K</kbd></button><button class="ic" data-a="alerts" aria-label="알림 ${n}건">${icon('bell')}${n > 0 && H`<i>${n}</i>`}</button><button class="who" data-a="who" aria-haspopup="dialog" aria-label="사용자 바꾸기, 지금 ${u.name}"><b class="av">${u.name[0]}</b><span><b>${u.name}</b><br><small class="mute">${u.job}</small></span></button>`.s;
}
function render(fresh) {
  if (!VIEWS[U.route]) U.route = 'home';
  const m = $('#main'), sc = fresh ? {} : Object.fromEntries($$('[data-scroll]').map(e => [e.dataset.scroll, e.scrollTop])), op = fresh ? {} : Object.fromEntries($$('details[data-keep]').map(e => [e.dataset.keep, e.open])), top = fresh ? 0 : m.scrollTop, ae = document.activeElement, id = m.contains(ae) && ae.id, se = id && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  const html = canSee(U.route) ? VIEWS[U.route]() : H`<div class="page"><div class="panel empty"><h2>${me().name} 님에게 열리지 않은 메뉴입니다</h2><p>메뉴 권한은 시스템관리의 메뉴 권한 관리에서 바꿉니다.</p><div class="row" style="justify-content:center;margin-top:14px">${btn('공장장으로 보기', 'setuser', { id: 'E01' }, 'p')}</div></div></div>`;
  m.innerHTML = josa(html.s); m.style.overflow = FULL.has(U.route) ? 'hidden' : 'auto'; m.scrollTop = top; m.dataset.route = U.route;
  $$('details[data-keep]').forEach(e => { if (op[e.dataset.keep] != null && !U.q.vault) e.open = op[e.dataset.keep]; }); $$('[data-scroll]').forEach(e => { if (sc[e.dataset.scroll]) e.scrollTop = sc[e.dataset.scroll]; });
  $$('.cht').forEach(e => MOUNT[e.id]?.()); MOUNT[U.route]?.();
  if (id) { const e = document.getElementById(id); e?.focus({ preventScroll: true }); if (se && e?.type !== 'number') try { e.setSelectionRange(...se); } catch {} }
  U.now = false; paintNav(); paintTop(); if (!$('#flow').hidden || S.flow.on) paintFlow(); document.title = 'HANMIN Agent Hub';
}

/* 명령 창. 화면 이동, 노트 열기, 바로 질문 */
function palette() { $('#over').innerHTML = H`<div class="veil" data-a="closeveil"><div class="pal" role="dialog" aria-modal="true" aria-label="찾기"><input id="palq" autocomplete="off" placeholder="화면이나 노트를 찾거나, 질문을 그대로 적으세요" aria-label="찾기"><ul id="pall" role="listbox"></ul></div></div>`.s; const i = $('#palq'); U.pi = 0; const draw = () => { const q = i.value.trim().toLowerCase(), hit = s => s.toLowerCase().includes(q), scr = [...Object.entries(EXTRA).map(([id, n]) => ({ id, n, m: '협의 추가 기능' })), ...FEAT.filter(f => canSee(f.id))].filter(f => hit(f.n + f.m)).slice(0, q ? 6 : 8), notes = (q ? entries().E.filter(e => hit(e.id + noteName(e))) : U.recent.map(resolveNote).filter(Boolean)).slice(0, 8);
  U.pl = [...(q.length > 4 ? [{ a: 'ask', id: i.value, n: `Qwen에게 묻기. ${i.value}`, s: '로컬 LLM' }] : []), ...scr.map(s => ({ a: 'go', id: s.id, n: s.n, s: s.m })), ...notes.map(n => ({ a: 'note', id: n.id, n: noteName(n), s: KN[n.kind] || n.props.종류 }))]; if (q.length > 4 && (scr.length || notes.length)) U.pl.push(U.pl.shift()); U.pi = Math.min(U.pi, U.pl.length - 1);
  $('#pall').innerHTML = val(U.pl.map((p, k) => H`<li role="option" aria-selected="${k === U.pi ? 'true' : 'false'}" data-a="pick" data-v="${k}">${p.n}<small>${p.s}</small></li>`)) || '<li>찾은 것이 없습니다. 질문을 더 길게 적으면 바로 물어볼 수 있습니다.</li>'; $('#pall [aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); };
  i.oninput = () => { U.pi = 0; draw(); }; i.onkeydown = e => { if (e.isComposing) return; if (e.key === 'ArrowDown') { U.pi = Math.min(U.pi + 1, U.pl.length - 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { U.pi = Math.max(0, U.pi - 1); draw(); e.preventDefault(); } if (e.key === 'Enter') { e.preventDefault(); ACT.pick({ v: U.pi }); } }; draw(); i.focus(); }
Object.assign(ACT, {
  go: d => { if (d.to === 'records') U.q.records = ''; U.drawer = null; paintDrawer(); go(d.to, d.id); }, sel: d => { U.sel[d.k] = d.v; if (d.k === 'studio') U.sel.ev = null; render(); }, tab: d => { U.tab[d.k] = d.v; render(); }, menu: () => $('#app').classList.toggle('open'),
  close: () => { U.drawer = null; paintDrawer(); }, closeveil: (d, el, e) => { if (e.target === el) { U.drawer = null; paintDrawer(); } }, palette, pick: d => { const p = U.pl[d.v]; if (!p) return; $('#over').innerHTML = ''; if (p.a === 'go') go(p.id); else if (p.a === 'note') openNote(p.id); else { U.sel.chat = deptAgent(me().dept).id; sendChat(p.id); go('chat'); } },
  who: () => drawer('누구로 볼까요?', H`<p class="note">사람을 바꾸면 메뉴, 고객사 이름, 승인 권한, 볼트에 보이는 노트가 함께 달라집니다.</p><ul class="list">${S.emps.filter(e => e.state === '재직').map(e => H`<li><button type="button" class="btn ghost" style="flex:1;justify-content:flex-start;min-height:48px;color:var(--ink)" data-a="setuser" data-id="${e.id}"><span class="av">${e.name[0]}</span><span style="text-align:left"><b>${e.name}</b> ${e.job}<br><small class="mute">${e.dept}${seesCust(e, CUSTS[0]) ? '' : e.custs ? `, ${e.custs.join(', ')}만` : ', 고객사 이름 가림'}</small></span></button>${e.id === S.user && tag('지금', 'ok')}</li>`)}</ul>`),
  setuser: d => { S.user = d.id; U.drawer = null; paintDrawer(); U.answer = {}; U.vtabs = ['@graph']; U.vcur = '@graph'; touch(false); render(true); toast(`${me().name} ${me().job}(으)로 봅니다.`); },
  alerts: () => { const ap = myApprovals(), lt = openTasks().filter(t => t.who === me().name); drawer('알림', H`<p class="note">알림에는 건수와 업무 번호만 담습니다.</p><ul class="list">${ap.map(a => H`<li><span class="gx">승인 요청 ${a.id}</span>${btn('열기', 'approval', { id: a.id }, 'sm')}</li>`)}${lt.map(t => H`<li><span class="gx">업무 ${t.id}${late(t) ? ', 기한 지남' : ''}</span>${btn('열기', 'go', { to: 'tasks', id: t.id }, 'sm')}</li>`)}${!ap.length && !lt.length && H`<li class="empty">새 알림이 없습니다.</li>`}</ul>`); },
  reset: () => drawer('처음 상태로 되돌리기', H`<p>직접 등록하거나 고친 내용이 모두 사라지고 2027년 11월 18일 08시 30분 상태로 돌아갑니다.</p>`, H`${btn('취소', 'close')}${btn('되돌리기', 'resetok', {}, 'p')}`), resetok: () => { fstop(); S = buildSeed(); Object.assign(U, { answer: {}, sel: {}, q: {}, f: {}, drawer: null, vtabs: ['@graph'], vcur: '@graph', ev: null }); paintDrawer(); $('#flow').hidden = true; touch(false); go('home'); }
});
const _open = ACT.approval; ACT.approval = d => { U.drawer = null; paintDrawer(); _open(d); };

document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; if (el.tagName === 'A') e.preventDefault(); if (el.tagName === 'TR' && e.target.closest('a,button,input')) return; ACT[el.dataset.a]?.(el.dataset, el, e); });
document.addEventListener('input', e => { const k = e.target.dataset?.i; if (k && !(e.isComposing && ['regq', 'q', 'vq'].includes(k))) INP[k](e.target); });
document.addEventListener('compositionend', e => { const k = e.target.dataset?.i; if (['regq', 'q', 'vq'].includes(k)) INP[k](e.target); });
document.addEventListener('submit', e => { e.preventDefault(); SUBMIT[e.target.dataset.s]?.(e.target, e.target.dataset); });
document.addEventListener('toggle', e => { const m = e.target.dataset?.m; if (m) { U.open ||= new Set(); e.target.open ? U.open.add(m) : U.open.delete(m); } }, true);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['k', 'o'].includes(e.key.toLowerCase())) { e.preventDefault(); palette(); } if (e.key === 'Escape') { if ($('#over').innerHTML) ACT.close(); else $('#app').classList.remove('open'); } if (e.key === 'Enter' && e.target.matches('tr[data-a]')) e.target.click(); });
document.addEventListener('pointerover', e => {
  const t = e.target.closest?.('[data-tip]'); $('.tip')?.remove(); if (t) { const d = document.createElement('div'); d.className = 'tip'; d.textContent = t.dataset.tip; document.body.append(d); const b = t.getBoundingClientRect(); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, b.left + b.width / 2 - d.offsetWidth / 2)) + 'px'; d.style.top = Math.max(6, b.top - 34) + 'px'; }
  const w = e.target.closest?.('a.wl[data-id]'); $('#pop')?.remove(); if (w && e.pointerType === 'mouse') { const n = resolveNote(w.dataset.id); if (!n) return; const p = document.createElement('div'); p.id = 'pop'; p.innerHTML = H`<b>${noteName(n)}</b><div class="md s mute">${md(n.md.split('\n').slice(0, 7).join('\n'))}</div>`.s; document.body.append(p); const b = w.getBoundingClientRect(); p.style.left = Math.min(innerWidth - 350, Math.max(6, b.left)) + 'px'; p.style.top = (b.bottom + 270 > innerHeight ? Math.max(6, b.top - p.offsetHeight - 6) : b.bottom + 6) + 'px'; }
});
const byHash = () => { const r = location.hash.slice(1); if (VIEWS[r] && r !== U.route) { U.route = r; render(true); } };
addEventListener('hashchange', byHash); addEventListener('popstate', byHash);

try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!S?.flow || !S.notes) S = buildSeed();
U.route = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; render(true);
