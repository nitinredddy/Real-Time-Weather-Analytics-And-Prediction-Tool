# 📡 API Endpoint Documentation

This section details all backend API endpoints for the **Real-time Weather Analytics and Prediction Tool**.  
Each endpoint includes request examples and corresponding responses.

---

## 1️⃣ GET `/api/weather/live/:city`

Fetches real-time weather data for a given city using the **OpenWeather API**.  
Automatically saves results to MongoDB (auto-save enabled).

### 🧩 Request Example
```bash
GET /api/weather/live/Bangalore
Response:
{
  "message": "Live weather fetched from API and saved",
  "data": {
    "location": "Bangalore",
    "temperature": 28.4,
    "humidity": 72,
    "pressure": 1013,
    "recordedAt": "2025-11-06T14:10:00.000Z"
  }
}

2️⃣ GET /api/weather

Returns a list of all stored weather records, sorted by most recent first.

Response Example:
[
  {
    "location": "Bangalore",
    "temperature": 28.4,
    "humidity": 72,
    "pressure": 1013,
    "recordedAt": "2025-11-06T14:10:00.000Z"
  },
  {
    "location": "Chennai",
    "temperature": 30.2,
    "humidity": 80,
    "pressure": 1009,
    "recordedAt": "2025-11-05T15:25:00.000Z"
  }
]

3️⃣ GET /api/weather/:id
Fetches a single record by its unique MongoDB ID.

Example:
GET /api/weather/674a2f9b4a5d62a34b07c28f

Response:
{
  "_id": "674a2f9b4a5d62a34b07c28f",
  "location": "Bangalore",
  "temperature": 28.4,
  "humidity": 72,
  "pressure": 1013,
  "recordedAt": "2025-11-06T14:10:00.000Z"
}

4️⃣ POST /api/weather
Allows manual creation of a new weather record.
Useful for testing or adding sample data manually.

Request Body:
{
  "location": "Mysore",
  "temperature": 27.3,
  "humidity": 65,
  "pressure": 1011
}

Response:
{
  "message": "Weather data saved manually",
  "data": {
    "_id": "674a2f9b4a5d62a34b07c28f",
    "location": "Mysore",
    "temperature": 27.3,
    "humidity": 65,
    "pressure": 1011,
    "recordedAt": "2025-11-06T15:25:00.000Z"
  }
}

5️⃣ DELETE /api/weather/:id
Deletes a specific record from the database.

Example:
DELETE /api/weather/674a2f9b4a5d62a34b07c28f

Response:
{
  "success": true
}
