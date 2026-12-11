# 토박스 핏 (TOBOX FIT)

우리 아이 발 성장 기록 앱 시안입니다. 브래녹 어린이용 측정기 위에 올린 발을 촬영해 발 길이·발볼·아치 길이를 기록하고, 또래 평균과 비교한 성장 그래프, 추천 신발 사이즈, 매장 매니저 확인 정품인증을 제공합니다.

- 앱 주소: https://zinihi-cmyk.github.io/toboxfit/
- 설치: 휴대폰에서 위 주소를 열고 Android(Chrome)는 메뉴 → "홈 화면에 추가/앱 설치", iPhone(Safari)는 공유 → "홈 화면에 추가"
- 기록은 각 휴대폰 브라우저에만 저장됩니다 (서버 DB 미연결 시안).
- 시안용 매니저/관리자 확인 코드: 1234

## 측정기 눈금 자동 인식 켜기

측정기는 mm가 아니라 미국 어린이 사이즈(C 0~13.5, Y 1~5) 눈금입니다. 앱은 읽은 눈금을 한국 신발 사이즈(mm)로 바꿔 보여줍니다 (10C=160, 12C=180, 1Y=200, 3Y=220 등, Nike 키즈 사이즈표 기준).

사진에서 눈금을 자동으로 읽으려면 작은 서버가 필요합니다. API 키를 앱 안에 넣으면 누구나 볼 수 있기 때문입니다.

1. https://console.anthropic.com 에서 결제 수단 등록 후 API 키 발급
2. Cloudflare 무료 계정 → Workers & Pages → Create Worker → `worker/worker.js` 내용 붙여넣기 → Deploy
3. Worker Settings → Variables and Secrets → Secret `ANTHROPIC_API_KEY` 에 키 저장
4. Worker 주소(예: `https://toboxfit-reader.xxx.workers.dev`)를 `index.html`의 `const API_URL = ""` 에 넣고 다시 배포

서버가 없을 때는 지난 기록이나 또래 평균으로 값을 미리 채우고, 고객이 눈금을 탭해서 맞춘 뒤 저장합니다.
