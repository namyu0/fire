/**
 * 관할 소방서 및 분대 설정 (목록 순서 = 화면 표시 순서)
 *
 * - 소방서 색상은 이 파일에서만 관리한다. 실제 색상으로 바꿀 때는 `color` 값만 수정하면
 *   지휘 화면과 드래그 미리보기에 모두 반영된다.
 * - 분대 `id`는 작전 중 임시 저장 데이터의 키로 쓰이므로, 작전 진행 중에는 변경하지 않는다.
 */
export interface SquadConfig {
  id: string;
  name: string;
}

export interface StationConfig {
  id: string;
  name: string;
  /** 소방서 고유 색상 (HEX) */
  color: string;
  squads: SquadConfig[];
}

export const STATIONS: StationConfig[] = [
  {
    id: 'jungbu',
    name: '중부소방서',
    color: '#2563eb',
    squads: [
      { id: 'jungbu-01', name: '중앙 분대' },
      { id: 'jungbu-02', name: '부민 분대' },
      { id: 'jungbu-03', name: '충무 분대' },
      { id: 'jungbu-04', name: '창선 분대' },
      { id: 'jungbu-05', name: '초량 분대' },
      { id: 'jungbu-06', name: '중부 구조대' },
    ],
  },
  {
    id: 'busanjin',
    name: '부산진소방서',
    color: '#9333ea',
    squads: [
      { id: 'busanjin-01', name: '부전 분대' },
      { id: 'busanjin-02', name: '범일 분대' },
      { id: 'busanjin-03', name: '수정 분대' },
      { id: 'busanjin-04', name: '가야 분대' },
      { id: 'busanjin-05', name: '부암 분대' },
      { id: 'busanjin-06', name: '당감 분대' },
      { id: 'busanjin-07', name: '안창 분대' },
      { id: 'busanjin-08', name: '부산진 구조대' },
    ],
  },
  {
    id: 'dongnae',
    name: '동래소방서',
    color: '#ea580c',
    squads: [
      { id: 'dongnae-01', name: '연산 분대' },
      { id: 'dongnae-02', name: '수안 분대' },
      { id: 'dongnae-03', name: '온천 분대' },
      { id: 'dongnae-04', name: '양정 분대' },
      { id: 'dongnae-05', name: '사직 분대' },
      { id: 'dongnae-06', name: '동래 구조대' },
    ],
  },
  {
    id: 'bukbu',
    name: '북부소방서',
    color: '#16a34a',
    squads: [
      { id: 'bukbu-01', name: '금곡 분대' },
      { id: 'bukbu-02', name: '구포 분대' },
      { id: 'bukbu-03', name: '화명 분대' },
      { id: 'bukbu-04', name: '만덕 분대' },
      { id: 'bukbu-05', name: '북부 구조대' },
    ],
  },
  {
    id: 'sasang',
    name: '사상소방서',
    color: '#db2777',
    squads: [
      { id: 'sasang-01', name: '삼락 분대' },
      { id: 'sasang-02', name: '감전 분대' },
      { id: 'sasang-03', name: '주례 분대' },
      { id: 'sasang-04', name: '모라 분대' },
      { id: 'sasang-05', name: '학장 분대' },
      { id: 'sasang-06', name: '사상 구조대' },
    ],
  },
  {
    id: 'saha',
    name: '사하소방서',
    color: '#0d9488',
    squads: [
      { id: 'saha-01', name: '신평 분대' },
      { id: 'saha-02', name: '괴정 분대' },
      { id: 'saha-03', name: '하단 분대' },
      { id: 'saha-04', name: '다대 분대' },
      { id: 'saha-05', name: '감천 분대' },
      { id: 'saha-06', name: '사하 구조대' },
    ],
  },
  {
    id: 'haeundae',
    name: '해운대소방서',
    color: '#ca8a04',
    squads: [
      { id: 'haeundae-01', name: '우동 분대' },
      { id: 'haeundae-02', name: '중동 분대' },
      { id: 'haeundae-03', name: '반여 분대' },
      { id: 'haeundae-04', name: '센텀 분대' },
      { id: 'haeundae-05', name: '좌동 분대' },
      { id: 'haeundae-06', name: '반송 분대' },
      { id: 'haeundae-07', name: '해운대 구조대' },
    ],
  },
  {
    id: 'geumjeong',
    name: '금정소방서',
    color: '#0e7490',
    squads: [
      { id: 'geumjeong-01', name: '부곡 분대' },
      { id: 'geumjeong-02', name: '서동 분대' },
      { id: 'geumjeong-03', name: '남산 분대' },
      { id: 'geumjeong-04', name: '회동 분대' },
      { id: 'geumjeong-05', name: '산성 분대' },
      { id: 'geumjeong-06', name: '금정 구조대' },
    ],
  },
  {
    id: 'nambu',
    name: '남부소방서',
    color: '#65a30d',
    squads: [
      { id: 'nambu-01', name: '광안 분대' },
      { id: 'nambu-02', name: '감만 분대' },
      { id: 'nambu-03', name: '대연 분대' },
      { id: 'nambu-04', name: '망미 분대' },
      { id: 'nambu-05', name: '용당 분대' },
      { id: 'nambu-06', name: '남부 구조대' },
    ],
  },
  {
    id: 'gangseo',
    name: '강서소방서',
    color: '#92400e',
    squads: [
      { id: 'gangseo-01', name: '녹산 분대' },
      { id: 'gangseo-02', name: '가덕도 지역대' },
      { id: 'gangseo-03', name: '신호 분대' },
      { id: 'gangseo-04', name: '대저 분대' },
      { id: 'gangseo-05', name: '강동 분대' },
      { id: 'gangseo-06', name: '지사 분대' },
      { id: 'gangseo-07', name: '공항 분대' },
      { id: 'gangseo-08', name: '강서 구조대' },
    ],
  },
  {
    id: 'gijang',
    name: '기장소방서',
    color: '#57534e',
    squads: [
      { id: 'gijang-01', name: '정관 분대' },
      { id: 'gijang-02', name: '일광 분대' },
      { id: 'gijang-03', name: '송정 분대' },
      { id: 'gijang-04', name: '장안 분대' },
      { id: 'gijang-05', name: '기장 구조대' },
    ],
  },
  {
    id: 'hangman',
    name: '항만소방서',
    color: '#1e3a8a',
    squads: [
      { id: 'hangman-01', name: '동삼 분대' },
      { id: 'hangman-02', name: '영선 분대' },
      { id: 'hangman-03', name: '부두 분대' },
      { id: 'hangman-04', name: '청학 분대' },
      { id: 'hangman-05', name: '소방1정대' },
      { id: 'hangman-06', name: '소방2정대' },
      { id: 'hangman-07', name: '항만 구조대' },
    ],
  },
  {
    id: 'special',
    name: '특수구조단',
    color: '#18181b',
    squads: [
      { id: 'special-01', name: '특구단' },
    ],
  },
];

export interface SquadInfo extends SquadConfig {
  station: StationConfig;
}

/** 분대 id → 분대 + 소속 소방서 정보 */
export const SQUAD_INFO: Record<string, SquadInfo> = Object.fromEntries(
  STATIONS.flatMap((station) => station.squads.map((sq) => [sq.id, { ...sq, station }])),
);

export const ALL_SQUAD_IDS: string[] = STATIONS.flatMap((s) => s.squads.map((q) => q.id));
