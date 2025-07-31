import { SAMPLE_RADIO_STATIONS } from '@/constants/RadioData';
import { RadioStation, RadioStationType } from '@/types/radio';
import { apiRequest } from './api';

// 백엔드 DTO
export interface GetRadioStationResponseDto {
  radioStationId: number;
  stationUuid: string;
  radioStationName: RadioStationType;
  streamUrl: string;
  description: string;
  clickCount: number;
}

export interface GetRadioStationsResponseDto {
  list: GetRadioStationResponseDto[];
  metadataDto: {
    totalElements: number;
  };
}

// API 요청/응답 타입
export interface GetRadioStationsParams {
  search?: string;
  radioStationType?: RadioStationType;
  page?: number;
  pageSize?: number;
}

export interface GetRadioStationsResponse {
  stations: RadioStation[];
  totalCount: number;
  hasMore: boolean;
}

export interface PlayRadioStationParams {
  radioStationId: number;
}

export interface PlayRadioStationResponse {
  streamUrl: string;
  station: RadioStation;
}

// DTO를 UI 모델로 변환하는 헬퍼 함수
function convertDtoToRadioStation(dto: GetRadioStationResponseDto): RadioStation {
  return {
    radioStationId: dto.radioStationId,
    stationUuid: dto.stationUuid,
    radioStationName: dto.radioStationName,
    streamUrl: dto.streamUrl,
    description: dto.description,
    clickCount: dto.clickCount,
    // UI용 추가 필드
    name: getStationName(dto.radioStationName, dto.description),
    logo: getStationLogo(dto.radioStationName),
    isPlaying: false,
  };
}

// 스테이션 타입에 따른 이름 생성
function getStationName(type: RadioStationType, description: string): string {
  const typeNames = {
    [RadioStationType.MUSIC]: '음악',
    [RadioStationType.NEWS]: '뉴스',
    [RadioStationType.TALK]: '토크',
    [RadioStationType.SPORTS]: '스포츠',
    [RadioStationType.CLASSIC]: '클래식',

  };
  
  return `${typeNames[type] || '라디오'} ${description ? '- ' + description : ''}`;
}

// 스테이션 타입에 따른 로고 반환
function getStationLogo(type: RadioStationType): string {
  const logos = {
    [RadioStationType.MUSIC]: '🎵',
    [RadioStationType.NEWS]: '📰',
    [RadioStationType.TALK]: '🎙️',
    [RadioStationType.SPORTS]: '⚽',
    [RadioStationType.CLASSIC]: '🎼',
  };
  
  return logos[type] || '📻';
}

// 라디오 스테이션 API 서비스
export class RadioStationService {
  private static readonly BASE_URL = '/v1/radio-stations';

  // 라디오 스테이션 목록 조회
  static async getRadioStations(
    params: GetRadioStationsParams = {}
  ): Promise<GetRadioStationsResponse> {
    try {
      // 실제 API 호출 (목업 데이터 사용을 원하면 USE_MOCK_DATA = true로 설정)
      const USE_MOCK_DATA = false; // 이 값을 true로 바꾸면 목업 데이터 사용
      
      if (USE_MOCK_DATA) {
        await new Promise(resolve => setTimeout(resolve, 500)); // 네트워크 지연 시뮬레이션
        
        let filteredStations = [...SAMPLE_RADIO_STATIONS];
        
        if (params.search) {
          const searchLower = params.search.toLowerCase();
          filteredStations = filteredStations.filter(station =>
            station.name?.toLowerCase().includes(searchLower) ||
            station.description.toLowerCase().includes(searchLower)
          );
        }
        
        if (params.radioStationType) {
          filteredStations = filteredStations.filter(
            station => station.radioStationName === params.radioStationType
          );
        }

        return {
          stations: filteredStations,
          totalCount: filteredStations.length,
          hasMore: false,
        };
      }
      
      // 실제 API 호출
      const queryParams = new URLSearchParams();
      
      if (params.search) queryParams.append('search', params.search);
      if (params.radioStationType) queryParams.append('radioStationType', params.radioStationType);
      // page와 pageSize는 기본값 설정
      queryParams.append('page', (params.page ?? 0).toString());
      queryParams.append('pageSize', (params.pageSize ?? 10).toString());

      const response = await apiRequest<GetRadioStationsResponseDto>(
        `${this.BASE_URL}?${queryParams.toString()}`
      );
      
      const stations = response.data.list.map(convertDtoToRadioStation);
      
      return {
        stations,
        totalCount: response.data.metadataDto.totalElements,
        hasMore: stations.length < response.data.metadataDto.totalElements,
      };
    } catch (error) {
      console.error('Failed to fetch radio stations:', error);
      // API 실패 시 목업 데이터로 폴백
      console.warn('API failed, falling back to mock data');
      return {
        stations: SAMPLE_RADIO_STATIONS,
        totalCount: SAMPLE_RADIO_STATIONS.length,
        hasMore: false,
      };
    }
  }

  // 특정 라디오 스테이션 조회
  static async getRadioStation(radioStationId: number): Promise<RadioStation> {
    try {
      const USE_MOCK_DATA = false; // 목업 데이터 사용 여부
      
      if (USE_MOCK_DATA) {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const station = SAMPLE_RADIO_STATIONS.find(s => s.radioStationId === radioStationId);
        if (!station) {
          throw new Error('스테이션을 찾을 수 없습니다');
        }

        return station;
      }
      
      // 실제 API 호출
      const response = await apiRequest<GetRadioStationResponseDto>(
        `${this.BASE_URL}/${radioStationId}`
      );
      
      return convertDtoToRadioStation(response.data);
    } catch (error) {
      console.error('Failed to fetch radio station:', error);
      // API 실패 시 목업 데이터로 폴백
      const station = SAMPLE_RADIO_STATIONS.find(s => s.radioStationId === radioStationId);
      if (!station) {
        throw new Error('스테이션을 찾을 수 없습니다');
      }
      return station;
    }
  }
}
