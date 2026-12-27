# UPDATE_GUIDE.md — 우리 가족 식단&레시피 누적 운영 가이드

이 앱은 **화면(UI) 코드와 데이터(JSON)가 100% 분리**되어 있습니다.  
매주 또는 매월 새 주차를 추가할 때 `src/components/`나 `src/App.jsx`는 전혀 수정하지 않고 **`src/data/` 폴더의 JSON 파일만 업데이트**하면 앱에 자동 반영됩니다.

---

## 1. 데이터 파일 구조 (`src/data/`)

| 파일 | 역할 |
| --- | --- |
| `src/data/weeks.json` | 주차별 식단, 조리 일정(병렬 타임라인), 쿠팡 장보기 목록 배열 |
| `src/data/recipes.json` | 마스터 레시피 DB (초기 28종, `id` 값으로 `weeks.json`과 자동 연결) |
| `src/data/tips.json` | 보관·재가열·25개월 안전 기준 가이드 카드 |

### 자동 동작 규칙
- **기본 주차 자동 선택**: `weeks.json`의 각 주차 `startDate`(`YYYY-MM-DD`)를 기준으로 **가장 최신 주차가 기본 선택**됩니다.
- **`이번 식단` 배지 자동 연동**: 선택된 주차의 `featuredRecipeIds`, `days[].breakfastRecipeIds`, `days[].dinnerRecipeIds`, `cookingSessions[].recipeIds`에 포함된 레시피가 자동으로 레시피 탭의 `이번 식단` 필터와 배지에 표시됩니다.
- **브라우저 저장(`localStorage`) 키 분리**: 냉동실 재고, 조리 타임라인 체크, 장보기 체크, 어린이집 점심 메모는 모두 `weekId` 단위로 분리 저장되므로 과거 주차를 열어도 기존 기록이 덮어씌워지지 않습니다.

---

## 2. 새 주차 추가 방법 (`src/data/weeks.json`)

배열에 아래 스키마에 맞춘 새 주차 객체를 추가합니다. (순서와 무관하게 `startDate` 최신순으로 정렬됩니다.)

```json
{
  "id": "2027-W01",
  "label": "2주차 (1/4 ~ 1/10)",
  "period": "2027.01.04(월) ~ 2027.01.10(일)",
  "startDate": "2027-01-04",
  "endDate": "2027-01-10",
  "cookSummary": "1/6(수)·1/10(일) 정규 조리",
  "operationNote": "주 2회(일·수) 정규 루틴 운영 메모",
  "initialFreezer": {
    "porridge": 4,
    "porridgeTarget": 4,
    "porridgeLabel": "소고기 단호박죽",
    "dinnerStock": 2,
    "dinnerStockTarget": 4,
    "dinnerStockLabel": "저녁 국·덮밥소스"
  },
  "featuredRecipeIds": [
    "beef-sweet-pumpkin-porridge",
    "chicken-veggie-curry",
    "clear-cabbage-beef-soup"
  ],
  "recipeBadges": {
    "beef-sweet-pumpkin-porridge": "이번 식단"
  },
  "days": [
    {
      "date": "2027-01-04",
      "shortDate": "1/4",
      "dayOfWeek": "월",
      "isWeekday": true,
      "tags": ["정규 루틴"],
      "breakfast": "소고기 단호박죽",
      "breakfastRecipeIds": ["beef-sweet-pumpkin-porridge"],
      "dinner": "진밥 + 닭안심 채소 카레 + 배추 맑은 소고기국",
      "dinnerRecipeIds": ["chicken-veggie-curry", "clear-cabbage-beef-soup"],
      "solheeSub": "닭안심 채소 카레",
      "daycareLunch": "어린이집 점심 메뉴 (선택 입력)",
      "memo": "중복 방지 체크 완료"
    }
  ],
  "cookingSessions": [
    {
      "id": "cook-2027-01-06",
      "date": "2027-01-06",
      "title": "1/6(수) 저녁 정규 조리",
      "timeLabel": "저녁 19:00 · 50분",
      "durationMinutes": 50,
      "equipment": ["인덕션 2구", "전자레인지 찜기", "에어프라이어 없음"],
      "recipeIds": ["chicken-veggie-curry", "clear-cabbage-beef-soup"],
      "summary": "카레 소스 + 배추 소고기국 동시 조리",
      "timeline": [
        {
          "id": "step-1",
          "range": "00~10분",
          "zone": "손질",
          "task": "재료 계량 및 1cm 절단",
          "timerMinutes": 5,
          "timerLabel": "손질 체크 5분"
        }
      ]
    }
  ],
  "shoppingLists": [
    {
      "id": "shop-2027-01-05",
      "title": "1/5(화) 쿠팡 로켓프레시 주문",
      "orderDate": "2027-01-05",
      "orderTimeLabel": "1/5(화) 밤 20시 주문",
      "summary": "닭안심 · 알배추 · 감자 · 당근",
      "categories": [
        {
          "name": "육류·수산물",
          "items": [
            {
              "id": "w01-meat-1",
              "name": "닭안심",
              "amount": "200~300g",
              "usage": "닭안심 채소 카레"
            }
          ]
        },
        {
          "name": "채소(손질·냉동 활용)",
          "items": []
        },
        {
          "name": "기성품·기타",
          "items": []
        },
        {
          "name": "기본 상비품 확인",
          "items": []
        }
      ]
    }
  ]
}
```

