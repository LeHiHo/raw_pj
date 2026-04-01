# 공공 법령정보 호출 및 파싱 개발 문서

## 개요

이 프로젝트는 국가법령 Open API를 브라우저에서 직접 호출하지 않고, Next.js 서버 레이어에서 중계한 뒤 프론트엔드에 정규화된 형태로 전달한다.

목표는 다음 3가지다.

1. API 키 `LAW_API_OC`를 서버에만 보관한다.
2. 국가법령 원본 응답의 들쭉날쭉한 구조를 서비스 내부 타입으로 정규화한다.
3. API 키가 없거나 공공 API가 실패해도 목업 데이터로 UI를 계속 확인할 수 있게 한다.

핵심 구현 파일:

- [lib/law-api.ts](/Users/hojin/dev/raw_pj/lib/law-api.ts)
- [app/api/laws/search/route.ts](/Users/hojin/dev/raw_pj/app/api/laws/search/route.ts)
- [app/api/laws/[id]/route.ts](/Users/hojin/dev/raw_pj/app/api/laws/[id]/route.ts)
- [lib/types.ts](/Users/hojin/dev/raw_pj/lib/types.ts)

## 환경변수

프로젝트 루트의 `.env.local`에 아래 값을 둔다.

```env
LAW_API_OC=발급받은_OC값
```

현재 구현은 `process.env.LAW_API_OC`를 읽는다.

관련 함수:

- `getApiCredential()`

키가 없으면 실데이터 호출을 하지 않고 목업 데이터를 반환한다.

## 사용 중인 외부 엔드포인트

### 1. 법령 검색

엔드포인트:

```text
https://www.law.go.kr/DRF/lawSearch.do
```

현재 주요 파라미터:

- `OC`: 인증키
- `type=JSON`
- `target=eflaw`
- `search=1`
- `query`: 검색어
- `display`: 조회 개수
- `page`: 페이지 번호
- `sort`: 정렬값
- `nw`: 현행/시행예정/연혁 상태 코드

예시:

```text
https://www.law.go.kr/DRF/lawSearch.do?OC=...&target=eflaw&type=JSON&search=1&query=화학물질&display=50&page=1
```

### 2. 법령 상세

엔드포인트:

```text
https://www.law.go.kr/DRF/lawService.do
```

현재 주요 파라미터:

- `OC`: 인증키
- `type=JSON`
- `target=law`
- `ID`: 법령 ID

예시:

```text
https://www.law.go.kr/DRF/lawService.do?OC=...&target=law&type=JSON&ID=000162
```

참고:

- 검색 응답에는 `법령ID`와 `법령일련번호(MST)`가 함께 올 수 있다.
- 현재 상세 조회는 `ID` 기준으로 호출한다.
- 원문 링크는 `MST`가 있으면 `lsiSeq`, 없으면 `lsId` 기준으로 생성한다.

## 내부 API 구조

프론트엔드는 국가법령 API를 직접 치지 않고 아래 내부 API만 사용한다.

### `GET /api/laws/search`

쿼리 파라미터:

- `q`: 검색어
- `topic`: 내부 주제 slug
- `ministry`: 소관부처
- `status`: `현행 | 시행예정 | 연혁 | 전체`
- `sort`: `relevance | effectiveDate`

응답 형태:

```json
{
  "items": [
    {
      "id": "000162",
      "mst": "276815",
      "title": "화학물질관리법",
      "ministry": "기후에너지환경부",
      "category": "법률",
      "promulgationDate": "20251001",
      "effectiveDate": "20251001",
      "status": "현행",
      "sourceLink": "https://www.law.go.kr/lsInfoP.do?lsiSeq=276815",
      "topicSlugs": ["chemicals"],
      "summary": "기후에너지환경부 소관 환경 법령입니다."
    }
  ],
  "total": 1,
  "fromMock": false
}
```

### `GET /api/laws/:id`

경로 파라미터:

- `id`: 법령 ID

응답 형태:

```json
{
  "item": {
    "id": "000162",
    "title": "화학물질관리법",
    "officialTitle": "화학물질관리법",
    "ministry": "기후에너지환경부",
    "category": "법률",
    "promulgationDate": "20251001",
    "effectiveDate": "20251001",
    "status": "현행",
    "sourceLink": "https://www.law.go.kr/lsInfoP.do?lsId=000162",
    "topicSlugs": ["chemicals"],
    "summary": "...",
    "aiSummaryPending": false,
    "relatedLaws": []
  },
  "fromMock": false
}
```

## 호출 흐름

### 검색 흐름

1. 브라우저가 `/api/laws/search`를 호출한다.
2. `app/api/laws/search/route.ts`가 쿼리 파라미터를 읽는다.
3. `searchLaws()`가 호출된다.
4. `LAW_API_OC`가 있으면 국가법령 검색 API를 호출한다.
5. `normalizeSearchPayload()`로 응답을 `LawSummary[]`로 변환한다.
6. 내부 필터 `applyFilters()`로 주제/부처/상태/정렬을 적용한다.
7. 최종 결과를 JSON으로 반환한다.

### 상세 흐름

1. 브라우저가 `/api/laws/:id`를 호출한다.
2. `app/api/laws/[id]/route.ts`가 path param을 읽는다.
3. `getLawDetail()`이 호출된다.
4. `LAW_API_OC`가 있으면 국가법령 상세 API를 호출한다.
5. `normalizeDetailPayload()`가 응답을 `LawDetail`로 변환한다.
6. 파싱 실패 시 목업 상세 데이터로 fallback 한다.
7. 성공 시 정규화된 상세 JSON을 반환한다.

## 검색 응답 파싱 규칙

