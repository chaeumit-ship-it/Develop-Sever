// 브라우저용 전역 스크립트를 Node에서 불러오는 시험 도우미
const fs = require('fs'), vm = require('vm'), path = require('path');
const code = ['seed-notes', 'seed', 'engine'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
module.exports = () => { const c = vm.createContext({ console }); vm.runInContext(code + ';globalThis.api={init(){S=buildSeed();return S},verify,evalRecall,evalQA,runAgent,kbSearch,createTask,decide,by,leadByMonth,draftCert,setEvidence,noteVisible}', c); return c.api; };
