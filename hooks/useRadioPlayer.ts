import { Platform } from 'react-native';
import { WebAudioService } from '@/services/audio/WebAudioService';
import { AudioService } from '@/services/audio/AudioService';
import { RadioStationService } from '@/services/radioService';
import { PlaybackState, RadioStation } from '@/types/radio';
import { useCallback, useEffect, useState } from 'react';

// 플랫폼별 AudioService 선택
const AudioServiceInstance = Platform.OS === 'web' ? WebAudioService : AudioService;

export const useRadioPlayer = () => {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [currentStation, setCurrentStation] = useState<RadioStation | null>(null);
  const [selectedStation, setSelectedStation] = useState<RadioStation | null>(null); // 🆕 선택된 스테이션 (정지 시에도 유지)
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadingStationId, setLoadingStationId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [lastErrorTime, setLastErrorTime] = useState<number>(0);

  // 라디오 스테이션 목록 로드
  const loadStations = useCallback(async (search?: string, forceLoad: boolean = false) => {
    // 무한 호출 방지: 최근 오류로부터 5초 이내에는 재시도 방지
    const now = Date.now();
    if (!forceLoad && error && now - lastErrorTime < 5000) {
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await RadioStationService.getRadioStations({
        search,
        page: 0,
        pageSize: 50,
      });
      
      setStations(response.stations);
      setRetryCount(0); // 성공 시 재시도 카운트 리셋
      
      // 🔄 기존에 재생 중이거나 선택된 스테이션이 있다면 유지
      if (currentStation) {
        const updatedCurrentStation = response.stations.find(
          station => station.radioStationId === currentStation.radioStationId
        );
        if (updatedCurrentStation) {
          setCurrentStation(updatedCurrentStation);
        }
      }
      
      if (selectedStation) {
        const updatedSelectedStation = response.stations.find(
          station => station.radioStationId === selectedStation.radioStationId
        );
        if (updatedSelectedStation) {
          setSelectedStation(updatedSelectedStation);
        }
      }
    } catch (err) {
      console.error('Failed to load stations:', err);
      setError(err instanceof Error ? err.message : '스테이션을 불러오는데 실패했습니다');
      setLastErrorTime(now);
      setRetryCount(prev => prev + 1);
    } finally {
      setIsLoading(false);
    }
  }, [currentStation, selectedStation, error, lastErrorTime, retryCount]);

  // 라디오 스테이션 재생
  const playStation = useCallback(async (station: RadioStation) => {
    // 이미 로딩 중이거나 다른 오디오가 로딩 중이면 방지
    if (loadingStationId !== null || (AudioServiceInstance.getIsLoading && AudioServiceInstance.getIsLoading())) {
      return;
    }

    try {
      // 🎯 이미 재생 중인 스테이션인지 확인 - 같은 스테이션이면 일시정지/재생 토글
      if (currentStation?.radioStationId === station.radioStationId && 
          AudioServiceInstance.getIsPlaying?.() && 
          AudioServiceInstance.getCurrentUri?.() === station.streamUrl) {
        await pauseStation(); // 🔄 stop 대신 pause 사용
        return;
      }
      
      setLoadingStationId(station.radioStationId);
      setPlaybackState('loading');
      setError(null);
      
      // 🆕 선택된 스테이션 설정 (재생 전에 미리 설정)
      setSelectedStation(station);
      
      // 기존 재생 중인 스테이션 정지
      setStations(prevStations => 
        prevStations.map(s => ({
          ...s,
          isPlaying: s.radioStationId === station.radioStationId
        }))
      );
      
      setCurrentStation(station);
      
      // URL 유효성 검사
      if (!station.streamUrl || !station.streamUrl.trim()) {
        throw new Error('스트림 URL이 비어있습니다');
      }
      
      // AudioService로 HLS 스트림 재생
      await AudioServiceInstance.play(station.streamUrl);
      
      // 성공 시 로딩 상태 해제는 AudioService에서 처리
      
    } catch (err) {
      console.error('Failed to play station:', err);
      console.error('Error details:', {
        stationId: station.radioStationId,
        streamUrl: station.streamUrl,
        errorMessage: err instanceof Error ? err.message : 'Unknown error',
        errorName: err instanceof Error ? err.name : 'Unknown'
      });
      
      const errorMessage = err instanceof Error ? err.message : '재생에 실패했습니다';
      setError(`재생 실패: ${errorMessage}`);
      setPlaybackState('error');
      
      // 에러 시 재생 중 상태 해제
      setStations(prevStations => 
        prevStations.map(s => ({
          ...s,
          isPlaying: false
        }))
      );
      setCurrentStation(null);
      // 🆕 선택된 스테이션은 유지 (에러가 나도 사용자가 선택한 스테이션 정보는 보존)
    } finally {
      setLoadingStationId(null);
    }
  }, [currentStation, loadingStationId]);

  // 재생 일시정지
  const pauseStation = useCallback(async () => {
    // 로딩 중이면 일시정지 불가
    if (loadingStationId !== null) {
      return;
    }
    
    try {
      await AudioServiceInstance.stop();
      setPlaybackState('paused');
      setCurrentStation(null); // 🔄 재생 상태만 해제
      // 🆕 selectedStation은 유지 - UI에서 마지막으로 선택한 스테이션 정보 보존
      
      setStations(prevStations => 
        prevStations.map(s => ({
          ...s,
          isPlaying: false
        }))
      );
    } catch (err) {
      console.error('Failed to pause station:', err);
    }
  }, [loadingStationId]);

  // 재생 정지
  const stopStation = useCallback(async () => {
    // 로딩 중이지만 정지는 허용 (사용자가 중단하고 싶을 수 있음)
    try {
      await AudioServiceInstance.stop();
      setPlaybackState('idle');
      setCurrentStation(null);
      // 🆕 selectedStation은 유지 - 완전 정지해도 마지막 선택 정보는 보존
      
      setStations(prevStations => 
        prevStations.map(s => ({
          ...s,
          isPlaying: false
        }))
      );
      // 정지 시에는 로딩 상태도 해제
      setLoadingStationId(null);
    } catch (err) {
      console.error('Failed to stop station:', err);
    }
  }, []);

  // 🆕 다른 스테이션 선택 (재생하지 않고 UI만 변경)
  const selectStation = useCallback((station: RadioStation) => {
    setSelectedStation(station);
  }, []);

  // 🆕 선택 해제
  const clearSelection = useCallback(() => {
    setSelectedStation(null);
  }, []);

  // 검색어 변경 처리
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setRetryCount(0); // 검색 시 재시도 카운트 리셋
    setError(null); // 이전 오류 정리
  }, []);

  // 재시도 (강제 로드)
  const retry = useCallback(() => {
    if (retryCount < 3) { // 최대 3번까지만 재시도
      loadStations(searchQuery, true); // forceLoad = true로 전달
    } else {
      setError('네트워크 오류가 지속되고 있습니다. 잠시 후 다시 시도해주세요.');
    }
  }, [loadStations, searchQuery, retryCount]);

  // 초기 데이터 로드 및 오디오 초기화
  useEffect(() => {
    const initializeAudio = async () => {
      AudioServiceInstance.setOnStatusUpdate((status) => {
        setPlaybackState(status);
        
        // 🔄 상태에 따른 추가 처리
        if (status === 'idle' || status === 'error') {
          setCurrentStation(null);
          // selectedStation은 유지
        }
      });
    };
    
    initializeAudio();
    loadStations();
  }, []);

  // 검색어 변경 시 재로드 (디바운스 및 무한 호출 방지)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery !== '') {
        loadStations(searchQuery, false); // 강제 로드 안함
      } else {
        loadStations(undefined, false);
      }
    }, 500); // 디바운스 시간을 500ms로 증가

    return () => clearTimeout(timeoutId);
  }, [searchQuery]); // loadStations 의존성 제거로 무한 루프 방지

  return {
    // 데이터
    stations,
    currentStation, // 🎵 현재 재생 중인 스테이션
    selectedStation, // 🎯 현재 선택된/포커스된 스테이션 (정지 시에도 유지)
    
    // 상태
    playbackState,
    searchQuery,
    loadingStationId,
    isLoading,
    error,
    
    // 액션
    setSearchQuery: handleSearchChange,
    playStation,
    pauseStation,
    stopStation,
    selectStation, // 🆕 스테이션 선택 (재생하지 않고)
    clearSelection, // 🆕 선택 해제
    retry,
  };
};
