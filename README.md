# HANMIN Agent Hub 완성형 프로토타입

제조AI특화 스마트공장 사업계획서의 14개 모듈 43개 기능에 옵시디언형 지식 볼트, AgentScope 기반 Agent 스튜디오, Qwen4 로컬 LLM 콘솔을 더해 실제 제품처럼 눌러 볼 수 있게 만든 화면입니다. 직원, 고객사, 수치는 모두 가상입니다.

## 여는 방법
`index.html`을 브라우저로 엽니다. 설치와 인터넷 연결이 필요 없습니다.

## 먼저 볼 것
1. 위쪽 **데이터 흘려보기**. 보안품 LOT 한 건이 입고부터 지식 등록까지 17단계로 지나갑니다.
2. **지식 볼트**. 질문하면 근거로 쓴 노트에 불이 들어옵니다.
3. **Agent 스튜디오**. 도구 권한을 끄고 다시 실행하면 차단되는 것을 볼 수 있습니다.
4. 오른쪽 위 이름을 눌러 사람을 바꾸면 메뉴, 고객사 이름, 승인 권한이 달라집니다.

## 실제로 계산하는 것과 흉내 내는 것
`docs/plan.md`에 표로 정리했습니다. 문장 생성, 음성 인식, GPU 수치, MES 수신은 시뮬레이션입니다.

## 시험
```
node --test tests/engine.test.js
node tests/screens.js
node tests/clicks.js
```
화면 시험에는 Playwright가 필요합니다.

글꼴은 Pretendard(SIL Open Font License)이며 라이선스 전문은 `assets/PRETENDARD-LICENSE.txt`에 있습니다.
