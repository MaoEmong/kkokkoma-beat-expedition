# 테스트 판14b — 크레딧 줄 정리

`rhythm-test.html`을 브라우저로 열어 주세요. 공개본은 그대로입니다.

## 판14에서 바뀐 것
- 세 역할을 모두 「역할 이름 / 값」 두 줄로 정리했습니다. 「Claude Code · Codex」가 한 줄로 붙어 있습니다.
- 각 묶음 높이는38px, 묶음 사이 간격은4px로 같습니다. 글자는 기존15px를 유지했습니다.
- 문구·제목·Emong·뒤 캐릭터 소개·그림·사진과 셔터 시각은 그대로입니다.

## 검사 결과
- 새 회귀3개 RED→GREEN. Node706/706, 실패0·건너뜀0. 이 중29개는 같은 파일의 실제 Chrome 근거를 확인합니다. Chrome29/29.
- PC·모바일 실제 화면에서 두 줄과 동일 간격을 확인했습니다. 금지어·주의어·넘침·사진 겹침·글자 줄 겹침0입니다.
- PC·모바일에서 실제 오디오 시계와 키·터치로 사진13장씩 끝까지 진행하고 자동으로 셔터에 도착했습니다. 71마디와 사진·셔터 타이밍은 변하지 않았습니다.
- 검사 Chrome과 하위프로세스0. src·공개·기획서·기존 판 등 보호파일762개 변경0.

실제 휴대폰·Safari·스피커 지연은 미측정입니다. 이 Mac의 검사 탭만 AudioContext 무음 출력을 썼고 게임 시계는 바꾸지 않았습니다.

## 파일
- SHA256 `a73abb71e9ac5c6da7baa75a9ac7fe1cc3a38784b88d82e7768eb2d77f805d37`
- 9,214,468바이트
- 기준 판14 `29d0bcd5476d9cb79ce977268cc81fc1c08cac4cc04d6aabcec67a4d494e6344`
- 공개 `617cb7ee…` 유지

[PC 캡처](verification/contact/contact-credits-pc.png) · [모바일 캡처](verification/contact/contact-credits-mobile.png)
