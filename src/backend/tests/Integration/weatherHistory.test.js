import { api } from "../Helper/requestHelper.js";
import { connectTestDB, disconnectTestDB } from "../Setup/dbSetup.js";
import { clearDatabase } from "../Setup/clearDatabase.js";
import Weather from "../../src/models/Weather.js";

beforeAll(async () => await connectTestDB());
afterAll(async () => await disconnectTestDB());
afterEach(async () => await clearDatabase());

describe("GET /api/weather/history/:city", () => {

  test("should return 404 for city with no records", async () => {
    const res = await api().get("/api/weather/history/Atlantis");
    expect(res.statusCode).toBe(404);
  });

  test("should return historical data for valid city", async () => {
    await Weather.create({
      location: "Bengaluru",
      locationNormalized: "bengaluru",
      temperature: 25,
      humidity: 70,
      pressure: 1010,
      recordedAt: new Date()
    });

    const res = await api().get("/api/weather/history/Bengaluru");
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBeGreaterThan(0);
  });

});