검색 응답은 대체로 `LawSearch.law[]` 구조를 사용하지만, 키 형태가 바뀔 수 있어 아래를 유연하게 읽는다.

루트 후보:

- `LawSearch`
- `lawSearch`
- 응답 루트 자체

배열 후보:

- `law`
- `laws`
- `법령`

현재 읽는 주요 필드:

- 제목: `법령명한글`, `법령명`, `lawNameKor`, `LM`, `법령명약칭`
- 부처: `소관부처명`, `minister`, `소관부처`
- 법종: `법종구분`, `법종구분명`, `lawType`
- 공포일: `공포일자`, `공포일`, `promulgationDate`
- 시행일: `시행일자`, `시행일`, `effectiveDate`
- 상태: `현행연혁코드명`, `시행상태`, `nw`
- MST: `MST`, `lsiSeq`, `법령일련번호`
- ID: `ID`, `법령ID`, `lawId`

정규화 결과는 `LawSummary` 타입으로 맞춘다.

## 상세 응답 파싱 규칙

상세 응답은 검색 응답보다 구조가 더 복잡하다. 실제로 핵심 메타는 `법령.기본정보` 아래에 들어오는 경우가 많다.

현재 읽는 주요 경로:

- 제목: `기본정보.법령명_한글`
- 법령 ID: `기본정보.법령ID`
- 소관부처: `기본정보.소관부처.content`
- 법종: `기본정보.법종구분.content`
- 공포일: `기본정보.공포일자`
- 시행일: `기본정보.시행일자`

상태는 응답마다 차이가 있어 아래 후보를 순서대로 본다.

- `현행연혁코드명`
- `현행연혁코드`
- `기본정보.현행연혁코드`
- `시행상태`

요약은 현재 아래 순서로 추출한다.

- `법령개요`
- `제개정이유.제개정이유내용`
- `제개정이유.content`

참고:

- `제개정이유내용`은 배열/중첩 배열 형태일 수 있어 현재는 문자열로 단순 압축해서 사용한다.
- 향후에는 사람이 읽기 쉬운 요약 문장만 추출하도록 별도 후처리가 필요하다.

## 내부 타입

핵심 타입은 [lib/types.ts](/Users/hojin/dev/raw_pj/lib/types.ts)에 있다.

### `LawSummary`

검색 결과 카드와 리스트에 쓰는 최소 정보다.

- `id`
- `mst`
- `title`
- `ministry`
- `category`
- `promulgationDate`
- `effectiveDate`
- `status`
- `sourceLink`
- `topicSlugs`
- `summary`

### `LawDetail`

상세 화면에서 쓰는 타입이며 `LawSummary`를 확장한다.

추가 필드:

- `officialTitle`
- `contactAgency`
- `aiSummaryPending`
- `relatedLaws`

## 목업 fallback 정책

실데이터를 못 쓰는 경우에도 화면 개발을 계속할 수 있도록 fallback 이 들어 있다.

목업으로 떨어지는 경우:

1. `LAW_API_OC`가 없을 때
2. 외부 API 호출이 실패했을 때
3. 상세 응답 정규화에 실패했을 때

관련 데이터:

- [lib/mock-laws.ts](/Users/hojin/dev/raw_pj/lib/mock-laws.ts)

응답에는 아래 플래그가 포함된다.

- `fromMock: true`
- `warning: ...`

## 캐싱과 fetch 정책

외부 API 호출은 `fetch()`에서 아래 정책을 사용한다.

- `Accept: application/json`
- `next: { revalidate: 60 }`

즉, 동일 요청은 최대 60초 단위로 재검증될 수 있다.

주제 목록은 `unstable_cache()`로 1시간 캐싱한다.

## 현재 한계와 주의사항

### 1. 검색어가 너무 넓으면 비의도 결과가 섞인다

예를 들어 `환경`이나 `화학` 같은 넓은 키워드는 환경법 외 결과가 포함될 수 있다.

개선 아이디어:

- 환경부/기후에너지환경부 우선 정렬
- 환경 도메인 화이트리스트
- 주제별 보조 키워드 조합

### 2. 상세 요약이 너무 길 수 있다

현재 `제개정이유`를 거의 그대로 압축해서 넣기 때문에 API 응답에 따라 summary가 길어진다.

개선 아이디어:

- 첫 문단만 추출
- `◇ 개정이유`, `◇ 주요내용` 단위로 잘라서 요약
- AI 요약 슬롯과 분리

### 3. 상세 링크 생성 기준이 혼합되어 있다

현재는:

- `mst`가 있으면 `lsiSeq`
- 없으면 `lsId`

상세 API와 원문 링크가 항상 같은 기준을 쓰는지 추가 검증이 필요하다.

## 실제 점검 결과

현재 구현 기준으로 아래는 실데이터 응답이 확인됐다.

### 검색 API

요청:

```text
GET /api/laws/search?q=화학물질&topic=chemicals&status=현행
```

결과:

- `200 OK`
- `fromMock: false`
- 실제 법령 목록 반환

### 상세 API

요청:

```text
GET /api/laws/000162
```

결과:

- `200 OK`
- `fromMock: false`
- `화학물질관리법` 상세 메타 반환

## 유지보수 체크리스트

공공 법령정보 연동 수정 시 아래를 같이 확인한다.

1. 검색 API 원본 구조가 바뀌지 않았는지
2. 상세 API 핵심 메타가 `기본정보` 아래에 유지되는지
3. `LawSummary`, `LawDetail` 타입과 UI 사용 필드가 맞는지
4. `fromMock` 플래그와 `warning` 메시지가 의도대로 유지되는지
5. `pnpm test`
6. `pnpm build`
