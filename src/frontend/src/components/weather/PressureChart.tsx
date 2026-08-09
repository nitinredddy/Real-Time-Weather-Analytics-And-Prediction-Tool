import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gauge, AlertCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartDataPoint } from "@/types/weather";
import { CustomTooltip } from "./CustomTooltip";

interface PressureChartProps {
  chartData: ChartDataPoint[];
  shouldDisableAnimations: boolean;
}

export const PressureChart = ({ chartData, shouldDisableAnimations }: PressureChartProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="h-5 w-5 text-green-500" />
          Pressure Trends Over Time
        </CardTitle>
        <CardDescription>
          Historical atmospheric pressure data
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
                label={{ value: 'Pressure (hPa)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="pressure"
                stroke="#22c55e"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Pressure"
                isAnimationActive={!shouldDisableAnimations}
                animationDuration={300}
              />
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
