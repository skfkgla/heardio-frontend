import { Platform } from 'react-native';
import { PlaybackState } from '@/types/radio';

// 웹용 더미 오디오 서비스
export class AudioService {
  private static sound: any = null;
  private static currentUri: string | null = null;
  private static onStatusUpdate: ((status: PlaybackState) => void) | null = null;
  private static isInitialized: boolean = false;
  private static isPlaying: boolean = false;

  // 초기화
  static async initialize() {
    if (this.isInitialized) return;
    
    try {
      // 웹에서는 별도 초기화 불필요
      this.isInitialized = true;
    } catch (error) {
      console.error('AudioService initialization failed:', error);
      throw error;
    }
  }

  // 상태 업데이트 콜백 설정
  static setOnStatusUpdate(callback: (status: PlaybackState) => void) {
    this.onStatusUpdate = callback;
  }

  // 재생 (웹에서는 실제로 사용되지 않음)
  static async play(uri: string): Promise<void> {
    if (Platform.OS === 'web') {
      // 웹에서는 WebAudioService가 사용되므로 여기서는 에러
      throw new Error('AudioService should not be used on web platform. Use WebAudioService instead.');
    }

    // 모바일에서는 기본 HTML Audio 엘리먼트로 fallback
    try {
      await this.initialize();
      
      if (this.sound) {
        await this.stop();
      }

      this.onStatusUpdate?.('loading');
      
      // 간단한 HTML Audio 사용
      const audio = new Audio(uri);
      
      audio.addEventListener('loadstart', () => {
        this.onStatusUpdate?.('loading');
      });
      
      audio.addEventListener('canplay', () => {
        this.onStatusUpdate?.('playing');
        this.isPlaying = true;
      });
      
      audio.addEventListener('pause', () => {
        this.onStatusUpdate?.('paused');
        this.isPlaying = false;
      });
      
      audio.addEventListener('ended', () => {
        this.onStatusUpdate?.('idle');
        this.isPlaying = false;
      });
      
      audio.addEventListener('error', () => {
        this.onStatusUpdate?.('error');
        this.isPlaying = false;
      });

      this.sound = audio;
      this.currentUri = uri;
      
      await audio.play();
      
    } catch (error) {
      console.error('Failed to play audio:', error.message);
      
      this.onStatusUpdate?.('error');
      this.sound = null;
      this.currentUri = null;
      this.isPlaying = false;
      
      throw error;
    }
  }

  // 일시정지
  static async pause(): Promise<void> {
    try {
      if (this.sound) {
        this.sound.pause();
        this.isPlaying = false;
        this.onStatusUpdate?.('paused');
      }
    } catch (error) {
      console.error('Failed to pause audio:', error);
    }
  }

  // 재개
  static async resume(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.play();
        this.isPlaying = true;
        this.onStatusUpdate?.('playing');
      }
    } catch (error) {
      console.error('Failed to resume audio:', error);
    }
  }

  // 정지
  static async stop(): Promise<void> {
    try {
      if (this.sound) {
        this.sound.pause();
        this.sound.currentTime = 0;
        this.sound.src = '';
        this.sound = null;
        this.currentUri = null;
        this.isPlaying = false;
        this.onStatusUpdate?.('idle');
      }
    } catch (error) {
      console.error('Failed to stop audio:', error);
    }
  }

  // 볼륨 설정
  static async setVolume(volume: number): Promise<void> {
    try {
      if (this.sound) {
        this.sound.volume = volume;
      }
    } catch (error) {
      console.error('Failed to set volume:', error);
    }
  }

  // 재생 상태 확인
  static getIsPlaying(): boolean {
    return this.isPlaying;
  }

  // 현재 재생 상태 확인
  static getCurrentUri(): string | null {
    return this.currentUri;
  }
}
