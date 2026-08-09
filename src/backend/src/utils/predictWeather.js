// src/utils/predictWeather.js
import Weather from "../models/Weather.js";

/**
 * predictNextDayWeather
 * @param {string} cityNormalized - normalized city (lowercase)
 * @param {Object} options - { method: "moving-average"|"linear-regression", days: Number }
 * @returns {Object} { city, method, predictedTemperature, predictedHumidity, usedRecordsCount, usedRecords }
 */
export const predictNextDayWeather = async (cityNormalized, options = {}) => {
  const method = (options.method || "moving-average").toLowerCase();
  const days = options.days || 5;

  // Query: try normalized field first; fallback to raw location using regex
  const query = {
    $or: [
      { locationNormalized: { $regex: `^${cityNormalized}$`, $options: "i" } },
      { location: { $regex: cityNormalized, $options: "i" } }, // fallback partial match
    ],
  };

  // Use the most recent `days` records
  const records = await Weather.find(query).sort({ recordedAt: -1 }).limit(days);

  if (!records || records.length === 0) {
    // Upstream should turn this into a 404 or informative message
    throw new Error(`No historical data available for ${cityNormalized}`);
  }

  // If only 1 record: return that value as prediction (best-effort)
  if (records.length === 1) {
    const r = records[0];
    return {
      city: cityNormalized,
      method,
      predictedTemperature: Number(r.temperature?.toFixed?.(2) ?? r.temperature),
      predictedHumidity: Number(r.humidity?.toFixed?.(2) ?? r.humidity),
      usedRecordsCount: 1,
      usedRecords: records,
      note: "Only 1 historical record available — returning last measured values as prediction",
    };
  }

  // Prepare arrays with values (oldest -> newest)
  const reversed = records.slice().reverse(); // oldest first
  const temps = reversed.map(r => (typeof r.temperature === "number" ? r.temperature : null)).filter(Boolean);
  const hums = reversed.map(r => (typeof r.humidity === "number" ? r.humidity : null)).filter(Boolean);

  let predictedTemp;
  let predictedHum;

  if (method === "moving-average") {
    const avg = arr => arr.reduce((a,b) => a + b, 0) / arr.length;
    predictedTemp = avg(temps);
    predictedHum = avg(hums);
  } else if (method === "linear-regression") {
    // simple linear regression over index (1..n) -> value
    const linear = (arr) => {
      const n = arr.length;
      const x = Array.from({length: n}, (_, i) => i + 1);
      const sumX = x.reduce((a,b) => a + b, 0);
      const sumY = arr.reduce((a,b) => a + b, 0);
      const sumXY = x.reduce((acc, xi, i) => acc + xi * arr[i], 0);
      const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
      const denom = (n * sumX2 - sumX * sumX);
      if (denom === 0) {
        // fallback to average if denom is zero
        return arr.reduce((a,b) => a + b, 0) / n;
      }
      const m = (n * sumXY - sumX * sumY) / denom;
      const c = (sumY - m * sumX) / n;
      return m * (n + 1) + c; // predict at x = n+1 (next day)
    };

    predictedTemp = linear(temps);
    predictedHum = linear(hums);
  } else {
    throw new Error(`Unknown prediction method: ${method}`);
  }

  return {
    city: cityNormalized,
    method,
    predictedTemperature: Number(predictedTemp.toFixed(2)),
    predictedHumidity: Number(predictedHum.toFixed(2)),
    usedRecordsCount: records.length,
    usedRecords: records,
  };
};
