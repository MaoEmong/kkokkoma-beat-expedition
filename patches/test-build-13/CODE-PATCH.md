# TASK736 원본 반영용 패치 기록

이번에는 game/src를 수정하지 않았다. 판12c의 game-code 전체를 바이트 동일 접두부로 남기고, 승인 그림 데이터와 credits736.js만 뒤에 덧붙였다. 공개본과 기존 판도 보존한다.

- 신규 photo_prep_{p1,p2,c1~c10,p13}_ai 13키: PNG의 팔레트 인덱스를 손실 없이 rle1로 내장. 각 키의 원래 w/h, anchor(0,0), 단일 프레임, layer replace.
- CREDITS736.layout(id): 그림 크기+사방8, 중심(179,168), floor 정수 좌표. 고정 ART_LAYOUT_R394 데이터 자체를 바꾸지 않는다.
- drawPrepPhotoR394: 등록13장에만 새 그림 1회 호출. 축소/확대 인자는 없다. 기존 테두리·그림자·테이프 함수를 같은 순서로 사용한다. frameOnly는 해당 장 크기의 빈 틀이다. 미등록 id는 기존 함수로 전달한다.
- drawCreditsRollR394: 각 장 중심 좌표에 기존 dropY·stackStep을 더한다. stackMax2, tapeAt, 밝은 안내 띠, album/column 배치는 그대로다.
- Session/App/Renderer의 시계·입력·빨리감기·복귀·크레딧 글자 코드는 수정하지 않았다. 옛 사진 데이터는 남지만 크레딧 사진 조합 함수는 호출하지 않는다.

재현: `python3 game/work/test-build-13/build.py` (출력은 판13만). 검사 명령은 run-node.sh, Chrome 실행기는 run-regression.mjs이다.

검사 갱신: 예전 ‘준비사진13장 그대로’ 기대는 이번 승인과 충돌하므로, 사진 함수 본문 동일 검사를 제외하고 원본 PNG RGBA 13장 일치/장별틀/stack/옛 합성호출0으로 대체했다. 나머지 Node690개는 유지하고 새7개를 더했다. Node697개 안에는 같은 후보 SHA의 Chrome근거29개가 포함된다. 별개의726개 독립검사로 합산하지 않는다.
