"""Canvas 결과를 3분리 크롭/원시 CSV로 정리한다. 품질 판정은 사람이 별도로 한다."""
from pathlib import Path
from PIL import Image, ImageDraw
import csv
import hashlib
import json

ROOT = Path('game/verification/task539')
OUTPUT = ROOT / 'art-handoff'
OUTPUT.mkdir(exist_ok=True)
all_rows = []
contacts = []
geometry = []

def observation(r):
    if not r['pixels']:
        return 'N0', 'faceBox null에 따른 의도된 생략; 몸 그림과 합성 결과 동일 여부 검사', '생략'
    if r['anim'] == 'cast':
        return 'D0', '메타 원시 cast 참고만: 실제 API는 attack/heal로 매핑; 이 raw 좌표를 제품 결함으로 세지 않음', '미사용 진단'
    if r['id'] == 'hero_camp':
        return 'A2', '기침의 기울어진 머리와 정면 표정 패치 불일치; 머리/볼/목이 사각 면으로 치환됨', '아트 수정 우선'
    if r['id'] == 'healer_body':
        return 'A1', '볼·턱 하단 피부 면이 몸체의 목/후드 경계와 이어지지 않고 수평/각진 경계를 만듦', '아트 수정 우선'
    if r['id'] == 'healer_camp':
        return 'A3', '앉기 얼굴의 큰 피부 면/턱 모서리가 후드 안 기존 얼굴 형태와 달라짐', '아트 수정 우선'
    if r['id'] == 'hero_move' and r['anim'] == 'slip':
        return 'A4', '미끄러짐 머리/목 기울기와 패치 하단 스카프 경계의 단절; 위치·형상 함께 아트 검토', '아트 경계 검토'
    if r['id'] == 'mage_body':
        return 'A5', '볼·턱 하단의 각진 피부 면 및 오른쪽 머리카락 경계: 몸체만/합성 차이를 대조', '아트 경계 검토'
    return 'V0', '큰 위치 이탈은 명확하지 않음; 관자/턱 색면·표정 경계 재검토용 전수 표본', '뚜렷한 가림 미발견'

for mode, folder in [('base', 'faceAudit'), ('status', 'faceStatus')]:
    src = ROOT / 'audit-v21' / folder
    result = json.loads((src / 'results.json').read_text())
    rows = result['rows']
    dest = OUTPUT / mode
    dest.mkdir(exist_ok=True)
    painted = sorted([r for r in rows if r['pixels'] and (mode == 'base' or not r['flip'])],
                     key=lambda r: (r['flip'], r['id'], r['anim'], r['frame'], r['state'], r.get('kind') or ''))
    for r in rows:
        strip = Image.new('RGB', (528, 206), '#eeeeee')
        d = ImageDraw.Draw(strip)
        d.text((3, 2), r['key'], fill='black')
        d.text((3, 16), 'body                  face                    composite', fill='black')
        for n, layer in enumerate(['body', 'face', 'composite']):
            image = Image.open(src / (r['key'] + '__' + layer + '.png')).convert('RGBA')
            crop = image.crop((34, 16, 92, 74)).resize((174, 174), Image.Resampling.NEAREST)
            back = Image.new('RGBA', crop.size, '#65727b')
            back.alpha_composite(crop)
            strip.paste(back.convert('RGB'), (n * 176, 32))
        strip.save(dest / (r['key'] + '.png'))
        group, note, verdict = observation(r)
        if r['who'] == 'healer' and r['anim'] == 'hurt' and r['state'] != 'wince':
            note += '; 실제 hurt API의 표정은 wince로 고정, 다른 상태는 강제 참고'
        all_rows.append({**{k: r.get(k) for k in ['key', 'id', 'who', 'anim', 'frame', 'state', 'kind', 'flip', 'off', 'pixels', 'changed', 'outsideBody']},
                         'mode': mode, 'group': group, 'verdict': verdict, 'observation': note,
                         'crop': str((dest / (r['key'] + '.png')).relative_to(ROOT)),
                         'layers': {layer: str((src / (r['key'] + '__' + layer + '.png')).relative_to(ROOT)) for layer in ['body', 'face', 'composite']}})
    for start in range(0, len(painted), 12):
        group = painted[start:start + 12]
        sheet = Image.new('RGB', (1056, 1260), '#eeeeee')
        for i, r in enumerate(group):
            strip = Image.open(dest / (r['key'] + '.png'))
            sheet.paste(strip, ((i % 2) * 528, (i // 2) * 210))
        file = dest / ('contact-%03d.png' % (start // 12 + 1))
        sheet.save(file)
        contacts.append({'mode': mode, 'file': str(file.relative_to(ROOT)), 'keys': [r['key'] for r in group],
                         'sha256': hashlib.sha256(file.read_bytes()).hexdigest()})
    mirror_errors = []
    for r in rows:
        if r['flip']:
            continue
        for layer in ['body', 'face', 'composite']:
            a = Image.open(src / (r['key'] + '__' + layer + '.png')).convert('RGBA').transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            b = Image.open(src / (r['key'].replace('__normal', '__flip') + '__' + layer + '.png')).convert('RGBA')
            if a.tobytes() != b.tobytes():
                mirror_errors.append({'key': r['key'], 'layer': layer})
    geometry.append({'mode': mode, 'candidate': result['sha256'], 'combinations': len(rows), 'painted': result['painted'],
                     'skipped': result['skipped'], 'mirrorPairs': len(rows) // 2, 'mirrorErrors': mirror_errors})

with (OUTPUT / 'combinations.csv').open('w', newline='') as f:
    fields = ['mode', 'key', 'id', 'anim', 'frame', 'state', 'kind', 'flip', 'off', 'group', 'verdict', 'observation', 'crop', 'pixels', 'changed', 'outsideBody']
    writer = csv.DictWriter(f, fieldnames=fields, extrasaction='ignore')
    writer.writeheader()
    writer.writerows(all_rows)
(OUTPUT / 'combinations.json').write_text(json.dumps(all_rows, ensure_ascii=False, indent=2))
(OUTPUT / 'contacts.json').write_text(json.dumps(contacts, ensure_ascii=False, indent=2))
(OUTPUT / 'geometry.json').write_text(json.dumps(geometry, ensure_ascii=False, indent=2))
print(json.dumps({'combinations': len(all_rows), 'contacts': len(contacts), 'geometry': geometry}, ensure_ascii=False))
