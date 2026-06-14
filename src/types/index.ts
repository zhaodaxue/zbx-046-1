export interface StreetlightEvent {
  poleId: string;
  roadName: string;
  faultTime: Date;
  restoreTime: Date | null;
  repairMinutes: number | null;
  elapsedMinutes: number | null;
}

export interface BucketStat {
  bucketKey: 'A' | 'B' | 'C' | 'D';
  bucketLabel: string;
  count: number;
  percentage: number;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  min: number;
  max: number;
}

export interface RoadCompareItem {
  poleId: string;
  faultTime: Date;
  repairMinutes: number;
  barWidthPercent: number;
  isUnrecovered: boolean;
}

export type BucketKey = 'A' | 'B' | 'C' | 'D';
