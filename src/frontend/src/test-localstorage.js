// Simple localStorage test to verify persistence functionality
// Run this in the browser console to test the localStorage implementation

function testLocalStoragePersistence() {
  console.log('🧪 Testing localStorage persistence...\n');

  // Test 1: Check if localStorage is available
  if (typeof localStorage === 'undefined') {
    console.error('❌ localStorage is not available');
    return false;
  }
  console.log('✅ localStorage is available');

  // Test 2: Check if our storage keys exist
  const STORAGE_KEYS = {
    WEATHER_DATA: 'tempest-weather-data',
    APP_STATE: 'tempest-app-state',
    LIVE_WEATHER: 'tempest-live-weather'
  };

  const weatherData = localStorage.getItem(STORAGE_KEYS.WEATHER_DATA);
  const appState = localStorage.getItem(STORAGE_KEYS.APP_STATE);
  const liveWeather = localStorage.getItem(STORAGE_KEYS.LIVE_WEATHER);

  console.log('\n📊 Storage Status:');
  console.log('Weather Data:', weatherData ? '✅ Present' : '❌ Missing');
  console.log('App State:', appState ? '✅ Present' : '❌ Missing');
  console.log('Live Weather:', liveWeather ? '✅ Present' : '❌ Missing');

  // Test 3: Parse and validate stored data
  if (weatherData) {
    try {
      const parsed = JSON.parse(weatherData);
      console.log('\n🌤️ Weather Data Details:');
      console.log('- Records:', parsed.allRecords?.length || 0);
      console.log('- Last Updated:', parsed.lastUpdated || 'Unknown');
      console.log('- Version:', parsed.version || 'Unknown');

      // Check if data is fresh (less than 30 minutes old)
      const lastUpdated = new Date(parsed.lastUpdated);
      const now = new Date();
      const diffInMinutes = (now - lastUpdated) / (1000 * 60);
      const isFresh = diffInMinutes < 30;

      console.log('- Freshness:', isFresh ? '✅ Fresh' : '⚠️ Stale (' + Math.round(diffInMinutes) + ' minutes old)');
    } catch (error) {
      console.error('❌ Error parsing weather data:', error);
    }
  }

  if (appState) {
    try {
      const parsed = JSON.parse(appState);
      console.log('\n⚙️ App State Details:');
      console.log('- Selected City:', parsed.selectedCity || 'all');
      console.log('- Date Range:', parsed.dateRange || '7');
      console.log('- Start Date:', parsed.startDate || 'Not set');
      console.log('- End Date:', parsed.endDate || 'Not set');
      console.log('- Last Search City:', parsed.lastSearchCity || 'None');
      console.log('- Has Prediction:', parsed.predictionData ? '✅ Yes' : '❌ No');
    } catch (error) {
      console.error('❌ Error parsing app state:', error);
    }
  }

  if (liveWeather) {
    try {
      const parsed = JSON.parse(liveWeather);
      console.log('\n🔴 Live Weather Details:');
      console.log('- Has Data:', parsed.data ? '✅ Yes' : '❌ No');
      console.log('- Location:', parsed.data?.location || 'None');
      console.log('- Temperature:', parsed.data?.temperature || 'N/A');
      console.log('- Source:', parsed.source || 'Unknown');

      // Check if data is fresh (less than 10 minutes old)
      const lastUpdated = new Date(parsed.lastUpdated);
      const now = new Date();
      const diffInMinutes = (now - lastUpdated) / (1000 * 60);
      const isFresh = diffInMinutes < 10;

      console.log('- Freshness:', isFresh ? '✅ Fresh' : '⚠️ Stale (' + Math.round(diffInMinutes) + ' minutes old)');
    } catch (error) {
      console.error('❌ Error parsing live weather:', error);
    }
  }

  // Test 4: Simulate page refresh
  console.log('\n🔄 To test page refresh persistence:');
  console.log('1. Use the app to fetch some weather data');
  console.log('2. Set some filters or search for a city');
  console.log('3. Refresh the page (F5 or Cmd+R)');
  console.log('4. Run this test again to see if data persisted');
  console.log('5. Check the Storage Status button in the bottom-right corner');

  console.log('\n✨ Test completed!');
  return true;
}

// Auto-run test
console.log('🚀 localStorage Persistence Test');
console.log('Run: testLocalStoragePersistence() to test manually\n');
testLocalStoragePersistence();