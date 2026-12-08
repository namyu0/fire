/** 분대가 위치한 구역. roster = 우측 관할 소방서 목록(미배치) */
export type Zone = 'roster' | 'hot' | 'safety';
export type PlacedZone = Exclude<Zone, 'roster'>;

export interface SquadRuntime {
  id: string;
  zone: Zone;
  /** 실제 투입 인원. null = 미확인(미입력). 0명과 반드시 구분한다. */
  headcount: number | null;
  /** Hot Zone 최초 진입 시각 (epoch ms) */
  firstDeployedAt: number | null;
  /** 현재 회차 시작 시각. Hot Zone에서 작전 중일 때만 값이 있다. */
  sortieStartedAt: number | null;
  /** 종료된 회차들의 작전 시간(ms). 누적 = 합계 + 진행 중 회차 */
  completedSorties: number[];
}

export type OperationStatus = 'active' | 'ended';

export interface OperationState {
  schemaVersion: 1;
  id: string;
  siteName: string;
  status: OperationStatus;
  startedAt: number;
  endedAt: number | null;
  squads: Record<string, SquadRuntime>;
  /** 구역 내 표시 순서 (배치된 순서) */
  order: Record<PlacedZone, string[]>;
  /** 보고용 PNG 생성 성공 시각 */
  imageGeneratedAt: number | null;
  /** PNG 저장/공유 실행 시각 */
  imageSavedAt: number | null;
}
