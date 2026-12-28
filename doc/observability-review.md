# 웹 Worker 로그 최소화 검토안

상태: 소스 설정 검토용. 실제 운영 설정에는 아직 적용하지 않았습니다.

- Workers의 일반 진단 로그는 유지합니다. 자동 호출 상세 로그는 비활성화하고 샘플링 비율은 1로 유지해 오류 로그 표본 손실을 추가하지 않습니다.
- 요청별 Traces는 비활성화하며 관측 데이터 외부 내보내기 목적지는 빈 배열로 명시합니다.
- 요청 URL의 쿼리 문자열은 Workers Logs 및 Traces에서 제거하도록 설정합니다. 본문, 헤더, 로그 메시지 자체, 예외 정보 및 모든 요청 메타데이터를 제거한다는 의미는 아닙니다.
- Workers Issues는 장애 식별을 위해 유지합니다. 일부 실패 정보와 로그가 처리될 수 있습니다.
- 실제 적용 시 요청별 상세 내역과 분산 추적의 문제 분석 능력이 줄어듭니다. 이후 승인된 환경에서 합성 요청만으로 일반 오류 진단과 설정 유효성을 확인해야 합니다.

운영 로그 접근 권한, 계정 측 보관기간·파기 설정, 기존 저장 로그, 기타 외부 수집 및 계정 수준 설정은 이 변경에서 확인하거나 변경하지 않습니다. 별도 draw-sync Worker의 설정 역시 여기에서 변경하지 않습니다.

공식 참고:
- https://developers.cloudflare.com/workers/observability/logs/workers-logs/
- https://developers.cloudflare.com/workers/wrangler/configuration/#observability

고정 Wrangler 4.177.0의 설치된 JSON Schema와 로컬 설정 검사로 필드 호환성을 확인합니다. 배포나 실제 로그 조회는 검증 범위에 포함하지 않습니다.
