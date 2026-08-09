import { useState, useEffect, useMemo, useCallback } from "react";
import { Cloud } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { format, subDays, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
import {
  WeatherSearch,
  FilterSection,
  AnalyticsCards,
  PredictionCard,
  TemperatureChart,
  HumidityChart,
  PressureChart
} from "@/components/weather";
import { WeatherData, ApiResponse, ChartDataPoint, PredictionData, Analytics } from "@/types/weather";
import { sampleDataForChart, MAX_CHART_POINTS } from "@/utils/chartUtils";
import {
  STORAGE_KEYS,
  DATA_EXPIRY_MINUTES,
  APP_STATE_EXPIRY_HOURS,
  StoredWeatherData,
  StoredAppState,
  validateStoredData,
  validateStoredAppState,
  createInitialWeatherData,
  createInitialAppState,
  isDataFresh,
  cleanupExpiredStorage
} from "@/utils/storageUtils";
import { StorageStatus } from "@/components/ui/StorageStatus";

const Index = () => {
  // Clean up expired storage on mount
  useEffect(() => {
    cleanupExpiredStorage();
  }, []);

  // Persistent storage for weather data
  const [storedWeatherData, setStoredWeatherData] = useLocalStorage<StoredWeatherData>(
    STORAGE_KEYS.WEATHER_DATA,
    createInitialWeatherData(),
    { expiryInMinutes: DATA_EXPIRY_MINUTES }
  );

  // Persistent storage for app state
  const [storedAppState, setStoredAppState] = useLocalStorage<StoredAppState>(
    STORAGE_KEYS.APP_STATE,
    createInitialAppState(),
    { expiryInMinutes: APP_STATE_EXPIRY_HOURS * 60 }
  );

  // Persistent storage for live weather data (shorter expiry)
  const [storedLiveWeather, setStoredLiveWeather] = useLocalStorage<{
    data: WeatherData | null;
    source: string;
    lastUpdated: string;
  }>(
    STORAGE_KEYS.LIVE_WEATHER,
    { data: null, source: '', lastUpdated: '' },
    { expiryInMinutes: 10 } // 10 minutes expiry for live data
  );

  // Local state (non-persistent)
  const [loading, setLoading] = useState(false);
  const [filteredRecords, setFilteredRecords] = useState<WeatherData[]>([]);
  const [predictionLoading, setPredictionLoading] = useState(false);

  // Initialize live weather data from storage
  const [weatherData, setWeatherData] = useState<WeatherData | null>(storedLiveWeather.data);
  const [dataSource, setDataSource] = useState<string>(storedLiveWeather.source);

  // Extract data from stored weather data
  const allRecords = storedWeatherData.allRecords;

  // Extract app state from stored app state
  const [city, setCity] = useState(storedAppState.lastSearchCity);
  const [selectedCity, setSelectedCity] = useState(storedAppState.selectedCity);
  const [dateRange, setDateRange] = useState(storedAppState.dateRange);
  const [startDate, setStartDate] = useState(storedAppState.startDate);
  const [endDate, setEndDate] = useState(storedAppState.endDate);
  const [prediction, setPrediction] = useState<PredictionData | null>(storedAppState.predictionData);
  
  const { toast } = useToast();

  // Backend API URL
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api/weather";

  // Auto-fetch records on component mount if no fresh data exists
  useEffect(() => {
    const hasFreshData = allRecords.length > 0 && isDataFresh(storedWeatherData.lastUpdated, DATA_EXPIRY_MINUTES);
    if (!hasFreshData) {
      fetchAllRecords();
    }
  }, []);

  // Apply filters whenever allRecords or filter params change
  useEffect(() => {
    applyFilters();
  }, [allRecords, selectedCity, dateRange, startDate, endDate]);

  // Fetch prediction when selected city changes and is not "all"
  useEffect(() => {
    if (selectedCity && selectedCity !== "all") {
      // Only fetch prediction if we don't have fresh data for this city
      const shouldFetch = !prediction || prediction.city.toLowerCase() !== selectedCity.toLowerCase();
      if (shouldFetch) {
        fetchPrediction(selectedCity);
      }
    } else {
      setPrediction(null);
    }
  }, [selectedCity]);

  // Update stored app state when relevant values change
  useEffect(() => {
    setStoredAppState(prev => ({
      ...prev,
      selectedCity,
      dateRange,
      startDate,
      endDate,
      lastSearchCity: city,
      predictionData: prediction
    }));
  }, [selectedCity, dateRange, startDate, endDate, city, prediction, setStoredAppState]);

  // Function to clear all stored data
  const clearAllStoredData = () => {
    localStorage.removeItem(STORAGE_KEYS.WEATHER_DATA);
    localStorage.removeItem(STORAGE_KEYS.APP_STATE);
    localStorage.removeItem(STORAGE_KEYS.LIVE_WEATHER);

    // Reset all states to defaults
    setStoredWeatherData(createInitialWeatherData());
    setStoredAppState(createInitialAppState());
    setStoredLiveWeather({ data: null, source: '', lastUpdated: '' });

    // Reset local state
    setWeatherData(null);
    setDataSource("");
    setCity("");
    setSelectedCity("all");
    setDateRange("7");
    setStartDate("");
    setEndDate("");
    setPrediction(null);

    toast({
      title: "Storage Cleared",
      description: "All stored data has been removed. Fresh data will be fetched on next interaction.",
    });
  };

  const fetchAllRecords = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data: WeatherData[] = await response.json();

      // Store in localStorage
      setStoredWeatherData({
        allRecords: data,
        lastUpdated: new Date().toISOString(),
        version: '1.0'
      });
    } catch (error) {
      console.error("Error fetching records:", error);
      toast({
        title: "Error",
        description: "Could not load weather data. Please ensure the backend is running.",
        variant: "destructive",
      });
    }
  };
  const fetchLiveWeather = async () => {
    if (!city.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a city name",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/live/${encodeURIComponent(city)}`);
      const result: ApiResponse = await response.json();

      if (response.ok) {
        // Store in both state and localStorage
        setWeatherData(result.data);
        setDataSource(result.message || "");
        setStoredLiveWeather({
          data: result.data,
          source: result.message || "",
          lastUpdated: new Date().toISOString()
        });
        toast({
          title: "Success",
          description: `Weather data fetched for ${result.data.location}`,
        });
        await fetchAllRecords();
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to fetch weather data",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Network error:", error);
      toast({
        title: "Network Error",
        description: "Could not connect to the server. Make sure the backend is running.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPrediction = async (cityName: string) => {
    if (!cityName.trim()) return;

    setPredictionLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/predict/${encodeURIComponent(cityName)}`);
      const result = await response.json();

      if (response.ok) {
        setPrediction(result.data);
        toast({
          title: "Prediction Generated",
          description: `Weather prediction for ${result.data.city} using ${result.data.method}`,
        });
      } else {
        setPrediction(null);
        toast({
          title: "Prediction Error",
          description: result.error || "Failed to generate prediction",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Prediction error:", error);
      setPrediction(null);
      toast({
        title: "Network Error",
        description: "Could not fetch prediction data",
        variant: "destructive",
      });
    } finally {
      setPredictionLoading(false);
    }
  };

  // Optimization: Memoize filter function to prevent unnecessary re-calculations
  const applyFilters = useCallback(() => {
    let filtered = [...allRecords];

    if (selectedCity !== "all") {
      filtered = filtered.filter(
        (record) => record.location.toLowerCase() === selectedCity.toLowerCase()
      );
    }

    const now = new Date();
    let startFilterDate: Date;
    let endFilterDate: Date = now;

    if (dateRange === "custom" && startDate && endDate) {
      startFilterDate = startOfDay(parseISO(startDate));
      endFilterDate = endOfDay(parseISO(endDate));
    } else {
      const days = parseInt(dateRange);
      startFilterDate = subDays(now, days);
    }

    filtered = filtered.filter((record) => {
      try {
        const recordDate = parseISO(record.recordedAt);
        return isWithinInterval(recordDate, { start: startFilterDate, end: endFilterDate });
      } catch (error) {
        console.warn("Invalid date format:", record.recordedAt);
        return false;
      }
    });

    setFilteredRecords(filtered);
  }, [allRecords, selectedCity, dateRange, startDate, endDate]);

  const analytics: Analytics = useMemo(() => {
    if (filteredRecords.length === 0) {
      return {
        avgTemperature: 0,
        avgHumidity: 0,
        avgPressure: 0,
        minTemp: 0,
        maxTemp: 0,
        totalRecords: 0,
        cities: [],
      };
    }

    const temps = filteredRecords.map((r) => r.temperature);
    const humidities = filteredRecords.map((r) => r.humidity);
    const pressures = filteredRecords.map((r) => r.pressure);

    const avgTemp = temps.reduce((sum, temp) => sum + temp, 0) / temps.length;
    const avgHumidity = humidities.reduce((sum, h) => sum + h, 0) / humidities.length;
    const avgPressure = pressures.reduce((sum, p) => sum + p, 0) / pressures.length;

    const uniqueCities = Array.from(new Set(filteredRecords.map((r) => r.location)));

    return {
      avgTemperature: parseFloat(avgTemp.toFixed(1)),
      avgHumidity: parseFloat(avgHumidity.toFixed(1)),
      avgPressure: parseFloat(avgPressure.toFixed(1)),
      minTemp: Math.min(...temps),
      maxTemp: Math.max(...temps),
      totalRecords: filteredRecords.length,
      cities: uniqueCities,
    };
  }, [filteredRecords]);

  const chartData: ChartDataPoint[] = useMemo(() => {
    // Optimization: Sort once and sample for large datasets
    const sortedRecords = filteredRecords.sort(
      (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
    );
    
    // Apply sampling for performance with large datasets
    const sampledRecords = sampleDataForChart(sortedRecords, MAX_CHART_POINTS);
    
    const data: ChartDataPoint[] = sampledRecords.map((record) => {
      const date = parseISO(record.recordedAt);
      return {
        date: format(date, 'MMM dd'),
        time: format(date, 'HH:mm'),
        temperature: record.temperature,
        humidity: record.humidity,
        pressure: record.pressure,
        isPrediction: false,
      };
    });

    // Append prediction data point if available
    if (prediction && data.length > 0) {
      const lastDate = parseISO(sortedRecords[sortedRecords.length - 1].recordedAt);
      const nextDay = new Date(lastDate.getTime() + 24 * 60 * 60 * 1000);
      
      // Add connector point (last actual data point)
      data.push({
        date: format(nextDay, 'MMM dd'),
        time: '00:00',
        temperature: data[data.length - 1].temperature,
        humidity: data[data.length - 1].humidity,
        pressure: data[data.length - 1].pressure,
        isPrediction: false,
      });

      // Add prediction point
      data.push({
        date: format(nextDay, 'MMM dd'),
        time: '12:00',
        temperature: prediction.predictedTemperature,
        humidity: prediction.predictedHumidity,
        pressure: data[data.length - 1].pressure,
        isPrediction: true,
        predictedTemp: prediction.predictedTemperature,
      });
    }

    return data;
  }, [filteredRecords, prediction]);

  const availableCities = useMemo(() => {
    return Array.from(new Set(allRecords.map((r) => r.location))).sort();
  }, [allRecords]);

  // Optimization: Disable animations for large datasets to improve performance
  const shouldDisableAnimations = chartData.length > 50;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-3">
            <Cloud className="h-10 w-10 text-blue-500" />
            Weather Analytics & Prediction
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Real-time weather data with AI-powered predictions
          </p>
        </div>

        <WeatherSearch
          city={city}
          setCity={setCity}
          loading={loading}
          weatherData={weatherData}
          dataSource={dataSource}
          onSearch={fetchLiveWeather}
        />

        <FilterSection
          selectedCity={selectedCity}
          setSelectedCity={setSelectedCity}
          dateRange={dateRange}
          setDateRange={setDateRange}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          availableCities={availableCities}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-4">
            <AnalyticsCards analytics={analytics} />
          </div>
          <div className="lg:col-span-1">
            <PredictionCard 
              prediction={prediction} 
              predictionLoading={predictionLoading} 
            />
          </div>
        </div>

        <Tabs defaultValue="temperature" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="temperature">Temperature Trends</TabsTrigger>
            <TabsTrigger value="humidity">Humidity Trends</TabsTrigger>
            <TabsTrigger value="pressure">Pressure Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="temperature">
            <TemperatureChart
              chartData={chartData}
              filteredRecordsCount={filteredRecords.length}
              prediction={prediction}
              shouldDisableAnimations={shouldDisableAnimations}
            />
          </TabsContent>

          <TabsContent value="humidity">
            <HumidityChart
              chartData={chartData}
              shouldDisableAnimations={shouldDisableAnimations}
            />
          </TabsContent>

          <TabsContent value="pressure">
            <PressureChart
              chartData={chartData}
              shouldDisableAnimations={shouldDisableAnimations}
            />
          </TabsContent>
        </Tabs>
      </div>

      <StorageStatus onClearData={clearAllStoredData} />
    </div>
  );
};

export default Index;