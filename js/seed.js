// 직원, 고객사, 입고 LOT, 분석 기록, 업무 등 운영 데이터를 고정된 난수로 만드는 시드 생성기 (모두 가상)
const ITEMS = { // g/kg 기준 중심값
  '메인보드 PCB': { Au: .18, Ag: .92, Pd: .062, Cu: 182 },
  '통신 모듈': { Au: .45, Ag: 1.62, Pd: .124, Cu: 208 },
  '웨이퍼 스크랩': { Au: 1.21, Ag: .81, Pd: .055, Cu: 96 },
  '서버 보드': { Au: .33, Ag: 1.13, Pd: .152, Cu: 196 },
  '커넥터': { Au: 2.38, Ag: .52, Pd: .205, Cu: 522 }
};
const ELS = ['Au', 'Ag', 'Pd', 'Cu'];
const DIL = { Au: 10, Ag: 20, Pd: 10, Cu: 1000 };
const LOD = { Au: .01, Ag: .005, Pd: .02, Cu: .005 };
const CUSTS = ['가람반도체', '누리통신', '다온디스플레이', '라온서버', '마루테크'];
const DEPTS = ['운영팀', '영업·매입팀', '분석팀', '생산팀'];
const STAGES = ['입고', '조건 검토', '용융', '분석', '검증', '승인', '증빙'];
const START_NOW = '2027-11-18 08:30';

const pad = n => String(n).padStart(2, '0');
const toDate = s => { const [d, t = '00:00'] = s.split(' '); const [y, m, dd] = d.split('-'); const [h, mi] = t.split(':'); return new Date(+y, m - 1, +dd, +h, +mi); };
const fmtDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addMin = (s, m) => fmtDate(new Date(toDate(s).getTime() + m * 6e4));
const hoursBetween = (a, b) => (toDate(b) - toDate(a)) / 36e5;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const round3 = x => x === 0 ? 0 : +x.toPrecision(3);

function makeRow(el, content, r) {
  const wt = +(0.9 + r() * .2).toFixed(4), vol = .1, dil = DIL[el];
  const icp = +(content * wt / (vol * dil)).toPrecision(4);
  return { el, icp, dil, vol, wt, unit: 'g/kg', lod: LOD[el], led: round3(icp * vol * dil / wt) };
}

