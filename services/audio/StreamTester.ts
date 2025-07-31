import { Audio } from 'expo-av';
import { AudioInitializer } from './AudioInitializer';

export class StreamTester {
  static async testStreamUrl(url: string): Promise<{ success: boolean; error?: string }> {
    let sound: Audio.Sound | null = null;
    
    try {
      console.log('Testing stream URL:', url);
      
      // 간단한 오디오 초기화
      await AudioInitializer.initializeAudio();
      
      // 테스트용 사운드 객체 생성
      const { sound: testSound } = await Audio.Sound.createAsync(
        { uri: url },
        { 
          shouldPlay: false,
          volume: 0.1, // 테스트용이므로 낮은 볼륨
        }
      );
      
      sound = testSound;
      
      // 로드 상태 확인
      const status = await sound.getStatusAsync();
      
      if (status.isLoaded) {
        console.log('Stream URL is valid and loaded successfully');
        
        // 짧게 재생 테스트
        await sound.playAsync();
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1초 재생
        await sound.pauseAsync();
        
        return { success: true };
      } else {
        return { 
          success: false, 
          error: status.error || 'Failed to load stream' 
        };
      }
      
    } catch (error) {
      console.error('Stream test failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    } finally {
      // 정리
      if (sound) {
        try {
          await sound.unloadAsync();
        } catch (cleanupError) {
          console.error('Cleanup error:', cleanupError);
        }
      }
    }
  }
}
