export enum RadioStationType {
  MUSIC = 'MUSIC',
  NEWS = 'NEWS',
  TALK = 'TALK',
  SPORTS = 'SPORTS',
  CLASSIC = 'CLASSIC'
}

export interface RadioStation {
  radioStationId: number;
  stationUuid: string;
  radioStationName: RadioStationType;
  streamUrl: string;
  description: string;
  clickCount: number;
  // UI 상태용 프로퍼티
  isPlaying?: boolean;
  name?: string;
  logo?: string;
}

export interface RadioCategory {
  id: string;
  name: string;
  color: string;
}

export type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
