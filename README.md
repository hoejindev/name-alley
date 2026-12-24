# 이름 골목

**간판 맡기기 전에, 그 이름이 이미 걸린 골목을 걸어 보세요.** → [name-alley.vercel.app](https://name-alley.vercel.app)

![온유 골목. 밤 골목 가운데에 내 간판 "온유"가 켜져 있고 양옆에 같은 이름으로 시작하는 가게들이 서 있다](https://name-alley.vercel.app/api/picture?name=%EC%98%A8%EC%9C%A0)

가게 이름을 정하는 예비 사장이 간판을 맡기기 직전에 여는 서비스입니다. 생각해 둔 이름을 넣으면, AI 답변에 같은 이름으로 나온 가게들의 간판이 골목으로 이어지고 그 끝에 내 간판이 켜집니다.

## 이번 주에 찾은 것

> 이름에 **‘하늘’**이 들어간 28곳 중 **15곳이 장례** 간판입니다. ‘밝은’은 11곳 중 10곳이 안과, ‘엔젤’은 8곳 중 5곳이 반려동물 장례입니다.

카페 이름으로 ‘하늘’을 생각한 사장님이 간판을 맡기기 전에 알아야 할 일입니다. 35개 업종에서 AI 답변에 나온 이름 7천여 개를 모아 직접 셌고, 근거가 된 이름을 모두 GenRank.com 원본에 이어 두었습니다. → [이번 주 발견](https://name-alley.vercel.app/words) (2026년 12월 20일 측정 주)

| 첫 화면 | 말이 모인 업종 | 업종마다 쓰는 말, 없는 말 |
|---|---|---|
| ![첫 화면. 이름 칸과 이번 주 발견, 밤 골목](docs/home.jpg) | ![하늘이라는 말이 들어간 이름 28곳 중 15곳이 장례라는 화면](docs/finding.jpg) | ![카페 이름에 자주 쓰는 말과 아직 없는 말](docs/trade.jpg) |

## 할 수 있는 일

- **말이 모인 업종 보기**: 넣은 이름의 말이 어떤 업종 간판에 모여 있는지, 근거 이름과 함께 봅니다.
- **업종에서 거꾸로 찾기**: [카페](https://name-alley.vercel.app/trade/%EC%B9%B4%ED%8E%98)처럼 업종을 고르면 이미 여러 곳이 쓰는 말과 아직 보이지 않는 말을 봅니다.

- **골목 걷기**: 같은 이름이 어떤 업종의 간판에 걸려 있는지 봅니다. 간판을 누르면 누군가 AI에게 무엇을 물었을 때 그 가게가 나왔는지 보여 줍니다.
- **나란히 놓기**: 후보 이름을 세 개까지 견줍니다.
- **정하기**: 고른 이름을 복사해 KIPRIS 상표 검색으로 가고, 내 간판이 걸린 골목을 그림으로 저장해 간판 업체에 보냅니다.

순위나 점수는 매기지 않습니다. 간판을 거는 기준과 알 수 없는 것은 [간판을 거는 방법](https://name-alley.vercel.app/about)에 적었습니다.

## 데이터

모든 간판은 [GenRank.com](https://www.genrank.com) API v2에서 받습니다. 업종 수, 같은 업종의 가게 수, 말마다 모인 업종은 이름 골목이 직접 센 값입니다.

| API 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/categories/{key}/rankings` | 업종마다 AI 답변에 나온 이름. 말마다 모인 업종을 세는 데 씁니다 |
| `GET /api/v2/runs` | 측정이 끝난 가장 최근 주 |
| `GET /api/v2/entities/search` | 이름으로 시작하는 가게와 업종 |
| `GET /api/v2/entities/{id}/overview` | 그 가게가 나온 질문과 횟수 |

- 미리 만든 이름([names.json](data/names.json))은 GitHub Actions가 매주 받아 [alleys.json](data/alleys.json)에, 업종별 이름은 [shops.json](data/shops.json)에 저장합니다. GenRank가 멈춰도 이 골목들은 열립니다. 비었거나 크게 줄어든 응답은 저장하지 않습니다.
- 다른 이름은 넣을 때 서버가 받아 한 주 동안 저장합니다. 한 사람이 한도를 다 쓰지 못하게 1분에 20번 안팎으로 제한합니다.

## 휴대폰 화면

휴대폰 폭(390px)을 기준으로 먼저 그리고, 760px부터 넓은 화면에 맞춥니다. 화면 규칙은 [globals.css](app/globals.css) 한 파일에 있습니다.

- 골목은 손가락으로 옆으로 넘기고, 화면 전체는 옆으로 밀리지 않습니다. 폭 320px까지 확인했습니다.
- 링크와 단추는 손가락으로 누르기 쉽게 높이 44px 이상으로 둡니다.
- 만든 그림은 휴대폰의 공유 창으로 넘겨 바로 저장하거나 보냅니다. ([Pick.tsx](components/Pick.tsx))
- 움직임 줄이기를 켠 기기에서는 간판이 깜빡이지 않습니다.

## 비었거나, 느리거나, 멈췄을 때

| 빈 결과 | 3초 넘게 걸릴 때 | 하루 한도를 다 썼을 때 |
|---|---|---|
| ![빈 골목에 내 간판만 켜진 화면](docs/empty.jpg) | ![불 꺼진 골목과 조금 오래 걸린다는 안내](docs/slow.jpg) | ![불 꺼진 골목과 몇 시간 뒤에 다시 열리는지 알리는 안내](docs/quota.jpg) |

안내 문구와 다시 시도 단추는 [AlleyView.tsx](components/AlleyView.tsx)와 [useLoaded.ts](components/useLoaded.ts)에 있습니다. 연결 끊김, 서버 장애, 너무 빠른 요청도 따로 알립니다. 말이 모인 업종은 저장해 둔 데이터로 세므로 GenRank가 멈춰도 보입니다.

## 실행

Node.js 22 이상과 [GenRank API 키](https://www.genrank.com)가 필요합니다.

```bash
npm install
```

```bash
cp .env.example .env.local
```

`.env.local`에 키를 넣고 실행합니다. 키 없이도 미리 만든 골목은 볼 수 있습니다.

```bash
npm run dev
```

| 명령 | 하는 일 |
|---|---|
| `npm test` | 단위 시험 |
| `npm run typecheck` | 형식 검사 |
| `npm run build` | 배포용 빌드 |
| `npm run check:keys -- --built` | 저장소와 빌드 결과에 API 키가 섞였는지 검사 |
| `npm run data` | 미리 만든 골목을 새 측정으로 갱신 |

키는 서버와 GitHub Actions에서만 씁니다. 브라우저로 보내지 않고 저장소에 올리지 않습니다.

## 코드

| 위치 | 내용 |
|---|---|
| [lib/signs.ts](lib/signs.ts) | 어떤 이름을 간판으로 걸지 고르는 기준 |
| [lib/words.ts](lib/words.ts) | 말마다 모인 업종 세기. 지점 묶기, 글자만 겹친 말 빼기 |
| [lib/genrank.ts](lib/genrank.ts) | GenRank 호출, 재시도, 오류 구분 |
| [lib/update.ts](lib/update.ts) | 주간 갱신과 이상한 응답 거르기 |
| [components/Building.tsx](components/Building.tsx) | 화면과 저장용 그림이 함께 쓰는 건물 |

Next.js로 만들었고, 글꼴은 [Fontsource](https://fontsource.org)의 공개 글꼴을 씁니다.
