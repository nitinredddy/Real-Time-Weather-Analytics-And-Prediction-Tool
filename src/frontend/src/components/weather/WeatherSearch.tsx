import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Thermometer, Droplets, Gauge } from "lucide-react";
import { WeatherData } from "@/types/weather";

interface WeatherSearchProps {
  city: string;
  setCity: (city: string) => void;
  loading: boolean;
  weatherData: WeatherData | null;
  dataSource: string;
  onSearch: () => void;
}

export const WeatherSearch = ({
  city,
  setCity,
  loading,
  weatherData,
  dataSource,
  onSearch,
}: WeatherSearchProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Fetch Live Weather
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
            disabled={loading}
          />
          <Button onClick={onSearch} disabled={loading}>
            {loading ? "Loading..." : "Fetch"}
          </Button>
        </div>

        {weatherData && (
          <div className="space-y-3 pt-3 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="font-semibold text-lg">{weatherData.location}</span>
              </div>
              <Badge variant="outline">{dataSource}</Badge>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                <Thermometer className="h-6 w-6 mx-auto text-red-500 mb-1" />
                <div className="text-2xl font-bold text-red-600">
                  {weatherData.temperature}°C
                </div>
                <div className="text-xs text-gray-500">Temperature</div>
              </div>

              <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <Droplets className="h-6 w-6 mx-auto text-blue-500 mb-1" />
                <div className="text-2xl font-bold text-blue-600">
                  {weatherData.humidity}%
                </div>
                <div className="text-xs text-gray-500">Humidity</div>
              </div>

              <div className="text-center p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                <Gauge className="h-6 w-6 mx-auto text-green-500 mb-1" />
                <div className="text-2xl font-bold text-green-600">
                  {weatherData.pressure}
                </div>
                <div className="text-xs text-gray-500">Pressure (hPa)</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