> **주의:** 장보기 항목의 `id`는 전체 주차에서 중복되지 않게 `w01-meat-1`처럼 주차 접두어를 붙이는 것을 권장합니다.

---

## 3. 새 레시피 추가 방법 (`src/data/recipes.json`)

```json
{
  "id": "unique-kebab-id",
  "name": "메뉴명",
  "category": "아침 죽",
  "emoji": "🥣",
  "cookTime": 25,
  "freezable": true,
  "freezeLabel": "냉동 가능 (2주)",
  "summary": "한 줄 요약",
  "ingredients": [
    { "name": "재료명", "amount": "200g", "note": "손질 메모" }
  ],
  "steps": [
    { "heat": "중불", "time": "3분", "instruction": "조리 순서 설명" }
  ],
  "portions": {
    "jain": "자인 1끼/소분 분량",
    "solhee": "솔희 서브 분량"
  },
  "storage": {
    "fridge": "냉장 최대 72시간",
    "freezer": "냉동 가능 · 2주 이내 소비",
    "reheat": "전날 밤 냉장 해동 → 전자레인지 1분 30초~2분"
  },
  "safetyCheckpoints": [
    "1cm 이하 절단 및 중심부 완전 가열 확인"
  ]
}
```

`category` 값은 아래 4개 중 하나를 사용해야 필터 칩과 색상이 정확히 매칭됩니다.
- `아침 죽`
- `덮밥·카레`
- `국·탕`
- `집어먹는 반찬`

---

## 4. 로컬 실행 · 빌드 · 배포 명령어

```bash
# 1. 개발 서버 실행 (로컬 미리보기)
npm run dev

# 2. 정적 배포용 프로덕션 빌드 (dist/ 생성)
npm run build

# 3. 빌드 결과물 로컬 확인
npm run preview

# 4. GitHub Pages 배포 (gh-pages 브랜치 자동 푸시)
npm run deploy
```

### GitHub Actions 자동 배포 (권장)
저장소 내 `.github/workflows/deploy.yml`이 이미 구성되어 있습니다.
1. GitHub 저장소 생성 후 `main` 브랜치에 push합니다.
2. GitHub 저장소의 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 변경합니다.
3. 이후 `src/data/weeks.json` 또는 `recipes.json`을 수정해 `main`에 push하면 자동으로 무료 정적 사이트가 재배포됩니다.
4. `vite.config.js`에 `base: './'`가 설정되어 있어 GitHub Pages 하위 경로(`https://아이디.github.io/저장소명/`)에서도 CSS·JS·아이콘 경로가 깨지지 않습니다.
