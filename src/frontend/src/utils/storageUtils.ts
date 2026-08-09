import { WeatherData, PredictionData } from '@/types/weather';

export interface StoredWeatherData {
  allRecords: WeatherData[];
  lastUpdated: string;
  version: string;
}

export interface StoredAppState {
  selectedCity: string;
  dateRange: string;
  startDate: string;
  endDate: string;
  lastSearchCity: string;
  predictionData: PredictionData | null;
}

export const STORAGE_KEYS = {
  WEATHER_DATA: 'tempest-weather-data',
  APP_STATE: 'tempest-app-state',
  LIVE_WEATHER: 'tempest-live-weather'
} as const;

export const DATA_EXPIRY_MINUTES = 30; // Weather data expires after 30 minutes
export const APP_STATE_EXPIRY_HOURS = 24; // App state expires after 24 hours

export function validateStoredData(data: any): data is StoredWeatherData {
  return (
    data &&
    Array.isArray(data.allRecords) &&
    typeof data.lastUpdated === 'string' &&
    typeof data.version === 'string'
  );
}

export function validateStoredAppState(data: any): data is StoredAppState {
  return (
    data &&
    typeof data.selectedCity === 'string' &&
    typeof data.dateRange === 'string' &&
    typeof data.startDate === 'string' &&
    typeof data.endDate === 'string' &&
    typeof data.lastSearchCity === 'string' &&
    (data.predictionData === null || typeof data.predictionData === 'object')
  );
}

export function createInitialWeatherData(): StoredWeatherData {
  return {
    allRecords: [],
    lastUpdated: new Date().toISOString(),
    version: '1.0'
  };
}

export function createInitialAppState(): StoredAppState {
  return {
    selectedCity: 'all',
    dateRange: '7',
    startDate: '',
    endDate: '',
    lastSearchCity: '',
    predictionData: null
  };
}

export function isDataFresh(lastUpdated: string, expiryMinutes: number): boolean {
  try {
    const lastUpdatedTime = new Date(lastUpdated).getTime();
    const now = new Date().getTime();
    const diffInMinutes = (now - lastUpdatedTime) / (1000 * 60);
    return diffInMinutes < expiryMinutes;
  } catch {
    return false;
  }
}

export function cleanupExpiredStorage(): void {
  try {
    // Clean up weather data if expired
    const weatherData = localStorage.getItem(STORAGE_KEYS.WEATHER_DATA);
    if (weatherData) {
      try {
        const parsed = JSON.parse(weatherData);
        if (validateStoredData(parsed) && !isDataFresh(parsed.lastUpdated, DATA_EXPIRY_MINUTES)) {
          localStorage.removeItem(STORAGE_KEYS.WEATHER_DATA);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEYS.WEATHER_DATA);
      }
    }

    // Clean up live weather data (shorter expiry)
    const liveWeatherData = localStorage.getItem(STORAGE_KEYS.LIVE_WEATHER);
    if (liveWeatherData) {
      try {
        const parsed = JSON.parse(liveWeatherData);
        if (parsed.lastUpdated && !isDataFresh(parsed.lastUpdated, 10)) { // 10 minutes expiry for live data
          localStorage.removeItem(STORAGE_KEYS.LIVE_WEATHER);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEYS.LIVE_WEATHER);
      }
    }
  } catch (error) {
    console.warn('Error cleaning up expired storage:', error);
  }
}