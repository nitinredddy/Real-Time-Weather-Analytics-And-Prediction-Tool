import { WeatherData } from "@/types/weather";

// Optimization: Data sampling for large datasets
export const MAX_CHART_POINTS = 100; // Maximum data points to render for performance

/**
 * Samples data points intelligently for chart rendering
 * Uses sampling strategy to reduce data while preserving trends
 */
export const sampleDataForChart = (data: WeatherData[], maxPoints: number): WeatherData[] => {
  if (data.length <= maxPoints) {
    return data;
  }

  const sampledData: WeatherData[] = [];
  const step = Math.floor(data.length / maxPoints);
  
  // Always include first point
  sampledData.push(data[0]);
  
  // Sample intermediate points
  for (let i = step; i < data.length - 1; i += step) {
    sampledData.push(data[i]);
  }
  
  // Always include last point
  sampledData.push(data[data.length - 1]);
  
  return sampledData;
};
