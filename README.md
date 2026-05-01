# IDO LOG

행동과 감정을 빠르게 기록하고, 타일 시각화로 일상의 흐름을 직관적으로 확인하는 미니멀 액티비티 앱입니다.

## 프로젝트 개요

- 서비스명: `IDO LOG`
- 컨셉: 행동 중심 + 감정 기반 기록
- 목표: 아무 생각 없이 3초 기록, 나중에 흐름으로 자기 이해
- 구현 방식: 순수 프론트엔드 정적 앱 (서버/API 없음)

## 기술 스택

- HTML
- CSS
- JavaScript (Vanilla)
- LocalStorage (`ido_logs`)
- 배포: GitHub Pages

## 핵심 기능

### 1) 기록 입력 (3초 UX)

- 행동 텍스트 입력
- 감정 선택:
  - `good` (😄 좋음)
  - `neutral` (😐 보통)
  - `bad` (😩 힘듦)
- 저장 유효성 검사 (내용/감정 필수)

### 2) 타일 기반 시각화

- 최근 90일 날짜 타일 표시
- 상태 색상:
  - 기록 없음: 회색
  - 좋음: 초록
  - 보통: 노랑
  - 힘듦: 빨강
- 날짜 클릭 시 해당 날짜 기록 조회/관리

### 3) 타임라인 관리

- 선택 날짜 기록 리스트 표시 (기본: 오늘)
- 최신순 정렬
- 항목별 수정/삭제 지원

### 4) 감정 흐름 인사이트

- 최근 7일 기준 감정 분포 요약
- 힘듦 증가 시 경고형 메시지 제공

### 5) 통계 확장 (Phase 2)

- 감정 통계 기간 토글 (`7일 / 30일`)
- 좋음/보통/힘듦/총 기록 수 집계
- 최근 8주 완료일 수(기록 존재 날짜) 주간 막대 분석

## UI/UX 설계 방향

- HabitKit 스타일의 다크 카드 + 타일 중심 레이아웃 참고
- iOS HIG 원칙 기반 단순한 정보 계층과 명확한 터치 인터랙션 적용
- 모바일 우선 반응형, 접근성 기본 요소(`aria`, 포커스 표시, ESC 닫기) 반영

참고:
- [HabitKit](https://www.habitkit.app/)
- [Apple iOS HIG](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)

## 데이터 구조

저장 키: `ido_logs`

```json
[
  {
    "id": "1714540100000-ab12cd",
    "date": "2026-05-01",
    "content": "10분 산책",
    "emotion": "good",
    "createdAt": "2026-05-01T06:08:20.000Z"
  }
]
```

## 로컬 실행

### 방법 A: 파일 직접 열기

- `index.html`을 브라우저에서 직접 열면 실행됩니다.

### 방법 B: 로컬 서버 실행

```bash
python3 -m http.server 4173
```

브라우저에서 `http://localhost:4173` 접속

## GitHub Pages 배포

1. GitHub 저장소 생성
2. 프로젝트 파일 업로드
3. 저장소 `Settings` -> `Pages`
4. `Deploy from a branch` 선택
5. `main` 브랜치 / 루트(`/`) 선택 후 저장
6. 발급된 URL로 접속

## 파일 구조

```text
.
├── index.html   # 앱 구조
├── styles.css   # UI 스타일
├── app.js       # 상태/렌더링/저장 로직
└── README.md
```

## 향후 확장 아이디어

- 행동-감정 패턴 분석 (특정 행동과 감정 상관 추적)
- 월간 리포트 자동 생성
- 데이터 백업/복원 UX 개선
