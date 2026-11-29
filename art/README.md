# 최종 그림 사용표

큰 원본·생성 후보·검토 시트는 제외했습니다. PNG는 복사만 했으며 크기·화소를 바꾸지 않았습니다. 출처와 SHA는 manifest.json에 상대경로로 기록했습니다.

| 폴더 | 포함 내용 | 게임 사용처 |
|---|---|---|
| portraits/ | 기본 초상23장 + 승인된 미소 초상1장(합24장). 마왕 기본 초상은 v2 | 대화·행동 카드·체력 아이콘·크레딧 얼굴. 긴 초상은 크레딧에서 1:1 crop |
| photos/ | 최종22키의 key.json과 정상 크기 프레임 PNG154장 | 이전 사진 조합 호환 데이터. 현재 주요 엔딩·크레딧에서는 아래 통합 그림을 사용 |
| ending/ | 잘 찍음 v2, 셔터 v1, 넘어짐 v1, 서기/인사 v1: PNG5장 | 셔터 대기·사진 결과·인사·끝 |
| credits/ | 준비 사진13장. prep_p1은 v3, 나머지는 v1 | 크레딧 왼쪽 사진 |
| characters/ | 10명 대기/행동20장 + 떨어진 후프1장 | 각 전투·이벤트 캐릭터와 코드 효과 |
| equipment/ | 32×32 아이콘4장 | 장비 흡수 효과 |

## 캐릭터별 대기·행동 그림

| 키 | 대기 | 행동 |
|---|---|---|
| hero_body | [대기](characters/hero_body/idle-pixel-1x.png) | [행동](characters/hero_body/action-pixel-1x.png) |
| mage_body | [대기](characters/mage_body/idle-pixel-1x.png) | [행동](characters/mage_body/action-pixel-1x.png) |
| healer_body | [대기](characters/healer_body/idle-pixel-1x.png) | [행동](characters/healer_body/action-pixel-1x.png) |
| t1_lv1 | [대기](characters/t1_lv1/idle-pixel-1x.png) | [행동](characters/t1_lv1/action-pixel-1x.png) |
| t2_lv1 | [대기](characters/t2_lv1/idle-pixel-1x.png) | [행동](characters/t2_lv1/action-pixel-1x.png) |
| t3_lv1 | [대기](characters/t3_lv1/idle-pixel-1x.png) | [행동](characters/t3_lv1/action-pixel-1x.png) |
| t4_lv1 | [대기](characters/t4_lv1/idle-pixel-1x.png) | [행동](characters/t4_lv1/action-pixel-1x.png) |
| t5_lv1 | [대기](characters/t5_lv1/idle-pixel-1x.png) | [행동](characters/t5_lv1/action-pixel-1x.png) |
| t6_lv1 | [대기](characters/t6_lv1/idle-pixel-1x.png) | [행동](characters/t6_lv1/action-pixel-1x.png) |
| boss_lv1 | [대기](characters/boss_lv1/idle-pixel-1x.png) | [행동](characters/boss_lv1/action-pixel-1x.png) |

10명의 대기·행동, 최종 초상24장, 장비4장을 판15의 실제 SPRITES와 대조해 48키 화소 불일치0을 확인했습니다. 그림의 이전 화풍·배경 등은 src/art/sprites.js 안에 남아 있는 실행 데이터로 보존했습니다.
