// API 기본 설정
export const API_CONFIG = {
  BASE_URL: __DEV__ 
    ? 'http://localhost:8080/api' // 개발 환경
    : 'https://api.heardio.com/api', // 프로덕션 환경
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
} as const;

// API 응답 타입
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  error?: string;
}

// 에러 타입
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// 기본 fetch 래퍼
export const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: API_CONFIG.HEADERS,
    ...options,
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    const response = await fetch(url, {
      ...defaultOptions,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new ApiError(
        `HTTP Error: ${response.status}`,
        response.status
      );
    }

    const data = await response.json();
    
    // 백엔드에서 ApiResponse 래퍼 없이 직접 데이터를 반환하는 경우
    if (data && typeof data === 'object' && !data.hasOwnProperty('success')) {
      return {
        data,
        success: true,
      } as ApiResponse<T>;
    }
    
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    if (error.name === 'AbortError') {
      throw new ApiError('요청 시간이 초과되었습니다', 408, 'TIMEOUT');
    }
    
    throw new ApiError('네트워크 오류가 발생했습니다', 0, 'NETWORK_ERROR');
  }
};
