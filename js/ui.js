// 화면을 만드는 공통 도구. 안전한 HTML 조립, 노트 변환, 표, 양식, 차트, 겹침 창
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
const raw = s => new Raw(String(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const val = v => v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : esc(v);
const H = (t, ...v) => raw(t.reduce((a, s, i) => a + val(v[i - 1]) + s));
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];

const U = { route: 'home', sel: {}, q: {}, f: {}, tab: {}, drawer: null, vtabs: ['@graph'], vcur: '@graph', vmode: 'read', recent: [] };
const VIEWS = {}, ACT = {}, INP = {}, MOUNT = {};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICON = { find: 'M11 4a7 7 0 1 0 4.4 12.4L20 21M11 4a7 7 0 0 1 4.4 12.4', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4', menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6L6 18', vault: 'M12 3l7 4v10l-7 4-7-4V7zM12 3v18M5 7l7 4 7-4', agent: 'M12 5v4M5 17l4-4M19 17l-4-4M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM20 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', chip: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4', map: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14' };
const icon = (n, s = 18) => raw(`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`);

/* 노트 문법을 화면으로 바꾼다. [[링크]], #태그, 표, 할 일 */
function inline(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[\[(.+?)\]\]/g, (_, id) => wl(id.replace(/&#39;/g, "'").replace(/&amp;/g, '&')).s)
    .replace(/\[확인 필요\]/g, '<span class="tag warn">확인 필요</span>')
    .replace(/(^|\s)#([가-힣\w]+)/g, '$1<span class="hash">#$2</span>');
}
function md(t) {
  const L = String(t || '').split('\n'), o = []; let ul = false, tb = null;
  const end = () => { if (ul) { o.push('</ul>'); ul = false; } if (tb) { o.push(`<div class="scroll"><table><thead><tr>${tb[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${tb.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); tb = null; } };
  L.forEach(l => {
    let m;
    if (/^\|/.test(l)) { if (ul) end(); if (/^\|[-| ]+\|$/.test(l)) return; (tb ||= []).push(l.slice(1, -1).split('|').map(x => x.trim())); return; }
    if ((m = l.match(/^- (?:\[( |x)\] )?(.*)/))) { if (tb) end(); if (!ul) { o.push('<ul>'); ul = true; } o.push(m[1] ? `<li class="ck ${m[1] === 'x' ? 'done' : ''}"><input type="checkbox" disabled aria-label="할 일" ${m[1] === 'x' ? 'checked' : ''}> ${inline(m[2])}</li>` : `<li>${inline(m[2])}</li>`); return; }
    end(); if (!l.trim()) return;
    if ((m = l.match(/^(#{1,3}) (.*)/))) o.push(`<h${m[1].length + 1 > 3 ? 4 : 3}>${inline(m[2])}</h${m[1].length + 1 > 3 ? 4 : 3}>`); else o.push(`<p>${inline(l)}</p>`);
  }); end(); return raw(o.join(''));
}
function wl(id, label) { const n = resolveNote(id); return n ? H`<a class="wl" href="#vault" data-a="open" data-id="${n.id}">${label || (['card', 'sop', 'case', 'meeting', 'cond', 'memo'].includes(n.kind) ? n.title : n.id)}</a>` : H`<span class="wl dead">${/^[A-Z]{1,4}-/.test(id) || empOf(id) ? id : '비공개'}</span>`; }

const TONE = { '정상': 'ok', '승인': 'ok', '확인 완료': 'ok', '등록 완료': 'ok', '확정': 'ok', '종료': 'ok', '완료': 'ok', '운영': 'ok', '제출 완료': 'ok', '회신 완료': 'ok', '충족': 'ok', '허용': 'ok', '다음 근무자 확인': 'ok', approved: 'ok', '검토 필요': 'bad', '기록 오류': 'bad', '규격 위반': 'bad', '거부': 'bad', '반려': 'bad', '누락': 'bad', '극비': 'bad', '높음': 'bad', expired: 'bad', '통계 편차': 'warn', '보류': 'warn', '비밀': 'warn', '담당자 이관': 'warn', '대리 이관': 'warn', '본인 확인': 'warn', '확인 대기': 'warn', '승인 전환': 'warn', '승인 대기': 'melt', '초안 확인': 'melt', '초안 확인 중': 'melt', '담당자 확인 중': 'melt', '검증 대기': 'melt', 'AI 회신': 'melt', draft: 'melt', '업무대행': 'melt', '업무 수행': 'pat', '담당 배정': 'pat', '결과 검증': 'pat', '업무지원': 'pat', '대기': 'melt' };
const STN = { approved: '승인', draft: '승인 대기', expired: '기간 만료', rejected: '반려' };
const tag = (t, tone) => H`<span class="tag ${tone || TONE[t] || ''}">${STN[t] || t}</span>`;
const lotChip = (id, hot) => H`<a class="ingot ${hot ? 'hot' : ''}" href="#lot" data-a="go" data-to="lot" data-id="${id}">${id}</a>`;
const head = (t, d, r) => H`<div class="ph"><div><h1>${t}</h1>${d && H`<p>${d}</p>`}</div><div class="row">${r}</div></div>`;
const btn = (label, a, data = {}, cls = '') => H`<button type="button" class="btn ${cls}" data-a="${a}" ${raw(Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' '))}>${label}</button>`;
const kv = o => H`<dl class="kv">${Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => H`<dt>${k}</dt><dd>${v}</dd>`)}</dl>`;
const panel = (t, body, r, cls = '') => H`<section class="panel ${cls}"><header><h2>${t}</h2>${r && H`<div class="row">${r}</div>`}</header>${body}</section>`;
const table = (cols, rows, o = {}) => H`<div class="scroll"><table><thead><tr>${cols.map(c => H`<th class="${c[2] || ''}">${c[0]}</th>`)}</tr></thead><tbody>${rows.length ? rows.map(r => H`<tr ${raw(o.act ? `data-a="${o.act}" data-id="${esc(r.id)}" tabindex="0" class="${o.on === r.id ? 'on' : ''}"` : '')}>${cols.map(c => H`<td class="${c[2] || ''}">${c[1](r)}</td>`)}</tr>`) : H`<tr><td colspan="${cols.length}"><div class="empty">${o.empty || '조건에 맞는 자료가 없습니다.'}</div></td></tr>`}</tbody></table></div>`;
const tabs = (key, arr) => { const c = U.tab[key] ||= arr[0][0]; return H`<div class="tabs" role="tablist">${arr.map(([k, l]) => H`<button role="tab" type="button" aria-selected="${k === c ? 'true' : 'false'}" data-a="tab" data-k="${key}" data-v="${k}">${l}</button>`)}</div>`; };
const aiBox = (label, body, cool) => H`<div class="ai ${cool ? `cool ${U.now ? 'now' : ''}` : ''}"><div class="lab">${label}</div>${body}</div>`;
const day = s => s?.slice(5, 16) || '-';

/* 차트 */
function lineChart(id, series, o = {}) { MOUNT[id] = () => { const el = document.getElementById(id); if (!el) return; const W = el.clientWidth || 600, h = o.h || 220, L = 40, R = o.right || 90, T = 18, B = 26, all = series.flatMap(s => s.v).concat(o.lines?.map(l => l.v) || []), hi = o.max || Math.max(...all) * 1.12, lo = o.min || 0, n = o.x.length, X = i => L + i * (W - L - R) / Math.max(1, n - 1), Y = v => T + (h - T - B) * (1 - (v - lo) / (hi - lo));
  el.innerHTML = `<svg width="${W}" height="${h}" role="img" aria-label="${esc(o.label || '추이')}">${[0, .5, 1].map(t => { const v = lo + (hi - lo) * t; return `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="13" fill="var(--mute)">${+v.toFixed(o.dp ?? 1)}</text>`; }).join('')}${(o.lines || []).map(l => `<line x1="${L}" x2="${W - R}" y1="${Y(l.v)}" y2="${Y(l.v)}" stroke="var(--mute)" stroke-dasharray="4 4"/><text x="${W - R + 8}" y="${Y(l.v) + 4 + (series.some(s => Math.abs(Y(s.v.at(-1)) - Y(l.v)) < 16) ? (series[0].v.at(-1) < l.v ? -9 : 9) : 0)}" font-size="13" fill="var(--mute)">${esc(l.t)}</text>`).join('')}${series.map(s => `<path d="${s.v.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join('')}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round"/>${s.v.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="${n > 20 ? 0 : 4.5}" fill="${s.c}" stroke="var(--panel)" stroke-width="2"/><rect x="${X(i) - 16}" y="${T}" width="32" height="${h - T - B}" fill="transparent" data-tip="${esc(o.x[i])} ${esc(s.n)} ${+v.toFixed(1)}${o.unit || ''}"/>`).join('')}<text x="${W - R + 8}" y="${Y(s.v.at(-1)) + 4 + ((o.lines || []).some(l => Math.abs(Y(s.v.at(-1)) - Y(l.v)) < 16) ? (s.v.at(-1) < o.lines.at(-1).v ? 6 : -6) : 0)}" font-size="13" font-weight="640" fill="var(--ink)">${esc(s.n)} ${+s.v.at(-1).toFixed(1)}</text>`).join('')}${o.x.map((x, i) => n > 12 && i % 5 ? '' : `<text x="${X(i)}" y="${h - 6}" text-anchor="middle" font-size="13" fill="var(--mute)">${esc(x)}</text>`).join('')}</svg>`; }; return H`<div id="${id}" class="cht"></div>`; }
const strip = (b, v) => { const lo = Math.min(b.lo, v), hi = Math.max(b.hi, v), p = x => (x - lo) / (hi - lo || 1) * 92 + 4; return H`<div style="position:relative;height:22px;min-width:170px" data-tip="최근 ${b.n}건 중앙값 ${round3(b.med)}, 이번 값 ${v}"><i style="position:absolute;top:8px;height:6px;border-radius:3px;background:var(--line);left:${p(b.lo)}%;width:${p(b.hi) - p(b.lo)}%"></i>${b.values.map(x => H`<i style="position:absolute;top:7px;width:2px;height:8px;background:var(--mute);opacity:.5;left:${p(x)}%"></i>`)}<i style="position:absolute;top:3px;width:8px;height:16px;margin-left:-4px;border-radius:3px;background:${v < b.lo || v > b.hi ? 'var(--hot)' : 'var(--pat)'};left:${p(v)}%"></i></div>`; };

/* 등록, 조회, 수정, 삭제가 되는 대장 화면 */
const REG = {};
function register(k) {
  const R = REG[k], q = (U.q[k] || '').trim(), f = U.f[k] || ''; let rows = R.rows ? R.rows() : [...S[R.key]];
  if (q) rows = rows.filter(r => JSON.stringify(r).includes(q)); if (f && R.filter) rows = rows.filter(r => String(R.filter.get(r)) === f);
  const lim = U.sel[k + ':n'] || 40;
  return H`<div class="page">${head(R.title, R.desc, H`${R.extra?.()}${R.fields && !R.noAdd && btn(R.add || '등록', 'form', { k }, 'p')}`)}${R.top?.()}
  <section class="panel flush"><header style="padding-bottom:12px;margin:0"><div class="row" style="flex:1"><input id="q-${k}" data-i="regq" data-k="${k}" value="${q}" placeholder="${R.find || '찾을 내용'}" aria-label="찾기" style="max-width:280px">${R.filter && H`<select id="f-${k}" data-i="regf" data-k="${k}" aria-label="${R.filter.name}" style="max-width:180px"><option value="">${R.filter.name} 전체</option>${[...new Set((R.rows ? R.rows() : S[R.key]).map(r => String(R.filter.get(r))))].sort().map(x => H`<option ${raw(x === f ? 'selected' : '')}>${x}</option>`)}</select>`}</div><span class="note">${rows.length}건</span></header>${table(R.cols, rows.slice(0, lim), { act: R.open || (R.fields ? 'form' : null), on: U.sel[k] })}${rows.length > lim && H`<div class="empty">${btn(`${rows.length - lim}건 더 보기`, 'more', { k })}</div>`}</section></div>`;
}
const field = (f, v) => { const [k, l, t = 'text', opt] = f, id = `fm-${k}`, o = typeof opt === 'function' ? opt() : opt;
  return H`<label class="f" for="${id}">${l}${t === 'area' ? H`<textarea id="${id}" name="${k}" rows="4">${v ?? ''}</textarea>` : t === 'select' ? H`<select id="${id}" name="${k}">${o.map(x => H`<option ${raw(x === v ? 'selected' : '')}>${x}</option>`)}</select>` : H`<input id="${id}" name="${k}" type="${t}" value="${v ?? ''}" ${raw(t === 'number' ? 'step="any"' : '')}>`}</label>`; };

function drawer(title, body, foot) { U.drawer = { title, body, foot }; paintDrawer(); }
function paintDrawer() { const d = U.drawer; $('#over').innerHTML = josa(d ? H`<div class="veil" data-a="closeveil"><div class="drawer" role="dialog" aria-modal="true" aria-label="${d.title}"><header><h2>${d.title}</h2><button class="ic" data-a="close" aria-label="닫기">${icon('x')}</button></header><div class="body">${d.body}</div>${d.foot && H`<footer>${d.foot}</footer>`}</div></div>`.s : ''); if (d) $('#over .drawer :is(input,select,textarea,button:not(.ic))')?.focus(); }
function toast(t) { const d = document.createElement('div'); d.textContent = josa(t); $('#toast').append(d); setTimeout(() => d.remove(), 3400); }
function reveal(el, text, done, speed = 3) { if (calm) { el.innerHTML = md(text).s; done?.(); return; } let i = 0; el.classList.add('cur'); const go = () => { if (!el.isConnected) return done?.(true); i += speed; el.innerHTML = md(text.slice(0, i).replace(/\[\[[^\]]*$/, '')).s; if (i < text.length) requestAnimationFrame(() => setTimeout(go, 14)); else { el.classList.remove('cur'); done?.(); } }; go(); }

let saveT; const KEY = 'hanmin-agent-hub-1';
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, 500); }
