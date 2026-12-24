# 이름 골목

간판 맡기기 전에, 그 이름이 이미 걸린 골목을 걸어 보세요.

가게 이름을 정하는 예비 사장이 이름을 넣으면, AI 답변에 같은 이름으로 나온 업체들의 간판을 골목으로 보여 주는 서비스입니다. 지금 만드는 중입니다.

데이터 출처: [GenRank.com](https://www.genrank.com)

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
npm run dev
```

API 키는 `.env.example`을 `.env.local`로 복사해 넣습니다. 키는 서버에서만 쓰며 저장소에 올리지 않습니다.

## 점검

```bash
npm run build
npm run typecheck
npm test
npm run check:keys -- --built
```
