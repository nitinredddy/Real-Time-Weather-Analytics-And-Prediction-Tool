# 🧰 Developer Setup Guide — Backend

This document provides a step-by-step guide to set up and run the **backend server** for the  
**Real-Time Weather Analytics and Prediction Tool** developed by Team *Tempest Techies* (UE23CS341A, PES University).

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed:

| Tool | Purpose |
|------|----------|
| [Node.js (v18+)](https://nodejs.org/) | Runtime environment |
| npm (comes with Node.js) | Package manager |
| [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or local MongoDB | Database |
| [OpenWeather API Key](https://openweathermap.org/api) | Weather data API |

---

## 📦 1️⃣ Install Dependencies

Move into the backend directory:
```bash
cd src/backend && npm install

---

## 🔐 2️⃣ Setup Environment Variables

Environment variables are used to store sensitive information like API keys and database URIs securely.

Create a file named .env inside the backend/ folder:
Refer to the .env.example file to configure your .env file.

## 3️⃣ Run the Server
open your terminal and type -> npm run dev
This will start your server

##🧪 4️⃣ Verify Setup
Once your server is running, test it using Postman or your browser:
    GET http://localhost:3000/api/weather/live/Bangalore
    ✅ Expected Response:
    {
        "message": "Live weather fetched from API and saved",
        "data": {
            "location": "Bangalore",
            "temperature": 28.5,
            "humidity": 70,
            "pressure": 1012,
            "recordedAt": "2025-11-06T10:15:00.000Z"
        }
    }


