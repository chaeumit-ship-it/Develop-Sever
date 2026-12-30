// 노트와 업무 데이터를 잇는 힘 기반 그래프. 끌기, 확대, 찾은 노트 점등, 시간 재생을 맡는다
const KIND = {
  know: { n: '지식', c: '#edbe52' }, lab: { n: '분석', c: '#cfd8da' }, lot: { n: '입고 LOT', c: '#62b5a9' }, work: { n: '업무', c: '#c98463' }, who: { n: '사람, 고객사, Agent', c: '#8fb0cc' }
};
const kindGroup = k => ({ sop: 'know', card: 'know', case: 'know', meeting: 'know', cond: 'know', memo: 'know', rec: 'lab', cert: 'lab', lot: 'lot', task: 'work' })[k] || 'who';

class Graph {
  constructor(cv, o = {}) {
    Object.assign(this, { cv, o, x: 0, y: 0, z: 1, lit: new Map(), pulses: [], hide: new Set(), until: null, a: 1, cur: o.cur });
    this.cx = cv.getContext('2d'); this.load(); this.bind();
    this.ro = new ResizeObserver(() => { this.size(); this.fit(); this.kick(); }); this.ro.observe(cv.parentElement); this.size();
    for (let i = 0; i < (o.local ? 220 : 190); i++) this.tick(); this.a = .06; this.fit(); this.kick();
  }
  load() {
    const { nodes, edges } = graphData(this.o.local, this.o.depth), old = new Map((this.nodes || []).map(n => [n.id, n])), r = rng(9);
    const ang = { know: -.4, lab: 1.4, lot: 2.4, work: .5, who: 3.6 };
    this.nodes = nodes.map(n => { const g = kindGroup(n.kind), o = old.get(n.id), t = ang[g] + (r() - .5) * 1.8, d = 120 + r() * 200; return Object.assign(n, { g, x: o?.x ?? Math.cos(t) * d, y: o?.y ?? Math.sin(t) * d, vx: 0, vy: 0, born: old.size && !o ? performance.now() : 0 }); });
    this.map = new Map(this.nodes.map(n => [n.id, n])); this.edges = edges.map(([a, b]) => ({ a: this.map.get(a), b: this.map.get(b) })).filter(e => e.a && e.b);
    this.nodes.forEach(n => { n.deg = 0; n.nb = new Set(); }); this.edges.forEach(e => { e.a.deg++; e.b.deg++; e.a.nb.add(e.b); e.b.nb.add(e.a); }); this.nodes.forEach(n => n.r = Math.min(17, 2.4 + Math.sqrt(n.deg) * 1.9)); this.top = new Set([...this.nodes].sort((a, b) => b.deg - a.deg).filter((n, i) => (n.g === 'know' && i < 70) || ['cust', 'agent'].includes(n.kind)).slice(0, 26));
  }
  size() { const d = Math.min(2, devicePixelRatio || 1), b = this.cv.parentElement.getBoundingClientRect(); this.w = b.width; this.h = b.height; this.cv.width = b.width * d; this.cv.height = b.height * d; this.d = d; }
  fit() { const v = this.nodes.filter(n => this.vis(n)); if (!v.length || !this.w) return; const xs = v.map(n => n.x).sort((a, b) => a - b), ys = v.map(n => n.y).sort((a, b) => a - b), p = a => [a[Math.floor(a.length * .02)], a[Math.ceil(a.length * .98) - 1]], [x0, x1] = p(xs), [y0, y1] = p(ys), pad = this.o.pad || { l: 30, r: 30, t: 30, b: 30 }; this.z = Math.min(2.2, Math.min((this.w - pad.l - pad.r) / (x1 - x0 + 40), (this.h - pad.t - pad.b) / (y1 - y0 + 40))); this.x = pad.l + (this.w - pad.l - pad.r) / 2 - (x0 + x1) / 2 * this.z; this.y = pad.t + (this.h - pad.t - pad.b) / 2 - (y0 + y1) / 2 * this.z; }
  vis(n) { return !this.hide.has(n.g) && (!this.until || n.at <= this.until); }
  tick() {
    const N = this.nodes, a = Math.max(this.a, .05);
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const p = N[i], q = N[j]; let dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy; if (d2 > 90000) continue; if (d2 < 1) { dx = .5; d2 = 1; } const f = Math.min(6, 520 / d2) * a; const d = Math.sqrt(d2); p.vx += dx / d * f * 3; p.vy += dy / d * f * 3; q.vx -= dx / d * f * 3; q.vy -= dy / d * f * 3; }
    this.edges.forEach(({ a: p, b: q }) => { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, k = (d - 54) / d * .09 * a * 2 / Math.sqrt(Math.min(p.deg, q.deg) || 1); p.vx += dx * k; p.vy += dy * k; q.vx -= dx * k; q.vy -= dy * k; });
    N.forEach(n => { if (n === this.held) { n.vx = n.vy = 0; return; } n.vx -= n.x * .012 * a; n.vy -= n.y * (this.o.flat ? .021 : .013) * a; n.x += n.vx *= .82; n.y += n.vy *= .82; });
    this.a *= .985;
  }
  kick(a = 0) { this.a = Math.max(this.a, a); if (!this.raf) this.raf = requestAnimationFrame(t => this.frame(t)); }
  light(ids, step = 260) { const t = performance.now(); this.lit = new Map(); ids.filter(i => this.map.has(i)).forEach((id, i) => { this.lit.set(id, t + i * step); const n = this.map.get(id); if (i) this.pulses.push({ a: this.map.get(ids[i - 1]) || n, b: n, t: t + (i - 1) * step, d: step + 200 }); [...n.nb].slice(0, 5).forEach((m, k) => this.pulses.push({ a: n, b: m, t: t + i * step + 160 + k * 70, d: 700 })); }); this.kick(); }
  frame(t) {
    this.raf = 0; if (!this.cv.isConnected) { this.ro.disconnect(); return; }
    if (this.a > .055 || this.held) this.tick();
    const c = this.cx, { x, y, z, d } = this; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h);
    const hot = this.hov || (this.cur && this.map.get(this.cur)), hasLit = this.lit.size > 0, P = n => [n.x * z + x, n.y * z + y];
    if (!calm && this.o.alive && !hasLit && (this.last || 0) + 420 < t && this.edges.length) { this.last = t; const e = this.edges[Math.floor(Math.random() * this.edges.length)]; this.pulses.push({ a: e.a, b: e.b, t, d: 1500, soft: true }); }
    this.edges.forEach(e => { if (!this.vis(e.a) || !this.vis(e.b)) return; const on = hot && (e.a === hot || e.b === hot), l = hasLit && this.lit.has(e.a.id) && this.lit.has(e.b.id); c.strokeStyle = l ? '#ff6a2b' : on ? '#e9f1ee' : '#4f8a83'; c.globalAlpha = l ? .9 : on ? .75 : hot || hasLit ? .16 : .5; c.lineWidth = l || on ? 1.4 : .8; c.beginPath(); c.moveTo(...P(e.a)); c.lineTo(...P(e.b)); c.stroke(); });
    this.pulses = this.pulses.filter(p => t < p.t + p.d); this.pulses.forEach(p => { const k = (t - p.t) / p.d; if (k < 0 || !this.vis(p.a) || !this.vis(p.b)) return; const [ax, ay] = P(p.a), [bx, by] = P(p.b); c.globalAlpha = p.soft ? .7 * Math.sin(k * 3.14) : 1; c.fillStyle = p.soft ? '#e9f1ee' : '#ff8a4c'; c.beginPath(); c.arc(ax + (bx - ax) * k, ay + (by - ay) * k, p.soft ? 1.6 : 2.6, 0, 7); c.fill(); });
    const labels = [];
    this.nodes.forEach(n => {
      if (!this.vis(n)) return; const [px, py] = P(n); if (px < -40 || py < -40 || px > this.w + 40 || py > this.h + 40) return;
      const near = hot && (n === hot || hot.nb.has(n)), lt = this.lit.get(n.id), on = lt && t > lt, grow = n.born ? Math.min(1, (t - n.born) / 900) : 1, r = n.r * Math.max(.62, Math.min(1.7, Math.sqrt(z))) * grow * (n === hot ? 1.25 : 1);
      c.globalAlpha = hasLit ? (on ? 1 : .3) : hot ? (near ? 1 : .28) : 1;
      if (on || n.draft || n.born && t - n.born < 6000) { const g = on ? Math.min(1, (t - lt) / 260) : .55; c.globalAlpha *= .32 * g; c.fillStyle = '#ff6a2b'; c.beginPath(); c.arc(px, py, r + 9 * g, 0, 7); c.fill(); c.globalAlpha = 1; }
      c.fillStyle = n.draft ? '#0c2a29' : KIND[n.g].c; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); if (n.draft || on) { c.strokeStyle = '#ff6a2b'; c.lineWidth = 2; c.stroke(); }
      const show = n === hot || on || near && hot.deg < 26 || !hasLit && !hot && (this.top.has(n) || z * n.r > (this.o.local ? 3 : 11) || this.o.local && this.nodes.length < 18);
      if (show) labels.push([n, px, py + r + 13, n === hot || on]);
    });
    c.font = '500 12.5px Pretendard,sans-serif'; c.textAlign = 'center'; const used = [];
    labels.sort((a, b) => b[3] - a[3] || b[0].deg - a[0].deg).forEach(([n, px, py, big]) => { const s = n.label.length > 20 ? n.label.slice(0, 19) + '…' : n.label, w = c.measureText(s).width / 2 + 4, clash = () => used.some(u => Math.abs(u[0] - px) < u[2] + w && Math.abs(u[1] - py) < 15); if (!big && clash()) return; for (let k = 0; big && k < 14 && clash(); k++) py += 16; used.push([px, py, w]); c.globalAlpha = 1; c.lineWidth = 3.5; c.strokeStyle = '#0c2a29'; c.strokeText(s, px, py); c.fillStyle = big ? '#fff' : '#c3d6d1'; c.fillText(s, px, py); });
    c.globalAlpha = 1; const growing = this.nodes.some(n => n.born && t - n.born < 6000), wait = [...this.lit.values()].some(v => t < v + 400);
    if (this.a > .055 || this.held || this.pulses.length || growing || wait || (this.o.alive && !calm)) this.kick();
  }
  at(e) { const b = this.cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; let best = null, bd = 18; this.nodes.forEach(n => { if (!this.vis(n)) return; const q = Math.hypot(n.x * this.z + this.x - mx, n.y * this.z + this.y - my) - n.r * .6; if (q < bd) { bd = q; best = n; } }); return best; }
  zoom(k, mx = this.w / 2, my = this.h / 2) { const z = Math.max(.15, Math.min(5, this.z * k)); this.x = mx - (mx - this.x) * z / this.z; this.y = my - (my - this.y) * z / this.z; this.z = z; this.kick(); }
  bind() {
    const v = this.cv, pt = new Map(); let sx, sy, moved, pd;
    v.addEventListener('pointerdown', e => { pt.set(e.pointerId, e); v.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; moved = false; this.held = pt.size === 1 ? this.at(e) : null; if (pt.size === 2) { const [a, b] = [...pt.values()]; pd = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } });
    v.addEventListener('pointermove', e => {
      if (!pt.has(e.pointerId)) { const n = this.at(e); if (n !== this.hov) { this.hov = n; v.style.cursor = n ? 'pointer' : 'grab'; this.kick(); } return; }
      const p = pt.get(e.pointerId), dx = e.clientX - p.clientX, dy = e.clientY - p.clientY; pt.set(e.pointerId, e); if (Math.hypot(e.clientX - sx, e.clientY - sy) > 4) moved = true;
      if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), r = v.getBoundingClientRect(); this.zoom(d / pd, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top); pd = d; return; }
      if (this.held) { this.held.x += dx / this.z; this.held.y += dy / this.z; this.kick(.3); } else { this.x += dx; this.y += dy; this.kick(); }
    });
    const up = e => { pt.delete(e.pointerId); const n = this.held; this.held = null; if (!moved && e.type === 'pointerup') { if (n) openNote(n.id); else if (this.lit.size) { this.lit = new Map(); } } this.kick(); };
    v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up); v.addEventListener('pointerleave', () => { this.hov = null; this.kick(); });
    if (!this.o.noWheel) v.addEventListener('wheel', e => { e.preventDefault(); const b = v.getBoundingClientRect(); this.zoom(Math.exp(-e.deltaY * .0014), e.clientX - b.left, e.clientY - b.top); }, { passive: false });
  }
}
