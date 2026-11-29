// 손으로 검산한 계약 v2 사례. 아트의 단일 디코더를 검증하는 데 사용한다.
export const validRows=[
 {name:'기존 원문',row:'.01an',width:5,colors:24,expected:'.01an'},
 {name:'최대 인덱스 대문자',row:'0zAZ',width:4,colors:62,expected:'0zAZ'},
 {name:'반복2칸',row:'a!',width:2,colors:56,expected:'aa'},
 {name:'반복30칸',row:'a~',width:30,colors:56,expected:'a'.repeat(30)},
 {name:'투명64칸',row:'.~.~.$',width:64,colors:56,expected:'.'.repeat(64)},
 {name:'원문과 RLE 혼합',row:'0!a.$',width:7,colors:56,expected:'00a....'},
];
export const invalidRows=[
 {row:'!0',width:3,colors:56},
 {row:'0!!',width:2,colors:56},
 {row:'0~',width:29,colors:56},
 {row:'0',width:2,colors:56},
 {row:'Z',width:1,colors:56},
 {row:'n',width:1,colors:23},
 {row:'0 ',width:2,colors:56},
 {row:'0\\',width:2,colors:56},
];
