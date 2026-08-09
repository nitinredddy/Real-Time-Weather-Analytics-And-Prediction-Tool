import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, RefreshCw } from "lucide-react";
import { PredictionData } from "@/types/weather";

interface PredictionCardProps {
  prediction: PredictionData | null;
  predictionLoading: boolean;
}

export const PredictionCard = ({ prediction, predictionLoading }: PredictionCardProps) => {
  return (
    <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-orange-600 dark:text-orange-400 flex items-center gap-2">
          <Zap className="h-4 w-4" />
          AI Temperature Prediction
        </CardTitle>
      </CardHeader>
      <CardContent>
        {predictionLoading ? (
          <div className="text-center py-4">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-orange-500" />
            <p className="text-xs text-gray-500 mt-2">Generating prediction...</p>
          </div>
        ) : prediction ? (
          <>
            <div className="text-3xl font-bold text-orange-600">
              {prediction.predictedTemperature}°C
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Next 24h prediction • {prediction.method}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Based on {prediction.usedRecordsCount} records
            </p>
          </>
        ) : (
          <div className="text-center py-2">
            <p className="text-xs text-gray-500">
              Select a city to see prediction
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
