import { useState, useEffect } from 'react';
import { Clock, Database, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  STORAGE_KEYS,
  isDataFresh,
  DATA_EXPIRY_MINUTES,
  APP_STATE_EXPIRY_HOURS
} from '@/utils/storageUtils';

interface StorageStatusProps {
  onClearData?: () => void;
}

export function StorageStatus({ onClearData }: StorageStatusProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{
    weatherData: { size: string; lastUpdated: string; isFresh: boolean } | null;
    appState: { size: string; lastUpdated: string; isFresh: boolean } | null;
    liveWeather: { size: string; lastUpdated: string; isFresh: boolean } | null;
  }>({
    weatherData: null,
    appState: null,
    liveWeather: null
  });

  useEffect(() => {
    const checkStorage = () => {
      const weatherData = localStorage.getItem(STORAGE_KEYS.WEATHER_DATA);
      const appState = localStorage.getItem(STORAGE_KEYS.APP_STATE);
      const liveWeather = localStorage.getItem(STORAGE_KEYS.LIVE_WEATHER);

      setStorageInfo({
        weatherData: weatherData ? {
          size: `${(weatherData.length / 1024).toFixed(1)} KB`,
          lastUpdated: JSON.parse(weatherData).lastUpdated || 'Unknown',
          isFresh: isDataFresh(JSON.parse(weatherData).lastUpdated, DATA_EXPIRY_MINUTES)
        } : null,
        appState: appState ? {
          size: `${(appState.length / 1024).toFixed(1)} KB`,
          lastUpdated: JSON.parse(appState).lastUpdated || 'Unknown',
          isFresh: true // App state doesn't expire quickly
        } : null,
        liveWeather: liveWeather ? {
          size: `${(liveWeather.length / 1024).toFixed(1)} KB`,
          lastUpdated: JSON.parse(liveWeather).lastUpdated || 'Unknown',
          isFresh: isDataFresh(JSON.parse(liveWeather).lastUpdated, 10) // 10 minutes for live data
        } : null
      });
    };

    checkStorage();
    const interval = setInterval(checkStorage, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const formatLastUpdated = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString();
    } catch {
      return dateString;
    }
  };

  const hasStoredData = storageInfo.weatherData || storageInfo.appState || storageInfo.liveWeather;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="outline" size="sm" className="fixed bottom-4 right-4 z-50">
          <Database className="h-4 w-4 mr-2" />
          Storage Status
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Card className="fixed bottom-16 right-4 w-80 z-50 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="h-4 w-4" />
              Local Storage Status
            </CardTitle>
            <CardDescription className="text-xs">
              Data persists across browser sessions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!hasStoredData ? (
              <p className="text-sm text-muted-foreground">No stored data</p>
            ) : (
              <>
                {storageInfo.weatherData && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">Weather Data</span>
                      <span className={`px-1 rounded text-xs ${
                        storageInfo.weatherData.isFresh ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {storageInfo.weatherData.isFresh ? 'Fresh' : 'Stale'}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Size: {storageInfo.weatherData.size}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Updated: {formatLastUpdated(storageInfo.weatherData.lastUpdated)}
                    </div>
                  </div>
                )}

                {storageInfo.liveWeather && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">Live Weather</span>
                      <span className={`px-1 rounded text-xs ${
                        storageInfo.liveWeather.isFresh ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {storageInfo.liveWeather.isFresh ? 'Fresh' : 'Stale'}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Size: {storageInfo.liveWeather.size}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Updated: {formatLastUpdated(storageInfo.liveWeather.lastUpdated)}
                    </div>
                  </div>
                )}

                {storageInfo.appState && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">App State</span>
                      <span className="px-1 rounded text-xs bg-blue-100 text-blue-800">
                        Saved
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Size: {storageInfo.appState.size}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="pt-2 border-t">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (onClearData) {
                    onClearData();
                  } else {
                    // Default clear function
                    localStorage.removeItem(STORAGE_KEYS.WEATHER_DATA);
                    localStorage.removeItem(STORAGE_KEYS.APP_STATE);
                    localStorage.removeItem(STORAGE_KEYS.LIVE_WEATHER);
                    window.location.reload();
                  }
                }}
                className="w-full"
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Clear All Stored Data
              </Button>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <div>• Weather data expires after {DATA_EXPIRY_MINUTES} min</div>
              <div>• Live data expires after 10 min</div>
              <div>• App state expires after {APP_STATE_EXPIRY_HOURS} hours</div>
            </div>
          </CardContent>
        </Card>
      </CollapsibleContent>
    </Collapsible>
  );
}