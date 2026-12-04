/**
 * iiReview Customization Catalog & Default State
 * 7 categories matching beatmania IIDX Play Customize:
 * 폭발, 턴테이블, 레인커버, 판정 문자, 노트, 키빔, 풀콤보
 */

export const CATEGORIES = [
  {
    id: 'bomb',
    label: '폭발',
    enLabel: 'BOMB',
    description: '노트 처리 시 판정선에 표시되는 폭발 이펙트',
    stateKey: 'bomb',
  },
  {
    id: 'turntable',
    label: '턴테이블',
    enLabel: 'TURNTABLE',
    description: '기어 좌측 하단 턴테이블 중앙 디스크 디자인',
    stateKey: 'turntable',
  },
  {
    id: 'laneCover',
    label: '레인커버',
    enLabel: 'LANE COVER',
    description: 'SUDDEN+ 및 LIFT 영역에 표시되는 레인커버 디자인',
    stateKey: 'laneCoverSudden',
  },
  {
    id: 'judgeFont',
    label: '판정 문자',
    enLabel: 'JUDGE FONT',
    description: '노트 판정 시 레인 중앙에 표시되는 판정 문자 스타일',
    stateKey: 'judgeFont',
  },
  {
    id: 'note',
    label: '노트',
    enLabel: 'NOTE SKIN',
    description: '레인 위로 내려오는 건반 및 스크래치 노트 스킨',
    stateKey: 'note',
  },
  {
    id: 'keyBeam',
    label: '키빔',
    enLabel: 'KEY BEAM',
    description: '키 입력 시 판정선에서 위로 뻗어 올라가는 키빔 이펙트',
    stateKey: 'keyBeam',
  },
  {
    id: 'fullCombo',
    label: '풀콤보',
    enLabel: 'FULL COMBO',
    description: '마지막 7번 키 처리 시 전체 화면에 표시되는 풀콤보 이펙트',
    stateKey: 'fullCombo',
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export const CATALOG = {
  note: [
    { id: 'default', name: 'Default', subtitle: '표준 IIDX 클래식 바' },
    { id: 'pastel', name: '파스텔', subtitle: '부드러운 민트 · 스카이 파스텔' },
    { id: 'simple', name: '심플 컬러', subtitle: '선명한 고대비 플랫 바' },
    { id: 'photon', name: '포톤', subtitle: '발광 코어 라인 · 시인성 강화' },
    { id: 'aqua', name: '아쿠아', subtitle: '투명 아쿠아 블루 · 맑은 하이라이트' },
    { id: 'gorgeous', name: '고저스', subtitle: '골드 림 장식 · 럭셔리 에디션' },
    { id: 'light', name: '라이트', subtitle: '슬림하고 경쾌한 하이라이트 바' },
    { id: 'bubble', name: '버블', subtitle: '둥근 캡슐 · 팝 아케이드 감성' },
  ],
  keyBeam: [
    { id: 'default', name: 'Default', subtitle: '표준 시안 · 화이트 키빔' },
    { id: 'short', name: '쇼트', subtitle: '짧고 깔끔한 저간섭 키빔' },
    { id: 'long', name: '롱', subtitle: '레인 상단까지 뻗는 롱 빔' },
    { id: 'orange', name: '오렌지', subtitle: '따뜻한 앰버 오렌지 플레어' },
    { id: 'pink', name: '핑크', subtitle: '화사한 로즈 핑크 네온 빔' },
    { id: 'monochrome', name: '모노크롬', subtitle: '차분한 티타늄 실버 광선' },
    { id: 'lightning', name: '라이트닝', subtitle: '전격 스파크 · 라이트닝 모델' },
    { id: 'epolis', name: 'EPOLIS', subtitle: '사이버 쉐브론 상승 이펙트' },
  ],
  bomb: [
    { id: 'default', name: 'Default', subtitle: '표준 시안 플라즈마 버스트' },
    { id: '9th', name: '9th Style', subtitle: '간결하고 시인성 높은 링 폭발' },
    { id: 'red', name: 'IIDX RED', subtitle: '강렬한 크림슨 레드 충격파' },
    { id: 'gold', name: 'GOLD', subtitle: '황금빛 방사형 스타 버스트' },
    { id: 'troopers', name: 'DJ TROOPERS', subtitle: '고휘도 옐로우 택티컬 플래시' },
    { id: 'sirius', name: 'SIRIUS', subtitle: '8각 성운 프리즘 파동' },
    { id: 'sinobuz', name: 'SINOBUZ', subtitle: '날카로운 수리검 슬래시 스파크' },
    { id: 'sparkle', name: 'Sparkle Shower', subtitle: '다채로운 크리스탈 파티클' },
  ],
  judgeFont: [
    { id: 'default', name: 'Default', subtitle: '정통 점멸 GREAT 판정 폰트' },
    { id: 'smart', name: '스마트', subtitle: '컴팩트한 소형 모던 서체' },
    { id: 'metallicBlue', name: '메탈릭 블루', subtitle: '차분한 아이스 메탈릭 블루' },
    { id: 'digital', name: '디지털', subtitle: '샤프한 사이버 디지털 타이포' },
    { id: 'techno', name: '테크노', subtitle: '기하학적 볼드 테크노 블록' },
    { id: 'dotMatrix', name: '전광판', subtitle: '아케이드 LED 도트 매트릭스' },
    { id: 'wire', name: '와이어', subtitle: '속이 빈 네온 와이어프레임' },
    { id: 'epolis', name: 'EPOLIS', subtitle: '이중 글로우 미래형 에폴리스' },
  ],
  turntable: [
    { id: 'default', name: 'Default', subtitle: '표준 브러시드 블랙 디스크' },
    { id: 'orange', name: '오렌지 디스크', subtitle: '선명한 오렌지 클래식 바이닐' },
    { id: 'tran', name: '트란', subtitle: '트란 마스코트 스트라이프 디스크' },
    { id: 'delta', name: '델타', subtitle: '정삼각 델타 메카닉 로터' },
    { id: 'gold', name: 'GOLD', subtitle: '금장 엠블럼 골드 레코드' },
    { id: 'shakunetsu', name: '작열', subtitle: '타오르는 작열 플레임 턴테이블' },
    { id: 'resident', name: 'RESIDENT', subtitle: '메탈릭 스튜디오 레코드' },
    { id: 'sparkle', name: 'Sparkle Shower', subtitle: '스파클 프리즘 홀로그램' },
  ],
  laneCover: [
    { id: 'default', name: 'Default', subtitle: '표준 카본 블랙 메탈 셔터' },
    { id: 'black', name: '블라인드 블랙', subtitle: '완전 무광 딥 블랙 커버' },
    { id: 'lightning', name: 'LIGHTNING MODEL', subtitle: '시안 라이트닝 스트라이프' },
    { id: 'red', name: 'IIDX RED', subtitle: '크림슨 라인 시그니처 커버' },
    { id: 'gold', name: 'GOLD', subtitle: '골드 트림 · 다이아몬드 플레이트' },
    { id: 'sinobuz', name: 'SINOBUZ', subtitle: '격자 와후 패턴 · 시노버즈' },
    { id: 'epolis', name: 'EPOLIS', subtitle: '시안 그리드 메트로폴리스' },
    { id: 'sparkle', name: 'Sparkle Shower', subtitle: '프리즘 스파클 샤워 커버' },
  ],
  fullCombo: [
    { id: 'default', name: 'Default', subtitle: '표준 라이트 필라 풀콤보' },
    { id: 'red', name: 'IIDX RED', subtitle: '적색 파동 & 크림슨 플레어' },
    { id: 'happySky', name: 'HAPPY SKY', subtitle: '청량한 스카이 블루 레이저' },
    { id: 'gold', name: 'GOLD', subtitle: '황금빛 폭죽 스타버스트' },
    { id: 'empress', name: 'EMPRESS', subtitle: '로즈 핑크 엠프레스 오라' },
    { id: 'sinobuz', name: 'SINOBUZ', subtitle: '대각선 참격 & 낙엽 스파크' },
    { id: 'epolis', name: 'EPOLIS', subtitle: '홀로그램 시안 매트릭스 상승' },
    { id: 'sparkle', name: 'Sparkle Shower', subtitle: '대형 프리즘 스파클 피날레' },
  ],
};

export const DEFAULT_STATE = {
  selectedCategory: 'note',
  showLetterboxes: true,
  suddenEnabled: false,
  suddenValue: 220, // 0..1000 scale (22%)
  liftEnabled: false,
  liftValue: 150,   // 0..1000 scale (15%)
  laneCoverTarget: 'both', // 'both' | 'sudden' | 'lift'
  activeCoverFocus: null,  // 'sudden' | 'lift' | null
  customizations: {
    note: 'default',
    keyBeam: 'default',
    bomb: 'default',
    judgeFont: 'default',
    turntable: 'default',
    laneCoverSudden: 'default',
    laneCoverLift: 'default',
    fullCombo: 'default',
  },
};

export function createDefaultState() {
  return {
    ...DEFAULT_STATE,
    customizations: { ...DEFAULT_STATE.customizations },
  };
}

export function getPresetInfo(categoryId, presetId) {
  const list = CATALOG[categoryId] || [];
  return list.find((item) => item.id === presetId) || list[0] || { id: 'default', name: 'Default', subtitle: '' };
}

/**
 * Clamp SUDDEN+ or LIFT length on a 0..1000 scale.
 * Guarantees minimum cover height of 60 (6%) and at least 250 (25%) open playable lane.
 */
export function clampCoverValue(which, rawValue, state) {
  const minVal = 60;
  const maxTotal = 750;
  const otherVal =
    which === 'sudden'
      ? state.liftEnabled
        ? state.liftValue
        : 0
      : state.suddenEnabled
        ? state.suddenValue
        : 0;
  const maxVal = Math.max(minVal, maxTotal - otherVal);
  return Math.round(Math.max(minVal, Math.min(maxVal, rawValue)));
}
