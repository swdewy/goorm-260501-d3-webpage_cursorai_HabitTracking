# IDO LOG

행동과 감정을 3초 안에 기록하고, 날짜 타일과 통계로 흐름을 확인하는 미니멀 습관 기록 웹앱입니다.

## 프로젝트 한눈에 보기

- 서비스명: `IDO LOG`
- 형태: 정적 프론트엔드 앱 (서버/API 없음)
- 목적: 기록 부담은 낮추고, 감정/행동 패턴 인사이트는 빠르게 확인
- 저장 방식: 브라우저 `LocalStorage` (`ido_logs`)

## 주요 기능

### 1) 빠른 기록 입력

- 행동 텍스트 + 감정(`good / neutral / bad`) 선택 후 저장
- 내용/감정 필수 유효성 검사
- 기록 생성 시점(`createdAt`) 기준으로 최신순 관리

### 2) 90일 타일 시각화

- 최근 90일 날짜를 타일로 표시
- 상태별 색상 구분
  - 기록 없음: 회색
  - 좋음(`good`): 초록
  - 보통(`neutral`): 노랑
  - 힘듦(`bad`): 빨강
- 날짜 클릭 시 해당 일자의 기록 목록 조회/관리

### 3) 타임라인 관리

- 기본 선택 날짜는 오늘
- 선택 날짜 기록을 최신순으로 표시
- 항목별 수정/삭제 지원

### 4) 감정 인사이트 및 통계

- 최근 7일 감정 분포 요약
- 힘듦 비율 증가 시 경고형 메시지 제공
- 통계 기간 토글(`7일 / 30일`)
- 좋음/보통/힘듦/총 기록 수 집계
- 최근 8주 완료일 수(기록이 존재한 날짜 수) 주간 분석

## 기술 스택

- HTML
- CSS
- JavaScript (Vanilla)
- LocalStorage
- GitHub Pages (배포 대상)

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

## 로컬 실행 방법

### 방법 A) 파일 직접 열기

- `index.html`을 브라우저에서 직접 열기

### 방법 B) 로컬 서버 실행

```bash
python3 -m http.server 4174
```

- 접속 주소: `http://localhost:4174`

## 파일 구조

```text
.
├── index.html   # 앱 구조
├── styles.css   # UI 스타일
├── app.js       # 상태/렌더링/저장 로직
└── README.md
```

## 배포 (GitHub Pages)

1. GitHub 저장소 `Settings` -> `Pages`
2. `Deploy from a branch` 선택
3. `main` 브랜치 / 루트(`/`) 저장
4. 발급된 URL로 접속

## 참고

- [HabitKit](https://www.habitkit.app/)
- [Apple iOS HIG](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios)
