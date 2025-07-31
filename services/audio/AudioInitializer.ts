import { Platform } from 'react-native';

// 오디오 초기화 유틸리티
export class AudioInitializer {
  static async initializeAudio() {
    try {
      // 웹에서는 자동으로 초기화됨
      if (Platform.OS === 'web') {
        return true;
      }
      
      // 모바일에서도 기본적으로 오디오 사용 가능
      return true;
    } catch (error) {
      console.error('Audio initialization failed:', error);
      return false;
    }
  }
}
