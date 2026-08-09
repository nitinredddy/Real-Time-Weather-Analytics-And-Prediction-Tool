import { api } from "../Helper/requestHelper.js";
import { connectTestDB, disconnectTestDB } from "../Setup/dbSetup.js";
import { clearDatabase } from "../Setup/clearDatabase.js";
import Weather from "../../src/models/Weather.js";

beforeAll(async () => await connectTestDB());
afterAll(async () => await disconnectTestDB());
afterEach(async () => await clearDatabase());

describe("GET /api/weather/predict/:city", () => {

  test("should return 404 if no data to predict", async () => {
    const res = await api().get("/api/weather/predict/Atlantis");
    expect(res.statusCode).toBe(404);
  });

  test("should generate prediction for city with enough data", async () => {
    const now = Date.now();

    for (let i = 0; i < 5; i++) {
      await Weather.create({
        location: "Bengaluru",
        locationNormalized: "bengaluru",
        temperature: 25 + i,
        humidity: 70,
        pressure: 1010,
        recordedAt: new Date(now - i * 86400000)
      });
    }

    const res = await api().get("/api/weather/predict/Bengaluru");

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveProperty("predictedTemperature");
  });

});