# 초상화 23키 축소 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan 단계별로. 기존 직속 팀원 두 명의 소유 폴더를 분리하고 실행권은 한 명에게만 준다.

**Goal:** TASK 682의 초상·credit 23키를 승인 원본과 대기 재질색으로 축소하고 표정·출처를 검증해 FINAL에 등록한다.

**Architecture:** 기존 downscale_v3의 재질·알파·선 처리 함수를 읽기 재사용하는 초상 전용 어댑터를 만든다. 원본 표정의 눈·눈썹·입·눈물 등을 검출한 위치에서 규칙으로 복원하며 키별 단일 PNG와 옛 초상 비교를 저장한다. root가 현재 FINAL 선택 및 proof를 대조해 portrait_pixel만 병합 등록한다.

**Tech Stack:** 기존 Python/Pillow, JSON 설정, 기존 62색 중 index 0..58.

**Spec:** 부장 TASK 682; `docs/visual-reference/aether/gen_v3/integration/portrait-list.json`의 family portrait/credit 23 entries. 다른 photo family 87키는 대상 밖이다.

## Global Constraints

- AI 호출·설치·외부 서비스·게임 수정 없음. 기존 행동/대기 파이프라인·출력도 보존한다.
- FINAL.portrait_illust에 실제 등록된 파일만 사용한다. 미등록 입력 대체 생성 금지.
- 타깃 프레임 크기: 아이48×48, 교사·원장56×56, credit32×32. source alpha>=128만 유효하다.
- 비율을 유지하며 초상 전용 배치를 사용한다. 몸체의 발 정렬 알고리즘을 초상에 적용하지 않는다.
- 대기 재질/실제 대표색과 seed를 보존하고 예약59..61만 기존 정책으로 치환한다. 별도 line은 채움 분류색에 섞지 않는다.
- 부장 확정 답 q_43accbb2ec32: 신규 초상은23키 각각1장, 총23개 단일 PNG다. 아이는표정별4키, 교사·원장·credit은키당1장이다. 기존3~6프레임 슬롯은 기술팀이 같은1장으로 모두 매핑한다. 기존45프레임은 옛 참조 메타일 뿐 새 프레임 시트·아틀라스·복제 PNG를 만들지 않는다.
- FINAL의 기존 필드를 보존하고 portrait_pixel 맵의 검증된 담당 키만 root가 CAS 방식으로 병합한다.

## Review Focus

- 닫힌 눈을 열린 동자로 만들거나 원본에 없는 치아·혀·눈물·광점을 추가하지 않는다.
- 같은 인물의 표정 간 눈썹/눈/입이 축소로 똑같아지는 실패를1배 비교와 feature 증거로 검토한다. PNG SHA 차이만으로 표정 구분 PASS를 주장하지 않는다.
- 투명 RGB 잔여, 작은 눈물/귀·안경의 독립 성분을 배경으로 오인해 지우지 않는다.
- 허용색 배열 일치와 실제 채움 대표색 일치를 분리해 검사한다.
- FINAL에 다른 팀이 필드를 추가해도 현재 portrait 원본 선택·SHA가 같으면 정상 메타 변경으로 허용한다. 결과 이미지 변경은 별개로 거부한다.

### Task 1: 공통 어댑터와 기준 계약 — 평면픽셀

**Files:** `downscale_v3/portraits/core/{process.py,verify.py,test_contract.py,README.md,config.example.json}`. 담당 산출물은 `portraits/cases/{portrait_t4,portrait_t5,portrait_t6,portrait_boss,credit_t5_lv1,credit_t5_lv2,credit_t6_lv1,credit_t6_lv2}/`.

**Interfaces:** CLI `process.py --config PATH --output-dir PATH`; config에 key, FINAL 경로, 단일 source/ROI/SHA, target size, standby profile/SHA, material lock, expression/feature 규칙을 명시한다. API와 정확 스키마를 구현 전에 core README·예제로 공유한다. 키별 단일1x/3x·옛PNG바이트보존·비교3x·얼굴8x·원본 검출/최종 feature·재질 labels/masks·조건·독립 proof를 산출한다. 옛 다중프레임 키는 비교 기준 프레임의 index/이름·선택 근거를 명시한다.

