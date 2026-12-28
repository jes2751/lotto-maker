# 비공개 문의 및 권리 행사: 운영 전 점검 (검토용)
**기본값 OFF. 미배포.** 실제 이용자·이전 Firestore 기록은 조회/이동/삭제하지 않았다. 기존 Cloudflare Worker 환경변수, 로깅, 광고 설정 변경 없음.

## 목적·범위
* 일반 건의: 분류·관련 화면·자유기재(최대 1,000자)·접수 시각. 이름/연락처/로그인 불필요, 개별 답변 없음. 개인정보를 기재하지 않도록 명시하며 흔한 이메일/전화/주민번호·URL 형식은 거부한다. 검출 누락 시 개인정보가 포함될 수 있으므로 익명화라고 주장하지 않는다.
* 권리 행사: 별도 분류·요청 내용·접수 시각·무작위 접수번호·비밀 코드 해시·상태. 수집 목적은 권리 행사를 접수하기 위한 최소정보. 코드는 본인확인 수단이 아니며 상태만 반환한다. 개인정보 제공/정정/삭제/처리정지 자체는 이 API에서 수행하지 않는다. 책임자가 승인된 별도 확인 방법으로 본인·대리인 권한 확인 후 승인된 별도 안전한 경로로 처리 결과와 통지 사항을 전달한다. 상태 변경 시 실제 업무 완료를 담당자가 확인한다. 신분증/민감정보를 이 서비스에 제출하지 않는다.
* 보호 수단: 같은 origin JSON POST, 최대 8KiB 스트리밍 읽기, 입력 스키마 제한, 신뢰할 수 없는 문자열은 React의 텍스트 처리, no-store, URL에 접수번호/조회코드 금지, 서버 Turnstile action/host 검증, 네트워크 실패 시 거부. Turnstile 사용 사실 및 외부 처리 범위를 알린다. 원시 IP를 저장하지 않는 전역 시간별 D1 카운터 (시도 일반/권리 각 100, 성공 각 30, 조회 시도 200/성공 100). 이 제한은 IP 분산 남용 또는 전체 차단을 완화하는 보조수단일 뿐이며 별도의 Cloudflare edge rate rule이 필수다. 실패/중복 요청은 보안 시도 카운터를 소비할 수 있지만 문의 레코드를 만들지 않는다.
* 관리자: /internal/support 및 /api/support/admin에 동일한 owner-only Cloudflare Access 애플리케이션 보호를 반드시 설정한다. Worker 자체도 고정 team issuer의 RS256 서명·issuer·audience·owner sub·exp/iat/nbf를 검증한다. 이메일 헤더는 인증 근거가 아니다. 관리자 페이지 HTML에는 레코드를 넣지 않고 독립적으로 보호된 POST로만 조회(최대 100건). 운영자 계정 MFA, 주기적인 권한 점검 필요.
* 보유: 일반 접수 30일 제안, 만료 시 조회에서 즉시 제외. 관리자 파기 기능은 만료 일반 행과 24시간 이상 지난 전역 카운터만 지운다. 권리 접수는 자동 파기하지 않는다. 실제 보유기간·개별 파기 조건·백업/타임트래블 보유 및 복원 후 파기 절차의 별도 확정 필요. 업무 진행 중 자동 파기 금지. 정기 삭제 기능은 활성화하지 않았고, 일일 실행 및 누락 경보 검증이 필요하다.

