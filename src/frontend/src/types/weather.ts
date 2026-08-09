export interface WeatherData {
  _id?: string;
  location: string;
  temperature: number;
  humidity: number;
  pressure: number;
  recordedAt: string;
}

export interface ApiResponse {
  message?: string;
  data: WeatherData;
  error?: string;
}

export interface ChartDataPoint {
  date: string;
  time: string;
  temperature: number;
  humidity: number;
  pressure: number;
  isPrediction?: boolean;
  predictedTemp?: number;
}

export interface PredictionData {
  city: string;
  method: string;
  predictedTemperature: number;
  predictedHumidity: number;
  usedRecordsCount: number;
}

export interface Analytics {
  avgTemperature: number;
  avgHumidity: number;
  avgPressure: number;
  minTemp: number;
  maxTemp: number;
  totalRecords: number;
  cities: string[];
}
