# 환경법 찾기 MVP

국가법령 Open API를 내부 API로 감싼 환경법 웹 서비스 MVP입니다.

## 시작하기

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

`LAW_API_OC`를 넣지 않아도 목업 데이터로 화면을 확인할 수 있습니다.

## 내부 API

- `GET /api/topics`
- `GET /api/topics/:topic/laws`
- `GET /api/laws/search`
- `GET /api/laws/:id`
