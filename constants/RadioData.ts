import { RadioCategory, RadioStation, RadioStationType } from '@/types/radio';

// 브랜드 컬러
export const COLORS = {
  primary: '#FF6B35', // HearDio 오렌지
  secondary: '#4A90E2',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  text: {
    primary: '#1A1A1A',
    secondary: '#666666',
    tertiary: '#999999',
  },
  border: '#E5E5E5',
  shadow: 'rgba(0, 0, 0, 0.1)',
  gradient: {
    primary: ['#FF8A50', '#FF6B35'],
    secondary: ['#5BA0F2', '#4A90E2'],
  },
} as const;

// 라디오 스테이션 타입별 색상
export const CATEGORY_COLORS: Record<RadioStationType, string> = {
  [RadioStationType.MUSIC]: '#9B59B6',
  [RadioStationType.NEWS]: '#3498DB',
  [RadioStationType.TALK]: '#E74C3C',
  [RadioStationType.SPORTS]: '#2ECC71',
  [RadioStationType.CLASSIC]: '#F39C12',
} as const;

// 샘플 데이터 (테스트용)
export const SAMPLE_RADIO_STATIONS: RadioStation[] = [
  {
    radioStationId: 1,
    stationUuid: 'uuid-kbs-happy-fm-001',
    radioStationName: RadioStationType.MUSIC,
    streamUrl: 'https://stream.kbs.co.kr/happyfm',
    description: '제2라디오 (중장년층 대상 대중음악)',
    clickCount: 1250,
    name: 'KBS 해피FM',
    isPlaying: true,
  },
  {
    radioStationId: 2,
    stationUuid: 'uuid-mbc-standard-fm-002',
    radioStationName: RadioStationType.NEWS,
    streamUrl: 'https://stream.mbc.co.kr/standardfm',
    description: 'MBC 표준FM 뉴스 채널',
    clickCount: 890,
    name: 'MBC 표준FM',
  },
  {
    radioStationId: 3,
    stationUuid: 'uuid-sbs-power-fm-003',
    radioStationName: RadioStationType.TALK,
    streamUrl: 'https://stream.sbs.co.kr/powerfm',
    description: 'SBS 파워FM 토크쇼',
    clickCount: 567,
    name: 'SBS 파워FM',
  },
  {
    radioStationId: 4,
    stationUuid: 'uuid-sports-radio-004',
    radioStationName: RadioStationType.SPORTS,
    streamUrl: 'https://stream.sports.co.kr/radio',
    description: '스포츠 전문 라디오',
    clickCount: 423,
    name: '스포츠 라디오',
  },
  {
    radioStationId: 5,
    stationUuid: 'uuid-classic-fm-005',
    radioStationName: RadioStationType.CLASSIC,
    streamUrl: 'https://stream.classic.co.kr/fm',
    description: '클래식 음악 전문 채널',
    clickCount: 301,
    name: '클래식 FM',
  },
];

export const SAMPLE_CATEGORIES: RadioCategory[] = [
  { id: 'MUSIC', name: '음악', color: CATEGORY_COLORS[RadioStationType.MUSIC] },
  { id: 'NEWS', name: '뉴스', color: CATEGORY_COLORS[RadioStationType.NEWS] },
  { id: 'TALK', name: '토크', color: CATEGORY_COLORS[RadioStationType.TALK] },
  { id: 'SPORTS', name: '스포츠', color: CATEGORY_COLORS[RadioStationType.SPORTS] },
  { id: 'CLASSIC', name: '클래식', color: CATEGORY_COLORS[RadioStationType.CLASSIC] },
];
