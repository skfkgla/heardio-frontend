import { PlaybackState } from '@/types/radio';

export class WebAudioService {
  private static audioElement: HTMLAudioElement | null = null;
  private static hlsInstance: any = null;
  private static onStatusUpdate: ((status: PlaybackState) => void) | null = null;
  private static isPlaying: boolean = false;
  private static currentUri: string | null = null;
  private static isLoading: boolean = false;

  static setOnStatusUpdate(callback: (status: PlaybackState) => void) {
    this.onStatusUpdate = callback;
  }

  static async play(uri: string): Promise<void> {
    try {
      // 이미 로딩 중이면 방지
      if (this.isLoading) {
        throw new Error('Another audio is already loading');
      }
      
      this.isLoading = true;
      
      // 기존 재생 완전히 정리
      await this.forceStop();

      this.onStatusUpdate?.('loading');
      this.currentUri = uri;

      // HTML Audio Element 생성
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      
      // 이벤트 리스너 설정
      audio.addEventListener('loadstart', () => {
        if (this.currentUri === uri) {
          this.onStatusUpdate?.('loading');
        }
      });
      
      audio.addEventListener('canplay', () => {});
      
      audio.addEventListener('playing', () => {
        if (this.currentUri === uri) {
          this.isPlaying = true;
          this.isLoading = false; // 실제 재생 시작되면 로딩 해제
          this.onStatusUpdate?.('playing');
        }
      });
      
      audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.isLoading = false;
        this.onStatusUpdate?.('paused');
      });
      
      audio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.isLoading = false;
        this.onStatusUpdate?.('idle');
      });
      
      audio.addEventListener('error', (e) => {
        console.error('❌ 재생 오류:', audio.error?.message || 'Unknown error');
        this.isPlaying = false;
        this.isLoading = false;
        this.onStatusUpdate?.('error');
      });

      this.audioElement = audio;

      // HLS 스트림인지 확인
      if (uri.includes('.m3u8')) {
        // hls.js 동적 로드 시도
        try {
          const Hls = await this.loadHlsJs();
          
          if (Hls.isSupported()) {
            const hls = new Hls({
              enableWorker: false,
              lowLatencyMode: false,
            });
            
            hls.loadSource(uri);
            hls.attachMedia(audio);
            
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              if (this.currentUri === uri) {
                audio.play().then(() => {
                  // 재생 시작 성공, 로딩 상태는 'playing' 이벤트에서 해제
                }).catch(err => {
                  console.error('❌ 재생 실패:', err.message);
                  this.isPlaying = false;
                  this.isLoading = false;
                  this.onStatusUpdate?.('error');
                });
              }
            });
            
            // HLS 스트림이 실제로 재생 시작되었을 때
            hls.on(Hls.Events.FRAG_LOADED, () => {
              if (this.currentUri === uri && !this.isPlaying) {
                // 첫 번째 fragment가 로드되면 실제로 재생 준비 완료
                this.isLoading = false;
              }
            });
            
            hls.on(Hls.Events.ERROR, (event: any, data: any) => {
              // 치명적이지 않은 오류는 무시하고 계속 재생
              if (data.fatal) {
                console.error('❌ HLS 치명적 오류:', data.type, data.details);
                this.isPlaying = false;
                this.isLoading = false;
                this.onStatusUpdate?.('error');
              } else {
                // 비치명적 오류는 로그만 출력하고 계속
                console.warn('⚠️ HLS 비치명적 오류 (계속 재생):', data.details);
                
                // bufferStalledError 같은 일시적 문제는 자동 복구 시도
                if (data.details === 'bufferStalledError') {
                  // HLS.js가 자동으로 복구를 시도하므로 아무것도 하지 않음
                }
              }
            });
            
            this.hlsInstance = hls;
            
          } else if (audio.canPlayType('application/vnd.apple.mpegurl')) {
            audio.src = uri;
            await audio.play();
          } else {
            throw new Error('HLS not supported on this browser');
          }
          
        } catch (hlsError) {
          console.error('❌ HLS 설정 실패, 직접 재생 시도:', hlsError.message);
          audio.src = uri;
          await audio.play();
        }
      } else {
        // 일반 오디오 파일
        audio.src = uri;
        await audio.play();
      }

    } catch (error) {
      console.error('❌ 재생 실패:', error.message);
      this.isPlaying = false;
      this.isLoading = false;
      this.onStatusUpdate?.('error');
      throw error;
    }
  }

  // 완전한 정지
  private static async forceStop(): Promise<void> {
    this.isPlaying = false;
    this.currentUri = null;
    this.isLoading = false; // 로딩 상태도 해제
    
    // HLS 인스턴스 먼저 정지
    if (this.hlsInstance) {
      try {
        this.hlsInstance.stopLoad();
        this.hlsInstance.detachMedia();
        this.hlsInstance.destroy();
        this.hlsInstance = null;
      } catch (err) {
        console.error('❌ HLS 정지 오류:', err.message);
      }
    }
    
    // 오디오 엘리먼트 완전 정지
    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
        this.audioElement.removeAttribute('src');
        this.audioElement.load();
        this.audioElement = null;
      } catch (err) {
        // 조용히 정리만 하고 에러 로그는 출력하지 않음
        this.audioElement = null;
      }
    }
    

  }

  static async stop(): Promise<void> {
    try {
      this.isLoading = false; // stop 호출시 로딩도 해제
      await this.forceStop();
      this.onStatusUpdate?.('idle');
    } catch (error) {
      console.error('❌ 정지 실패:', error.message);
      this.isPlaying = false;
      this.currentUri = null;
      this.isLoading = false;
      this.onStatusUpdate?.('idle');
    }
  }

  // 로딩 상태 확인
  static getIsLoading(): boolean {
    return this.isLoading;
  }

  // 재생 상태 확인
  static getIsPlaying(): boolean {
    return this.isPlaying;
  }

  static getCurrentUri(): string | null {
    return this.currentUri;
  }

  private static async loadHlsJs(): Promise<any> {
    return new Promise((resolve, reject) => {
      if ((window as any).Hls) {
        resolve((window as any).Hls);
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.4.12/hls.min.js';
      script.onload = () => {
        resolve((window as any).Hls);
      };
      script.onerror = () => {
        reject(new Error('Failed to load hls.js'));
      };
      document.head.appendChild(script);
    });
  }
}