## 실제 활성화의 조건 (모두 충족되어야 함)
1. 별도의 신규 D1 DB 및 전용 권한 마련. 기존 로또/FireStore 데이터베이스에 이 SQL을 적용하지 않는다. doc/support/schema.sql 을 격리 개발 환경에서 적용하고 실제 Workerd D1 binding adapter를 검증한다. production binding 이름 SUPPORT_DB; 현재 wrangler 설정에 binding이 없다.
2. Cloudflare Access에서 owner-only MFA 적용 및 정확한 앱 audience/팀 issuer/운영자 sub 확인. 직접 workers.dev 주소와 프리뷰, 직접 API 접근, 서명 없는 JWT 등이 실패하는지 독립 검증한다. 실제 비밀 키/인증자료는 Git에 저장하지 않는다.
3. Turnstile 등록(허용 도메인 lotto-maker.cloud, action support-general/support-rights/support-status) 및 서버 검증. 위젯·중복·만료·오류·모바일 접근성 및 장애 대처 검증. 검증 관련 IP/외부 서비스 정보 취급을 개인정보처리방침에 정확히 반영한다.
4. 일반 접수/조회 rate rule을 Worker 앞단에 구성하고 실제 POST 남용 제한을 확인. 직접 접근과 preview 우회 경로를 차단한다. 문의 요청 본문, 코드, JWT 헤더, 응답 전문, 사용자가 입력한 문구의 로그/트레이스/예외 추적 저장 비활성·검증 및 접근권한 확인. 현재 호스팅 설정만으로 이를 보증하지 않는다.
5. 운영자/담당부서 및 실제 모니터링되는 연락 수단과 권리 행사 방법 및 고지 공개. 적용되는 법정 기한(해당되는 경우 10일 등), 본인·대리인 확인, 처리 거부 사유 및 통지, 상급 이의 절차를 확인. 코드 입증만으로 본인 확인을 완료해서는 안 된다. 민감 자료의 제출 요청을 이 서비스에서 하지 않는다. 접수 건 모니터링, 장애 시 대체 채널, 응답 경로 대응을 실제로 테스트한다. 이 절차가 준비되지 않으면 상담 및 권리행사 채널은 운영하지 않는다.
6. 일반 건의 30일 만료 파기 운영자 확인 및 일일 정기 정리·실패 알림 방법 구성. 권리 행사의 처리 후 보유/파기·증빙 처리 방침 별도 승인. Cloudflare D1 저장 지역/전송 및 위탁 정보, 백업/TTR 보유, 복구 시 만료 자료 재파기 확인. 이전 Firestore 데이터 및 Cloudflare 접근 로그의 보유, 파기, 개인정보 처리 범위는 이 신규 기능과 별도로 확인.
7. 공개 개인정보처리방침 문구, 담당자/연락/절차, 실제 처리 항목·목적·법적 근거·보유 기간·수탁자/지역/이전 및 권리행사 수단 검토 후 Worker 바인딩 SUPPORT_PRIVACY_NOTICE에 승인된 운영 사실을 입력. 코드 상의 텍스트만으로 법적 준수 또는 AdSense 승인을 주장하지 않는다.

## Runtime-only configuration
No build-time NEXT_PUBLIC flag. Required core: SUPPORT_DB, SUPPORT_OPERATION_APPROVED=1, SUPPORT_LOGGING_REVIEWED=1, SUPPORT_RATE_RULES_READY=1, SUPPORT_ORIGIN=https://lotto-maker.cloud, SUPPORT_ACCESS_ISSUER=https://<team>.cloudflareaccess.com, SUPPORT_ACCESS_AUDIENCE, SUPPORT_OWNER_SUB, SUPPORT_TURNSTILE_SITEKEY, SUPPORT_TURNSTILE_SECRET, SUPPORT_OPERATOR, SUPPORT_PRIVACY_NOTICE. General additionally SUPPORT_GENERAL_ENABLED=1 and SUPPORT_GENERAL_RETENTION_READY=1. Rights separately SUPPORT_RIGHTS_ENABLED=1, SUPPORT_RIGHTS_PROCESS_APPROVED=1 and SUPPORT_RIGHTS_PROCEDURE (clear actual contact, verification/response and retention instructions). Each approval marker denotes an actual verified operational condition; never toggle to bypass review. Both default off. No changes to wrangler configuration in this PR. Do not share test or production credentials.
 
## Verification
- Synthetic in-memory SQLite adapter runs the same parameterized D1 SQL and separate tables; no remote credentials needed. Signed RSA fixture tests verify authentication protocol. Tests simulate Turnstile responses and never ask Cloudflare to verify an actual person. No live request submission or production changes.
- Sources: [Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/), [Turnstile server-side verification](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [D1 SQL API](https://developers.cloudflare.com/d1/worker-api/d1-database/).
