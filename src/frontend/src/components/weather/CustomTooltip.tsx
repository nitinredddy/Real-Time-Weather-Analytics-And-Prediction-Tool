import { Zap } from "lucide-react";

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

export const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
        <p className="font-semibold">{label} {data.time}</p>
        {data.isPrediction ? (
          <>
            <p className="text-orange-600 flex items-center gap-1">
              <Zap className="h-3 w-3" />
              Predicted: {data.predictedTemp?.toFixed(1)}°C
            </p>
            <p className="text-xs text-gray-500 mt-1">
              AI-generated forecast
            </p>
          </>
        ) : (
          <>
            <p className="text-red-600">Temperature: {payload[0].value}°C</p>
            <p className="text-blue-600">Humidity: {payload[1]?.value || 0}%</p>
            <p className="text-green-600">Pressure: {payload[2]?.value || 0} hPa</p>
          </>
        )}
      </div>
    );
  }
  return null;
};