- [ ] 기존 함수를 읽고 초상에 필요한 최소 어댑터 설계를 기록한다. 코어는 이 담당자만 편집한다.
- [ ] 입력 교체 거부, alpha128, 비율·목표 크기, reserved 제외, 실제 대기 대표색, 닫힌눈/열린입/광점 증거와 단일 PNG 계약을 실패 재현 후 검증한다.
- [ ] 독립 verifier가 변환 함수를 호출하지 않고 실제 저장 파일·source/standby/조건 SHA·비교/nearest를 검사하게 한다.
- [ ] 담당8키는 실제 입력 도착 후 원본 직접 관찰·설정·한 번 처리하고 절대 경로를 즉시 보고한다. 시각 보완은 필요 시 첫본 보존 후1회, 추가 튜닝 반복 금지.

### Task 2: 아이12키·t1~3 설정과 축소 — 힐러그림

**Files:** `portraits/prepared/`, `portraits/profiles/` 중 담당15키, `portraits/cases/` 중 담당15키. core/FINAL/루트 파일은 수정하지 않는다.

**Interfaces:** Task 1 스키마·API만 사용한다. 서로 다른 복제 엔진을 만들지 않는다.

- [ ] 현재 FINAL 원본 도착 목록, 기존 키·프레임·animations, 대기 palette/profile/SHA와 옛 초상을 읽어 인벤토리를 만든다.
- [ ] 실제 단일 원본의 얼굴 ROI·눈·눈썹·입·눈물 등 표정별 증거와 재질 검색영역을 기록한다. 입력 전의 null 설정은 실행 가능한 것으로 보고하지 않는다.
- [ ] 공통 계약·실행권 전달 후 도착한 담당 키를 순서 실행하고1x/3x·4표정 비교를 직접 검수한다.
- [ ] 독립 proof·실제 대표색·예약색0·표정 구분 근거/남은 한계를 기록하고 실행권을 반환한다.

### Task 3: 등록·23키 감사·전체 시트 — root

**Files:** `portraits/{PLAN.md,input-manifest.json,finalize_portrait.py,audit_delivery.py,make_overview.py,final-audit.json,comparison-all-3x.png,README.md}`.

- [ ] 키별 단일 PNG 계약과 읽기 인벤토리를 고정한다. 원본 도착은 최신 FINAL을 다시 읽어 확인한다.
- [ ] 각 proof와 현재 source/standby·실제 이미지·색/표정 증거를 검토해 portrait_pixel 맵에 담당 키만 등록한다. 절대 경로를 한 인물씩 즉시 보고한다.
- [ ] 최종23키/단일 PNG·출처·크기·예약색0·대기대표색·보호 feature·nearest·비교 전픽셀 검사를 실행한다.
- [ ] 캐릭터별 옛 초상|새 초상 및 전체 `portraits/comparison-all-3x.png`를 만들고 직접 열람한다. 미감 승인과 규격 검증을 구분해 TASK682 최종 보고한다.

실행 순서: 평면픽셀 core 계약/합성 검사 → 실제 도착 담당8키 또는 root 지정1차 게이트 → 힐러15키 순차 실행 → 남은8키 → root 최종 감사. 읽기·설정 준비는 소유 파일을 나눠 병행한다. 새 실행권 이관 때마다 이전 담당의 실행 종료를 확인한다.

## 초상화 완료 후 후속 작업: 1막 장비 아이콘 4종

부장 추가 예고에 따라 초상화23키 뒤에 처리한다. 초상화와 우선순위를 바꾸거나 지금 아이콘 변환을 시작하지 않는다.

- 키: `equip_helmet_new`, `equip_armor_new`, `equip_shield_new`, `equip_sword_new`.
- 원본: 그림4팀이 `gen_v3/equip_icons/<키>/`에 등록·보고하는 실제 일러스트. 임의 대체 입력 생성 금지.
- 결과: 각 폴더 `pixel-1x.png`와 `comparison-3x.png`. PNG32×32, anchor `(16,16)`.
- 기존62색 중 예약59..61을 제외한다. 작은 크기에서 실루엣이 읽히도록 원본 비율·핵심 장비 형태를 우선하며 게임 파일은 수정하지 않는다.
- 초상화 납품 후 기존 두 팀원의 완료 상태와 소유 경로를 확인하고 별도 배정한다. AI·설치·외부서비스 호출 없음.
