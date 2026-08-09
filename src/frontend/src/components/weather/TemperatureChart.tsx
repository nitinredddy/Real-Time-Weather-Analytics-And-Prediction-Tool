import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Thermometer, AlertCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ChartDataPoint, PredictionData } from "@/types/weather";
import { CustomTooltip } from "./CustomTooltip";
import { MAX_CHART_POINTS } from "@/utils/chartUtils";

interface TemperatureChartProps {
  chartData: ChartDataPoint[];
  filteredRecordsCount: number;
  prediction: PredictionData | null;
  shouldDisableAnimations: boolean;
}

export const TemperatureChart = ({
  chartData,
  filteredRecordsCount,
  prediction,
  shouldDisableAnimations,
}: TemperatureChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Thermometer className="h-5 w-5 text-red-500" />
          Temperature Trends Over Time
        </CardTitle>
        <CardDescription>
          Historical temperature data with next-day prediction
          {filteredRecordsCount > MAX_CHART_POINTS && (
            <Badge variant="secondary" className="ml-2 text-xs">
              Optimized: Showing {chartData.length} of {filteredRecordsCount} points
            </Badge>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart 
              data={chartData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Temperature"
                connectNulls
                isAnimationActive={!shouldDisableAnimations}
                animationDuration={300}
              />
              {/* Prediction line - dashed and orange */}
              {prediction && (
                <Line
                  type="monotone"
                  dataKey="predictedTemp"
                  stroke="#f97316"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 5, fill: "#f97316" }}
                  activeDot={{ r: 7 }}
                  name="Predicted Temp"
                  connectNulls
                  isAnimationActive={!shouldDisableAnimations}
                  animationDuration={300}
                />
              )}
              {/* Reference line marking prediction point */}
              {prediction && chartData.length > 0 && (
                <ReferenceLine
                  x={chartData[chartData.length - 1]?.date}
                  stroke="#f97316"
                  strokeDasharray="3 3"
                  label={{ value: 'Prediction', position: 'top', fill: '#f97316' }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[400px] flex items-center justify-center text-gray-500">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No data available for the selected filters</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
