import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Analytics } from "@/types/weather";

interface AnalyticsCardsProps {
  analytics: Analytics;
}

export const AnalyticsCards = ({ analytics }: AnalyticsCardsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Avg Temperature
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-red-600">
            {analytics.avgTemperature}°C
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Range: {analytics.minTemp}°C - {analytics.maxTemp}°C
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Avg Humidity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-blue-600">
            {analytics.avgHumidity}%
          </div>
          <p className="text-xs text-gray-500 mt-1">Average moisture level</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Avg Pressure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-green-600">
            {analytics.avgPressure}
          </div>
          <p className="text-xs text-gray-500 mt-1">hPa</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Total Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-purple-600">
            {analytics.totalRecords}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {analytics.cities.length} cities
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
