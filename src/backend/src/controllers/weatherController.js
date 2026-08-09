import axios from "axios";
import Weather from "../models/Weather.js";
import { normaliseCity } from "../utils/normaliseCity.js"; // ✅ Add this import
import { predictNextDayWeather } from "../utils/predictWeather.js";
import { weatherCache } from "../utils/cache.js";

// Create (save a record manually)
export const createWeather = async (req, res) => {
  try {
    const { location, ...rest } = req.body;

    if (!location) {
      return res.status(400).json({ error: "Location field is required" });
    }

    const normalized = normaliseCity(location);

    const doc = await Weather.create({
      location,
      locationNormalized: normalized,
      saveType: "manual",
      ...rest,
    });

    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// List (show recent records)
export const listWeather = async (req, res) => {
  try {
    const docs = await Weather.find().sort({ recordedAt: -1 }).limit(100);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get a single record by ID
export const getWeather = async (req, res) => {
  try {
    const doc = await Weather.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a record
export const deleteWeather = async (req, res) => {
  try {
    const doc = await Weather.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Fetch live weather from OpenWeather API

export const fetchLiveWeather = async (req, res) => {
  const { city } = req.params;
  const normalizedCity = normaliseCity(city);
  const API_KEY = process.env.OPENWEATHER_API_KEY;

  // 🧠 Step 1: Check in-memory cache
  const cached = weatherCache.get(normalizedCity);
  if (cached) {
    return res.status(200).json({
      message: "Cache hit (in-memory)",
      data: cached,
    });
  }

  // 🧠 Step 2: Check DB cache
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentRecord = await Weather.findOne({
    locationNormalized: normalizedCity,
    recordedAt: { $gte: oneHourAgo },
  }).sort({ recordedAt: -1 });

  if (recentRecord) {
    // store in memory for faster next lookup
    weatherCache.set(normalizedCity, recentRecord);
    return res.status(200).json({
      message: "Fetched from database (cached < 1hr)",
      data: recentRecord,
    });
  }

  // 🧠 Step 3: Fetch from OpenWeather API
  const response = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
    params: { q: city, appid: API_KEY, units: "metric" },
  });

  const weatherData = {
    location: response.data.name,
    locationNormalized: normalizedCity,
    temperature: response.data.main.temp,
    humidity: response.data.main.humidity,
    pressure: response.data.main.pressure,
    recordedAt: new Date(),
  };

  const saved = await Weather.create(weatherData);
  weatherCache.set(normalizedCity, saved);

  return res.status(200).json({
    message: "Fetched from API and cached",
    data: saved,
  });
};


// Fetch historical weather for a city (normalized query)
export const getWeatherHistory = async (req, res) => {
  try {
    const { city } = req.params;
    const { from, to, country } = req.query;

    if (!city) {
      return res.status(400).json({ error: "City parameter is required" });
    }

    const normalizedCity = normaliseCity(city);

    // ✅ Fallback query logic to support old & new records
    const query = {
      $and: [
        {
          $or: [
            { locationNormalized: { $regex: normalizedCity, $options: "i" } },
            { location: { $regex: city, $options: "i" } }
          ],
        },
        country ? { country } : {},
      ],
    };

    // ✅ Date range filter
    if (from || to) {
      query.recordedAt = {};
      if (from) query.recordedAt.$gte = new Date(from);
      if (to)
        query.recordedAt.$lte = new Date(new Date(to).setHours(23, 59, 59, 999));
    }

    // ✅ Default: last 7 days if no params
    if (!from && !to) {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      query.recordedAt = { $gte: sevenDaysAgo };
    }

    const records = await Weather.find(query).sort({ recordedAt: -1 });

    if (!records.length) {
      return res.status(404).json({ error: `No data found for ${city}` });
    }

    res.json({
      city: normalizedCity,
      count: records.length,
      data: records,
    });
  } catch (err) {
    console.error("❌ Error fetching weather history:", err.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const predictWeather = async (req, res) => {
  try {
    const { city } = req.params;
    const { method = "moving-average", days } = req.query;

    if (!city) return res.status(400).json({ error: "City name is required" });

    const normalized = normaliseCity(city);

    try {
      const prediction = await predictNextDayWeather(normalized, { method, days: days ? parseInt(days, 10) : undefined });
      return res.json({
        message: "Prediction generated successfully",
        data: prediction,
      });
    } catch (err) {
      // If no data, respond 404 (not found) rather than 500
      if (err.message && err.message.startsWith("No historical data")) {
        return res.status(404).json({ error: err.message });
      }
      // Otherwise internal server error
      console.error("Prediction error:", err);
      return res.status(500).json({ error: "Failed to generate prediction", details: err.message });
    }
  } catch (err) {
    console.error("predictWeather unexpected error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

