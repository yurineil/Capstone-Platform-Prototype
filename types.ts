export type CabbageQuality = 'GOOD' | 'BAD' | 'UNKNOWN';

export interface Cabbage {
  id: string;
  position: number; // 0 to 100 representing percentage along belt
  visualTraits: string; // Description for Gemini
  actualQuality: CabbageQuality; // Hidden truth for simulation logic
  assessedQuality: CabbageQuality; // What Gemini decided
  inspectionStatus: 'PENDING' | 'INSPECTING' | 'SORTED_GOOD' | 'SORTED_BAD';
  imageUrl?: string; // Optional visualization override
}

export interface SortLog {
  id: string;
  timestamp: Date;
  result: CabbageQuality;
  reasoning: string;
  traits: string;
}

export interface SystemState {
  isRunning: boolean;
  isInspecting: boolean;
  conveyorSpeed: number; // 1-10
  autoSpawn: boolean;
  totalSorted: number;
  goodCount: number;
  badCount: number;
}