function buildSeed() {
  const r = rng(20271118), pick = a => a[Math.floor(r() * a.length)];
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r());
  const S = { now: START_NOW, user: 'E01', rev: 1, seq: 100, flow: { step: -1 } };

  S.depts = [
    { id: '운영팀', lead: '정하람', duty: '공장 운영 총괄, 인력과 업무 기록 관리, 시스템 운영', proc: '인력과 업무 관리' },
    { id: '영업·매입팀', lead: '배도윤', duty: '원료 매입, 고객사 대응, 보안품 처리조건과 증빙', proc: '입고, 처리 증빙' },
    { id: '분석팀', lead: '한서윤', duty: 'ICP 성분분석, 분석 기록 검증, 품질 검토, 성적서', proc: '성분분석, 품질 검토' },
    { id: '생산팀', lead: '남태오', duty: '제련, 전해, 세공, 환경안전', proc: '전처리, 용융, 전해' }
  ];
  S.emps = [
    ['E01', '정하람', '운영팀', '공장장', '총괄', 'director'], ['E02', '오세진', '운영팀', '시스템 관리자', 'HRMS와 Agent 운영', 'admin'], ['E03', '문가온', '운영팀', '운영 담당', '직원과 부재 관리', 'staff'],
    ['E04', '배도윤', '영업·매입팀', '영업 책임', '고객사 회신', 'sales'], ['E05', '신지안', '영업·매입팀', '매입 담당', '원료 매입', 'sales'], ['E06', '류하민', '영업·매입팀', '보안품 담당', '처리조건과 증빙', 'sales'],
    ['E07', '한서윤', '분석팀', '품질 책임자', '품질 판정과 성적서 승인', 'quality'], ['E08', '임채원', '분석팀', '분석 담당', 'ICP 분석', 'lab'], ['E09', '고은성', '분석팀', '분석 담당', 'ICP 분석, 대장 관리', 'lab'], ['E10', '서이든', '분석팀', '연구원', '분석 방법 개선', 'lab'],
    ['E11', '남태오', '생산팀', '제련 Part장', '용융로 운영', 'prod'], ['E12', '장우진', '생산팀', '제련 작업자', '용융 작업', 'prod'], ['E13', '노건우', '생산팀', '전해 작업자', '전해 정제', 'prod'], ['E14', '안지호', '생산팀', '세공 작업자', '골드바 제작', 'prod'], ['E15', '백승아', '생산팀', '환경안전 담당', '환경설비와 안전교육', 'prod']
  ].map(([id, name, dept, job, duty, role]) => ({ id, name, dept, job, duty, role, site: '안성공장', state: '재직', custs: id === 'E05' ? ['마루테크', '다온디스플레이'] : null }));

  S.absences = [
    { id: 'AB-31', who: '임채원', type: '출장', from: '2027-11-17', to: '2027-11-18', deputy: '고은성', allow: '분석 진행 상황 회신, 자료 조회, 업무 등록' },
    { id: 'AB-30', who: '안지호', type: '휴가', from: '2027-11-18', to: '2027-11-18', deputy: '노건우', allow: '자료 조회' },
    { id: 'AB-29', who: '신지안', type: '외근', from: '2027-11-18', to: '2027-11-18', deputy: '배도윤', allow: '진행 상황 회신, 자료 조회' },
    { id: 'AB-28', who: '서이든', type: '휴가', from: '2027-11-11', to: '2027-11-12', deputy: '고은성', allow: '자료 조회' },
    { id: 'AB-32', who: '백승아', type: '출장', from: '2027-11-23', to: '2027-11-24', deputy: '남태오', allow: '자료 조회, 점검 업무 알림' }
  ];

  // 입고 LOT과 분석 기록
  S.lots = []; S.usage = []; S.records = []; S.certs = [];
  const labs = ['임채원', '고은성', '서이든'];
  const condOf = (c, i) => CONDS.find(x => x[0] === c && x[1] === i);
  const day = new Date(2027, 5, 1); let un = 1;
  const drift = [0, .02, -.02, .01, 0, -.01];
  while (day < new Date(2027, 10, 18)) {
    const wd = day.getDay();
    if (wd && wd < 6 && r() < .62) {
      const n = r() < .22 ? 2 : 1;
      for (let k = 1; k <= n; k++) {
        const c = pick(CONDS), cust = c[0], item = c[1], md = pad(day.getMonth() + 1) + pad(day.getDate());
        const id = `L-${md}-${pad(k)}`, d0 = fmtDate(day).slice(0, 10), inAt = `${d0} ${pad(8 + Math.floor(r() * 3))}:${pad(Math.floor(r() * 60))}`;
        const kg = Math.round((180 + r() * 820) / 10) * 10, mi = day.getMonth() - 5;
        S.lots.push({ id, cust, item, kg, sec: c[2] !== '일반', grade: c[2], inAt, stage: 6, done: true, seal: `SB-${md}${k}`, erp: 'ERP 전표 확인' });
        const useAt = addMin(inAt, 90 + r() * 200), q1 = Math.round(kg * (.55 + r() * .45) / 10) * 10;
        S.usage.push({ id: `U-${String(un++).padStart(4, '0')}`, lot: id, at: useAt, qty: q1, who: pick(['남태오', '장우진']), to: '용융로 1호' });
        if (q1 < kg) S.usage.push({ id: `U-${String(un++).padStart(4, '0')}`, lot: id, at: addMin(useAt, 1440), qty: kg - q1, who: pick(['남태오', '장우진']), to: '용융로 1호' });
        const cnt = 1 + Math.floor(r() * 3), base = ITEMS[item];
        const lotBias = Math.exp(gauss() * .07 + drift[mi]);
        for (let a = 1; a <= cnt; a++) {
          const measuredAt = addMin(useAt.slice(0, 10) + ' 08:30', 1440 + r() * 260), hold = r() < .03;
          const wait = Math.max(.4, ([5.6, 5.4, 5.0, 4.6, 4.2, 3.9][mi]) * (1 + gauss() * .28));
          const by = pick(labs), rid = `AN-${md}-${pad(S.records.filter(x => x.id.startsWith(`AN-${md}-`)).length + 1)}`;
          S.records.push({ id: rid, lot: id, cust, item, sample: `${item} ${a}차`, by, method: 'ICP-OES', measuredAt, repliedAt: hold ? null : addMin(measuredAt, wait * 60), rev: 1, hold, status: hold ? '보류' : '확인 완료', label: '정상', src: 'MES', rows: c[5].map(el => makeRow(el, base[el] * lotBias * Math.exp(gauss() * .06), r)) });
        }
      }
    }
    day.setDate(day.getDate() + 1);
  }
  const lastDays = S.records.filter(x => x.measuredAt >= '2027-11-10' && !x.hold);
  // 오늘 처리해야 하는 진행 중 데이터
  const openLot = (id, cust, item, kg, inAt, stage) => S.lots.push({ id, cust, item, kg, sec: condOf(cust, item)[2] !== '일반', grade: condOf(cust, item)[2], inAt, stage, done: false, seal: 'SB-' + id.slice(2).replace('-', ''), erp: 'ERP 전표 확인' });
  S.lots = S.lots.filter(l => l.inAt < '2027-11-16'); const keep = new Set(S.lots.map(l => l.id));
  S.records = S.records.filter(x => keep.has(x.lot)); S.usage = S.usage.filter(u => keep.has(u.lot));
  S.records.forEach(x => { if (x.measuredAt > '2027-11-17 12:00') x.measuredAt = addMin(x.measuredAt, -2880); if (x.repliedAt && x.repliedAt > '2027-11-17 17:00') x.repliedAt = addMin(x.measuredAt, 190); });
  openLot('L-1116-01', '누리통신', '통신 모듈', 540, '2027-11-16 09:12', 4);
  openLot('L-1116-02', '다온디스플레이', '커넥터', 260, '2027-11-16 10:40', 5);
  openLot('L-1117-01', '라온서버', '서버 보드', 710, '2027-11-17 08:55', 4);
  openLot('L-1117-02', '마루테크', '메인보드 PCB', 930, '2027-11-17 10:20', 3);
  openLot('L-1117-03', '가람반도체', '웨이퍼 스크랩', 180, '2027-11-17 14:05', 1);
  S.usage.push({ id: 'U-0901', lot: 'L-1116-01', at: '2027-11-16 13:00', qty: 540, who: '남태오', to: '용융로 1호' }, { id: 'U-0902', lot: 'L-1116-02', at: '2027-11-16 15:30', qty: 260, who: '장우진', to: '용융로 1호' }, { id: 'U-0903', lot: 'L-1117-01', at: '2027-11-17 11:00', qty: 710, who: '남태오', to: '용융로 1호' }, { id: 'U-0904', lot: 'L-1117-02', at: '2027-11-17 15:10', qty: 600, who: '장우진', to: '용융로 1호' });
  const rec = (id, lot, by, measuredAt, status, f, extra = {}) => {
    const l = S.lots.find(x => x.id === lot), c = condOf(l.cust, l.item);
    const rows = c[5].map(el => makeRow(el, ITEMS[l.item][el] * (f[el] || 1), r));
    S.records.push({ id, lot, cust: l.cust, item: l.item, sample: `${l.item} 1차`, by, method: 'ICP-OES', measuredAt, repliedAt: null, rev: 1, hold: false, status, label: null, src: 'MES', rows, ...extra });
    return S.records[S.records.length - 1];
  };
  rec('AN-1116-01', 'L-1116-01', '임채원', '2027-11-17 10:00', '검토 필요', { Pd: .55, Au: .98 });
  rec('AN-1116-02', 'L-1116-02', '고은성', '2027-11-17 09:00', '확인 완료', { Au: 1.03, Pd: .97 }, { label: '정상', repliedAt: '2027-11-17 11:40' });
  const tr = rec('AN-1117-01', 'L-1117-01', '임채원', '2027-11-17 16:20', '검토 필요', { Ag: 1.04 });
  const cu = tr.rows.find(x => x.el === 'Cu'); cu.icp = 1.973; cu.wt = 1.0112; cu.led = 159; // 195를 159로 옮겨 적은 전사 오류
  rec('AN-1117-02', 'L-1117-02', '고은성', '2027-11-18 08:10', '검증 대기', { Au: 1.05 });
  rec('AN-1115-09', 'L-1116-01', '임채원', '2027-11-17 14:00', '보류', {}, { hold: true, sample: '통신 모듈 보관 시료' });

  // 성적서
  lastDays.filter(x => S.records.includes(x)).slice(-6).forEach((x, i) => S.certs.push({ id: `CT-${x.id.slice(3)}`, rec: x.id, lot: x.lot, cust: x.cust, st: '승인', by: x.by, at: x.repliedAt, okBy: '한서윤', okAt: x.repliedAt, form: '표준 양식', memo: '검증을 통과한 값으로 작성했습니다.' }));
  S.certs.push({ id: 'CT-1116-02', rec: 'AN-1116-02', lot: 'L-1116-02', cust: '다온디스플레이', st: '승인 대기', by: '제조보고서 Agent', at: '2027-11-17 11:42', form: '표준 양식', memo: '검증 결과 기록 오류, 규격 위반, 통계 편차가 없습니다. 세 원소 모두 최근 20건 범위 안입니다.' });

  S.specs = Object.entries(ITEMS).flatMap(([item, b]) => ELS.map(el => ({ id: `QS-${item}-${el}`, item, cust: '공통', el, min: round3(b[el] * .62), max: round3(b[el] * 1.55), ver: 3, from: '2027-08-01', by: '한서윤' })));
  S.specs.push({ id: 'QS-가람-Au', item: '메인보드 PCB', cust: '가람반도체', el: 'Au', min: .125, max: .27, ver: 1, from: '2027-09-01', by: '한서윤' });

  S.conds = CONDS.map(([cust, item, grade, proc, evid, els, witness, until], i) => ({ id: `CC-${pad(i + 1)}`, cust, item, grade, proc: proc.join(', '), evid: evid.join(', '), els: els.join(', '), witness, until, ver: 2, okBy: '류하민' }));
  const evidOf = l => condOf(l.cust, l.item)[4];
  S.evid = {}; S.lots.forEach(l => S.evid[l.id] = Object.fromEntries(evidOf(l).map(e => [e, l.done || l.stage >= 2 ? { by: '류하민', at: addMin(l.inAt, 40) } : null])));
  S.evid['L-1117-03']['봉인 사진'] = { by: '류하민', at: '2027-11-17 14:20' };
  S.secreps = S.lots.filter(l => l.sec && l.done).slice(-5).map((l, i) => ({ id: `SR-${l.id.slice(2)}`, lot: l.id, cust: l.cust, st: i === 4 ? '담당자 확인 중' : '제출 완료', at: addMin(l.inAt, 3200), by: '제조보고서 Agent', sentBy: i === 4 ? null : '류하민' }));

  // 지식 노트
  const N = S.notes = [];
  SOPS.forEach(([id, title, dept, ver, at, md]) => N.push({ id, title, kind: 'sop', dept, ver, at, valid: '2028-12-31', st: 'approved', by: '소관 부서', okBy: S.depts.find(d => d.id === dept).lead, tags: ['표준서', dept], md }));
  CARDS.forEach(([title, dept, cust, cond, checks, next, src, rel, at, st = 'approved'], i) => N.push({ id: `KC-${String(i + 1).padStart(3, '0')}`, title, kind: 'card', dept, cust, ver: '1', at, valid: st === 'expired' ? '2027-11-10' : i % 9 === 4 ? '2027-12-15' : '2028-11-30', st, by: 'AI 초안', okBy: st === 'draft' ? null : S.depts.find(d => d.id === dept).lead, tags: ['지식카드', dept],
    md: `## 적용 조건\n${cond}\n## 확인 항목\n${checks.map(x => `- ${x}`).join('\n')}\n## 후속 업무\n${next}\n## 근거\n${src}${rel.length ? `\n\n함께 볼 노트 ${rel.map(x => `[[${x}]]`).join(' ')}` : ''}` }));
  CASES.forEach(([id, title, dept, at, a, b, c, d, rel]) => N.push({ id, title, kind: 'case', dept, ver: '1', at, valid: '2029-12-31', st: 'approved', by: 'AI 초안', okBy: '한서윤', tags: ['조치사례', dept], md: `## 현상\n${a}\n## 원인\n${b}\n## 조치\n${c}\n## 결과\n${d}\n\n함께 볼 노트 ${rel.map(x => `[[${x}]]`).join(' ')}` }));
  MEETINGS.forEach(([id, title, dept, at, who, sum, dec, act, rel]) => N.push({ id, title: `${title} ${at.slice(5)}`, kind: 'meeting', dept, ver: '1', at, valid: '2028-12-31', st: 'approved', by: 'AI 초안', okBy: who[0], tags: ['회의', dept], md: `## 요약\n${sum}\n## 결정 사항\n${dec.map(x => `- ${x}`).join('\n')}\n## 실행 항목\n${act.map(x => { const [w, t, u] = x.split(' | '); return `- [ ] [[${w}]] ${t} (${u})`; }).join('\n')}\n\n함께 볼 노트 ${rel.map(x => `[[${x}]]`).join(' ')}` }));
  S.conds.forEach(c => N.push({ id: c.id, title: `${c.cust} ${c.item} 처리조건`, kind: 'cond', dept: '영업·매입팀', cust: c.cust, ver: '2', at: '2027-06-01', valid: c.until, st: 'approved', by: '류하민', okBy: '배도윤', tags: ['처리조건', c.cust], md: `## 적용 범위\n[[${c.cust}]]의 ${c.item}. 보안등급 ${c.grade}.\n## 처리 방법\n${c.proc}\n## 필수 승인과 증빙\n${c.evid.split(', ').map(x => `- ${x}`).join('\n')}\n## 입회\n${c.witness}\n## 분석 요건\n${c.els}\n## 근거\n[[SOP-SEC-01]] 3.1항, [[SOP-SEC-02]] 1.1항` }));
  N.push({ id: 'MEMO-01', title: '이번 주 볼 것', kind: 'memo', dept: '분석팀', owner: 'E07', ver: '1', at: '2027-11-15', valid: '2028-12-31', st: 'approved', by: '한서윤', tags: ['메모'], md: '- [ ] [[AN-1116-01]] Pd 저값. [[KC-005]] 먼저 보기\n- [ ] [[누리통신]] 처리조건 만료 전 갱신 확인. [[CC-03]]\n- [x] 성적서 유효숫자 통일. [[MTG-1006]]\n\n#메모 는 나만 볼 수 있다.' });

  // HRMS 기록
  S.journals = [
    ['2027-11-17', '고은성', 'L-1116-02 커넥터 시료 분석과 대장 등록', '표준용액 재고가 2주치 남음'], ['2027-11-17', '남태오', '용융로 1호 L-1117-01 투입, 출탕 2회', '특이사항 없음'], ['2027-11-17', '류하민', '가람반도체 웨이퍼 스크랩 입고 확인, 봉인 사진 등록', '입회 승인서 회신 대기'], ['2027-11-17', '문가온', '11월 부재 일정 정리', '임채원 출장 등록'], ['2027-11-16', '임채원', '통신 모듈 시료 분해, 검량선 작성', 'Pd 값이 낮게 나와 불용분 확인 필요'], ['2027-11-16', '백승아', '집진 설비 차압 점검', '필터 교체 시기 임박']
  ].map(([date, who, work, note], i) => ({ id: `WJ-${117 - i}`, date, who, work, note, min: [9, 11, 8, 7, 10, 12][i], st: '확인 완료', src: i % 2 ? '음성 메모' : '직접 입력' }));
  S.worklogs = [
    ['2027-11-17 11:05', '남태오', '작업 기록', 'L-1117-01', '서버 보드 710 kg 용융로 1호 투입, 11시 시작', '음성 메모', '다음 근무자 확인'], ['2027-11-17 15:12', '장우진', '작업 기록', 'L-1117-02', '메인보드 PCB 600 kg 투입, 330 kg은 A 구역 보관', '음성 메모', '다음 근무자 확인'], ['2027-11-17 17:50', '장우진', '교대 인수인계', 'L-1117-02', '잔량 330 kg 내일 오전 투입 예정, AN-1117-02 분석 대기', '음성 메모', '확인 대기'], ['2027-11-16 13:08', '남태오', '작업 기록', 'L-1116-01', '통신 모듈 540 kg 전량 투입', '모바일', '다음 근무자 확인'], ['2027-11-16 17:40', '남태오', '교대 인수인계', 'L-1116-02', '커넥터 잉곳 냉각 중, 아침에 시료 채취', '음성 메모', '다음 근무자 확인']
  ].map(([at, who, type, lot, text, src, st], i) => ({ id: `WL-${320 - i}`, at, who, type, lot, text, src, st }));
  S.dailies = ['17', '16', '15', '12', '11', '10'].map((d, i) => ({ id: `DR-11${d}`, date: `2027-11-${d}`, dept: '생산팀', st: '등록 완료', by: '남태오', min: [12, 13, 11, 12, 14, 13][i], text: i === 0 ? '라온서버 서버 보드 710 kg과 마루테크 메인보드 PCB 930 kg이 입고됐고, 두 LOT를 용융로 1호에 투입했습니다. 메인보드 PCB 330 kg은 A 구역에 남아 있습니다. 가람반도체 웨이퍼 스크랩은 입회 승인서를 기다리고 있습니다.' : '입고와 투입이 계획대로 진행됐습니다. 특이사항은 없습니다.', refs: i === 0 ? ['WL-320', 'WL-319', 'WL-318'] : [] }));
  S.meetings = MEETINGS.map(m => ({ id: m[0], title: m[1], dept: m[2], date: m[3], who: m[4].join(', '), st: '확정', dur: '42분' })).reverse();
  S.meetings.unshift({ id: 'MTG-1117', title: '품질 주간회의', dept: '분석팀', date: '2027-11-17', who: '한서윤, 고은성, 서이든, 류하민', st: '초안 확인 중', dur: '31분',
    sum: 'AN-1116-01의 Pd 저값과 표준용액 재고를 논의했다. 재분석은 임채원 복귀 전에 고은성이 맡는다.', dec: ['AN-1116-01은 보관 시료로 재분석한다', '표준용액은 이번 주 안에 발주한다'], act: ['고은성 | 보관 시료 재분석 준비 | 11-18', '문가온 | 표준용액 발주 | 11-19'],
    script: [['한서윤', '통신 모듈 Pd가 또 낮게 나왔는데, 분해 상태는 확인했나요?'], ['고은성', '불용분이 조금 보였습니다. 보관 시료가 있어서 다시 분해해 보겠습니다.'], ['서이든', '표준용액이 2주치밖에 안 남았어요. 이번 주에 발주해야 합니다.'], ['한서윤', '재분석은 채원 님이 돌아오기 전에 은성 님이 맡아 주세요.'], ['류하민', '누리통신에는 회신이 하루 늦는다고 제가 말해 두겠습니다.']] });

  // 업무, 요청, 승인, 대행
  S.tasks = [
    ['TK-208', '재분석', 'AN-1116-01 Pd 보관 시료 재분석', '고은성', 'AN-1116-01', '업무 수행', '2027-11-18 15:00', '품질관리 Agent', '높음'], ['TK-207', '확인', 'AN-1117-01 Cu 대장 값 원자료 대조', '고은성', 'AN-1117-01', '담당 배정', '2027-11-18 11:00', '분석 기록 Agent', '높음'], ['TK-206', '증빙', 'L-1117-03 고객사 입회 승인서 등록', '류하민', 'L-1117-03', '업무 수행', '2027-11-18 12:00', '원료·보안품 Agent', '높음'],
    ['TK-205', '갱신', '누리통신 처리조건 유효기간 갱신', '류하민', 'CC-03', '담당 배정', '2027-11-24 18:00', '회의 결정', '보통'], ['TK-203', '점검', '집진 필터 교체 여부 확인', '백승아', 'KC-042', '업무 수행', '2027-11-17 18:00', '생산관리 Agent', '보통'], ['TK-201', '확인', 'L-1116-02 증빙 사진 묶기', '장우진', 'L-1116-02', '결과 검증', '2027-11-18 17:00', '원료·보안품 Agent', '보통'], ['TK-198', '재분석', '커넥터 Au 2차 분석', '서이든', 'L-1116-02', '종료', '2027-11-15 17:00', '품질관리 Agent', '보통'], ['TK-196', '확인', '표준용액 재고 확인', '문가온', 'MTG-1110', '종료', '2027-11-12 17:00', '회의 결정', '낮음']
  ].map(([id, type, title, who, ref, st, due, from, pr]) => ({ id, type, title, who, ref, st, due, from, pr, at: addMin(due, -1500), log: [{ at: addMin(due, -1500), t: `${from}가 등록` }] }));
  [['TK-206', '2027-11-17 14:22'], ['TK-207', '2027-11-17 16:24']].forEach(([id, at]) => { const t = S.tasks.find(x => x.id === id); t.at = t.log[0].at = at; });
  S.approvals = [
    { id: 'AP-88', kind: 'cert', ref: 'CT-1116-02', title: '다온디스플레이 커넥터 분석 성적서', by: '제조보고서 Agent', at: '2027-11-17 11:42', to: '한서윤', st: '대기' },
    { id: 'AP-87', kind: 'card', ref: 'KC-040', title: '지식카드 검량선 재작성 뒤 소급 범위', by: '지식 Agent', at: '2027-11-16 16:10', to: '한서윤', st: '대기' },
    { id: 'AP-86', kind: 'card', ref: 'KC-041', title: '지식카드 고은 함량 시료의 Ag 침전', by: '지식 Agent', at: '2027-11-17 10:30', to: '한서윤', st: '대기' },
    { id: 'AP-85', kind: 'task', ref: 'TK-198', title: '커넥터 Au 2차 분석 결과 확정', by: '서이든', at: '2027-11-15 15:20', to: '한서윤', st: '승인', okAt: '2027-11-15 16:02' },
    { id: 'AP-84', kind: 'card', ref: 'KC-039', title: '지식카드 복귀 첫날 확인할 것', by: '지식 Agent', at: '2027-08-23 14:00', to: '정하람', st: '승인', okAt: '2027-08-24 09:10' }
  ];
  S.requests = [
    { id: 'RQ-56', at: '2027-11-17 16:40', from: '배도윤', q: '누리통신 L-1116-01 분석은 끝났나요? 고객사 회신일을 알려 주세요.', agents: ['TA-LAB', 'AG-02', 'AG-01'], st: '회신 완료', ans: 'AN-1116-01은 측정이 끝났고 Pd 값이 낮아 재분석 중입니다. 재분석 업무는 고은성에게 11월 18일 15시 기한으로 배정돼 있습니다. 회신일은 담당자 확인이 필요합니다.', src: ['AN-1116-01', 'TK-208', 'KC-005'] },
    { id: 'RQ-55', at: '2027-11-17 13:05', from: '남태오', q: 'L-1116-02 잉곳은 다음 공정으로 넘겨도 되나요?', agents: ['TA-LAB', 'AG-02', 'AG-04'], st: '담당자 이관', ans: '분석 값은 기준 안이지만 성적서가 승인 대기 상태입니다. 진행 여부는 품질 책임자가 정해야 해서 한서윤에게 넘겼습니다.', src: ['AN-1116-02', 'CT-1116-02'] },
    { id: 'RQ-54', at: '2027-11-16 11:20', from: '정하람', q: '이번 주 보안품 입고와 증빙 상태를 정리해 주세요.', agents: ['TA-SAL', 'AG-01', 'AG-06'], st: '회신 완료', ans: '보안품 입고는 2건이고 증빙은 모두 등록됐습니다.', src: ['L-1116-01', 'L-1116-02'] }
  ];
  S.delegs = [
    ['DG-41', '2027-11-17 09:35', '배도윤', '누리통신 Pd 분석은 언제 끝나나요?', '측정은 10시에 끝납니다. 확정 회신일은 대리 담당자가 안내합니다.', 'AI 회신', ['AN-1116-01']], ['DG-42', '2027-11-17 10:50', '남태오', 'L-1116-01 잉곳 시료가 더 필요한가요?', '보관 시료가 남아 있어 추가 채취는 필요하지 않습니다.', 'AI 회신', ['L-1116-01', 'SOP-LAB-01']], ['DG-43', '2027-11-17 13:20', '한서윤', 'AN-1116-01 재분석이 필요한가요?', '최근 20건 범위 아래입니다. 재분석 판단은 담당자 의견이 필요해 고은성에게 넘겼습니다.', '대리 이관', ['KC-005', 'AN-1116-01']], ['DG-44', '2027-11-17 15:05', '류하민', '검출한계 미만은 성적서에 어떻게 적나요?', "'<LOD'로 적고 0이나 추정 수치로 바꾸지 않습니다.", 'AI 회신', ['SOP-LAB-04', 'KC-004']], ['DG-45', '2027-11-17 17:10', '정하람', '다음 주 분석 일정을 확정해 주세요.', '일정 확정은 대행 범위 밖이라 접수만 했습니다.', '본인 확인', []]
  ].map(([id, at, from, q, a, res, src]) => ({ id, abs: 'AB-31', who: '임채원', at, from, q, a, res, src, done: false }));

  S.voices = [
    { id: 'VM-72', dev: 'VR-03 생산팀', who: '장우진', at: '2027-11-17 17:48', sec: 34, st: '등록 완료', type: '교대 인수인계', raw: '메인보드 피씨비 삼백삼십 킬로 남았고요 에이 구역에 있습니다 내일 오전에 먼저 넣어 주세요 분석은 에이엔 일일일칠 다시 공이 기다리는 중이에요', fix: 'L-1117-02 메인보드 PCB 330 kg이 남아 A 구역에 있습니다. 내일 오전에 먼저 투입해 주세요. AN-1117-02 분석을 기다리는 중입니다.', ref: 'WL-318' },
    { id: 'VM-71', dev: 'VR-03 생산팀', who: '백승아', at: '2027-11-17 16:20', sec: 22, st: '초안 확인', type: '작업 기록', raw: '집진 차압이 어 백사십까지 올라갔고요 필터는 저번 달에 (잘 들리지 않음) 갈았습니다', fix: '집진 차압이 140까지 올라갔습니다. 필터 교체일은 [확인 필요]입니다.' },
    { id: 'VM-70', dev: 'VR-02 분석팀', who: '고은성', at: '2027-11-17 15:02', sec: 18, st: '초안 확인', type: '업무일지', raw: '표준 용액 두 주치 남아서 발주 요청했고 커넥터 성적서 초안 봤습니다', fix: '표준용액 2주치가 남아 발주를 요청했습니다. 커넥터 성적서 초안(CT-1116-02)을 확인했습니다.' }
  ];
  S.devices = [['VR-01 운영팀', 92], ['VR-02 분석팀', 71], ['VR-03 생산팀', 58], ['VR-04 영업·매입팀', 84]].map(([id, bat]) => ({ id, bat, last: '2027-11-17 17:50' }));

  // Agent
  S.agents = [
    { id: 'TA-LAB', name: '분석팀 Agent', kind: 'dept', dept: '분석팀', duty: '분석 진행 상황 회신, 분석 기록 조회, 성적서 초안 안내', know: '분석 절차, 성적서 양식', tools: ['lab.get_record', 'lab.recalc', 'kb.search', 'hub.create_task', 'hrms.get_absence'], lv: 4, st: '운영' },
    { id: 'TA-PRD', name: '생산팀 Agent', kind: 'dept', dept: '생산팀', duty: '작업 기록과 인수인계 정리, 사용 이력 안내', know: '작업 점검, 교대 인수인계', tools: ['mes.get_lot', 'mes.get_usage', 'kb.search', 'hub.create_task'], lv: 4, st: '운영' },
    { id: 'TA-SAL', name: '영업·매입팀 Agent', kind: 'dept', dept: '영업·매입팀', duty: '고객사 처리조건 안내, 회신 초안', know: '고객사 처리조건, 보안품 절차', tools: ['cust.get_condition', 'mes.get_lot', 'kb.search', 'hub.create_task'], lv: 4, st: '운영' },
    { id: 'TA-OPS', name: '운영팀 Agent', kind: 'dept', dept: '운영팀', duty: '부재와 대리 담당자 안내, 일일 현황 정리', know: '부재와 업무대행, 정보 보호', tools: ['hrms.get_absence', 'hub.list_tasks', 'kb.search', 'hub.create_task'], lv: 4, st: '운영' },
    { id: 'AG-01', name: '원료·보안품 Agent', kind: 'skill', duty: '처리조건 확인, 증빙과 승인 누락 확인, 입고와 사용 이력 조회', tools: ['mes.get_lot', 'mes.get_usage', 'cust.get_condition', 'cust.check_evidence', 'kb.search'], lv: 3, st: '운영' },
    { id: 'AG-02', name: '분석 기록 Agent', kind: 'skill', duty: '계산과 전사 오류 검증, 규격과 통계 편차, 성적서 초안', tools: ['lab.get_record', 'lab.recalc', 'rule.check_spec', 'stat.deviation', 'kb.search'], lv: 3, st: '운영' },
    { id: 'AG-03', name: '품질관리 Agent', kind: 'skill', duty: '확인 항목 취합, 조치 계획, 재분석 요청, 종료 검증', tools: ['rule.check_spec', 'kb.search', 'hub.create_task', 'hub.request_approval'], lv: 4, st: '운영' },
    { id: 'AG-04', name: '생산관리 Agent', kind: 'skill', duty: '작업 기록과 인수인계 정리, 분석 대기 현황, 일일보고 초안', tools: ['mes.get_usage', 'lab.list_waiting', 'report.draft'], lv: 3, st: '운영' },
    { id: 'AG-05', name: '인력·업무대행 Agent', kind: 'skill', duty: '모드 전환, 대리 담당자 이관, 인수인계', tools: ['hrms.get_absence', 'hub.create_task', 'hub.list_tasks'], lv: 4, st: '운영' },
    { id: 'AG-06', name: '제조보고서 Agent', kind: 'skill', duty: '일일 보고, 분석 성적서, 고객 증빙 초안', tools: ['lab.get_record', 'mes.get_lot', 'report.draft', 'hub.request_approval'], lv: 3, st: '운영' }
  ];
  S.roles = [
    ['director', '공장장', '전체', '전체', '업무, 보고서', '전체'], ['quality', '품질 책임자', '분석, 품질, 생산, 지식', '전체', '성적서, 재분석, 지식카드, 업무', '분석팀, 생산팀'], ['lab', '분석 담당', '분석, 지식', '전체', '없음', '분석팀'], ['sales', '영업·매입 담당', '보안품, 분석 결과, 지식', '전체', '처리조건', '영업·매입팀'], ['prod', '생산 담당', '생산, 지식', '이름 가림', '인수인계', '생산팀'], ['staff', '운영 담당', '인력, 업무 기록, 지식', '이름 가림', '없음', '운영팀'], ['admin', '시스템 관리자', '시스템, Agent, 지식', '이름 가림', 'Agent 설정', '운영팀']
  ].map(([id, name, read, cust, appr, scope]) => ({ id, name, read, cust, appr, scope }));
  S.menuPerms = Object.fromEntries(S.roles.map(x => [x.id, { 'AI 업무지원': 1, '지식관리': 1, '협업관리': 1, '모바일': 1, '업무기록관리': 1, '분석관리': +['director', 'quality', 'lab', 'sales'].includes(x.id), '생산이력관리': +(x.id !== 'staff'), '보안품관리': +['director', 'quality', 'sales'].includes(x.id), '업무대행관리': 1, '모니터링': 1, '성과지표관리': 1, 'Agent 관리': +['director', 'admin'].includes(x.id), '인사·조직관리': +['director', 'staff', 'admin'].includes(x.id), '시스템관리': +['director', 'admin'].includes(x.id) }]));

  S.versions = [
    ['2027-11-08', '모델', 'Qwen4-35B-A3B INT4 r3', '운영', '질의 50건 비교에서 r2보다 응답이 짧고 인용 누락이 줄어 교체'], ['2027-11-08', '프롬프트', 'team-agent v14', '운영', '대행 중 확정 표현 금지 문구 추가'], ['2027-11-05', '지식', 'KB 2027.11.05', '운영', '처리조건 2건 갱신, 만료 1건 제외'], ['2027-10-12', '모델', 'Qwen4-35B-A3B INT4 r2', '복구 가능', '회귀 시험 통과본'], ['2027-10-01', '프롬프트', 'team-agent v13', '복구 가능', '인용 형식 통일'], ['2027-09-03', '모델', 'Qwen 후보 모델 B', '보류', '근거가 없을 때 답을 만들어 적용하지 않음']
  ].map(([at, kind, name, st, note], i) => ({ id: `VER-${26 - i}`, at, kind, name, st, note }));
  S.evals = [['2027-08-20', 71, 68], ['2027-09-17', 78, 74], ['2027-10-15', 84, 80], ['2027-11-12', 88, 84]].map(([at, recall, qa], i) => ({ id: `EV-${i + 1}`, at, recall, qa, model: i < 2 ? 'INT4 r1' : i < 3 ? 'INT4 r2' : 'INT4 r3', by: '오세진', note: ['오프라인 1차', '오프라인 2차', 'Shadow Mode', '승인 기반 실증'][i] }));
  S.limits = DEPTS.map((d, i) => ({ id: d, limit: [600, 900, 1200, 900][i], used: [212, 418, 731, 365][i], err: [2, 3, 5, 4][i] }));
  S.links = [['MES', '입고 LOT, 사용 이력', '5분', '정상'], ['MES', '분석 의뢰와 결과', '5분', '정상'], ['HRMS', '직원, 부재, 업무 기록', '즉시', '정상'], ['음성 메모 기기', '녹음 파일 4대', '즉시', '정상'], ['제조문서 NAS', '표준서와 절차서', '10분', '정상'], ['엑셀 분석관리대장', '과거 기록 이관', '수동', '완료']].map(([sys, data, cyc, st], i) => ({ id: `IF-0${i + 1}`, sys, data, cyc, st, last: i === 5 ? '2027-09-30 18:00' : '2027-11-18 08:30', dir: '읽기 전용' }));
  S.linkErr = [{ at: '2027-11-15 03:10', sys: 'MES', msg: '조회 응답 지연 42초. 재시도 1회 뒤 수신' }, { at: '2027-11-09 12:35', sys: '음성 메모 기기', msg: 'VR-01 연결 끊김. 재연결 뒤 녹음 2건 수신' }];
  S.audit = [];
  [['한서윤', '품질관리 Agent', 'stat.deviation', 'AN-1116-01', '허용'], ['배도윤', '분석팀 Agent', 'lab.get_record', 'AN-1116-01', '허용'], ['장우진', '생산팀 Agent', 'cust.get_condition', '가람반도체', '거부'], ['류하민', '원료·보안품 Agent', 'cust.check_evidence', 'L-1117-03', '허용'], ['남태오', '분석팀 Agent', 'hub.request_approval', 'CT-1116-02', '승인 전환'], ['문가온', '운영팀 Agent', 'hrms.get_absence', '2027-11-17', '허용']]
    .forEach(([who, agent, tool, target, res], i) => S.audit.push({ id: `LOG-${1006 - i}`, at: addMin('2027-11-17 17:20', -i * 47), who, agent, tool, target, res }));
  S.keepDays = 1095;
  S.chats = { 'TA-LAB': [{ me: true, by: 'E04', t: '누리통신 L-1116-01 분석은 어디까지 됐나요?', at: '2027-11-17 16:40' }, { t: S.requests[0].ans, src: S.requests[0].src, at: '2027-11-17 16:40', mode: '업무대행' }] };
  S.runs = []; S.kpiBase = { lead: 5.6, work: 21.4, leadN: 34, workN: 62 };
  S.workMin = [['2027-06', 21.1], ['2027-07', 20.2], ['2027-08', 18.4], ['2027-09', 16.9], ['2027-10', 15.6], ['2027-11', 14.3]];
  return S;
}
