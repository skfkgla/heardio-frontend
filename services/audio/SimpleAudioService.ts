import { Audio } from 'expo-av';
import { PlaybackState } from '@/types/radio';

export class SimpleAudioService {
  private static sound: Audio.Sound | null = null;
  private static onStatusUpdate: ((status: PlaybackState) => void) | null = null;

  static setOnStatusUpdate(callback: (status: PlaybackState) => void) {
    this.onStatusUpdate = callback;
  }

  static async play(uri: string): Promise<void> {
    try {
      console.log('🎵 SimpleAudioService: Starting playback for:', uri);

      // 기존 사운드 정리
      if (this.sound) {
        console.log('🎵 Cleaning up existing sound');
        await this.sound.unloadAsync();
        this.sound = null;
      }

      this.onStatusUpdate?.('loading');

      // 최소한의 오디오 모드 설정
      try {
        console.log('🎵 Setting audio mode...');
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
        });
        console.log('🎵 Audio mode set successfully');
      } catch (audioModeError) {
        console.warn('🎵 Audio mode setting failed, continuing anyway:', audioModeError);
      }

      // 사운드 객체 생성
      console.log('🎵 Creating sound object...');
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { 
          shouldPlay: true,
          volume: 1.0,
        },
        (status) => {
          console.log('🎵 Status update:', {
            isLoaded: status.isLoaded,
            isPlaying: status.isLoaded ? status.isPlaying : false,
            error: status.error
          });
          
          if (status.isLoaded) {
            if (status.error) {
              console.error('🎵 Playback error:', status.error);
              SimpleAudioService.onStatusUpdate?.('error');
            } else if (status.isPlaying) {
              SimpleAudioService.onStatusUpdate?.('playing');
            } else {
              SimpleAudioService.onStatusUpdate?.('paused');
            }
          } else if (status.error) {
            console.error('🎵 Load error:', status.error);
            SimpleAudioService.onStatusUpdate?.('error');
          }
        }
      );

      this.sound = sound;
      console.log('🎵 Sound object created and playback started');

    } catch (error) {
      console.error('🎵 SimpleAudioService play failed:', error);
      this.onStatusUpdate?.('error');
      throw error;
    }
  }

  static async stop(): Promise<void> {
    try {
      if (this.sound) {
        console.log('🎵 Stopping playback');
        await this.sound.unloadAsync();
        this.sound = null;
        this.onStatusUpdate?.('idle');
      }
    } catch (error) {
      console.error('🎵 Stop failed:', error);
    }
  }
}
