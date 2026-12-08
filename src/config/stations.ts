/**
 * 관할 소방서 및 분대 설정 (테스트용 가상 데이터)
 *
 * - 소방서 색상은 이 파일에서만 관리한다. 실제 색상으로 바꿀 때는 `color` 값만 수정하면
 *   지휘 화면 · 드래그 미리보기 · 보고용 PNG 이미지에 모두 동일하게 반영된다.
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
    id: 'dongnae',
    name: '동래소방서',
    color: '#1d4ed8', // 파란색
    squads: [
      { id: 'dongnae-sup1', name: '진압 1분대' },
      { id: 'dongnae-sup2', name: '진압 2분대' },
      { id: 'dongnae-res1', name: '구조 1분대' },
      { id: 'dongnae-res2', name: '구조 2분대' },
    ],
  },
  {
    id: 'saha',
    name: '사하소방서',
    color: '#15803d', // 초록색
    squads: [
      { id: 'saha-sup1', name: '진압 1분대' },
      { id: 'saha-res1', name: '구조 1분대' },
    ],
  },
  {
    id: 'haeundae',
    name: '해운대소방서',
    color: '#ea580c', // 주황색
    squads: [
      { id: 'haeundae-sup1', name: '진압 1분대' },
      { id: 'haeundae-res1', name: '구조 1분대' },
    ],
  },
  {
    id: 'busanjin',
    name: '부산진소방서',
    color: '#7e22ce', // 보라색
    squads: [
      { id: 'busanjin-sup1', name: '진압 1분대' },
      { id: 'busanjin-res1', name: '구조 1분대' },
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
